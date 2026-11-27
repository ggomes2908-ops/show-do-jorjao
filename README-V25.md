# V25 — revisão de perguntas e integração Supabase

## Base
Construída exclusivamente sobre o arquivo original `show-do-jorjao-main(2).zip` enviado pelo usuário. As versões V24/V28 não foram usadas como base.

## Banco de perguntas
- 1.440 perguntas em 18 categorias.
- As cinco categorias novas mantêm 80 perguntas cada (40 difíceis e 40 nível gênio).
- Auditoria de todas as 400 perguntas dessas categorias.
- 104 enunciados foram reescritos para melhorar a calibração de dificuldade.
- 366 perguntas tiveram alternativas e/ou gabarito reorganizados; 100 explicações foram atualizadas.
- Alternativas foram aproximadas por tipo de resposta e comprimento para reduzir pistas visuais e opções claramente fora do assunto.
- A distribuição da posição correta foi conferida em cada categoria.

## Supabase
- A chave `sb_publishable_...` é enviada no cabeçalho `apikey`; `Authorization: Bearer` só é adicionado para chaves JWT legadas.
- O histórico de `used_questions` agora é carregado em páginas de 1.000 registros.
- A RPC `claim_questions` foi incluída na migração V25.
- A migração adiciona a assinatura UUID de `record_player_stats`, alinhada ao payload que o app envia, e garante `player_stats`.
- A migração pressupõe que `public.players` já exista. Não apaga dados.
- **A conexão ao projeto reativado não foi validada ao vivo neste ambiente**, pois a resolução de DNS/acesso de rede ao host do projeto não ficou disponível. Execute `supabase-v25-migration.sql` no SQL Editor e use `supabase-v25-diagnostico.sql` para conferir tabelas e funções.

## Batalha de Equipes
- Mantida a lógica de sorteio e draft.
- Mantido o isolamento do Hall da Fama, XP, conquistas e estatísticas individuais permanentes.
- Os testes automatizados verificam distribuição de times, pontuação, resumo, isolamento e a estrutura do banco.

## Testes executados
```bash
node --check app.js
node --check questions.js
node tests/v24-team-battle.test.cjs
node tests/v25-review.test.cjs
```
Todos passaram. Não foi possível fazer um teste real de navegador com Supabase ativo neste ambiente; portanto, a publicação final depende da migração e do teste de conexão no projeto reativado.
