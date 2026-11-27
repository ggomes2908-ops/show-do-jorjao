# Show do Jorjão — V26

## Correções solicitadas para a Batalha de Equipes

- Restaurado o grid de respostas em duas colunas no desktop, mantendo uma coluna em telas estreitas.
- Foto do participante atual exibida na tela “Vez de responder”, usando o avatar oficial/local e fallback com inicial.
- Removidos os emojis adicionados aos rótulos do modo de equipes; mantida a identidade escura/dourada.
- Animação de sorteio para a distribuição aleatória das equipes.
- Animação de sorteio dos dois capitães no início do Draft; depois disso, os capitães escolhem integrantes alternadamente.
- Campos editáveis para nomear as duas equipes.
- Placar de rodada e final focado nos totais das equipes. O resumo individual detalhado permanece separado.
- Cabeçalhos do Draft, vez de jogar e mensagens de resultado usam os nomes escolhidos.

## Testes executados

- `node --check app.js`
- `node tests/v26-battle-ui.test.cjs`
- `node tests/v25-review.test.cjs`
- `node tests/v24-team-battle.test.cjs`

Todos passaram. Não foi possível executar teste real de navegador nesta execução (Playwright não está instalado) nem validar uma partida conectada ao Supabase real. Recomenda-se testar em ambiente de homologação antes de substituir a publicação.

## Base

Construído a partir do projeto V25 derivado do ZIP original publicado pelo usuário. As perguntas, integração Supabase e demais recursos foram preservados, exceto pelos ajustes pontuais descritos acima.
