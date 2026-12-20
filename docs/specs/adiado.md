# O que foi adiado

**Regra:** antes de planejar uma fase, leia este arquivo e confira no código. Nada nas tabelas abaixo está implementado, mesmo que o nome do sistema (SFC, classes, estado observado) já exista. Quem implementar um item apaga a linha.

Por que este arquivo existe: a Fase 3 foi dividida em 3a (indústria), 3b (sociedade) e 3c (SFC e padrão-ouro), e o SFC da 3c traz **só o que as eras 0 a 2 usam**. O PLANO5 falava em "doc 1 inteiro" na Fase 3. Isso mudou: o resto do doc 1 é da Fase 6.

## Doc 1 — Macroeconomia

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| Inflação (π, núcleo e alimentos/energia), expectativas e credibilidade do banco central (θCB) | 19 variáveis | Fase 6 | NÃO implementado |
| Phillips com troca de regime, NAIRU com histerese | 19 variáveis | Fase 6 | NÃO implementado |
| Câmbio real (REER), prêmio paralelo (PFX), Olivera-Tanzi | 19 variáveis | Fase 6 | NÃO implementado |
| ARA do FMI, GFN e dívida em moeda estrangeira (αFX) | 19 variáveis; Referência Operacional | Fase 6 | NÃO implementado |
| Informalidade fiscal (economia que não paga imposto), capital humano cognitivo, capital público (KG), agitação social (RSUI). O setor informal da 3b é outra coisa: gente na cidade sem emprego formal (Todaro) | 19 variáveis | Fase 6 | NÃO implementado |
| Pipeline de atraso Erlang-2 e histerese assimétrica | Engenharia de Atrasos | Fase 6 | NÃO implementado |
| Multiplicador fiscal dependente de regime | Matriz de Gastos | Fase 6 | NÃO implementado |
| Ciclos viciosos 1, 3, 4 e 6 (inflação, renda média, estagflação, informalidade) e Doença Holandesa (parte do 5) | 6 Ciclos Viciosos | Fase 6 | NÃO implementado |
| Tributos: IR progressivo, IVA, imposto corporativo, LVT, grandes fortunas | Matriz de Tributos | Fase 6 | NÃO implementado |
| Gastos: transferências (Gtrans), consumo público (Gcons), saúde (Ghealth), seguro-desemprego, subsídios a indústria e energia | Matriz de Gastos | Fase 6 | NÃO implementado |
| Regulação: salário mínimo, EPL, encargos, sindicatos, juros de política, controles de capital, fiscalização digital | Matriz de Regulações | Fase 6 | NÃO implementado |
| SFC das colônias e fronteiras: crédito, hiato, desemprego, reservas e conta externa. A 3c deixa tudo em 0 fora dos soberanos, e o comércio mundial só soma eles | 19 variáveis | Fase 5, com a relação com a metrópole | NÃO implementado |
| Filtro HP do hiato de crédito. A 3c usa média móvel (`sfc.ts`, `shortcut:`) | Hiato de crédito | quando houver histórico de crédito por país | NÃO implementado |

A 3c trouxe o que as Eras 0 a 2 usam do doc 1: `docs/pesquisa/equacoes/sfc-3c.md`.

## Doc 3 — Sociedade

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| Secessão e mudança de dono de província. A revolta regional da 3b e a guerra civil da 4a não mexem no mapa | §2 | Fase 5 | NÃO implementado |
| Educação feminina separada na fecundidade | §1 | Fase 6 | NÃO implementado |
| Migração internacional, diásporas e brain drain. A 3b traz só a migração interna (Todaro) | §4 | Fase 5 | NÃO implementado |
| Baixa fecundidade, eleitor mediano, moradia, voto populista, mídia digital | §1, §2, §4, §5 | Fase 6 | NÃO implementado |
| Rever o retorno da confiança na produtividade. A 4a usa 0,004 por ano, valor de design para a Era 0 | §3 | Fase 6 | NÃO implementado |

A 4a trouxe integridade, valores por coorte, coesão, confiança, crime, censura e guerra civil: `docs/pesquisa/equacoes/instituicoes-4a.md`. Os valores (SEC, EVI) ainda não movem partidos nem transições de regime: isso é da fatia 4c. Na 4b, o EVI só entra na pressão por constituição.

## Doc 9 A1 e IA — o que a 4a deixou

| Item | Vai para | Situação |
|---|---|---|
| Imposto sobre a terra acima de 5% com arrendamento fiscal. Hoje a trava é só o cadastro | Fase 4c | NÃO implementado |
| Ritmo da IA no arrendamento. Ela abole quase tudo em 1772; espaçar a abolição passou do teto da crise da Coroa (1,55) | Fase 4c, com a IA ideológica | NÃO implementado |
| O veto segura parte dos países no arrendamento fiscal: 17 a 19% dos soberanos em 1820 e 15 a 17% em 1870, contra 11% em 1820 antes da 4b. A IA não negocia esse decreto | Fase 4c, com a IA ideológica | NÃO implementado |
| A IA quase nunca abre a imprensa na cascata (6 de 404) nem negocia na guerra civil (23 de 175) | Fase 4c, com a IA ideológica | NÃO implementado |

## Doc 9 A6 e B3 — o que a 4b deixou

| Item | Vai para | Situação |
|---|---|---|
| Ideologia do líder no título, na pressão por constituição e nas decisões da IA; árvores de habilidades; modo `PLAN` | Fase 4c | NÃO implementado |
| Remoção externa do governante (A6.1) | Fase 5 | NÃO implementado |
| Autogolpe que acaba com a democracia. Exige repetir a opção no mesmo mandato, o que quase não acontece | Fase 4c, com a IA ideológica | NÃO implementado |

## Doc 9 B2 — Industrialização

| Item | Vai para | Situação |
|---|---|---|
| Fechar portos, atraso militar de quem não se industrializa, retaliação a tarifas | Fase 5 | NÃO implementado |

## Doc 9 B1 — Bancos centrais

| Item | Vai para | Situação |
|---|---|---|
| Difusão dos bancos centrais depois de 1870. Sem banco central, a meta de profundidade bancária (`yearFiscal`, em `state.ts`) fica abaixo do 0,40 exigido para fundá-lo, e a difusão para em cerca de 20% dos soberanos em 1870 | Fase 5, antes dos marcos de 1900 e 1913 do D1 | NÃO implementado |

## Isenções transitórias do D1

Em 1850 e 1870, a regra é no máximo **1 indicador fora entre 9**, e não 2 entre 10 (`src/engine/d1.ts`). A 4b tirou a isenção de `democracy`.

| Isenção | Por quê | Termina em |
|---|---|---|
| `colonial` aparece sem contar | nenhum sistema cria ou perde colônias | Fase 5 |
