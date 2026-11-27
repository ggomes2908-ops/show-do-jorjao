# Show do Jorjão V28 — ajustes visuais e quantidade de perguntas na Batalha

## Alterações
- Fotos dos integrantes na tela “Vez da equipe” reduzidas para um quadro de 104×104 px, no mesmo padrão da foto individual dos outros modos.
- Quando a equipe tem apenas uma pessoa, a foto aparece maior dentro do mesmo quadro padrão.
- No modo Batalha de Equipes, o controle passa a se chamar “Quantidade de perguntas”, deixando explícito que 3 selecionadas significam exatamente 3 perguntas no total.
- A Batalha mostra “Pergunta X de N”, “Fim da pergunta” e “Próxima pergunta”, em vez de linguagem de rodadas.
- Cada pergunta continua sendo atribuída a uma única equipe sorteada; as equipes não respondem todas à mesma pergunta. O placar acumula os pontos ao longo do total selecionado.
- O texto e o comportamento dos outros modos permanecem inalterados.

## Testes
- Verificar sintaxe de `app.js`.
- Conferir IDs HTML e rótulos do modo de equipes.
- Conferir que a seleção `state.rounds` é usada como total de perguntas da Batalha, sem multiplicar pelo número de equipes ou participantes.
- A validação visual final deve ser feita no navegador após publicação de homologação.
