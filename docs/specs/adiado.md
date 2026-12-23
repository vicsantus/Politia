# O que foi adiado

**Regra:** antes de planejar uma fase, leia este arquivo e confira no código. Nada nas tabelas abaixo está implementado, mesmo que o nome do sistema (SFC, classes, estado observado) já exista. Quem implementar um item apaga a linha.

As equações de tudo o que falta já estão em LaTeX, em resumos curtos por assunto: `docs/pesquisa/equacoes/README.md`. Quem implementar um resumo troca o "NÃO implementado" do topo dele.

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
| Bloco formal na difusão vertical. O hegêmona é da 5c | Fase 6 | NÃO implementado |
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
| Coalizão ofensiva por escolha. A liga da 5c só se forma contra um império em conquista com mais de 35% do PIB do mundo | Fase 6, com os blocos | PARCIAL |

A 5b trouxe guerra, paz, indenizações, fronteiras, secessão, anexação e a troca de país do jogador: `docs/pesquisa/equacoes/guerra-a5.md`.

## Doc 4 — Geopolítica

| Item | Vai para | Situação |
|---|---|---|
| Convite de pacto da IA ao jogador. Hoje só o jogador propõe | quando houver uma carta de proposta | NÃO implementado |

A 5a trouxe comércio bilateral, crédito das colônias, pactos, sanções, operações secretas, propaganda, portos fechados e migração internacional: `docs/pesquisa/equacoes/geopolitica-doc4.md` e `docs/specs/ia-completa.md`.

## Doc 6 e doc 9 B4 — Hegemonia e colônias

| Item | Vai para | Situação |
|---|---|---|
| Alavancas modernas do hegêmona: petrodólar, refino de minerais, patentes, arbitragem, sanção financeira | Fase 8 | NÃO implementado |
| Descolonização tardia (C2): partição étnica, via negociada ou guerra pela presença de colonos | Fase 6 | NÃO implementado |
| Colônia que não é de povoamento quase não vence a guerra sozinha: sai pelo colapso da metrópole ou por concessão | quando houver armas e apoio externo (Fase 6) | PARCIAL |

A 5c trouxe tributo, Domínio, colonização, protetorados, independências, as 3 rotas da abolição, a revolta escrava, o ciclo de Arrighi e a colônia jogável: `docs/pesquisa/equacoes/colonias-b4.md` e `hegemonia-doc6.md`.

## Isenções do D1

Nenhuma. Desde a 5c, a regra é no máximo 2 indicadores fora entre os 10, em todos os marcos (`src/engine/d1.ts`). A área colonial tem trava própria no simulador: com ela sempre fora, a regra dos 2 ainda passaria.
