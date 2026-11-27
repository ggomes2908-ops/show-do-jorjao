-- Execute depois de supabase-v25-migration.sql no SQL Editor.
-- 1) Confere se as tabelas centrais existem.
select
  to_regclass('public.players') as players,
  to_regclass('public.player_stats') as player_stats,
  to_regclass('public.used_questions') as used_questions,
  to_regclass('public.player_category_stats') as player_category_stats;

-- 2) Confere se há perfis oficiais cadastrados.
select count(*) as official_players
from public.players
where is_official = true;

-- 3) Confere quantas perguntas já foram marcadas como utilizadas.
select count(*) as used_questions_count
from public.used_questions;

-- 4) Confere se as RPCs esperadas estão registradas com as assinaturas certas.
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('claim_questions', 'record_player_stats', 'record_player_category_stats')
order by p.proname, arguments;
