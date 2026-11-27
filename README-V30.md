# Show do Jorjão V30 — revisão editorial do banco

## Objetivo
Revisar o banco completo de 1.440 perguntas para reduzir alternativas fora do contexto, opções de classes diferentes, duplicatas semânticas e pistas involuntárias de tamanho ou formulação.

## Alterações
- Mantidas as 1.440 perguntas, os 18 temas, os IDs, a estrutura dos registros e o formato de carregamento.
- 352 perguntas tiveram alternativas e/ou enunciados ajustados em relação à V29.
- As 400 perguntas das cinco categorias novas passaram por revisão de classe semântica das alternativas (Astronomia; Cinema, Séries e Cultura Pop; Mitologia e Civilizações Antigas; Filosofia e Pensamento; Medicina e Corpo Humano).
- Corrigidos casos de alternativas de pessoas em perguntas sobre fenômenos, opções de outros assuntos, opções de tipo de resposta diferente, alternativas repetidas ou quase duplicadas e alternativas excessivamente discrepantes.
- Também corrigidas questões identificadas fora das cinco categorias novas, como a pergunta sobre controle externo da administração federal.
- Mantidos os gabaritos originais, exceto quando a pergunta foi reescrita com a resposta correta expressamente preservada.
- Não foram alterados app.js, index.html, style.css, cloud-config.js, modos de jogo, Batalha de Equipes ou integração Supabase.

## Validação automatizada
- 1.440 perguntas e 1.440 IDs únicos.
- 18 categorias, com 80 perguntas em cada.
- Cada pergunta possui quatro alternativas distintas e índice de gabarito válido.
- Distribuição das posições corretas: A=352, B=358, C=351, D=379.
- `node --check app.js` e `node --check questions.js` aprovados.
- Testes de regressão V24, V25, V26 e V28 aprovados.

## Limite da revisão
A revisão é editorial e de coerência das alternativas; não equivale a uma verificação bibliográfica independente de cada fato em fontes primárias ou especializadas. Questões dependentes de interpretação ou fatos controversos ainda podem merecer conferência externa antes de uso competitivo de alto rigor.
