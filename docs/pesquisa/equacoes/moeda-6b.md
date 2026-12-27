# Equações — Moeda e Estado modernos (Fase 6b)

Fontes: doc 1 (`macro-doc1.md`), doc 9 A2 e A1 (`mundo1950-c.md`, `fiscal-a1.md`) e doc 5 §2. Os docs dão a forma; o que não tem fonte é **design (Politia)**, calibrado para a tabela D1.1 até 2025 sem isenção. Código: `src/engine/economy/money.ts`, `economy/sfc.ts`, `systems/state.ts` e as regras 23 e 24 em `systems/ai.ts`.

Quem usa metal e não paga guerra com emissão não sente nada disto. O mundo de 1771 é idêntico ao da 5c.

## Símbolos

| Símbolo | Significado | No código |
|---|---|---|
| $\pi$, $\bar\pi$ | Inflação ao ano e a média de ~5 anos | `mon.pi`, `mon.trend` |
| $\theta_{CB}$ | Credibilidade da moeda, 0–1 | `mon.cred` |
| $u$, $u^*$ | Desemprego urbano e o de equilíbrio | `sfc.u`, `mon.nairu` |
| $\hat y$ | Hiato do produto | `sfc.gap` |
| $q$ | Câmbio real; 1 = equilíbrio, acima = moeda cara | `mon.reer` |
| $pfx$ | Prêmio do câmbio paralelo | `mon.pfx` |
| $\alpha_{FX}$ | Parte da dívida em moeda estrangeira | `mon.fx` |
| $Inf$ | Parte da economia que não emite nota | `mon.informal` |
| $R$ | Agitação social | `mon.unrest` |
| $F$ | Líder técnico do mundo | `global.front` |

## Preços

Por trimestre, com papel-moeda, Bretton Woods, câmbio flutuante, ou metal com a impressora ligada:

$$\pi \mathrel{+}= (1-\iota)(\pi^e - \pi) + \tfrac14\Big(0{,}5\,k\,\hat y - 0{,}15\,(u-u^*) + 1{,}2\,\tfrac{Emi}{100} - 0{,}35\,r_2\Big), \qquad \pi^e = \theta\cdot 2\% + (1-\theta)\,\pi$$

- $k = 1{,}6$ e $\iota$ ganha 0,12 quando $\bar\pi > 5\%$: os preços passam a se imitar (doc 1, troca de regime).
- $\iota$ (ao ano, elevado a ¼): $0{,}8 - 0{,}45\,\theta_{CB}$ no papel e no flutuante, 0,45 em Bretton Woods, 0,5 no metal em guerra.
- $\theta = \theta_{CB}$; em Bretton Woods, $\max(0{,}75;\ \theta_{CB})$: a âncora empresta a dela.
- $Emi$: metade do esforço de guerra pago com emissão, metade do déficit de quem não tem crédito, e o que passa de 3% do PIB no déficit de um banco submisso × $0{,}35\,(1 - 1{,}4\,\theta_{CB})^+$.
- $u^*$ segue $u$: 4% por trimestre para cima, 1,2% para baixo (histerese).

No metal, $\pi$ só acompanha a safra e o ciclo, e nenhuma conta a lê.

**Credibilidade.** Meta $0{,}32 + 0{,}35\,Aut + 0{,}28\,IQ + 0{,}1\,Flut - 5\,(\bar\pi - 3\%)^+$. Perde 7% da distância por trimestre e ganha 2%.

**Juro básico.** Só no papel e no flutuante. $r_2$ é o aperto $i - \pi^e - 2\%$, entre −8 e +12 p.p., depois do atraso de Erlang-2 com média de 5 trimestres. Soma-se ao juro das empresas. Com o juro parado e a inflação subindo, o aperto vira estímulo e os preços disparam. A regra de Taylor, $i = 2\% + \pi^e + 0{,}6\,(\pi - 2\%) + 0{,}5\,\hat y$, é o juro do **banco autônomo**, que decide sozinho, e a referência da IA.

**Câmbio.** Equilíbrio livre $1 + 0{,}012\,CA + 1{,}2\,r_2$. O flutuante anda 15% do caminho por trimestre; o papel, 8% mais 40% da diferença de inflação; o fixo só encarece com a inflação. Queda de $x$% soma $0{,}22x$ aos preços e $\alpha_{FX}\,x$ à dívida. No comércio, $-0{,}3\,(q-1)$.

**Dívida.** A inflação inesperada a corrói: $D \mathrel{\times}= 1 - \tfrac14(1-\alpha_{FX})(\pi - \pi^e)$. Olivera–Tanzi: receita × $(1 + \pi - 2\%)^{-1/2}$.

## Regimes

| Regime | Como entra | Juro |
|---|---|---|
| Papel-moeda (`FIAT`) | decreto na Era 3 com banco central; largar o ouro da Era 3 em diante | do governo ou do banco |
| Bretton Woods (`BW`) | nasce 2 anos depois da conferência, ancorado no hegêmona ou na maior economia com banco central; adesão por decreto | da âncora; −1 p.p. de risco |
| Flutuante (`FLOAT`) | decreto com bancos > 0,35 e capacidade > 0,40 | do governo ou do banco |

Bretton Woods acaba quando a inflação média da âncora passa de 5% ou o líder técnico passa de 5,05 (capital solto). Não há data no código.

## Estado moderno

| Imposto | Base | $\chi$ | $\gamma$ | Pico de Laffer (avançado / emergente) |
|---|---|---|---|---|
| Renda acima de 15% | cidade × formal | 0,65 | 1,8 | 63 / 38 |
| Folha | 0,5 × fora do campo × formal | 0,40 | 1,4 | 48 / 30 |
| Lucro | 0,2 × indústria e comércio × formal | 0,50 | 1,3 | 44 / 32 |
| Valor da terra | 0,8 urb + 0,3 campo | 0,20 | 1,2 | 10 / 8 |
| Fortunas | 2 × Gini | 0,85 | 0,6 | 4 / 2,5 |
| IVA | 0,5 × formal | 0,45 | 1,6 | 34 / 26 |

O fator de Laffer é $1 - \tau/(2\tau^*)$. Até 15% o imposto de renda é o da 3c, conta por conta. Acima disso exige Era 3, informalidade abaixo de 50% e alfabetização acima de 50%.

- **Transferências e seguro:** propensão a consumir 0,8. **Multiplicador**, da Era 3 em diante, sobre o déficit fora do costume: 1, +0,5 na recessão, −0,4 no aquecimento, menos com dívida acima de 60% e economia aberta.
- **Obras e gente:** Erlang-2 com 12 e 28 trimestres, contra a norma da época.
- **Informalidade:** meta $0{,}56 - 0{,}34\,IQ - 0{,}2\,Conf - 0{,}16\,\ln y + 0{,}2\,folha + 0{,}004\,(min - 50)^+ - 0{,}16\,fisc$.
- **Trabalho:** proteção, seguro e mínimo acima de 55% seguram desemprego; quem protege contrata menos.
- **Demanda normal:** anda 6% por trimestre, e até 15% com o mundo moderno. Sem isso o Estado, crescendo por décadas, segurava o hiato no teto de 8% e quebrava os bancos.
- **Capacidade do Estado:** o modelo de Estado moderno se copia (Meyer). A meta fecha até 35% da distância até 0,55, na medida da modernidade do mundo. Sem isso as ex-colônias arrecadavam 3% do PIB e davam calote a cada 3 anos.
- **Bancos depois da conferência:** a crise pede 15 p.p. de crédito acima da tendência, ou 6 com o produto caindo (eram 10 e 2).

## Ψ da Era 3 em diante

O aperto do Estado soma $0{,}25\,R + 0{,}4\,\min(0{,}3;\ \bar\pi - 4\%)$, e a desconfiança, $0{,}5\,Pol + 0{,}5\,R + 0{,}8\,(\bar\pi - 4\%)$.

$$R^* = 2\,(u - 8\%)^+ + 1{,}2\,(\pi - 8\%)^+ + 4\,(-\hat y - 1\%)^+ + 1{,}2\,(Gini - 0{,}42)^+ - 0{,}012\,(Transf + Energia)$$

## O mundo se equilibra sozinho

A parte industrial do mundo em 1950 ia de 7% a 55% conforme a semente, e o PIB ia junto. Dois ajustes, só com $F \ge 3$:

- **Capital à procura de mercado** (design; Hobson): o ritmo e o retorno das máquinas de quem se industrializa depois são multiplicados por $\text{clip}_{[0{,}4;\ 3]}\big((0{,}11 + 0{,}17\,(F-3))/Ind\big)$, com $Ind$ = parte da população em países da Era 2 em diante (`global.indus`).
- **Trinta gloriosos:** da conferência até $F \approx 5{,}3$, a difusão básica ganha +0,33 no fator de mundo (era 0,4 até a 8a). De $F = 4{,}7$ em diante a decolagem tardia perde até 90% do impulso (Rodrik: desindustrialização precoce).

No lote mais difícil (4000 a 4049), 1950 foi de 68% das sementes aprovadas, com o motor da 6a, para 84%.

## IA

**Regra 23, orçamento.** Parte do gasto, e não do imposto: meta total $ritmo\,(7 + 20{,}5\,rico)\,família$, em % do PIB, com 17% para escola, 20% para saúde, 38% para transferências e 25% para serviços. Depois sobe o imposto que mais rende por ponto de incômodo. Aceita déficit de 2,2% com dívida abaixo de 45%, 1,2% até 80%, zero até 110% e superávit acima disso. Com o imposto no limite, corta o maior gasto.

**Regra 24, moeda.** Taylor (menos 2 p.p. no populismo); adere a Bretton Woods com 35% por ano; autonomia do banco com 6% a 14% por ano da Era 5 em diante; flutua com 15% por ano depois do fim do acordo.
