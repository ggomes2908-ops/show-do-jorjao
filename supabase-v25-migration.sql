-- SHOW DO JORJÃO V25 — compatibilidade da gravação de estatísticas com o app atual.
-- Execute no SQL Editor do MESMO projeto Supabase configurado em cloud-config.js.
-- Este script não apaga dados existentes.

-- O app consulta public.players e public.player_stats. Caso player_stats ainda não
-- exista, cria a estrutura esperada pelo app. A tabela players precisa existir
-- previamente e conter id (uuid), display_name e is_official.
create table if not exists public.player_stats (
  player_id uuid primary key references public.players(id) on delete cascade,
  games integer not null default 0 check (games >= 0),
  wins integer not null default 0 check (wins >= 0),
  answered integer not null default 0 check (answered >= 0),
  correct integer not null default 0 check (correct >= 0),
  total_points integer not null default 0 check (total_points >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  updated_at timestamptz not null default now(),
  check (correct <= answered)
);

-- Completa instalações anteriores que já tenham a tabela com menos colunas.
alter table public.player_stats add column if not exists games integer not null default 0;
alter table public.player_stats add column if not exists wins integer not null default 0;
alter table public.player_stats add column if not exists answered integer not null default 0;
alter table public.player_stats add column if not exists correct integer not null default 0;
alter table public.player_stats add column if not exists total_points integer not null default 0;
alter table public.player_stats add column if not exists best_streak integer not null default 0;
alter table public.player_stats add column if not exists updated_at timestamptz not null default now();

alter table public.player_stats enable row level security;
drop policy if exists "Leitura pública de estatísticas dos jogadores" on public.player_stats;
create policy "Leitura pública de estatísticas dos jogadores"
on public.player_stats for select to anon, authenticated using (true);
grant select on public.player_stats to anon, authenticated;

-- O código atual envia p_player_id (uuid), mas o script antigo supabase-setup.sql
-- só criava uma função record_player_stats baseada em p_name (text). Esta
-- sobrecarga UUID é a assinatura que o app chama.
create or replace function public.record_player_stats(
  p_player_id uuid,
  p_games integer,
  p_wins integer,
  p_answered integer,
  p_correct integer,
  p_points integer,
  p_best_streak integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.players
    where id = p_player_id and is_official = true
  ) then
    raise exception 'Jogador oficial não encontrado';
  end if;

  insert into public.player_stats
    (player_id, games, wins, answered, correct, total_points, best_streak, updated_at)
  values
    (p_player_id,
     greatest(coalesce(p_games, 0), 0),
     greatest(coalesce(p_wins, 0), 0),
     greatest(coalesce(p_answered, 0), 0),
     least(greatest(coalesce(p_correct, 0), 0), greatest(coalesce(p_answered, 0), 0)),
     greatest(coalesce(p_points, 0), 0),
     greatest(coalesce(p_best_streak, 0), 0), now())
  on conflict (player_id) do update set
    games = public.player_stats.games + excluded.games,
    wins = public.player_stats.wins + excluded.wins,
    answered = public.player_stats.answered + excluded.answered,
    correct = public.player_stats.correct + excluded.correct,
    total_points = public.player_stats.total_points + excluded.total_points,
    best_streak = greatest(public.player_stats.best_streak, excluded.best_streak),
    updated_at = now();
end;
$$;

revoke all on function public.record_player_stats(uuid, integer, integer, integer, integer, integer, integer) from public;
grant execute on function public.record_player_stats(uuid, integer, integer, integer, integer, integer, integer) to anon, authenticated;

-- Reserva global e atômica das perguntas. A função é incluída aqui para que
-- uma restauração/reativação do projeto não dependa de lembrar a migração V12.
create table if not exists public.used_questions (
  question_id text primary key,
  used_at timestamptz not null default now()
);
alter table public.used_questions enable row level security;
drop policy if exists "Perguntas usadas publicas para leitura" on public.used_questions;
create policy "Perguntas usadas publicas para leitura"
on public.used_questions for select to anon, authenticated using (true);
grant select on public.used_questions to anon, authenticated;

create or replace function public.claim_questions(p_question_ids text[])
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_count integer;
  inserted_count integer := 0;
  qid text;
begin
  if p_question_ids is null or cardinality(p_question_ids) = 0 then
    raise exception 'Nenhuma pergunta informada';
  end if;
  requested_count := cardinality(p_question_ids);
  for qid in select distinct unnest(p_question_ids)
  loop
    insert into public.used_questions(question_id) values (qid)
    on conflict (question_id) do nothing;
    if not found then
      raise exception 'Uma ou mais perguntas já foram utilizadas';
    end if;
    inserted_count := inserted_count + 1;
  end loop;
  if inserted_count <> requested_count then
    raise exception 'A lista contém IDs duplicados';
  end if;
  return true;
end;
$$;
revoke all on function public.claim_questions(text[]) from public;
grant execute on function public.claim_questions(text[]) to anon, authenticated;

-- Diagnóstico rápido após executar:
-- select to_regclass('public.players'), to_regclass('public.player_stats'), to_regclass('public.used_questions');
-- select proname, pg_get_function_identity_arguments(p.oid)
-- from pg_proc p join pg_namespace n on n.oid=p.pronamespace
-- where n.nspname='public' and proname in ('claim_questions','record_player_stats','record_player_category_stats');
