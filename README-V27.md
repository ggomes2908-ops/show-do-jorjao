# Show do Jorjão V27 — Batalha casual por equipes

## O que mudou
- O modo Sorteio distribui todos os participantes antes do início e apresenta um resumo para conferência.
- Com quantidade ímpar, um participante é sorteado para uma terceira equipe solo; os demais são divididos equilibradamente entre A e B.
- Os nomes das equipes são escolhidos depois da formação, mantendo Equipe A/B/C como padrão ou permitindo nomes personalizados.
- No Draft, o sistema sorteia dois cabeças de chave; com quantidade ímpar, sorteia também a pessoa da equipe solo.
- O sistema sorteia qual capitão começa a escolher; os capitães escolhem alternadamente entre os participantes restantes, com foto e aproveitamento.
- Após o Draft, é exibido o resumo completo das equipes e é possível personalizar os nomes.
- Cada rodada sorteia uma equipe para responder. A equipe conversa e envia uma única alternativa. Não há roleta de participante.
- O placar mostra os pontos acumulados por equipe, com destaque durante a partida, na revelação e no resultado.
- O resultado final mostra a equipe vencedora/empate e o resumo da partida.
- A Batalha continua casual e não grava XP, Hall da Fama, ranking, conquistas ou estatísticas individuais.
- Os outros formatos de jogo (Mesma pergunta e Desafio individual) não tiveram sua lógica alterada.

## Validação desta versão
- `node --check app.js` aprovado.
- Verificação de IDs HTML duplicados aprovada.
- Verificação de alvos estáticos de `addEventListener` aprovada; os três alvos restantes são elementos criados dinamicamente no fluxo original.
- Teste da distribuição aleatória e da validação de times para 2 a 10 participantes aprovado.
- Não foi possível concluir uma sessão completa de navegador neste ambiente; validar visualmente em homologação antes de publicar.
