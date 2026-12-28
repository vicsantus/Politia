# Equações — Transição socialista, COMECON e lições da IA (Fase 8a)

Fontes: doc 8 (`socialismo-doc8.md`), doc 9 C1 e C3. O doc 8 dá os limiares e os choques históricos; os **ritmos** quase nunca. O que não tem fonte está marcado como **design (Politia)**. Código: `economy/planned.ts` (fases e medidas), `economy/plan.ts` (o núcleo da fase 2, da 4c), `systems/ways.ts` (passos), `systems/comecon.ts`, `systems/aiWay.ts` e `systems/lessons.ts`.

Estado: `econ.way`, `null` fora do caminho. Da fase 2 em diante `econ.plan` existe, menos na autogestão.

## Passos

O decreto só trava pelo que está na segunda coluna. O resto é **prontidão**: promulgar sem ela é um salto.

| Passo | Trava | Prontidão |
|---|---|---|
| 0 → 1 `nationalize` | Era 3, $C_{est} > 0{,}35$, cadastro > 0,30 | — |
| 1 → 2 `centralPlanning` | fase 1 | alturas ≥ 0,75; tesoura < 3; técnicos ≥ 0,60 |
| 2 → 3 `labourVouchers` | no caminho, sem saída aberta | pisos em 100%; EROI ≥ 7; rede ≥ 0,70; nomenklatura < 0,40 |
| 3 → 4 `abolishMoney` | idem | saturação ≥ 1; Era 6; conselhos em vigor |

**Salto (Comunismo de Guerra).** A indústria perde $\min(0{,}6;\ 0{,}1 + 0{,}5\,\frac{\text{faltam}}{\text{total}})$ na hora, e abre a carta `warCommunism`. Quem pula fases responde pelas condições de todas. Por 36 meses a mesma falta não abre `planRetreat`.

**Família.** Fora de socialismo, leninismo e anarquismo, os quatro passos têm atrito (`agencyOf`): prazo e perdas 50% maiores, confiança −0,04 e integridade −0,03.

**Regressão** (janeiro): fase 3 com EROI < 5 ou pisos < 85%; fase 4 com saturação < 0,85 ou sem conselhos.

## Fase 1

Na ruptura saem de 32% a 52% dos técnicos ($T = \text{clip}(0{,}5 + 0{,}15\,L_{IE};\ 0{,}48;\ 0{,}68)$; doc: 30 a 50%), 35% das reservas e 15% do capital mercantil. O privilégio cai 0,40.

| O quê | Por ano |
|---|---|
| Alturas de comando | $+0{,}12\,C_{est}(0{,}5+0{,}5K)(0{,}5+0{,}5T)(1+0{,}4q)$, metade com o grande capital sabotando. Leva perto de 5 anos |
| Técnicos | $+0{,}012 + 0{,}03\,\text{clip}(esc/4)\,Lit$. Abaixo de 0,80, a fábrica perde $0{,}3\,(0{,}8 - T)$ |
| Tesoura $\tau$ | anda 48% rumo a $1 + 2{,}5\,q\,(1 - 0{,}3\,\theta)$, com $q$ a cota do campo |

A cota $q$ paga até 25% mais investimento na fábrica. De $\tau = 1{,}8$ em diante o campo guarda parte da safra, 18% em $\tau = 3$, que é a crise de 1923 (`scissors`).

## Fase 2: escassez

$$S = \big(0{,}35 \cdot 2^{-4N} + R + 0{,}25\max(0;\ 0{,}8 - T)\big)(1 - m)$$

$N$ é a rede do plano: cada quarto dela é uma rodada a mais de cálculo, e corta o erro à metade ($E^{(k)} = A^k E^{(0)}$). $R$ é a capacidade que a fábrica esconde (catraca), com meta $(0{,}05 + 0{,}25\,nom\,(1 - 0{,}6N))$, metade com conselhos. $m$ é a parte vendida a preço livre.

**Neutra na partida.** O produto da fábrica é $1 - \text{clip}(0{,}6\,(S - S_0);\ -0{,}09;\ 0{,}4)$, com $S_0$ a escassez do dia em que o plano começou, tirada da própria fórmula. Por isso 1950 e os saves antigos não saltam. O câmbio paralelo segue $0{,}8\,S/S_0$.

| O quê | Por ano |
|---|---|
| Rede | $+0{,}035\,\frac{g}{2}\,(0{,}5+0{,}5Lit)(1 - 0{,}65\,nom) - 0{,}01N$: a nomenklatura a segura (OGAS) |
| Nomenklatura | $+0{,}02\,Part\,(1-Lib) - 0{,}01\,IQ$; com conselhos, $-0{,}02 - 0{,}02\,IQ$ |
| Dinheiro represado $M$ | $+0{,}05\max(0;\ S - 0{,}1) - 0{,}04M$. Largar o plano solta $1{,}2M$ de inflação (URSS, 1988 a 1991) |

Com a rede e sem uma nomenklatura forte, a técnica nova se espalha até 0,15 mais rápido na capacidade de absorver.

## Medidas no lugar do PIB

- **Pisos (DLS):** o pior entre renda ($y/7.500$), vida ($e_0/68$), leitura ($Lit/0{,}85$), moradia ($(1-aperto)/0{,}55$) e prateleiras ($(1-S)/0{,}85$). $y$ já desconta metade da escassez.
- **EROI:** $3 + 3\,carvão + 2\,\text{clip}(renda/10) + 1{,}5\,bloco + 2\,\text{clip}(energia/2) + 3{,}5\,(0{,}5+0{,}5\,inst)_{Era\,6} - 2{,}5\,sede\,(p-1)$. Em 1973, um terço dos planificados passa de 7 sem gastar com energia.
- **Saturação:** $\frac{y}{30.000}\,(0{,}7+0{,}3N)$, e 30% menor com os pisos descobertos.
- **Tempo livre** (fase 4): $40\,(1 - 1/\max(1;\ Sat\,(1+0{,}4\,inst)\,EROI/7))$ horas por semana, até 32.

O motor segue medindo o produto por baixo: comércio, guerra e D1 leem esse número.

## Fases 3 e 4

Impostos, transferências, seguro-desemprego, fiscalização digital e salário mínimo vão a zero e ficam guardados: voltam com o dinheiro. O Estado vive do excedente das estatais (45 a 60% do produto), que são as deduções do trabalho. A dívida na própria moeda some, ao preço de credibilidade −0,25; se o dinheiro voltar antes de 10 anos, o crédito volta racionado. Gini de partida −0,16 e −0,20; a pressão das massas cai até 30%; a moradia é gratuita. A produtividade ganha $0{,}4\% + 1{,}4\%N$ ao ano com conselhos, e perde até 0,8% sem eles.

### Orçamento do trabalho (28/12/2026)

Até a v19, abolir o dinheiro tirava os impostos e deixava os gastos: o investimento do plano engolia o que os impostos pagavam, e nascia um déficit de 16% do produto, com dívida, crédito cortado e soldo atrasado. Agora a conta é uma repartição do trabalho, e fecha por identidade.

$$100 = \text{consumo} + \text{serviços} + \text{investimento}, \qquad \text{investimento} = \max(0;\ \text{deduções} - \text{serviços})$$

- **Deduções:** o excedente das estatais sem imposto nenhum (45 a 60% do produto), mais o tributo das colônias e a renda do petróleo.
- **Investimento:** alimenta o capital do plano no lugar dos 32% fixos. Exército de 4% ou de 14% muda o ritmo da fábrica. O capital nunca cai abaixo de 10% do de entrada, porque a CES não aceita zero.
- **Aperto:** o que os serviços pedem além das deduções soma direto na escassez $S$.
- **Dívida de fora:** paga juros e 5% do que resta por ano, em exportações. Dívida nova não existe: o custo avulso de crise ou decreto sai do capital do plano.
- **Preços:** inflação zero, e o câmbio paralelo segue a cobertura dos pisos. `quarterMoney` sai antes da conta que faria a dívida crescer por inflação abaixo da esperada.
- **Demanda:** na conta de paz, receita e gasto são o mesmo número, também em guerra. Igualar só o total criava uma recessão de 12% numa guerra de 20% do produto.
- **Troca sem salto:** `keepGap` segura o hiato ao abolir e ao trazer o dinheiro de volta. Antes, o produto ia a +8% e depois a −12%. Vale também ao abrir uma saída (`takeExit`): o preço duplo derrubava o hiato em 9 p.p. no primeiro ano, sem recessão nenhuma por trás. `leaveWay` não precisa: ali o hiato já não saltava.
- **Não abrem:** crise fiscal da Coroa, espiral da dívida de guerra, revolta fiscal, bimetalismo, espiral informal e rebelião dos credores. A parada súbita abre, porque lá fora se paga em moeda. As opções das outras cartas não religam imposto, transferência nem inflação.
- **Guerra:** custa o esforço inteiro em trabalho. Não há imposto de guerra, título nem emissão.

## Saídas

| | Autogestão | Preço duplo |
|---|---|---|
| Plano | acaba | segue, com a parte livre $m$ de 15% a 75% |
| Cresce | +1,2% ao ano, caindo a −0,6% | $+1{,}2\%\,m$ no plano e nos ofícios |
| Custo | depois de 5 a 15 anos: desemprego até +8 p.p., salário puxando preços, importação +1,2% do PIB | corrupção $\propto m(1-m)$, inflação $+8\%\,m$, Gini que volta |
| Fim | crise externa ou inflação | em $m \ge 0{,}75$, capitalismo de Estado |

## COMECON

Um planificado da Era 4 pode fundá-lo depois da conferência, se houver outro; em 1950 já existe. Entre membros: comércio +0,45 em log, metade da sede de petróleo e energia em comum. Não se mistura com o FMI. O empréstimo é de 2,5% do PIB por ano durante 3 anos, pago pelo líder (as contas do mundo seguem somando zero). Quando o líder cai ou larga o plano, cada membro perde $0{,}35 \times$ a parte do seu comércio feita no bloco (Cuba, 1990 a 1993: −35%).

## O que a IA aprende (regra 29)

Uma decisão espera 5 anos. A nota é

$$\text{clip}\big(5\,(\Delta y_{depois} - \Delta y_{antes}) - 2\,\Delta\Psi;\ -1;\ 1\big)$$

com $y$ o log da renda sem safra nem ciclo (`incomeBase`), **do próprio país**. A régua é o ritmo dos 5 anos anteriores. Uma taxa fixa por era foi testada e descartada: sem decisão nenhuma, dava nota positiva em 9% dos casos antes de 1870 e em 85% de 1946 a 1975; com a própria régua, de 44 a 56% em todas as épocas. A nota perde 8% ao ano. Nas crises, só vale da Era 3 em diante. `lessons.ts` só recebe o país, nunca o mundo.
