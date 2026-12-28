# O que foi adiado

**Regra:** antes de planejar uma fase, leia este arquivo e confira no código. Nada nas tabelas abaixo está implementado, mesmo que o nome do sistema (SFC, classes, estado observado) já exista. Quem implementar um item apaga a linha.

As equações de tudo o que falta já estão em LaTeX, em resumos curtos por assunto: `docs/pesquisa/equacoes/README.md`. Quem implementar um resumo troca o "NÃO implementado" do topo dele.

Por que este arquivo existe: a Fase 3 foi dividida em 3a (indústria), 3b (sociedade) e 3c (SFC e padrão-ouro), e o SFC da 3c traz **só o que as eras 0 a 2 usam**. O PLANO5 falava em "doc 1 inteiro" na Fase 3. Isso mudou: o resto do doc 1 é da Fase 6.

## Doc 1 — Macroeconomia

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| ARA do FMI e GFN, e o caixa do FMI: o empréstimo da 6c não sai de cota nenhuma | 19 variáveis; Referência Operacional | quando faltar dinheiro ao fundo for uma escolha do jogo | NÃO implementado |
| Banco Mundial: empréstimo longo para obra, escola e água. O COMECON entrou na 8a | doc 9 C1 | Fase 8c | NÃO implementado |
| Núcleo da inflação separado de alimentos e energia | 19 variáveis | quando o jogador precisar ver os dois | NÃO implementado |
| Filtro HP do hiato de crédito. A 3c usa média móvel (`sfc.ts`, `shortcut:`) | Hiato de crédito | quando houver histórico de crédito por país | NÃO implementado |

A 3c trouxe o que as Eras 0 a 2 usam do doc 1: `docs/pesquisa/equacoes/sfc-3c.md`. A 6b trouxe inflação, credibilidade, juro básico, câmbio, atrasos, informalidade, impostos, gastos e leis do trabalho modernos, e os ciclos viciosos 1, 3, 4 e 6: `moeda-6b.md`.

## Doc 3 — Sociedade

| Item | Seção do doc | Vai para | Situação |
|---|---|---|---|
| Favelas, mobilidade entre gerações, risco de ruptura e fracionalização | §2, §4 | quando mudarem uma escolha do jogador | NÃO implementado |
| Eleitor mediano dobrando o custo das reformas. A 6d o mostra e usa na previdência | §1 | quando as reformas tiverem custo por voto | PARCIAL |

A 4a trouxe integridade, valores por coorte, coesão, confiança, crime, censura e guerra civil: `docs/pesquisa/equacoes/instituicoes-4a.md`. Desde a 4c, os valores (SEC, EVI) movem a viabilidade e a difusão das ideologias. A 6a trouxe a escola das meninas e reviu o retorno da confiança: `eras-6a.md`. A 6d trouxe moradia, idosos, nativismo, internet, a armadilha da baixa fecundidade e o custo do populismo: `moderna-6d.md`.

## Doc 9 A4, A6 e C3 — o que a Fase 4 deixou

| Item | Vai para | Situação |
|---|---|---|
| Valor-trabalho por bem, razão $P/V$ e índices de Beer (doc 8). As 4 fases e as 2 saídas entraram na 8a | quando houver mais de um produto | NÃO implementado |

A 4c trouxe ideologias, habilidades, IA ideológica e o modo `PLAN`: `docs/pesquisa/equacoes/ideologias-a4.md` e `docs/specs/skills.md`.

## Grupos de interesse

| Item | Vai para | Situação |
|---|---|---|
| **Gente e influência dos grupos de interesse:** quanta gente há em cada grupo, como isso vira influência e como as pessoas passam de um grupo a outro | quando chegar o deep search (doc 10). O prompt está em `docs/pesquisa/prompt-grupos.md` | NÃO implementado |

O que já se sabe (dez. 2026):

- A porcentagem da tela é **influência**, e não gente. O título diz só "peso". Ela sai em linha reta das fatias do PIB (`weigh`, em `groups.ts`), e por isso, no fim da partida de 1950, a elite agrária marca 0% em 26 de 38 países, e a Igreja, em 36 de 38.
- Nenhum país fica sem uma classe: o lugar de quem sai é ocupado por outros. O motor ainda não tem isso.
- O doc 2 §2 (Olson) manda pesar a organização: grupo pequeno se organiza melhor. Com a raiz quadrada do peso atual, as linhas com 0% caem de 23% para perto de 2%. A Igreja ainda pede um piso pelos fiéis.
- A mobilidade entre 4 classes de renda já roda (`systems/classes.ts`, doc 9 §A3, em `classes-a3.md`; o doc 1 traz a mesma cadeia de Markov), e nenhuma tela mostra.
- Falta fonte para o tamanho de cada grupo, a elite que foge, quem ocupa o lugar dela e a passagem entre grupos.
- Rever junto: a conformidade acalma também as minorias (GER), com menos revoltas regionais e guerras civis nos primeiros 50 anos de 1771. O Gemini testou deixá-las de fora, e o D1 piorou (`docs/correcao6.md`).

## Doc 9 B1 — Bancos centrais

| Item | Vai para | Situação |
|---|---|---|
| Bancos centrais em 1913. O D1 já cobra o marco e ele passa, mas esse indicador sozinho fica na faixa em cerca de 70% das sementes, com erros para os dois lados: são só ~13 soberanos | quando houver mais soberanos em 1913 | PARCIAL |

## Doc 9 A5 — Guerra

A 5b trouxe guerra, paz, indenizações, fronteiras, secessão, anexação e a troca de país do jogador: `docs/pesquisa/equacoes/guerra-a5.md`.

## Doc 4 — Geopolítica

A 5a trouxe comércio bilateral, crédito das colônias, pactos, sanções, operações secretas, propaganda, portos fechados e migração internacional: `docs/pesquisa/equacoes/geopolitica-doc4.md` e `docs/specs/ia-completa.md`.

## Doc 6 e doc 9 B4 — Hegemonia e colônias

| Item | Vai para | Situação |
|---|---|---|
| Alavancas modernas do hegêmona: petrodólar, refino de minerais, patentes, arbitragem, sanção financeira | Fase 8c | NÃO implementado |

A 5c trouxe tributo, Domínio, colonização, protetorados, independências, as 3 rotas da abolição, a revolta escrava, o ciclo de Arrighi e a colônia jogável: `docs/pesquisa/equacoes/colonias-b4.md` e `hegemonia-doc6.md`.

## O que a Fase 6 deixou

| Item | Vai para | Situação |
|---|---|---|
| Sobra do caixa do Tesouro entrando na demanda, da Era 3 em diante (`shortcut:` em `state.ts`). Estava no plano da 6b | a decidir | NÃO implementado |
| Cadeiras por distrito, desproporção, partidos que se movem por regra e cadeia do decreto à execução (doc 2) | quando houver parlamento com cadeiras | NÃO implementado |
| Imposto comum que encolhe com a renda do petróleo, 0,20 a 0,30 p.p. por ponto (doc 4). Hoje a IA baixa imposto só porque o orçamento fecha | quando houver um caso em que isso mude a decisão | NÃO implementado |
| Minerais críticos, água compartilhada e refino (doc 4 e doc 6). Água sem reter rio e sem guerra (decisão de 27/12/2026) | Fase 8c | NÃO implementado |
| Cascatas da policrise com canais próprios (doc 5 §4). A 6d avisa e pesa em Ψ | quando o aviso não bastar | PARCIAL |
| Estado mínimo e Corredor Estreito (doc 7), com o marco de legado | Fase 8b | NÃO implementado |

A 6d trouxe petróleo, modelos do C3, eleições, 11 crises, policrise e legado: `docs/pesquisa/equacoes/moderna-6d.md`.

## O que a Fase 7 deixou

O cenário de 1950 entrou inteiro: `docs/pesquisa/equacoes/mundo1950.md`. Nada dele ficou para depois.

| Item | Vai para | Situação |
|---|---|---|
| A IA renegociar a dívida ou pedir ao FMI antes da crise. Hoje só o jogador se adianta | quando a IA precisar disso | NÃO implementado |

## O que o menu novo deixou (dez. 2026)

A arquitetura está pronta: `src/ui/lang/` tem um arquivo por idioma, com o tipo `Dict` tirado do português, e `src/ui/settings.ts` guarda as opções por cima de um padrão.

| Item | Vai para | Situação |
|---|---|---|
| Outros idiomas. Faltam tirar os textos de `src/ui/text.ts`, dos painéis, das mensagens de `src/engine/unlock.ts` e o `pt-BR` fixo de `fmt`. Os nomes de regime são dados do save (`c.regime`): a tradução deles fica na tela, e não no motor. Depois, o seletor em Opções | quando houver o segundo idioma | PARCIAL |
| Música e volume: um campo em `Settings` e o controle em Opções | quando houver música | NÃO implementado |

## O que a 8a deixou

Da transição socialista ficou só o que pede mais de um produto (doc 9 A4, acima), e o caminho comunal. A IA compra habilidades da Era 1 em diante e aprende com as crises da Era 3 em diante: antes disso, as duas coisas mudavam as revoluções e os bancos do século XIX.

| Item | Vai para | Situação |
|---|---|---|
| **Caminho comunal (Canudos):** terra e trabalho em comum sem passar por indústria nem Estado forte, como Canudos, as coletividades da Espanha de 1936 e o kibutz. A transição da 8a é a de um país industrial. O doc 8 não cobre isto | quando o usuário trouxer os textos (Facó ou Moniz, e Leval). Falta saber quanta gente, o que era comum, como dividiam o trabalho, como trocavam com os vizinhos e por que acabou | NÃO implementado |

## Isenções do D1

Nenhuma, desde a 6b, nos dois cenários. A regra é no máximo 2 indicadores fora entre os 10, em todos os marcos (`src/engine/d1.ts`); o 1950 responde pelos de 1950 em diante. A área colonial tem trava própria no simulador: com ela sempre fora, a regra dos 2 ainda passaria.
