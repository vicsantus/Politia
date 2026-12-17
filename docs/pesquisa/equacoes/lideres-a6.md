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
| image147, image150, image146, image148 | — | Experiência militar, rebelde, formação democrática externa, personalismo. Entram nas Fases 4 e 5 |

## Equações

Mortalidade natural mensal, Gompertz ajustado à era (image152):

$$h_{\text{nat}}(\text{Age}_L, \text{Era}) = \frac{1}{12}\,\alpha_{\text{era}}\,\exp\!\big(\beta_{\text{era}}(\text{Age}_L - 20)\big)\,(1{,}5 - 0{,}5\,H_L)$$

$$(\alpha_{1771}, \beta_{1771}) = (0{,}0035;\ 0{,}065)\ \text{(image159, mediana de óbito ~61 anos)}, \qquad (\alpha_{1950+}, \beta_{1950+}) = (0{,}0009;\ 0{,}078)\ \text{(image158, ~79 anos; só transcrição)}$$

Conferência: $\int_{20}^{61} \alpha\,e^{\beta(a-20)}\,da = \tfrac{\alpha}{\beta}(e^{41\beta} - 1) \approx 0{,}72$, logo $S(61) \approx e^{-0{,}72} \approx 0{,}49$ com $H = 1$.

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
| Golpe e lealdade da FA | $\times\,(1 + 4\max(0;\ 0{,}45 - \text{FA})/0{,}45)$ | FA desleal = golpe provável; 0,45 é o limiar da 1789 |
| Revolta e Ψ | $\times\,(1 + 4\max(0;\ \Psi - 0{,}5)/0{,}5)$ | Ψ alto = massas mobilizadas (doc 5) |
| Assassinato e personalismo | $\times\,(0{,}5 + \text{Pers})$ | Chin, Song e Wright: o pico fica no personalismo alto |
| Remoção externa | 0 | `shortcut:` sem guerra não há intervenção; entra na Fase 5 |
| Personalismo e golpe de remodelação | sem efeito | `shortcut:` entra na Fase 4, com "purgar o círculo" |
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
| Primogenitura | 16,9 anos | 21,6 | 15,1–28,1 |
| Eletiva | 10,9 anos | 9,1–12,4 | ok |
| República Oligárquica | 5,1 anos | 4,5–6,0 | ok |
| Personalista (Império Bonapartista) | 13,9 anos (13 saídas) | 8,0–11,0 | amostra pequena |

A primogenitura fica no limite de baixo: os líderes de 1771 nascem com 25–60 anos (já no meio do reinado) e o herdeiro contestado multiplica o golpe por 5.
