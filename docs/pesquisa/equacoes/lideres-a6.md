# Equações — líderes como personagens (A6)

Transcrito dos PNGs do doc 9 (§A6) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image149 | $\text{Age}_r,\ H_r$ | Idade (18–95) e saúde (0–1) do líder |
| image140 | $\text{Ideo}_r$ | Ideologia do líder (13 famílias, A4). Na Fase 2 todos são Conservadorismo |
| image136 | $\mathbf{T}_r$ | Vetor de 6 traços biográficos |
| image144 | $\tau_r$ | Tempo no cargo, meses |
| image143 | $\text{Heir}_r \in \{0, 1, 2\}$ | 0 = sem herdeiro; 1 = irmão/colateral; 2 = filho |
| image138 | $h_{\text{nat}}, h_{\text{reg}}, h_{\text{coup}}, h_{\text{rev}}, h_{\text{ass}}, h_{\text{ext}}$ | Taxas mensais de saída (riscos concorrentes) |
| image181 / image153 | $T_{\text{edu}} \in [-1, +1]$ | Competência econômica / educação |
| image147, image150, image146, image148 | — | Experiência militar, rebelde, formação democrática externa, personalismo. A experiência militar pesa no combate e na escolha de guerra desde a 5b |

## Equações

Mortalidade natural mensal, Gompertz ajustado à era (image152):

$$h_{\text{nat}}(\text{Age}_L, \text{Era}) = \frac{1}{12}\,\alpha_{\text{era}}\,\exp\!\big(\beta_{\text{era}}(\text{Age}_L - 20)\big)\,(1{,}5 - 0{,}5\,H_L)$$

$$(\alpha_{1771}, \beta_{1771}) = (0{,}0035;\ 0{,}065)\ \text{(image159, mediana de óbito ~61 anos)}, \qquad (\alpha_{1950+}, \beta_{1950+}) = (0{,}0009;\ 0{,}078)\ \text{(image158, ~79 anos no doc; ver a conferência)}$$

Conferência: $\int_{20}^{61} \alpha\,e^{\beta(a-20)}\,da = \tfrac{\alpha}{\beta}(e^{41\beta} - 1) \approx 0{,}72$, logo $S(61) \approx e^{-0{,}72} \approx 0{,}49$ com $H = 1$.

**O doc erra o valor moderno.** Com $(0{,}0009;\ 0{,}078)$, $S(a) = 0{,}5$ em $a = 20 + \ln(1 + 0{,}078\ln 2/0{,}0009)/0{,}078 \approx 72{,}7$ anos, e não ~79. O motor usa os parâmetros do doc, e o teste cobra a mediana que eles dão.

Efeito da competência na PTF anual (image142):

$$\Delta g_{\text{PTF}} = 0{,}008\,T_{\text{edu}}\,(1 - 0{,}7\,\text{LibComp})$$

Dá até ±0,74 p.p./ano numa autocracia com Lib = 0,1, contra 0,1%/ano de $g_A$ agrária na Era 0 (ver Riscos no plano3 da 2b).

## Tabela A6.1 — taxas anuais de saída usadas na Fase 2

A coluna "Duração Média Empírica" é **média**, não mediana (o gráfico image139 diz "Média em anos no cargo").

| Linha | Rótulos do motor | Duração média (doc) | Regular | Golpe | Revolta | Assassinato | Remoção externa |
|---|---|---|---|---|---|---|---|
| Monarquia Primogenitura | Monarquia Absoluta (e Mercantil), Monarquia Limitada, Império Patrimonial | 21,6 anos | 0,5% | 0,8% (4–6× se Heir = 1) | 0,2% | 0,2% | 0,3% |
| Monarquia Eletiva / Senioridade | Monarquia Eletiva | 9,1–12,4 anos | 0,5% | 3,8% | 0,4% | 0,6% | 0,8% |
| República Oligárquica / Censitária | República Oligárquica; República Revolucionária (design) | 4,5–6,0 anos | 14,0% | 2,0% | 0,6% | 0,3% | 0,3% |
| Ditadura Personalista (1946+) | Império Bonapartista (design: a linha mais próxima de um regime pessoal-militar) | 8,0–11,0 anos | 1,0% | 3,2% | 1,6% | 1,1% | 0,6% |

A coluna "Morte natural" da tabela não é usada: a morte vem do Gompertz.

## Escolhas de design (Politia)

| Item | Valor | Por quê |
|---|---|---|
| Taxa anual → mensal | $1 - (1 - p)^{1/12}$ | Riscos concorrentes avaliados todo mês (image138) |
| Golpe com Heir = 1 | × 5 | Meio da faixa 4–6× do doc; só em regime hereditário |
| Golpe na janela de vácuo | × 3 por 12 meses | Doc (A6, gatilho de vácuo) |
| Golpe e lealdade da FA | $\times\,(1 + 4\,(0{,}45 - \text{FA})/0{,}45)$ abaixo de 0,45; acima, $\times\,(1 - 0{,}35\,\text{clip}((\text{FA} - 0{,}45)/0{,}45))$ | FA desleal = golpe provável; 0,45 é o limiar da 1789. Exército satisfeito conspira menos (28/12/2026) |
| Depois de um golpe frustrado | × 0,40 por 36 meses, com a armadilha junto | Os conspiradores foram presos (28/12/2026; design) |
| Revolta e Ψ | $\times\,(1 + 4\max(0;\ \Psi - 0{,}5)/0{,}5)$ | Ψ alto = massas mobilizadas (doc 5) |
| Assassinato e personalismo | $\times\,(0{,}5 + 2{,}2\,\text{Pers}^2)$ (até a 4a: $0{,}5 + \text{Pers}$) | Chin, Song e Wright: o pico fica no personalismo alto |
| Remoção externa | só em guerra | Coluna da tabela A6.1; ver "Guerra e queda do governante" |
| Saúde $H_L$ | $U(0{,}6;\ 1)$ na posse, fixa | Sem dinâmica de saúde na Fase 2 |
| Idade na posse | filho: idade do anterior − U(20; 35), mínimo 12; colateral: anterior + U(−8; 5), mínimo 18; sem herdeiro, golpe ou revolta: U(30; 55) | `shortcut:` sem regência para menor |
| Herdeiro na posse | idade ≥ 25: P(2) = 0,65, P(1) = 0,25, P(0) = 0,10; idade < 25: P(1) = 0,6, P(0) = 0,4 | Um rei jovem ainda não tem filho |
| Herdeiro por ano | 0 ou 1 → 2 com 8%/ano entre 18 e 50 anos; 2 → 1 com 1,5%/ano | Nascimento e mortalidade infantil |
| $T_{\text{edu}}$ | $N(\mu;\ 0{,}45)$ recortado em [−1, 1]; $\mu = -0{,}1$ em monarquia hereditária, 0 nos demais | Endogamia dinástica (Ottinger e Voigtländer, citado em A6) |
| Golpe bem-sucedido | novo líder; FA +0,15 | Golpe de remodelação: a coalizão fica (doc 2) |
| Revolta popular bem-sucedida | novo líder; choque de Ψ −0,15 | Alívio da pressão; o regime continua |
| Nomes | sílabas procedurais | `shortcut:` sem numeral régio |

## Resultado no sim (50 sementes × 50 anos)

O `tools/sim.ts --verbose` mede o reinado médio por linha como tempo exposto / saídas (reinados em curso no fim contam como exposição, sem saída). `shortcut:` supõe risco constante dentro da linha; Kaplan–Meier se a forma do risco importar.

| Linha | Motor | Doc (média) | Faixa ±30% |
|---|---|---|---|
| Primogenitura | 16,3 anos | 21,6 | 15,1–28,1 |
| Eletiva | 11,0 anos | 9,1–12,4 | ok |
| República Oligárquica | 5,0 anos | 4,5–6,0 | ok |
| Personalista (Império Bonapartista) | 13,5 anos (7 saídas) | 8,0–11,0 | amostra pequena |

A primogenitura fica no limite de baixo: os líderes de 1771 nascem com 25–60 anos (já no meio do reinado) e o herdeiro contestado multiplica o golpe por 5.

# Fatia 4b

Traços completos, golpes tentados, junta militar e as linhas novas da A6.1. Tudo que não cita o doc 9 é **design (Politia)**. Código em `src/engine/systems/leaders.ts`.

## Linhas novas da A6.1 (taxas anuais)

| Linha | Rótulos | Regular | Golpe | Revolta | Assassinato |
|---|---|---|---|---|---|
| Democracia Parlamentar | Monarquia Constitucional, Democracia Parlamentar | 22,0% | 0,2% | 0,1% | 0,1% |
| Democracia Presidencial | República Presidencial | 17,5% | 0,8% (0,2% com PIB/cap acima de 14.300) | 0,2% | 0,2% |
| Partido dominante | Estado de Partido Único, Teocracia | 5,5% | 1,8% | 0,4% | 0,2% |
| Junta militar | Ditadura Militar | 0 (a saída regular é a crise `juntaExit`) | 11,0% | 1,5% | 0,4% |

A linha Personalista passa a cobrir a Ditadura Personalista e a Autocracia Eleitoral, esta com saída regular de 6%. A linha República Oligárquica cobre também a Censitária e a Revolucionária. Os limiares de renda (14.300 e 9.500) são os 6.055 e 4.000 dólares de 1985 de Przeworski, convertidos para PPC de 2021 (fator 2,37).

## Traços do governante (na posse)

$N$ é um sorteio normal padrão, e $U$, um uniforme.

| Traço | Valor |
|---|---|
| Carreira militar | $\text{clip}(0{,}6\,\text{Mil} + U(0;\ 0{,}4))$; depois de um golpe, $U(0{,}65;\ 1)$ |
| Formação ocidental | $\text{clip}(b + 0{,}35\,\text{Lit} + 0{,}25N)$, com $b = 0{,}35$ em império marítimo e cidade-estado e 0,12 nos demais |
| Carisma | $0{,}45N$ recortado em [−1, 1] |
| Personalismo | $\text{clip}(0{,}45\,\text{Pers} + 0{,}22 + 0{,}32\,\text{AffPol} + 0{,}25N)$ |
| Legitimidade dinástica | dinastia: $U(0{,}65;\ 1)$, ou $U(0{,}2;\ 0{,}5)$ depois de um golpe; Monarquia Eletiva: $U(0{,}35;\ 0{,}65)$; demais: 0,5 |

**Populista:** personalismo acima de 0,65, carisma acima de 0,45 e polarização acima de 0,42, em democracia ou Autocracia Eleitoral. Saída regular × 0,45, golpe × 1,8, revolta × 1,5, assassinato × 1,3.

## Riscos

- **Mortalidade:** $u = \text{clip}((e_0 - 32)/38)$ interpola entre os parâmetros de 1771 e os de 1950+.
- **Golpe tentado, por ano:** $\min\big(0{,}30;\ \tfrac{\text{taxa}}{0{,}47} \cdot (\text{herdeiro, vácuo, guerra, FA}) \cdot \text{coupPers} \cdot \text{dyn} \cdot \text{populista} + \text{armadilha}\big)$. A A6.1 dá **saídas**, não tentativas, e 0,47 é o sucesso empírico do doc.
  - $\text{coupPers} = 1 - 0{,}6\,\text{clip}((\text{Pers} - 0{,}25)/0{,}75)$ em autocracia, e 1 em democracia.
  - $\text{dyn} = 1 + 0{,}8\,(0{,}5 - T_{\text{dyn}})$ em monarquia com legitimidade abaixo de 0,5.
  - Armadilha do golpe: +0,06 entre 12 e 60 meses depois de um golpe, sem dinastia ou com Mil ≥ 0,55, e fora da junta.
- **Saída regular fora de dinastia:** $\times \max(0{,}3;\ 1 - 0{,}35\,T_{\text{char}})$.
- **Sucesso do golpe:** $\text{clip}_{[0{,}15;\ 0{,}85]}\big(0{,}50 + 0{,}25(\text{Mil} - 0{,}40) + 0{,}25(0{,}45 - \text{FA})_+ - 0{,}15\,T_{\text{mil}} - 0{,}25\,\mathbb{I}(\text{democracia rica})\big)$.

**Golpe que falha:** personalismo +0,10, FA +0,05, BUR −0,05, confiança −0,04. Com Mil > 0,50, FA < 0,30 e sem guerra civil em curso, há 25% de chance de guerra civil de 24 meses.

**Golpe que vence:** FA +0,15. Sem dinastia e com democracia, Mil ≥ 0,55 ou Autocracia Eleitoral, instala a junta: Mil ≥ 0,85, Pol ≤ 0,12, Lib ≤ 0,18, Leg = 0, Pers ≤ 0,35, Her = 0, censura de 70% ou mais. A junta encerra também a janela revolucionária da 1789: sem isso, o rótulo "República Revolucionária" esconderia os generais. Nos outros casos, só troca o governante. Um contragolpe não muda a data de início da junta.

**A personalização sai com o líder.** O campo `gain` guarda quanto do personalismo do regime é obra dele (golpe frustrado, purga, deriva) e é devolvido na posse do seguinte. Sem isso, a Monarquia Absoluta chegava a 1870 com mediana de 0,93. Deriva: em janeiro, em autocracia com Leg < 0,5 e personalismo do líder acima de 0,65, soma $0{,}008\,(T_{\text{pers}} - 0{,}5)$.

**Morte natural de autocrata** com Leg < 0,5 abre 36 meses de janela de reforma. **Assassinato de autocrata:** 9% de chance de Lib e Leg +0,15 e Pers −0,20. **Sucessor preparado:** risco de disputa × 0,25, BUR e FA +0,10, vale uma vez.

## Resultado no sim (100 anos; 1000+ × 100, 5000+ × 50, 9000+ × 50)

| Linha | Motor | Referência |
|---|---|---|
| Primogenitura | 16,1–16,8 anos | 15,1–28 |
| Eletiva | 9,8–10,0 | 9,1–12,4 |
| República Oligárquica | 4,8–4,9 | 4,5–6,0 |
| Democracia Parlamentar | 3,9–4,1 | 3,8–4,6 |
| Democracia Presidencial | 3,5–4,5 (55 a 121 saídas) | 4,5–5,5 |
| Junta militar | 3,2–4,2 | 3,5–5,0 |
| Personalista | 8,5–13,0 (19 a 65 saídas) | 8,0–11,0 |

A Democracia Presidencial e a Personalista têm amostra pequena: há poucas antes de 1870.

## Guerra e queda do governante (Fase 5b)

- **Remoção externa:** só durante a guerra, com a taxa anual da coluna da A6.1, × 2,5 com placar abaixo de −25 (design). As linhas da 4b, que a tabela da Fase 2 não tinha: democracia 0,1%, partido único 0,2%, junta 0,4%.
- **Derrota:** por 36 meses, golpe e revolta ficam 4 vezes mais prováveis em autocracias (doc: 3,5 a 5; Chiozza e Goemans; Debs e Goemans). Em democracias, a saída regular sobe 1,5 vez.
- **Paz com troca de governo:** o governante cai na assinatura. O novo adota a ideologia de quem o impôs se ela já tem 5% do apoio no país. Imposto por uma democracia, soma Lib +0,08 e Pers −0,15.

Em 150 sementes × 100 anos, o autocrata derrotado cai 9,4% ao ano, contra 2,6% em paz. Nenhuma democracia derrotada perdeu o governo fora da eleição.
