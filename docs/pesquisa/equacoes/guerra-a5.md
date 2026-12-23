# Equações — guerra, fronteiras, secessão e Estado sucessor (Fase 5b)

Doc 9 §A5 (poder de combate, desgaste, paz), doc 4 §1 e §5 (terreno, alianças, vizinhos) e doc 3 §2 (secessão). Imagens em `docs/game-politica/media/doc9/`. Onde a fonte não dá número, a linha diz **design (Politia)**.

Código em `src/engine/systems/`: `war.ts` (guerra e paz), `territory.ts` (fronteiras) e `state.ts` (tropas e gasto). As crises estão em `crises-era0.md`, a queda do governante em `lideres-a6.md` e as decisões da IA em `docs/specs/ia-completa.md`.

As guerras coloniais, de independência e de coalizão vieram na 5c: `colonias-b4.md` e `hegemonia-doc6.md`. Ficam de fora armas nucleares e guerras por procuração (Fase 6).

## Como funciona

Não há batalhas nem unidades no mapa. A cada mês, cada lado soma o seu poder, e o placar $WS \in [-100, +100]$ anda para quem tem mais. O placar decide quantas províncias estão ocupadas e que paz o perdedor aceita. O mapa político só muda quando a paz é assinada.

`Country.mil.ws` guarda o placar da pior guerra do país, visto por ele, e é `null` em paz. Quem muda `World.war` chama `syncWarState`.

## Doutrinas

| Doutrina | Entra com | Mobilização máxima, fração do povo | Gasto máximo, % do PIB |
|---|---|---|---|
| Profissional | partida | $0{,}006 + 0{,}016\,\text{clip}(C_{\text{est}} + 0{,}04\,\text{exército})$ | $8 + 10\,\text{clip}(C_{\text{est}} + 0{,}4\,\Phi)$ |
| Levée en masse | conscrição; ou nacionalismo ≥ 15%; ou $C_{\text{est}}$ ≥ 0,35 perdendo por 25 ou mais | $0{,}02 + 0{,}04\,\text{clip}(0{,}5\,C_{\text{est}} + 0{,}5\,\text{conscrição} + 0{,}4\,\text{Nac})$ | $15 + 15\,\text{clip}(C_{\text{est}} + 0{,}3\,\theta)$ |
| Guerra total | Era 2, θ ≥ 0,30 e $C_{\text{est}}$ ≥ 0,55 | $0{,}06 + 0{,}08\,\text{clip}((y - 2000)/3500)$ | $35 + 41\,\text{clip}((y - 2500)/6000)$ |

- Uma doutrina nova não volta atrás.
- shortcut: o doc pede a Era 3 de Perez para a guerra total, e o motor para na Era 2. A trava sobe na Fase 6.
- Sem conscrição, a guerra só leva a mobilização a 45% do teto. O cansaço acima de 0,5 tira até 20% da meta.
- A conscrição é um decreto. Pede nacionalismo ≥ 15%, ou guerra com $C_{\text{est}}$ ≥ 0,35. O número da capacidade está cortado na imagem (design).

## Poder de combate (image112, image115, image125)

$$P = \Lambda(d) \cdot Q \cdot T \cdot E^{a}\,(K^{b}\,G)^{1-a}\,(1 - 0{,}5\,WW), \qquad K = 0{,}5 + 3\theta + 0{,}5\,\text{canais}$$

| Doutrina | $Q$ (tropa) | $T$ (técnica) | $a$ | $b$ |
|---|---|---|---|---|
| Profissional (image112) | $0{,}7 + 0{,}4\,C_{\text{est}} + 0{,}3\,T_{\text{mil}}$ | $1 + 1{,}2\theta + 0{,}4\,U$ | 0,65 | 0 |
| Levée (image115, cortada) | $0{,}8 + 0{,}4\,C_{\text{est}} + 0{,}25\,T_{\text{mil}} + 0{,}25\,\text{Nac}$ | $1 + 1{,}8\theta + 0{,}5\,U$ | 0,52 | 0,5 |
| Total (image125) | $0{,}9 + 0{,}35\,C_{\text{est}} + 0{,}2\,T_{\text{mil}}$ | $1 + 2{,}2\theta + 0{,}6\,U + 0{,}35\,\text{Era} + 0{,}25\,\text{canais}$ | 0,35 | 1 |

- $E$ é o efetivo, em milhões de soldados. $G$ é o gasto anual, em milhões de soldados equipados: gasto em US$ dividido por US$ 10.000 (design). Sem essa unidade, o gasto pesava centenas de vezes mais que o efetivo.
- $U$ é o conhecimento útil, e $T_{\text{mil}}$, a experiência militar do líder.
- O doc dá os expoentes e a forma de duas doutrinas. A linha da levée, os coeficientes de $Q$ e de $T$ e o fator do cansaço são design.
- **Atraso militar (B2):** θ entra em $T$, em $K$ e no PIB que paga $G$. Quem não se industrializa perde para quem se industrializou, mesmo com mais gente.

**Projeção (image118):** $\Lambda(d) = 1 / (1 + 0{,}45\,d\,(1 - 0{,}5\,\text{marinha}))$. Sem fronteira comum nem litoral nos dois países, 0,05. Quem luta em casa não paga distância.

**Marinha (design):** $\text{clip}(0{,}25 + 0{,}45\,\text{abertura} + 0{,}3\,\text{Merc} + 0{,}2\,\mathbb{I}(\text{Era 2}))$, e zero sem litoral.

**Vantagem de quem luta em casa (doc 4 §1):** $1 + 0{,}45\,\text{montanha} + 0{,}20\,\text{rio} + 0{,}25\,\mathbb{I}(\ge 16\ \text{províncias}) + \text{mar}$. O mar vale 0,45 sem fronteira terrestre, ou 0,30 contra marinha acima de 0,70. Quando o atacante passa a perder, a guerra muda para a casa dele, e o bônus também.

## O mês de guerra

$$\Delta WS = 4\tanh(\ln R) + 0{,}8\,(WW_{\text{def}} - WW_{\text{ata}}) + 1{,}2\,\mathcal{N}(0, 1), \qquad R = P_{\text{ata}} / P_{\text{def}}$$

O passo 4 e a sorte 1,2 são design. Com eles, metade das guerras dura mais de 1,6 ano.

- **Mortos:** 0,4%, 0,7% ou 1,1% dos mobilizados por mês, por doutrina, × $\sqrt{P_{\text{inimigo}} / P}$ entre 0,5 e 2,2. Saem das coortes de 15 a 24 anos (55%) e de 25 a 44 (45%).
- **Ocupação:** $\lfloor |WS|/100 \cdot n \rfloor$ das $n$ províncias do líder que perde. Avança pela mais cercada; sem fronteira, por um porto; a capital é a última.
- **Palco:** o território de quem perde por mais de 10 pontos. Com a frente parada numa fronteira comum, os dois.
- **Destruição (Federle, image120 e image137):** o palco perde 0,7 p.p. do produto por mês, metade disso com a frente parada, até 32%. Recupera 1% da perda por mês. O capital mercantil e o das estatais encolhe 3%, 5% ou 8% por ano.
- **Braços em armas:** 85% dos mobilizados deixam de produzir.
- **Cansaço (image118):**

$$\Delta WW = \Big(0{,}012\,\frac{\text{mortos}}{0{,}002\,\text{pop}} + 0{,}015\,\Delta C + 0{,}004\,(1 + 0{,}04\,\text{meses}) + 0{,}008\,\mathbb{I}(\text{emissão})\Big)(1 - 0{,}18\,\mathbb{I}(\text{imposto}))$$

  $\Delta C$ é o consumo perdido: 60% do esforço de guerra mais a destruição, até 0,5. O termo da duração está cortado na imagem (design). Em paz, o cansaço cai 0,025 por mês. A partir de 0,75, sobe Ψ em 0,015 por mês.

## Como se paga a guerra

O esforço vai de 2% do PIB até o teto da doutrina, na proporção da mobilização. Tem linha própria no orçamento (`spending.campaign`).

| Modo | Efeito |
|---|---|
| Títulos | o caixa e a dívida pagam tudo |
| Imposto de guerra | paga 40% do esforço; cansa 18% menos; GC −0,025 por trimestre |
| Emissão | paga metade; Φ −0,005 e SIN −0,015 por mês; suspende o Padrão-Ouro (Φ −0,10) |

**A guerra não entra na demanda** (`peaceBudget`). O esforço, o imposto de guerra e as indenizações contam no caixa, na dívida e no racionamento, mas não movem o hiato do produto nem as decisões anuais da IA. A guerra desloca consumo em vez de criar produto. Em países da Era 2, com uma guerra de 15% do PIB por 3 anos, as crises bancárias por país em 5 anos foram 0,22 em paz, 0,76 com a guerra fora só da demanda e 0,22 com ela também fora das contas da IA.

**Catraca fiscal (Peacock e Wiseman):** com exército e esforço somando 15% do PIB ou mais, as reformas do Tesouro custam 40% do atrito normal. Durante a guerra não abre revolta fiscal. Na paz, 65% do imposto que subiu acima do alvo fica.

**Compressão da desigualdade (Scheve e Stasavage):** Gini de partida −0,04 em cada guerra com conscrição e 2% do povo em armas. Valendo para qualquer guerra, a renda dos pobres subia a cada paz e enchia os bancos de crédito.

## Declarar guerra e chamar aliados

`canWar` é a mesma trava para o motor, a IA e a tela. Exige dois soberanos sem guerra, trégua nem aliança entre si; fronteira comum ou litoral nos dois; paz interna; nenhuma outra guerra declarada pelo atacante; e um motivo: rivalidade, hostilidade ≥ 0,20, sanção ou ameaça ≥ 0,55. Para abrir portos à força, basta que o alvo tenha portos fechados.

A guerra encerra acordos de comércio entre os dois lados. O comércio entre inimigos cai a quase nada, e a marinha acima de 0,65 que for a mais forte das duas bloqueia as rotas marítimas do inimigo.

**Aliados (ATOP, doc 4):** a aliança é defensiva. Quem é aliado do agredido é chamado, menos os que têm aliança ou trégua com o agressor. A IA honra com chance

$$0{,}72 + 0{,}12\,\mathbb{I}(\text{duas democracias}) + 0{,}10\,\mathbb{I}(\text{inimigo comum}) - 0{,}25\,\mathbb{I}(\text{exausto, endividado ou já em guerra})$$

entre 0,15 e 0,95. Quem recusa perde o pacto, com hostilidade +0,35 e Φ −0,03. O jogador responde pelo card `callToArms`.

## A paz

Cada proposta tem um preço em placar. O perdedor aceita quando

$$WS + 35\,WW_{\text{perdedor}} + 15\,\mathbb{I}(\ge 48\ \text{meses}) \ge \text{preço}$$

ou quando o placar chega a 85 (design).

| Paz | Preço | Termos |
|---|---|---|
| Branca | 0 | trégua, sem perdas |
| Abrir os portos | 20 | portos abertos |
| Moderada | 30 | 15% das províncias, de 1 a 3; indenização de 4 a 10% do PIB em 3 anos |
| Troca de governo | 55 | o governante cai; 6% do PIB em 3 anos |
| Dura | 65 | metade das províncias; 12 a 22% do PIB em 2 ou 4 anos; portos abertos; com placar ≥ 70, a autocracia vencida perde o governante |
| Anexação | 75 | o país inteiro, com até 4 províncias, ou até 7 com placar ≥ 92 |
| Tomar uma colônia (5c) | 40 | a colônia do perdedor mais próxima do vencedor, que precisa de litoral |
| Protetorado (5c) | 50 | só na guerra colonial |

- **Norma de integridade territorial ≥ 0,75:** nenhuma anexação, e cessão de 1 província.
- **Povo que cabe numa paz (design):** a cessão leva até 25% do povo do vencedor. A anexação só vale para um país com até 80% desse povo. Sem o limite, um industrial pequeno que tomava meio país agrário deixava de ser industrial no mesmo mês, e um Estado engolia o continente. Governar povos maiores que o seu é papel dos protetorados (`colonias-b4.md`).
- **Indenização:** a âncora do doc é 2 a 22% de um PIB; a França pagou 22% em 2 anos depois de 1871, com o melhor crédito da Europa. O teto por ano é $(0{,}05 + 0{,}4\,\Phi)$ da receita de quem perde (design). Corre em dólares, em `World.war.reparations`, e entra na conta corrente dos dois lados. Acima de 8% do PIB por ano, vira revanchismo: Ψ +0,25 e hostilidade +0,40.
- **Trégua** de 60 meses entre todos os que lutaram em lados opostos.
- **Derrota:** Ψ +0,10 e FA −0,10, com 36 meses de risco para o governante (`lideres-a6.md`). Quem vence tem Ψ −0,08 e FA +0,08.

A paz é procurada com placar de 75; depois de 18 meses com placar de 25 e o perdedor com cansaço de 0,5; depois de 24 meses com os dois acima de 0,55; depois de 72 meses; ou depois de 12 meses, se os juros de um dos dois líderes chegam a 30% da receita (menos os da colônia em revolta).

Se o jogador lidera um dos lados, ele decide no card `peaceOffer`. A recusa vale por 6 meses. Só a derrota total (placar −100) é ditada.

## Território

`borderVersion` sobe 1 a cada mudança de dono. Os `id` dos países nunca mudam: o país extinto fica na lista com `alive: false`.

**Cessão.** O pedaço vira um país à parte e depois se une ao vencedor.

- Povo, coortes, terra, capital e ofícios se dividem com o território. A técnica e os preços ficam iguais nos dois lados.
- Crédito, tendência, reservas, caixa e dívida pública se dividem pelo PIB, como na Lombardia em 1859. As contas externas ficam com o Estado que as contraiu.
- Na união, cada setor passa a produzir a soma do que os dois produziam. Produto, povo, operários, alfabetizados e dívida em dólares se conservam.
- **O salário é o do centro.** O país tem um só salário, e é ele que faz a máquina compensar (`industria-b2.md`). Com a média dos dois povos, cada província pobre barateava o operário, e quem conquistava parava de se industrializar. shortcut: o povo anexado passa a contar com o salário do centro, até as províncias terem mercado de trabalho próprio.
- **O conhecimento útil não cai.** Quem sabe mais fica com o que sabe; quem sabe menos aprende na proporção do povo que entrou.
- As metas de fecundidade, vida e desigualdade, que leem o salário, são refeitas para somar as dos dois povos. Sem isso saltariam no mês da paz.

**Anexação total.** O vencedor herda dívida, contas externas, diáspora e colônias. O extinto sai de pactos, rivalidades, sanções, tréguas, indenizações e guerras.

**Secessão (doc 3 §2).** Sorteada todo mês num país com guerra civil há 12 meses, lealdade regional < 0,30 e ao menos um destes: FA < 0,45, Ψ > 0,70 ou guerra externa. A chance é de 7% por mês, ou 15% em guerra externa com cansaço ≥ 0,5 (design). Sai o maior bloco contínuo de províncias de um mesmo povo que não seja o da capital.

O colapso da retaguarda também racha o império exausto: cansaço ≥ 0,80, minorias ≥ 25% e lealdade regional < 0,35, com 35% de chance.

**Estado novo.**

- Reconhece metade da sua parte da dívida; a outra metade fica com o antigo governo.
- Nasce com $C_{\text{est}}$ e cadastro a 85% dos do pai, Φ a 75%, sem banco central e fora do Padrão-Ouro.
- Metade nasce principado, metade república (design), com o nacionalismo entre as forças que disputam o poder.
- Começa com trégua de 36 meses e hostilidade de 0,45 nos dois sentidos.

**O jogador** segue no maior pedaço depois de uma secessão. Depois de uma anexação, `handover` pausa o jogo até ele escolher o anexador ou outro soberano. A IA passa a governar o país que ele deixou.

## Vizinhos

- PTF **de ofícios e fábricas** −1,1 p.p. por ano por vizinho invadido e −0,7 p.p. por vizinho em guerra civil, até −2,2 p.p. somados (doc 4 §5; a soma é design). A lavoura fica de fora: a guerra ao lado corta insumo e comércio, e na terra um ano desses apagava 11 anos de progresso e derrubava o salário de vez. shortcut: na fonte (Federle) a queda é temporária; aqui ela fica.
- País invadido manda 0,8% do povo por ano como refugiados.
- O CINC ganhou a 6ª fatia, o efetivo em armas.

## Medido

Números da 5b. Os de hoje, com impérios, estão em `colonias-b4.md`.

300 sementes × 100 anos (6 lotes de 50, das sementes 1000, 2000, 3000, 5000, 7000 e 9000), já com a correção da industrialização:

| Medida | Alvo | Resultado |
|---|---|---|
| D1 por marco, pior lote | ≥ 80% | 82% |
| D1 em 1771 / 1800 / 1820 / 1850 / 1870, média | ≥ 80% | 100 / 97 / 98 / 94 / 89% |
| Partidas com 2 países industriais até 1871 | ≥ 70% | 74% (5a: 78%; na 1ª versão da 5b, 52%) |
| Partidas com pioneiro | ≥ 95% | 98% |
| 2º país na Era 2, mediana por lote | perto da 5a (1833–1858) | 1836–1854 |
| Crise da Coroa por soberano em 50 anos | 0,30–1,55 | média 1,51; lotes de 1,42 a 1,60: **sem folga** |
| Crise bancária por país da Era 2 em 50 anos | 1,0–2,5 | 1,85 a 2,31 |
| Rodadas com 1789 | ≥ 25% | 62–72% |
| Guerras por rodada | 10–40 | 11,5 |
| Estados extintos por rodada | 1–6 | 0,95 (1,65 em 143 anos) |
| Secessões por rodada | ≥ 0,5 | 0,62 |
| Províncias que mudam de dono, por rodada | — | 16,0 |
| Duração mediana da guerra | — | 1,6 ano; nenhuma acima de 6 |
| Queda por ano depois de uma derrota: autocracia / democracia | autocracia acima | 9,2% / 0% (em paz, 2,5% / 0,1%) |
| Soma mundial de conta corrente, passivo externo e remessas | < $10^{-12}$ | $4\cdot10^{-15}$ |
| Tick / save depois de 100 anos | < 1,0 ms / < 550 KB | 0,79 ms / 400 KB (5a: 0,68 ms / 387 KB) |

- **Colapso da retaguarda:** 0,06 a 0,10 por soberano em 50 anos.
- **Espiral da dívida de guerra: quase nunca abre nas simulações** (apareceu em 1 de 12 lotes). A IA procura a paz antes de a dívida passar de 130% do PIB com Φ < 0,50. O jogador, que pode insistir, ainda chega lá.
- Em 20 sementes × 143 anos, nenhum valor inválido, 15 a 22 guerras por rodada (mediana por lote), 2 países industriais em 90% e D1 de 95% em 1850 e 90% em 1870.

Dois números saíram da calibração com as guerras: o limiar de queda do produto na crise bancária foi de 1,7% para 2,0% (hoje 2,2%, `crises-era0.md`), e a IA só procura guerra com serviço da dívida abaixo de 12% da receita. Com 15%, eram 72,5% e não 76% as partidas com 2 industriais.
