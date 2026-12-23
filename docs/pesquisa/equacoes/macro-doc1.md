# Equações — macroeconomia moderna (doc 1, Fase 6)

**Implementado em parte:** o que está em `sfc-3c.md` e `moeda-6b.md`. O que falta está em `docs/specs/adiado.md`. Resumo da fonte, para não reler o doc 1. Onde a imagem está cortada no original, o termo completado vem entre colchetes: é a forma padrão da literatura, não a fonte.

Siglas: EM = emergente, AE = avançada, trim. = trimestres. Na tabela de alavancas, "+" e "−" são a direção do efeito.

## Equações

| O quê | Equação | Parâmetros da fonte |
|---|---|---|
| Demanda (curto prazo) | $Y = C + I + G + X - [M]$ | $g$ de −15% a +12% ao ano |
| Produto potencial | $Y^* = A\,K_P^{\alpha} K_G^{\phi} (H\,[L])^{[1-\alpha-\phi]}$ | $\phi$ médio 0,08–0,106; até 0,268 no longo prazo. $\hat y$ de −12% a +8% |
| Capital | $K_t = (1-\delta)K_{t-1} + [I_t]$ | I/Y: 22–26%, 29–30% (Vietnã, Coreia), 39,9% (China) |
| Okun | $u - u^* = [\beta\,\hat y]$ | $\beta$ = −0,4 AE, −0,2 EM. $u$ de 2% a 35%, $u^*$ de 3% a 15%. Histerese: $u^*$ absorve 16–25% do desvio persistente |
| Expectativas | $\pi^e_t = \theta_{CB}\bar\pi + (1 - [\theta_{CB})\,\pi_{t-1}]$ | $\theta_{CB} \in [0,1]$; desancora com $\pi$ acima da meta por muito tempo |
| Juro real | $r = i - [\pi^e]$ | $r$ de −10% a +20% |
| Resultado primário | $PB = (T - [G])/[Y]$ | GFN = déficit primário + juros + rolagem |
| Dívida | $d_t = \frac{1+r_t}{1+[g_t]}d_{t-1} + \alpha_{FX}\frac{\Delta e_t}{[e_{t-1}]}d_{t-1} - [pb_t]$ | $\alpha_{FX}$: 6% OCDE, 20% EM, ~40% EM pequenos |
| Primário que estabiliza | $PB^* = \frac{r-g}{1+g}d$ | Acima de 4% do PIB: fadiga fiscal |
| Olivera-Tanzi | $T_{real} = T_0/(1+\pi)^{L/12}$ | Com $L$ = 6 meses: π 25% tira 10,6%; 50%, 18,4%; 100%, 29,3% |
| Multiplicador fiscal | $\mu_{k,t} = (\mu_{k,base} + \Delta\mu_{ciclo}(\hat y_t) + \Delta\mu_{ZLB}(i_t))\, f_{abertura}(M/Y)\, f_{dívida}(d_{t-1})\, f_{inst}(IQ_t, INF_t)$ | Ver abaixo |
| Atraso (Erlang-2) | $s_{1,t} = s_{1,t-1} + \frac{u_t - s_{1,t-1}}{\tau/2}$; $\;y_t = y_{t-1} + \frac{s_{1,t} - y_{t-1}}{\tau/2}$ | $\tau$ = atraso médio em trimestres. Degrau com $\tau$ = 6: 11,1% no 1º trim., 40,7% no 3º, 80,5% no 7º |
| Histerese | $X_t = X_{t-1} + k\,(X^*_t - X_{t-1})$, com $k_{queda}$ se $X^*_t < X_{t-1}$, senão $k_{alta}$ | $k_{queda}$ = 3 a 4 × $k_{alta}$. Vale para $\theta_{CB}$, IQ, moral tributária e $u^*$ |
| Classes | $\mathbf P_{t+1} = \mathbf P_t\,\mathbf M(\mathbf X_t)$ | Matriz abaixo |
| Reservas, câmbio fixo | $ARA = 0{,}30\,D_{ext,CP} + 0{,}20\,OPL + w_{M2}M_2 + 0{,}10\,X$ | $w_{M2}$ = 0,10; com controle de capitais, 0,05 |
| Reservas, câmbio flutuante | $ARA = 0{,}30\,D_{ext,CP} + 0{,}15\,OPL + w_{M2}M_2 + 0{,}05\,X$ | $w_{M2}$ = 0,05; com controle, 0,025 |

RES/ARA de 100% a 150% é a zona segura. Abaixo de 100%, sobem o spread e a chance de parada súbita. O doc 4 traz outra versão para EM: $0{,}30\,STED + 0{,}10\,OPL + 0{,}05\,M_3 + 0{,}05\,X$.

### Multiplicador fiscal

- Base: investimento 1,4 (0,5 acima do gasto corrente); consumo público 0,6–1,0; educação e saúde ~2,0 em país pobre com pouca cobertura; tributos −0,4.
- Ciclo: +0,6 a +0,8 se $\hat y$ < −2%; pequeno ou negativo se $\hat y$ > +2%. Juro no piso zero: perto de 1,5.
- Dívida acima de 60% do PIB: perto de 0 no impacto e negativo no longo prazo.
- Comércio acima de 60% do PIB e câmbio flutuante vazam parte. País de baixa renda: 0,1–0,4 no impacto, 0,7 em 3 anos.
- Cortar folha e compras custa 1,40–1,55.

### Matriz anual de classes (figura image16), em %

| De \ para | P0 pobreza extrema | P1 vulnerável | P2 média | P3 elite | Fica 4 anos |
|---|---|---|---|---|---|
| P0 | 86,0 | 13,5 | 0,5 | 0,0 | 56,9 |
| P1 | 3,5 | 88,5 | 7,8 | 0,2 | 65,4 |
| P2 | 0,2 | 4,8 | 92,5 | 2,5 | 76,0 |
| P3 | 0,0 | 0,3 | 6,7 | 93,0 | 75,7 |

Em emergente com elite de ~8%, P2→P3 cai de 2,5 para 1,3. Limites em US\$/dia PPC 2021: P0 < 4,20; P1 até 17; P2 até 50; P3 acima. O motor usa os limiares do doc 9 (`classes-a3.md`). Propensão a consumir: P0 0,65; P1 0,45–0,65; P3 0,10–0,30.

### Spread soberano (figura image19)

| Dívida/PIB | 55% | 70% | 85% | 100% | 120% |
|---|---|---|---|---|---|
| Spread EM (bps) | 200 | 585 | 1.142 | — | 1.555 |
| Spread AE (bps) | — | 108 | 165 | 274 | 457 |
| $PB^*$ EM (% do PIB) | 0,53 | 3,30 | 8,60 | — | 16,95 |
| $PB^*$ AE (% do PIB) | — | — | — | 2,69 | 5,38 |

Base: juro livre de risco 2%, $g$ = 3% EM e 2% AE. Longe do limiar, +2 a 7 bps por +1 pp de dívida.

## Limiares

| Tema | Valor |
|---|---|
| Regime de inflação alta | média de 5 anos > 5%: 60% dos preços setoriais se sincronizam |
| Dano ao crescimento | π > 7–11% EM, > 1–3% AE; crise aguda em 40%; hiperinflação > 50% ao mês |
| Hiato de crédito | alerta > +2 pp; teto > +10 pp |
| Reservas | ≥ 3 meses de importação e ≥ 100% da dívida externa curta |
| Parada súbita | reversão > 4–5% do PIB; PIB cai ~7% |
| Capacidade fiscal mínima | T/Y ≥ 12,75–15%; abaixo, o Estado não paga os bens básicos |
| Alto risco de dívida | EM: 70% do PIB ou GFN > 15%. AE: 85% ou GFN > 20% |
| Juros sobre receita | alerta > 15–20% |
| Informalidade | AE 10–15% do PIB, UE 22–23%, em desenvolvimento 25–35%; +1 a 2 em recessão |
| Agitação (RSUI) | +1 desvio-padrão: −0,2 a −0,25 pp do PIB depois de 6 trim.; 3× pior em EM |
| Gini | alerta > 0,40 |
| Dólar paralelo (PFX) | 0% livre; > 100% com controle rígido |

## Tributos

| Alavanca | Efeito medido | Atraso (trim.) |
|---|---|---|
| IR progressivo | Pico de Laffer 63,3% AE e 38,1% EM. Base do 1% do topo: elasticidade 0,7; assalariados, 0,05. Explica 13% da informalidade | 1–2; fuga 4–16 |
| IVA | Pico 33,7% AE e 26,4% EM. Explica 29,4% da informalidade. Reduz subfaturamento de importados em 3,1% por pp | 1; informal 3–8 |
| Lucro corporativo | Pico 22,2% AE e 21,1% EM. +1 pp: IED −0,5% do PIB em 3 anos, lucro declarado −1,0 a −1,5%. Trabalhador paga 40–51% | 1–2; fuga 4–12 |
| Valor da terra | O menos danoso ao crescimento; preço do imóvel −2 pp de alta | 1–4; uso do solo 8–20 |
| Grandes fortunas | Patrimônio declarado −0,10 a −0,39% por pp; sem cooperação, alíquota efetiva 0–0,5% | 1–2; fuga 4–16 |
| Tarifa | +3,6 pp: PIB −0,4% em 5 anos (−1,23% no 6º trim.), PTF −0,9%, π +0,78 pp no 11º trim. Sobre insumos: produto −6,4%, produtividade −3,9% | 1–4; PTF 6–20 |

## Gastos

| Alavanca | Efeito medido | Atraso (trim.) |
|---|---|---|
| Infraestrutura | Multiplicador 1,4 e $K_G$ (φ). Com dívida > 60%, até −0,1. IQ baixo zera o ganho | 2–6; oferta 8–24 |
| Educação e saúde | ~2,0; sobe H e PTF. Só escola sem qualidade não rende | 1–4; coortes 16–40 |
| Transferência focalizada | Consumo 2–3× se vai aos 50% mais pobres; trabalho −0,4 pp | 1–2 |
| Seguro-desemprego | Duração do desemprego: elasticidade 0,41–0,60; custo +35–60% | 1–2; 4–12 |
| Subsídio industrial | Só rende com meta, competição e prazo de fim | 1–4; 8–20 |
| Subsídio de energia | Segura π e agitação; regressivo; o corte súbito detona protesto | 1; 4–16 |
| Consumo público | 0,6–1,0; PTF neutra ou negativa | 1–2; 4–20 |

## Regulação

| Alavanca | Efeito medido | Atraso (trim.) |
|---|---|---|
| Salário mínimo (Kaitz = SM/mediana) | Até 0,45–0,50: emprego quase igual (−0,01 a −0,07). Acima de 0,55–0,65: informalidade (−0,28). Acima de 0,60: ruptura | 1–2; 3–8 |
| Proteção ao emprego | Menos demissão e menos contratação; PTF −, $u^*$ + | 1–3; 4–16 |
| Encargos na folha | Emprego formal −0,45 a −0,71; OCDE −0,33% por pp | 2–6; 8–16 |
| Sindicatos | Metade da alta do top 10% vem da queda sindical. Com π > 5%, inércia | 4–12; 8–20 |
| Juro básico | +100 bps: PIB −0,3 a −1,0% em 18–24 meses; π −0,9% em 29 meses | 1–2; 4–8; preços 8–14 |
| Controle de capitais | Peso do $M_2$ no ARA cai à metade; cria PFX e corrupção | 1; 2–8 |
| Fiscalização digital | Receita até +1,3% do PIB; informalidade − | 2–6 |

## Ciclos viciosos

| Ciclo | Gatilho | Saída |
|---|---|---|
| 1. Espiral inflacionária | média de 5 anos > 5%, ou π > média + 2 pp por 5 trim.; salário e preço acelerando em 3 de 4 trim. | Fim da emissão, banco central autônomo, juro real positivo; 40% das desinflações falham em 5 anos por comemorar cedo |
| 2. Dívida e fadiga fiscal | EM dívida > 50–70% ou GFN > 15%; AE > 85–100% ou > 20%; não residentes > 45% | Regra fiscal, alongar em moeda local, reestruturar |
| 3. Renda média | US\$ 10–11 mil e 15–16 mil (PPC 2005) | Investir → infundir tecnologia → inovar, sem pular a segunda |
| 4. Estagflação | $g$ < 0,5%, π > 6–8% e $u > u^*$ | Juro firme, destravar oferta, transferência focalizada. Sacrifício: 1,5% do PIB por −1 pp (3,0% no caso Volcker) |
| 5. Parada súbita e Doença Holandesa | ver limiares; dobrar mineração: câmbio +15%, transacionáveis −20% | ARA 100–150%, câmbio flexível, fundo soberano |
| 6. Informalidade | T/Y < 12,75–15% ou INF > 35–40%; Gini > 0,40 e jovens sem emprego | Alargar base, reduzir encargos, digitalizar |

Os ciclos 2 e 5 já existem em parte (`sfc-3c.md`, `crises-era0.md`).

## Ordem do tick proposta

1. Atrasos e estoques lentos (K, H, A, $Y^*$).
2. Setor externo: comércio pelo câmbio anterior, fluxo por $(r - r^* - S_{sov})$, reservas, parada súbita.
3. Inflação e expectativas.
4. Demanda, emprego e informalidade juntos: 5 a 10 iterações de Gauss-Seidel.
5. Orçamento: Laffer, Olivera-Tanzi, GFN, dívida com reavaliação cambial, spread.
6. Classes, Gini, IQ, agitação e aprovação.

## Travas contra estratégia dominante

- Zerar impostos: T/Y < 12,75% degrada $K_G$, IQ e segurança.
- Gastar sem teto: dívida > 60% zera o multiplicador e o hiato leva a inflação ao regime alto.
- Tarifa alta: câmbio aprecia e a PTF cai.
- Trocar de política a cada eleição: o atraso não deixa colher, e a histerese guarda o dano.
