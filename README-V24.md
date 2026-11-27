# V24 — Batalha de Equipes e auditoria do banco

## Base utilizada
Esta versão foi preparada sobre o projeto `show-do-jorjao-main(2).zip` enviado pelo usuário. Não utiliza a V28 como base.

## Banco de perguntas
- 18 categorias, 80 perguntas por categoria, total de 1.440.
- As cinco categorias adicionadas anteriormente permanecem: Astronomia; Cinema, Séries e Cultura Pop; Mitologia e Civilizações Antigas; Filosofia e Pensamento; Medicina e Corpo Humano.
- Cada uma das cinco categorias novas contém 40 perguntas difíceis e 40 nível gênio.

## Batalha de Equipes
- Formação por sorteio aleatório equilibrado ou draft alternado entre capitães.
- O draft mostra foto (quando o perfil possui avatar), nome e aproveitamento do jogador.
- A seleção de capitães mostra prévia do perfil e aproveitamento.
- O draft valida que todos os participantes estejam em exatamente um dos dois times.
- Cada rodada apresenta a mesma pergunta aos participantes, um por vez.
- Pontuação clássica: 1 ponto por acerto.
- Bônus por velocidade: 3 pontos até 5 segundos; 2 pontos até 10 segundos; 1 ponto após 10 segundos; erro vale 0.
- Resultado final apresenta placar dos times, lista de integrantes, pontuação individual e perguntas/respostas da partida.
- Nenhum dado de pontuação, XP, conquista ou estatística individual permanente é gravado pela Batalha de Equipes.

## Testes realizados
Executar:
```bash
node --check app.js
node --check questions.js
node tests/v24-team-battle.test.cjs
```

O teste automatizado cobre:
- 1.440 perguntas, 18 categorias, 80 perguntas por categoria;
- 40 difíceis e 40 nível gênio em cada uma das cinco categorias novas;
- IDs únicos, quatro alternativas e índice correto válido;
- presença das 18 categorias na interface;
- sorteio equilibrado para 2 a 10 jogadores;
- validação de times e do draft;
- pontuação clássica e faixas de velocidade;
- cálculo do resumo individual por equipe;
- isolamento da gravação de progresso individual no modo Batalha.

## Limites de validação
O teste automatizado não substitui validação manual em navegador e não acessa o Supabase real. A configuração `cloud-config.js` contém URL e chave publishable. Não foi feita chamada de integração real nesta auditoria; portanto, disponibilidade do projeto, permissões, RPC de reserva de perguntas e carregamento de avatares em produção permanecem pendentes de teste.
