# Equações — economia orgânica da Era 0 (B1) e moeda metálica (A2)

Transcrito dos PNGs do doc 9 (§B1, §A2) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image166 | $Y_{\text{agr}}$ | Produção agrária |
| image154 | $X_{\text{eff}}$ | Terra arável efetiva (terra doméstica + acres fantasmas) |
| image165 | $X_{\text{dom}}$ | Terra doméstica |
| image162 | $A$ | Produtividade |
| image157 | $w_t$ | Salário real |
| image156 | $G_{\text{guild}}$ | Força das guildas, 0–1 |
| image155 | $K_{\text{merc}}$ | Capital mercantil e proto-indústria |
| image168 | $Comp_{\text{priv}}$ | Monopólio de companhias privilegiadas, 0–1 |
| image161 | $Merc$ | Índice mercantilista (proteção), 0–1 |
| image190 | $\Phi_{\text{cred}}$ | Credibilidade soberana, 0–1 |
| image160 | $\theta_{\text{ind}}$ | Peso do setor industrial (B2, Fase 3) |
| image177 | $C_2/C_3$ | Classes que protestam contra a abolição das guildas |

## Equações do B1

Produção agrária (image175):

$$Y_{\text{agr},t} = A_{\text{agr},t}\,(X_{\text{eff},t})^{\alpha}\,(L_{\text{agr},t})^{1-\alpha}, \qquad \alpha = 0{,}35$$

Ajuste malthusiano (image170):

$$g_{L,\text{malth},t} = \beta_M \ln\!\left(\frac{w_t}{w_s}\right) - \mu_{\text{choque},t}, \qquad \beta_M = 0{,}015/\text{ano}\ (\text{meia-vida} \approx 132\ \text{anos})$$

Efeito duplo das guildas (image167):

$$g_{A,\text{man},t} = g_A^{\text{base}}\,(1 - 0{,}65\,G_{\text{guild},t}), \qquad \Delta H_{\text{art},t} = 0{,}012\,G_{\text{guild},t}\,(1 - 0{,}5\,G_{\text{guild},t}) - \delta_H\,H_{\text{art},t}$$

Prêmio de risco soberano (image176; texto cortado na imagem após "âncora Consols 3,3% vs. França"):

$$r_{\text{sov},t} = 0{,}030 + 0{,}075\,(1 - \Phi_{\text{cred},t}) + 0{,}040\,\max(0,\ d_t - 0{,}80)\,(1 - 0{,}7\,\Phi_{\text{cred},t})$$

Credibilidade soberana (image169):

$$\Phi_{\text{cred},t+1} = \Phi_{\text{cred},t} + 0{,}035\,\big(\text{ConfLeg}_t \cdot \text{LibComp}_t \cdot B_{\text{fin},t} - \Phi_{\text{cred},t}\big) - 0{,}45\,\mathbb{I}(\text{Default}_t)$$

Desde a 3b, o ajuste malthusiano não é mais aplicado como fórmula: a população sai das coortes, e o salário age sobre fecundidade e mortalidade (`sociedade-3b.md`). A equação acima só define a TFR de partida no gerador.

## Gatilhos do B1 (para a 2b)

| Crise | Condição | Imagem |
|---|---|---|
| Crise de subsistência | quebra de safra > 20% com $WR_{\text{bb}} < 1{,}0$ e bloqueio de importações → mortalidade +1,5% a +4,0% | image174 |
| Bolha de companhia | $Comp_{\text{priv}} > 0{,}60$ e custo militar colonial > lucro comercial por 3 anos | image173 |
| Crise fiscal da Coroa | serviço da dívida > 45% da receita com $\Phi_{\text{cred}} < 0{,}40$ | image172 |

## A2 — regimes MET e BIM

| Imagem | Conteúdo |
|---|---|
| image358 | $M_{\text{reg}}$, regime ativo ∈ {MET, BIM, GOLD, INTW, BW, FLOAT} |
| image265 | $R_{\text{fx}}$, reservas metálicas (% do PIB) |
| image350 | $\rho_{\text{legal}},\ \rho_{\text{mkt}}$, razão prata/ouro legal e de mercado (10–30) |
| image371 | $\rho_{\text{legal}}$; cunhagem livre a 15,5:1 em BIM |
| image372 | $M_0 <$ … (base lastreada; número cortado na imagem) |
| image381 | $M_{\text{aut}} =$ … (número cortado; o texto diz "sem autonomia monetária" → 0) |
| image373 | $\rho_\pi = 0{,}15$, persistência da inflação sob âncora metálica |

Juro doméstico sob o trilema (image364). Só transcrição: a 3c usa outra regra de juro, porque esta devolveria sempre $r_{\text{sov}}$ (`sfc-3c.md`).

$$i_t = \beta_{\text{tri}}\,(i^*_t + \sigma_{\text{risco},t}) + (1 - \beta_{\text{tri}})\,i^{\text{dom}}_t - \phi_{\text{FR}}\,FR_t, \qquad \beta_{\text{tri}} = \text{clip}_{[0,1]}(E_{\text{fix},t} \cdot K_{\text{open},t})$$

Pressão de ataque especulativo (image363). Vale desde a 3c, com o déficit externo no lugar da sobrevalorização (`sfc-3c.md`).

$$EMP_t = 0{,}45\max(0, \text{Overval}_t) + 0{,}35\max\!\left(0, \frac{R_{\min} - R_{\text{fx},t}}{R_{\min}}\right) + 0{,}20\max(0, \text{Def}_{\text{fisc},t} - 0{,}05)\,(1 + K_{\text{open},t})$$

**Lei de Gresham: a fonte está cortada.** Na tabela do A2, a condição de ruptura do MET/BIM termina em "se $\rho_{\text{mkt}} - \rho_{\text{legal}}$". No `word/document.xml` do `.docx` original, essa célula contém só `\rho_{mkt} - \rho_{legal}`. O limiar e a coluna de efeitos do MET/BIM não existem na fonte. O limiar usado na 2b é design (abaixo).

## Escolhas de design (Politia)

| Item | Valor | Por quê |
|---|---|---|
| Produto efetivo (3c) | $Y = Y^*(1 + \text{hiato})$, com $Y^*$ = soma dos setores | As parcelas setoriais usam $Y^*$ e somam 100%. O hiato vem da demanda (`sfc-3c.md`) e é 0 nas fronteiras |
| Meta de $B_{\text{fin}}$ (3c) | $\min(0{,}9;\ 0{,}5\,K_{\text{merc}}/Y + 0{,}5\,\theta + 0{,}2\,\mathbb{I}_{\text{BC}})$, mais o maior entre o termo dos bancos modernos da 5a (`geopolitica-doc4.md`) e o das caixas de poupança, abaixo | Sem $\theta$, a profundidade bancária caía na industrialização, porque $K_{\text{merc}}/Y$ cai |
| Caixas de poupança (dez. 2026) | $0{,}25\,\min\big(1;\ \tfrac{\text{anos sem calote}}{30}\big)\,\text{clip}\big(1 - \tfrac{Debt}{60}\big)\,\text{clip}(2\,Lit)$; só soberanos, sem banco central e antes da Era 2. Com ele, $B_{\text{fin}}$ anda 6% da distância por ano, como nos bancos modernos | Sem fábrica nem comércio grande, a meta de um reino continental parava perto de 0,10. A dívida consolidada pede 0,30, e o banco central, que daria +0,20, pede 0,40: um círculo fechado, por mais rico que o Tesouro fosse |
| $w_s$ do malthusiano (desde a 3b, só na TFR de partida) | $WR_{\text{bb}} = 0{,}85 + Lit$ | Com $w_s = 1{,}0$, as Fronteiras perderiam ~77% da população até o equilíbrio. Somar a alfabetização segura o crescimento dos países ricos (Marítimo e Cidade-Estado cresciam ~1,75%/ano com 0,85 fixo e deslocavam a composição mundial do D1). O mundo cresce ~0,5%/ano, perto do histórico de 1750–1820. |
| $w_t$ | $WR_t = \kappa\,(1-\alpha)\,Y_{\text{agr}}/L_{\text{agr}}/730$ | Salário = produto marginal agrário. $\kappa$ é calibrado no gerador para $WR_0$ da B5.1. |
| $g_A^{\text{base}}$ (manufatura) | 0,2%/ano | Crafts–Harley: PTF ~0,1%/ano em 1760–1800 com guildas fortes. Com 0,6%, o PIB/cap das colônias subia 12–20% até 1820 e estourava a faixa do D1. |
| $g_A$ agrária | 0,1%/ano | Compensa a diluição malthusiana; mantém o PIB/cap mundial ~estável até 1820 (D1.1) |
| $\delta_H$ | 0,03/ano | $H_{\text{art}}$ nasce no estado estacionário $0{,}012\,G(1-0{,}5G)/\delta_H$ |
| $Y_{\text{man}}$ | $A_{\text{man}}(1 + H_{\text{art}})\,L_{\text{non}}$ | O capital humano artesanal eleva a produtividade não agrária |
| $Y_{\text{merc}}$ | $r_{\text{merc}}\,K_{\text{merc}}$, com $r_{\text{merc}} = 0{,}08\,(1 + 0{,}3\,Merc)$ no litoral | Retorno do capital mercantil |
| $\Delta K_{\text{merc}}$ | $0{,}25\,Y_{\text{merc}} - 0{,}02\,K_{\text{merc}}$ por ano | Reinvestimento de lucros (B1: "acumula lucros") |
| Cercamentos (3b) | produção agrária × $(1 + 0{,}15\,Enc)$; salário × $(1 - 0{,}05\,Enc)/(1 + 0{,}15\,Enc)$ | `sociedade-3b.md` |
| $X_{\text{eff}}$ | $\sum_i (\text{arable}_i + 0{,}2)$ das províncias do país | Os acres fantasmas entram por cima, em `industria-b2.md` |
| Choque de safra | $h = e^{0{,}06 Z}$; com prob. 4%/ano, $h \times U(0{,}70; 0{,}85)$ | Quebra > 20% em ~1 ano a cada 25 |
| $\mu_{\text{choque}}$ | $U(1{,}5\%; 4{,}0\%)$ se $h < 0{,}80$ e $WR < 1{,}0$; metade com subsídio do pão | B1, crise de subsistência |
| Meta de $\Phi_{\text{cred}}$ | $(\text{ConfLeg}\cdot\text{LibComp}\cdot B_{\text{fin}})^{1/3}$ | O produto puro leva a Grã-Bretanha (Φ ≥ 0,65 pelo invariante 3) a ~0,18. A média geométrica preserva "precisa dos três" e dá ~0,55 para ela e ~0,11 para a França. ConfLeg = Leg, LibComp = Lib. |
| Juro da dívida existente | cupom $i_{\text{eff}}$ anda 5%/ano rumo a $r_{\text{sov}}$; nasce em $0{,}025 + 0{,}05\,(1-\Phi)$ | Consols são perpétuos; a fórmula marginal dá ~6% para a GB, contra 3,3% da âncora. GB com Φ 0,8 nasce em 3,5%; França com Φ 0,2, em 6,5% (âncora 6,8%). |
| Dívida não consolidada | $r_{\text{sov}} + 2$ p.p. | Adiantamentos de arrendatários e dívida flutuante |
| Calote automático (2a) | serviço > 60% da receita → dívida × 0,5 e $\mathbb{I}(\text{Default}) = 1$ | Evita dívida explosiva sem IA. Na 2b só vale para colônias e fronteiras; nos soberanos vira opção da crise fiscal da Coroa (`crises-era0.md`). Desde a 2b o estoque que sobra mantém o cupom contratado: repreçá-lo ao $r_{\text{sov}}$ anulava o alívio |
| Limiar de Gresham (2b) | $\lvert\rho_{\text{mkt}} - \rho_{\text{legal}}\rvert > 0{,}5$ | Fonte cortada (ver acima) |
| Deriva de $\rho_{\text{mkt}}$ (2b) | mensal: $\rho \mathrel{+}= 0{,}01(15{,}5 - \rho) + 0{,}05 Z$ | Desvio estacionário ~0,35, como 15,0–16,0 no séc. XIX |
| Inflação | omitida na Fase 2 | $\rho_\pi = 0{,}15$ sob âncora metálica é quase ruído branco de média zero; entra com papel-moeda |
