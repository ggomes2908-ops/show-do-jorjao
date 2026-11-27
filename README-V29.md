# Show do Jorjão — V29

## Configuração reorganizada
- A escolha principal agora é **Cada um por si** ou **Batalha de Equipes**.
- A escolha seguinte é o formato das perguntas: **Mesma pergunta** ou **Desafio individual**.
- A Batalha de Equipes não aparece mais misturada com os formatos de pergunta.

## Batalha de Equipes
- Cada rodada é respondida por todas as equipes, uma equipe por vez, em ordem sorteada.
- **Mesma pergunta:** todas as equipes respondem à mesma pergunta naquela rodada.
- **Desafio individual:** cada equipe recebe uma pergunta diferente naquela rodada.
- Com 3 rodadas: cada equipe responde 3 vezes. Duas equipes totalizam 6 respostas; três equipes totalizam 9.
- O placar acumula os pontos por equipe.
- A tela final usa a animação do Jorjão: primeiro "não esqueci", depois "lembrei agora" e revela o nome da equipe vencedora ou empate.
- Continua sendo uma partida casual, sem alterar Hall da Fama, XP, conquistas, ranking ou estatísticas individuais.

## Preservação
- O fluxo de **Cada um por si** mantém os formatos compartilhado e individual existentes.
- Os demais recursos e modos anteriores foram preservados.

## Testes executados
- `node --check app.js`
- Testes automatizados de perguntas, interface, modo de jogo, formato, contagem por equipe, avatar, placar e isolamento da partida casual.
- Verificação de integridade do ZIP e parsing estrutural do HTML.

Não foi possível concluir um teste de navegador automatizado nesta execução; a validação final deve incluir uma partida real com Supabase ativo.
