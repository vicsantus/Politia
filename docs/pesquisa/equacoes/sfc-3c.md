# Equações — SFC das Eras 0 a 2: crédito, desemprego, conta externa e Padrão-Ouro (Fase 3c)

Parte do doc 1 (identidade estoque-fluxo, propensão a consumir por classe, Okun, crédito) e do doc 9 (A2: regimes monetários; imagens em `docs/game-politica/media/doc9/`). Onde o doc não dá número, a linha diz **design (Politia)**. Código: `src/engine/economy/sfc.ts`.

**É um SFC parcial de propósito.** Inflação, câmbio real, Phillips, multiplicador por regime e o resto do doc 1 são da Fase 6 (`docs/specs/adiado.md`).

Têm SFC os soberanos e, desde a 5a, as colônias. As fronteiras seguem na economia orgânica do B1, com todos os campos em 0. Saves antigos dão às colônias crédito, reservas e desemprego parados na meta.

## Símbolos

Estoques e fluxos em % do PIB; fluxos por ano.

| Símbolo | Significado | No código |
|---|---|---|
| $Y^*$, $Y$ | PIB potencial (soma dos setores) e efetivo | `potentialGdp`, `gdp` |
| $\hat y$ | Hiato do produto | `sfc.gap` |
| $\bar D$ | Demanda normal, a média recente de $D$ | `sfc.norm` |
| $CR$, $\overline{CR}$ | Crédito privado e a tendência dele | `sfc.credit`, `sfc.trend` |
| $S$ | Estresse bancário, 0 ou mais | `sfc.stress` |
| $Cx$ | Caixa do Tesouro | `sfc.cash` |
| $R_{\text{fx}}$ | Reservas metálicas (image265) | `sfc.res` |
| $F$ | Dívida externa líquida; negativa em quem empresta | `sfc.ext` |
| $NX$, $CA$ | Saldo comercial e conta corrente | `sfc.nx`, `sfc.ca` |
| $Rem$ | Remessas líquidas de emigrantes (5a) | `sfc.remit` |
| $access$ | Acesso ao comércio, da gravidade bilateral (5a) | `sfc.access` |
| $u$ | Desemprego aberto na cidade | `sfc.u` |
| $w$ | Peso da demanda sobre o produto | `weight` |

## Ordem do trimestre

Tesouro de todos → crédito, demanda, hiato e desemprego de cada país → comércio do mundo inteiro.

## Tesouro e caixa

O superávit abate a dívida e depois enche o caixa, até **20% do PIB** (design). O que passa disso no fechamento do trimestre volta ao setor privado. Entre dois fechamentos, uma queda do PIB ainda pode mostrar o caixa em até ~23%. O déficit gasta o caixa antes de virar dívida (`adjustDebt`, também usado pelas crises). Sem o teto, o caixa dos soberanos passava de 500% do PIB em 100 anos (medido na 3c, antes de haver guerra para gastá-lo).

- shortcut: a sobra devolvida não entra na demanda $D$, que conta a receita inteira como tirada do setor privado. Rever na Fase 6, com o resto do doc 1.
- Na tela, o saldo do Estado é só o que ele consegue guardar: $\min\big(\text{superávit};\ 4\,(\text{dívida} + 20 - \text{caixa})^+\big)$. Assim os três saldos somam zero com o caixa cheio.

## Peso da demanda (design)

$$w = \text{clip}_{[0;\ 1]}\Big(\frac{\theta}{0{,}22} + 0{,}30\,B_{\text{fin}}\Big)$$

Um Reino Agrário começa em ~0,05 e um país da Era 2 chega a 1. O produto efetivo é $Y = Y^*(1 + w\,\hat y)$, e é $w\,\hat y$ que fica guardado em `sfc.gap`.

## Crédito

$$CR^* = 5 + 50\,B_{\text{fin}} + 45\,\theta + 15\,\mathbb{I}_{\text{BC}}$$

$$\Delta CR = 0{,}1\,(CR^* - CR) + 170\,(w\hat y)\,B_{\text{fin}} - 24\,S\,\frac{CR}{50} - 2{,}5\,B_{\text{fin}}\,\mathbb{I}_{\text{racionado}}$$

Todo país nasce com $CR = \overline{CR} = CR^*$. A tendência persegue o crédito a 6% por trimestre. `shortcut:` ela substitui o filtro HP unilateral ($\lambda = 400.000$) do doc 1, que exigiria décadas de histórico por país. O hiato $CR - \overline{CR}$ usa os limiares de Basileia III do doc: alerta em +2 p.p., crítico em +10 p.p.

## Demanda e hiato

$$D = c_1(100 - T + J + Rem) + 10\,B_{\text{fin}} + 8\,\theta + 0{,}5\,\Delta CR - 60\,r - 6\,S + G_{\text{pago}} + NX_{t-1}$$

$$\hat y = \text{clip}_{[-0{,}12;\ 0{,}08]}\left(\frac{(D - \bar D)/100}{1 - m}\right), \qquad m = \min\Big(0{,}8;\ c_1\big(1 - \tfrac{T}{100}\big) + \tfrac{G_{\text{pago}}}{100}\Big)$$

- A faixa do hiato é do doc 1. $J$ são os juros da dívida. Sob crédito racionado, metade do déficit deixa de ser paga (`fiscal-a1.md`).
- **A demanda é medida contra o próprio passado:** $\bar D$ persegue $D$ a 6% por trimestre. É o "PIB volta a $Y^*$ no médio prazo" do doc 1. Com a demanda medida contra 1771, 99% dos países industriais ficavam presos no teto de +8%.
- O doc pede Gauss–Seidel até $10^{-5}$. O sistema aqui é linear em $\hat y$, então a solução é fechada.
- $c_1 = \sum_k s_k\,MPC_k$. A renda $s_k$ de cada classe sai da curva de Lorenz da log-normal (`classes-a3.md`): $L(z) = \Phi\big(\frac{\ln z - \ln c_{\text{med}}}{\sigma} - \sigma\big)$.
- $MPC = (0{,}65;\ 0{,}55;\ 0{,}40;\ 0{,}20)$ de C1 a C4. O doc dá ~0,65 para os pobres, 0,45–0,65 para os vulneráveis e 0,10–0,30 para os ricos; o 0,40 da classe média é **design**.

## Juro e reservas

$$r = r_{\text{sov}} + a\,\mathcal{A} + 0{,}04\,S, \qquad \mathcal{A} = \text{clip}_{[0;\ 1]}\Big(1 - \frac{R_{\text{fx}}}{0{,}6\,R^*}\Big)$$

$$R^* = 5 + 10\,open + 4\,\mathbb{I}_{\text{BC}} + 3\,\mathbb{I}_{\text{GOLD}}$$

$a = 0{,}05$, ou $0{,}10$ no Padrão-Ouro: é a regra do jogo, o aperto que defende a paridade. A equação do trilema (image364) não entra como está: $r_{\text{sov}}$ nunca cai abaixo dos 3,5% da âncora mundial, e ela devolveria sempre $r_{\text{sov}}$.

O estresse bancário perde 12% por trimestre.

## Desemprego aberto na cidade

$$u^* = \text{clip}_{[0;\ 0{,}45]}\Big((0{,}05 + 0{,}12\,w)\,\big(1 - \tfrac{J_{\text{obs}}}{Urb}\big)^+ + (0{,}2 + 0{,}2\,w)\,\frac{(-w\hat y)^+}{\max(0{,}15;\ Urb)} + 0{,}22\,w\,S\Big)$$

$u$ persegue $u^*$ a 35% por trimestre. $J_{\text{obs}}$ são os empregos formais de Todaro (`sociedade-3b.md`). O coeficiente de Okun vai de 0,2 (agrário) a 0,4 (industrial), como no doc 1. Formal + informal + desemprego = 100% da cidade.

## Comércio e metal (uma vez por trimestre, para o mundo)

$$X_i = 100\,open_i\,access_i\,g_i\,\big[0{,}25(\theta_i - \bar\theta) + 0{,}2(h_i - 1)s_{\text{agr},i} + 0{,}15\tfrac{\tau_i - \tau_{0,i}}{40} - 0{,}6\,w\hat y_i + 0{,}35\,(access_i - 1)\big] - P_i + 0{,}06\,F_i$$

$$P_i = \begin{cases} 0{,}3\,(R_i - R^*_i) & R_i > R^*_i \\ 4\,\ln\big(\max(0{,}02;\ R_i / R^*_i)\big) & R_i \le R^*_i \end{cases}$$

1. $g$ = 1,18 no Padrão-Ouro (doc 9 A2: comércio +15% a +20%), senão 1. $h$ é a safra e $\tau - \tau_0$ a alta da alfândega sobre a de partida.
2. $P$ é o fluxo metálico de Hume: quem junta metal demais fica caro e perde saldo, e quem fica sem metal barateia. Abaixo da meta ele é em log (os preços seguem a quantidade de metal). Com a forma linear dos dois lados, as cidades-estado sem indústria ficavam com reserva zero por 60 anos; com log dos dois lados, a reserva máxima de 1870 ia de 53% a 91% do PIB.
3. **O mundo fecha em zero:** a soma mundial de $X_i Y_i$ é repartida entre todos na proporção do volume de comércio.
   Desde a 5a, o volume é $open_i\,access_i\,Y_i$ (`geopolitica-doc4.md`). $\bar\theta$ continua a média dos **soberanos**: contra a média ponderada dos parceiros, as crises bancárias saíam da faixa.
4. $CA = X - 3{,}5\%\,F + Rem$ (âncora dos Consols). As remessas do mundo somam zero, e $NX = CA + 3{,}5\%\,F - Rem$.
5. O déficit é coberto por empréstimo na fração $\phi = (0{,}2 + 0{,}6\,\Phi_{\text{cred}})(1 - S)(1 - \mathcal{A})$, e 0 sob racionamento. O resto sai em metal, até onde houver metal. **Dependências (24/12/2026):** a moeda delas é a da metrópole, então $\phi$ sobe até $1 - 4\,(R - 0{,}02\,R^*)/(-CA)$, o bastante para o metal não cair abaixo de 2% da meta (design). O que falta vira dívida externa. Sem isso, com o ouro do mundo crescendo 1% ao ano e o produto bem mais, de 3 a 10% das campanhas tinham uma colônia sem metal nenhum em algum ano entre 1934 e 1976 (202 sementes). A dívida externa das colônias não passou de 9% do PIB em 12 mundos.
6. Os superavitários recebem exatamente o que os deficitários pagam, na mesma proporção entre empréstimo e metal. Logo $\sum CA_i Y_i = 0$ e $\sum F_i Y_i = 0$ em todo trimestre.
7. O metal do mundo cresce 1% ao ano (design: mineração).

## Pressão cambial (image363)

$$EMP = \text{clip}_{[0;\ 1]}\Big(0{,}45\,\text{clip}_{[0;\ 1]}\big(\tfrac{-CA}{3{,}25}\big) + 0{,}35\,\mathcal{A} + 0{,}20\,(Def - 0{,}05)^+(1 + K_{\text{open}})\Big)$$

Pesos e o piso de 5% do déficit são do doc. $K_{\text{open}}$ é 1 no Padrão-Ouro e 0,5 fora dele. O doc usa a sobrevalorização do câmbio no primeiro termo; aqui entra o déficit externo (**design**), porque câmbio real é da Fase 6.

## Partida

`initSfc` põe crédito, tendência, reservas e desemprego na meta e $\bar D = D$. O PIB e o salário de 1771 não mudam. Serve ao gerador e às migrações de save.

## Quem lê

| Onde | O quê |
|---|---|
| Ψ (`psi.md`) | $EMP$ e $S$, no componente do Estado |
| Indústria (`industria-b2.md`) | $r$ na barreira; $CR$ e $K_{\text{merc}}$ como capital que limita o ritmo |
| Grupos (`grupos.md`) | $u$ na meta do SIN |
| Crises (`crises-era0.md`) | crise bancária, parada súbita e revolta juvenil |

## Medido

100 sementes × 100 anos no motor (`tools/sim.ts --verbose`), salvo indicação:

| Medida | Alvo | Resultado |
|---|---|---|
| Soma mundial de $CA$ e de $F$ | 0 | $3\cdot10^{-15}$ |
| D1 em 1771 / 1800 / 1820 / 1850 / 1870 | ≥ 80% | 100% / 95% / 93% / 96% / 95% |
| Hiato dos países industriais em 1870 | mediana ~0 | −0,1% (de −11,4% a +5,2%) |
| Hiato médio de 100 anos, país com 10 anos ou mais de Era 1+ | entre −1% e +1% | dentro (teste, 3 sementes) |
| Desemprego urbano na Era 2, 1870 | 4–12% | mediana 6,4% |
| Reservas em 1870 | nenhum soberano em 0 | 1,4 / 6,3 / 46,1% do PIB (mín / mediana / máx) |
| Dívida externa em 1870 | — | −8,2 / 0,8 / 20,2% do PIB |
| Variação do Gini em 100 anos | sobe com a indústria | +0,058 nos industriais, −0,014 nos agrários |
| Padrão-Ouro / IR / emprestador de última instância em 1870 | emergentes | 10% / 16% / 7% dos soberanos |
| 200 anos, 20 sementes | sem `NaN` | nenhum; reservas ≤ 68% e dívida externa ≤ 19% do PIB |

As crises financeiras estão em `crises-era0.md`. Esta tabela é da 3c, antes das colônias e do comércio bilateral; as medidas da 5a estão em `geopolitica-doc4.md`.

# Economia planificada (modo `PLAN`, Fase 4c)

Doc 9 C3 (Tabela C3.1) e doc 8. Código em `src/engine/economy/plan.ts`. O decreto exige Era 4, Leninismo no poder e $C_{\text{est}} > 0{,}45$. Como o motor para na Era 2 até as Fases 6 e 8, **não se alcança jogando**: os testes forçam o estado.

## Produção

$$Y_{\text{ind}} = Y_0\,A\,\Big[0{,}35\,(K/K_0)^\rho + 0{,}65\,(L/L_0)^\rho\Big]^{1/\rho}, \qquad \rho = \frac{\sigma - 1}{\sigma}$$

A CES é normalizada no dia da entrada: $K = K_0 = 2\,Y^*$, $L_0 = \theta\,Pop$, $A = 1$. O produto de entrada é o do mercado. $\sigma = 0{,}35$ (doc: 0,30 a 0,40): capital sozinho rende cada vez menos.

Com a reserva $f = \text{clip}\big(\min(agr\,(1 - \theta);\ 2{,}5\,(0{,}55 - \theta))/0{,}25\big)$:

- $\dot\theta = 0{,}015\,f$ por ano;
- $\dot A/A = \text{clip}_{[-0{,}8\%;\ 3\%]}\big(2{,}8\%\,f - 1{,}5\%\,(k - 1{,}15)_+\,0{,}35/\sigma\big)$, com $k$ = K/Y relativo ao da entrada;
- $\dot K = 0{,}32\,Y^* - 0{,}05\,K$.

## Orçamento e crédito

- Excedente das estatais: completa a receita até $(45 + 15\,C_{\text{est}})\%$ do PIB (doc: 45 a 60%), × $\text{clip}_{[0{,}65;\ 1]}(1 - 0{,}22\,(k - 1{,}4)_+)$.
- Investimento do plano: $0{,}94 + 0{,}06\,(k - 1{,}5)_+$ do excedente. Sem dinheiro, é o que os serviços deixam das deduções (`transicao-8a.md`).
- Comércio exterior pela metade, meta do Gini −0,10, sem bolha de crédito nem crise bancária.

## Entrada e saída

Tudo muda de uma vez e o PIB não salta: refaz-se a produção, depois a arrecadação, depois o histórico de receita (senão a entrada abriria uma revolta fiscal) e, por fim, a demanda normal, para o hiato ficar onde estava. A entrada suspende o Padrão-Ouro. Na saída, a produtividade da indústria é a que dá o mesmo produto.

**Medido** (estado forçado, entrada com θ de 15%): θ de 0,15 para 0,45 e renda 50% maior em 20 anos. A produtividade para perto do 25º ano e cai 0,8% ao ano dali em diante, com o K/Y acima de 4.

