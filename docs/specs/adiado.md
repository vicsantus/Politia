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
| Filtro HP do hiato de crédito. A 3c usa média móvel (`sfc.ts`, `shortcut:`) | Hiato de crédito | quando houver histórico de crédito por país | NÃO implementado |

A 3c trouxe o que as Eras 0 a 2 usam do doc 1: `docs/pesquisa/equacoes/sfc-3c.md`.

## Doc 3 — Sociedade

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| Educação feminina separada na fecundidade | §1 | Fase 6 | NÃO implementado |
| Baixa fecundidade, eleitor mediano, moradia, voto populista, mídia digital | §1, §2, §4, §5 | Fase 6 | NÃO implementado |
| Rever o retorno da confiança na produtividade. A 4a usa 0,004 por ano, valor de design para a Era 0 | §3 | Fase 6 | NÃO implementado |

A 4a trouxe integridade, valores por coorte, coesão, confiança, crime, censura e guerra civil: `docs/pesquisa/equacoes/instituicoes-4a.md`. Desde a 4c, os valores (SEC, EVI) movem a viabilidade e a difusão das ideologias.

## Doc 9 A4, A6 e C3 — o que a Fase 4 deixou

| Item | Vai para | Situação |
|---|---|---|
| Hegemonia e bloco formais na difusão vertical. Hoje o hegemon é o maior PIB aberto já industrializado (`ideology.ts`, `shortcut:`) | 5c | NÃO implementado |
| Choque da estagflação, que destrava o Neoliberalismo | Fase 6, com a inflação | NÃO implementado |
| Custo do populismo no PIB (−10% em 15 anos) | Fase 6 | NÃO implementado |
| Alcançar o modo `PLAN` jogando. O código e os testes existem, mas o decreto exige Era 4 e o motor para na Era 2. As 4 fases e 2 ramificações do doc 8 também faltam | Fases 6 e 8 | NÃO implementado |
| Painel do plano na aba Indústria (K/Y, produtividade, reserva de mão de obra) | quando o `PLAN` for alcançável | NÃO implementado |
| Arrendamento fiscal preso em quem nasce com capacidade do Estado ≤ 0,25: sem ela o decreto não destrava, e com arrendatários ela não sobe. São 12 a 16% dos soberanos em 1870 | quando a capacidade for revista | NÃO implementado |

A 4c trouxe ideologias, habilidades, IA ideológica e o modo `PLAN`: `docs/pesquisa/equacoes/ideologias-a4.md` e `docs/specs/skills.md`.

## Doc 9 B1 — Bancos centrais

| Item | Vai para | Situação |
|---|---|---|
| Difusão dos bancos centrais em 1913. A 5a fez a difusão depois de 1870 (`modernBanks`, em `state.ts`): 80% das sementes ficam na faixa em 1900, mas só **68% em 1913**, contra a meta de 80%. Subir mais o crédito passa do teto da faixa ou não ajuda (`geopolitica-doc4.md`) | antes de o D1 cobrar o marco de 1913 | PARCIAL |

## Doc 9 A5 — Guerra

| Item | Vai para | Situação |
|---|---|---|
| Doutrina nuclear, dissuasão e guerras por procuração | Fase 6 | NÃO implementado |
| Trava da guerra total na Era 3 de Perez. Hoje ela entra na Era 2 com θ ≥ 0,30 (`war.ts`, `shortcut:`) | Fase 6 | PARCIAL |
| Inflação de quem paga a guerra com emissão. Hoje ela custa credibilidade e lealdade | Fase 6, com a inflação | PARCIAL |
| Guerras coloniais e de independência, e coalizões ofensivas. Os tipos existem em `WarKind`, sem quem os use. A aliança é só defensiva | 5c; coalizões na Fase 6 | NÃO implementado |
| Colônia que muda de metrópole pela paz. Hoje só muda quando a metrópole é anexada | 5c | NÃO implementado |

A 5b trouxe guerra, paz, indenizações, fronteiras, secessão, anexação e a troca de país do jogador: `docs/pesquisa/equacoes/guerra-a5.md`.

## Doc 4 — Geopolítica

| Item | Vai para | Situação |
|---|---|---|
| Convite de pacto da IA ao jogador. Hoje só o jogador propõe | quando houver uma carta de proposta | NÃO implementado |

A 5a trouxe comércio bilateral, crédito das colônias, pactos, sanções, operações secretas, propaganda, portos fechados e migração internacional: `docs/pesquisa/equacoes/geopolitica-doc4.md` e `docs/specs/ia-completa.md`.

## Isenções transitórias do D1

Em 1850 e 1870, a regra é no máximo **1 indicador fora entre 9**, e não 2 entre 10 (`src/engine/d1.ts`). A 4b tirou a isenção de `democracy`.

| Isenção | Por quê | Termina em |
|---|---|---|
| `colonial` aparece sem contar | nenhum sistema cria ou perde colônias | 5c |
