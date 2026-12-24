# Equações — colônias, escravidão, independência e protetorados (Fase 5c)

Doc 9 §B4. Imagens em `docs/game-politica/media/doc9/`. Onde a fonte não dá número, a linha diz **design (Politia)**.

Código em `src/engine/systems/`: `colonies.ts` (desejo de independência, revoltas, abolição e ordens), `territory.ts` (colonizar, subjugar, emancipar), `state.ts` (tributo e custo do império) e `war.ts` (guerra colonial e de independência). As decisões da IA estão em `docs/specs/ia-completa.md`, regras 19 a 21.

## Quatro estados que se excluem

| Estado | `metropole` | `pol` | `col` |
|---|---|---|---|
| Soberano | −1 | sim | — |
| Dependência: colônia ou protetorado (`colonyType` nulo) | id da metrópole | — | sim |
| Fronteira sem Estado | −1 | — | — |
| Extinto | −1 | — | — |

O jogador governa um soberano ou uma dependência (`playable`). Um país só muda de estado na fase 5 do tick ou numa ordem do jogador: no meio do mês o motor trabalha com listas de soberanos já feitas.

## As contas do império (image241)

$$NetEmp_m = \sum_{c \in Col(m)} \big(Trib_{c \to m} + \tau_{alf,m}\,Com_{m,c} - Def_{m \to c} - Adm_{m \to c}\big)$$

A parcela da alfândega já está na receita comum da metrópole e não é somada de novo. `netEmpire` mostra o resto.

**Tributo (design):** $Trib = \tau\,Y_c\,(1 + 0{,}25\,s_{forced})\,(1 - 0{,}45\,\text{agitação})$, metade disso sob Domínio, e zero em revolta. A partida é 0,25% do PIB da colônia no povoamento, 1% na plantation e na extrativa, e 0,75% no entreposto e no protetorado. O jogador vai até 4%, e a IA, até 2%.

**O tributo não passa pelo Tesouro da colônia.** Ele arrecada 4% do PIB. Com o tributo como gasto dele, cada colônia dava 22 calotes em 100 anos, contra 3,5 sem ele. A metrópole cobra direto do povo, e a transferência entra na conta corrente dos dois lados, como uma indenização. No mundo soma zero.

**Defesa e administração (design):** $\big[(0{,}0035 + 0{,}008\,Indep + 0{,}006\,\text{agitação})\,Y_c + a\,Pop_c\big] \cdot k$, com $a$ = US\$ 1,8 por pessoa, ou 4,3 na extrativa e no protetorado, e $k$ = 0,45 no entreposto e 0,30 sob Domínio.

Quem lê o quê:

- Caixa, dívida e o orçamento que a IA equilibra contam o tributo e o custo.
- A demanda, a revolta fiscal e o indicador `tax` do D1 não contam (`domesticBudget`): o tributo não sai do bolso de quem mora na metrópole, e a guarnição gasta do outro lado do mar.
- O grande capital ganha $\text{clip}(0{,}03\,NetEmp;\ \pm 0{,}06)$ de lealdade. Prejuízo acima de 0,3% do PIB conta para a quebra da companhia.

**Indústria (design):** sem Domínio, a colônia industrializa a 25% do ritmo e não sai da Era 0 (âncora: as leis inglesas do ferro e da lã, o alvará português de 1785).

## Desejo de independência (image230)

$$\Delta Indep = 0{,}06\,\max(0, \Delta\tau)(1 - RepImp) + 0{,}08\,ChoqueMet + 0{,}05\,S_{c,Nac} + 0{,}04\,\min\!\Big(1;\ \frac{Y_c}{Y_m}\Big) + 0{,}05\,Contágio$$

Os pesos são do doc. A imagem está cortada no fim. O que segue é design:

- $ChoqueMet = 0{,}45\,\mathbb{I}(\text{guerra}) + 0{,}45\,WW + 0{,}35\,\mathbb{I}(\Psi > 0{,}65) + 0{,}50\,\mathbb{I}(\text{revolução})$.
- $S_{c,Nac} = (0{,}45\,Lit + 0{,}25\,Urb + 0{,}25\,Wave + 0{,}35\,\text{agitação}) \cdot k$, com $k$ = 1 no povoamento, 0,80 no protetorado e 0,55 nas demais.
- $Y_c/Y_m$ para em 1. Sem o teto, as colônias de povoamento, que às vezes passam a metrópole, rompiam quase todas até 1797.
- **Acomodação:** com a metrópole em paz, sem tributo novo e com agitação abaixo de 0,1, $-0{,}018\,RepImp$.
- **Contágio:** +0,45 a cada colônia que se liberta no mesmo continente ou da mesma metrópole. Cai 15% ao ano.
- **Representação de partida:** 0,6 · Leg no povoamento, 0,05 + 0,2 · Leg nas demais. Sai do que o mundo já tem, sem sorteio.

**Domínio (image233 e image237):** corta 70% da alta e metade do tributo.

**Colapso da metrópole (image232):** com $Indep \ge 0{,}35$, +0,35 de uma vez, no máximo uma vez a cada 60 meses. Dispara em revolução, golpe, governante removido de fora, capital ocupada ou metrópole anexada.

**Ruptura (image229 e image234):** $Indep \ge 0{,}70$, sem Domínio, e uma destas condições:

- povoamento com $RepImp < 0{,}30$;
- qualquer tipo, nos 60 meses depois de um colapso da metrópole.

O doc só liga a deriva fiscal ao povoamento. As outras se soltam pelo colapso da metrópole ou pela revolta escrava. O jogador que governa a colônia pode declarar com 0,50, e nunca é forçado.

## Guerra de independência

A colônia ataca, mas luta em casa: o palco é sempre ela, e só ela pode ser ocupada. A revolta é assunto interno e não chama os aliados da metrópole. Um rival marítimo dela pode entrar do lado dos rebeldes (modelo França, 1778), com 15% de chance por ano.

| Regra (design) | Por quê |
|---|---|
| A colônia já começa com conscrição | a milícia é o povo em armas |
| A metrópole manda metade do seu poder, ou 35% nos 60 meses depois de um colapso | o resto guarda a casa. Com o poder inteiro, nenhuma colônia vencia antes de 1830 |
| A colônia gasta no máximo 8% do PIB | pelo teto da levée, 2 anos de guerra deixavam 80% do PIB em dívida sobre uma receita de 4% |
| O calote automático espera a paz | — |
| O aperto do Tesouro colonial não encerra a guerra | a colônia passa de 30% da receita em juros em meses. Contando com ele, metade das revoltas acabava num compromisso forçado, e o povoamento vencia só 19% |

| Paz | Preço | Quem pede | Termos |
|---|---|---|---|
| Compromisso | 0 | os dois | povoamento vira Domínio; nas demais, Indep volta a 0,35 |
| Submissão | 30 | metrópole | Indep 0,25, agitação 0, tributo +0,5 p.p. |
| Independência | 35 | colônia | Estado soberano; a metrópole entra na janela de derrota |

Em todo fim, a milícia vai para casa e a dívida cai até os juros caberem em 40% da receita, a regra do gerador. Os títulos do governo rebelde que passam disso ninguém honra.

## O país que nasce

- Povo, produto e contas externas não mudam.
- Povoamento vira república censitária (Leg ≥ 0,50, Lib ≥ 0,45). Nas demais, 35% nascem com uma casa real, e o resto, com um governo personalista. O protetorado recupera o arquétipo e a coroa que tinha.
- O nacionalismo disputa o poder desde o começo, e o liberalismo também, no povoamento ou com 35% de alfabetizados.
- Em paz: hostilidade −0,20 e acordo de comércio. Em guerra: hostilidade +0,30 e trégua de 60 meses.
- A colônia de povoamento guarda o tipo depois de livre: a terra aberta e a atração de imigrantes continuam.

## Expansão

**Colonizar uma fronteira:** 1,5 p.p. do PIB em dívida. Alcança por terra, pela vizinhança de uma colônia do próprio país, ou pelo mar com marinha ≥ 0,40. Sem a segunda regra, metade das fronteiras era inalcançável. O tipo sai da sede (B4): temperado com mortalidade ≤ 25 vira povoamento; aptidão ≥ 0,5 fora do temperado, plantation; metais ≥ 0,4 ou mortalidade ≥ 70, extrativa; o resto, entreposto. Enquanto a pressão abolicionista está abaixo de 0,45, a plantation nasce com 35% de trabalho forçado, e a extrativa, com 20%.

**Protetorado:** um reino agrário ou continental sem indústria nem democracia passa a dependência. Guarda povo, terra, contas externas, salário e mercado de trabalho próprios: por isso não vale o teto de povo das anexações, e a metrópole industrial não empobrece. Perde governo, diplomacia, leis em curso e tudo o que tinha prazo.

- **Pela guerra colonial:** exige da metrópole a Era 1, ou Império Marítimo com $C_{est}$ e conhecimento ≥ 0,45. A paz custa 50 pontos de placar, e na hora dela o reino ainda precisa estar sem indústria nem democracia: quem se industrializou no meio da guerra escapa do protetorado, e o vencedor impõe outra paz.
- **Sem guerra (Gallagher e Robinson):** com 2,2 vezes a força do alvo, e ele falido, em convulsão ou 5 vezes mais fraco. Aceita com chance de $0{,}3 + 0{,}1(\text{força} - 2{,}2) + 0{,}2\,\mathbb{I}(\text{falido}) - 0{,}2\,\mathbb{I}(\text{nacionalista})$, entre 0,15 e 0,70. Se resiste, há guerra.

**Colônia tomada na paz:** 40 pontos de placar, a mais próxima do vencedor. Indep +0,12.

**Metrópole anexada:** quem tem litoral herda as colônias, com o choque do colapso. Sem litoral, ou em revolta, elas se libertam.

## Escravidão e abolição

O trabalho forçado corta o retorno das máquinas em $1 - 0{,}45\,s_{forced}$. O que ele já tirou da escola e somou ao Gini está no mundo de 1771: libertar desfaz as duas coisas, e colonizar com trabalho forçado as repete.

**Pressão abolicionista (image221):** anda 6% ao ano rumo a

$$0{,}35\,\overline{Lib} + 0{,}25\,\overline{Lit} + 0{,}22\,\mathbb{I}(\text{Era} \ge 1) + 0{,}25\,\mathbb{I}(\text{hegêmona sem escravos}) + 0{,}15\,f_{\text{sem escravos}}$$

medida nas 6 maiores economias e nos industriais ($\overline{Lib}$ é a força do liberalismo). A partir de 0,45, quem já aboliu fecha parte do comércio a quem mantém a escravidão, e os intelectuais destes perdem 0,08 × pressão.

| Rota (doc 9) | Custo | Política |
|---|---|---|
| Indenizada (Grã-Bretanha, 1833) | 4 a 6% do PIB, e no mínimo 1% num império com poucos escravizados | EA −0,05, IE +0,10, GC +0,04 |
| Ventre livre (Brasil, Peru) | nenhum | EA −0,10, IE +0,04; o trabalho forçado cai 8% ao ano |
| Imediata (França 1848, EUA 1865) | nenhum | EA −0,60, IE +0,15, SIN +0,10; com mais de 12% do próprio povo escravizado (image225), 55% de chance de guerra civil; agitação +0,30 nas colônias |

Uma queda brusca de $\Delta s$ corta 10% × $\Delta s$ da safra do ano.

**Revolta escrava (modelo Haiti, image244 e image228):** numa colônia com $s_{forced} \ge 0{,}50$, com a onda revolucionária acima de 0,40, ou com pressão acima de 0,60 e guarnição fraca. A chance é de 4,5% por mês, ou 8% com a metrópole em guerra ou revolução. A escravidão acaba na hora, e começa a guerra de independência, ou a metrópole reconhece o país novo.

## Medido

300 sementes × 100 anos (6 lotes de 50, das sementes 1000, 2000, 3000, 5000, 7000 e 9000):

| Medida | Alvo | 5b | 5c |
|---|---|---|---|
| D1 por marco, pior lote | ≥ 80% | 82% | 80%, sem isenção: **sem folga** |
| Área colonial na faixa, 1771 / 1800 / 1820 / 1850 / 1870 | ≥ 60% | 0% em 1870 | 97 / 96 / 94 / 90 / 84% |
| Área colonial, mediana de um lote | dentro da faixa | 25,5% parada | 26 / 34 / 36 / 41 / 48% |
| Independências por rodada | 1–6 | 0 | 3,4, das quais 1,0 pela guerra |
| Guerras de independência vencidas: povoamento / outras | 25–60% / — | — | 32% / 13% |
| Fronteiras colonizadas / protetorados por rodada | 2–4 / 3–9 | 0 | 3,6 / 8,0 |
| Calotes por colônia em 100 anos | ≤ 4,5 | 3,5 | 3,1 |
| Partidas com 2 países industriais | ≥ 70% | 74% | 73% |
| Crise da Coroa por soberano em 50 anos | ≤ 1,55 | 1,51 | 1,47 |
| Crise bancária por país da Era 2 em 50 anos | 1,0–2,5 | 1,85–2,31 | 1,73–2,42 |
| Rodadas com 1789 | ≥ 25% | 62–72% | 59% |
| Guerras entre soberanos / extintos / secessões por rodada | — | 11,5 / 0,95 / 0,62 | 9,0 / 0,68 / 0,63 |
| Soma mundial de conta corrente, passivo externo e remessas | < $10^{-12}$ | $4\cdot10^{-15}$ | $4\cdot10^{-15}$ |
| Tick / save em 1871, na mesma máquina | < 1,2 ms / < 600 KB | 0,89 ms / 526 KB | 1,0 ms / 526 KB |

- **Abolições em 300 partidas:** 480 graduais, 359 indenizadas, 165 imediatas e 83 por revolta escrava.
- **Menos guerras e menos Estados extintos que na 5b:** parte dos reinos agrários que eram conquistados agora vira protetorado.
