# Equações — decolagem industrial e grande divergência (B2)

Transcrito dos PNGs do doc 9 (§B2) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**. Código: `src/engine/economy/industry.ts` e `organic.ts`.

## Símbolos

| Imagem | LaTeX | Significado | No código |
|---|---|---|---|
| image160 | $\theta_{\text{ind}}$ | Peso do setor industrial, 0–0,55 | `econ.theta` |
| image193 | $\Omega_{wE}$ | Razão salário-energia, 0,2–10 | `takeoff().omega` |
| image185 | $IRR_{\text{mec}}$ | Retorno da mecanização | `takeoff().irr` |
| image191 | $r_{\text{hurdle}}$ | Retorno mínimo exigido | `takeoff().hurdle` |
| image184 | $U_{\text{know}}$ | Conhecimento útil, 0–1 | `uknow` |
| image171 | $Coal_{\text{acc}}$ | Carvão acessível, 0–1 | `coalAccess(c)` |
| image189 | $GA$ | Acres fantasmas, 0–2,5 | `econ.ga` |
| image192 | $D_{\text{tech}}$ | Difusão tecnológica internacional | `takeoff().dTech` |
| image207 | $ProtProp$ | Segurança da propriedade, 0–1 | `takeoff().prot` |
| image156 | $G_{\text{guild}}$ | Força das guildas, 0–1 | `gguild` |

## Equações do doc

Retorno da mecanização (image186):

$$IRR_{\text{mec}} = 0{,}06\,\Omega_{wE}^{0{,}75}\Big(0{,}4 + 0{,}6\,\tfrac{w}{r_K}\Big)(1 - 0{,}45\,G_{\text{guild}})(0{,}5 + 0{,}5\,ProtProp) + 0{,}08\,D_{\text{tech}}$$

Peso da indústria (image198), com $\psi = 0{,}05$/ano no doc (image197, design):

$$\Delta\theta_{\text{ind}} = \text{clip}_{[-0{,}005;\ 0{,}025]}\Big(\psi\,\max(0,\ IRR_{\text{mec}} - r_{\text{hurdle}})\,U_{\text{know}}^{0{,}6}\,(1 + 0{,}35\,GA)(1 - \theta_{\text{ind}})\Big)$$

Produto e terra efetiva (image188):

$$Y = (1-\theta_{\text{ind}})\,Y_{\text{agr}} + \theta_{\text{ind}}\,Y_{\text{mod}}, \qquad X_{\text{eff}} = X_{\text{dom}}(1 + GA)$$

Barreira: $r_{\text{hurdle}} = r_{\text{sov}} + 0{,}10$ (âncora de ~15% na Europa do séc. XVIII).

## Gatilhos do doc

| Gatilho | Condição | Imagem |
|---|---|---|
| Era 2 (pioneiro) | $\theta \ge 0{,}22$, $Coal_{\text{acc}} \ge 0{,}50$, $U_{\text{know}} \ge 0{,}55$ | image194, 199, 195 |
| Agitação ludista | $\Delta\theta > +1{,}2$ p.p./ano com salário real parado | image201 |
| Armadilha de salário baixo e energia cara | $\Omega_{wE} < 1{,}2$ e $IRR < r_{\text{hurdle}}$ | image205, 202 |
| Bloqueio institucional | $G_{\text{guild}} > 0{,}60$ | image196 |

## Design (Politia)

A image337 ($\Omega_{wE} = \dots$) está cortada. O texto dá as âncoras: 1,0 na França e em Pequim, 3,5 a 5,0 nas bacias britânicas.

| Grandeza | Fórmula (por ano; o motor aplica 1/4 por trimestre) | Por quê |
|---|---|---|
| $\psi$ | 0,035 | com 0,05 o pioneiro chega à Era 2 em 1794, cedo demais, e o PIB estoura; com 0,03 só 1 país chega até 1870 |
| $Coal_{\text{acc}}$ | $\min(1;\ coal + 0{,}4\,canais)$ | o doc fala em energia até 40% mais barata com canais |
| $\Omega_{wE}$ | $WR / (1{,}3 - 0{,}75\,Coal_{\text{acc}})$, em [0,2; 10] | França ~1,2; bacia britânica ~4 a 5 |
| $w/r_K$ | $0{,}8\,WR$ | calibrado com as âncoras acima |
| $ProtProp$ | média de Leg, Lib e $C_{\text{est}}$ | o doc só aponta para o doc 2 |
| $D_{\text{tech}}$ | $mach\,\big(0{,}5\min(1;\ 2\,open) + 0{,}5\,U_{\text{know}}\big)$ | a difusão chega pelo comércio e pelo conhecimento |
| $mach$ | nasce 0; +0,02 enquanto 2 países estiverem na Era 2; teto 2 | o doc 9 tem duas regras; o PLANO5 §7 escolheu o 2º país |
| Canais | $+0{,}015$ por p.p. do PIB gasto (× 1,5 na Era 2, ferrovias) $-\ 0{,}01\,canais$, em [0; 1] | 2% do PIB enche a malha em ~40 anos |
| $U_{\text{know}}$ | $(0{,}006\,alfab + patentes)(1-U) + 0{,}02\min(1;\ 2\,open)(U_{\text{líder}} - U)$ | alfabetização, patentes e contato com o líder |
| Patentes | 0,03 (doc); 0,015 na Era 0 | o doc diz que academias levam 10 a 18 anos para render |
| $GA$ | $0{,}25\,open\,\dfrac{X_{\text{colônias}}}{X_{\text{dom}}} + Coal_{\text{acc}}\min(1;\ \theta/0{,}22)$, teto 2,5 | terra das colônias e carvão usado |
| $X_{\text{eff}}$ | $X_{\text{dom}}\,\dfrac{1+GA}{1+GA_0}$ | $GA_0$ é o valor de 1771: as colônias já estão no PIB inicial |
| $Y_{\text{mod}}$ por trabalhador | nasce 4.500; +0,6%/ano; recebe a competência do líder (A6) | |
| Urbanização | empregos formais de $\theta$ e migração esperada (`sociedade-3b.md`) | na 3a era $+0{,}6\,\Delta\theta$ |
| Barreira (3c) | $r_{\text{hurdle}} = r + 0{,}10$, com $r$ = juro doméstico | o juro soma a $r_{\text{sov}}$ o aperto por falta de reservas e o estresse bancário (`sfc-3c.md`) |
| Capital (3c) | ritmo de $\theta$ × $\min\big(1;\ \frac{K}{0{,}8}\big)$, com $K = \frac{CR}{100} + \frac{K_{\text{merc}}}{Y} + 0{,}3\,\mathbb{I}_{\text{fomento}}$ | o banco de fomento vem com o decreto da indústria nascente e fica depois de $\theta = 0{,}22$; quem não tem crédito nem riqueza mercantil investe devagar; o banco de fomento compensa parte. Só soberanos: colônias não têm SFC |
| Cercamentos (3b) | ritmo de $\theta$ × $(1 + 0{,}2\,Enc)$; × 0,6 com a proibição | a terra cercada libera braços |
| Agronomia (dez. 2026) | $\Delta A_{\text{agr}}/A_{\text{agr}} \mathrel{+}= 0{,}025\,\text{clip}(g_{\text{esc}} - 0{,}5)\,Lit\,U_{\text{know}}$ antes da Era 2, com $g_{\text{esc}}$ = gasto em escolas em % do PIB | o salário é o maior fator do retorno, e o jogador não tinha como subi-lo: num jogo real, um reino com dívida zero e 90% de alfabetização ficou 110 anos com $\theta = 0$. O ganho depende do gasto porque a IA nunca passa de 0,2% do PIB antes do vapor, e assim o mundo não muda |
| Desindustrialização | exposição $E = open\,(1 - 0{,}7\,merc)(\theta_{\text{líder}} - \theta)$; $K_{\text{merc}}$ −12%·E, $A_{\text{man}}$ −3%·E | armadilha (c) do doc |
| Era 1 | $\theta \ge 0{,}05$ | o doc só dá o gatilho da Era 2 |

Notas:

- **Trabalho.** $L_{\text{agr}}$ e $L_{\text{man}}$ encolhem por $(1-\theta)$ e a indústria fica com $\theta\,L$. A soma é a população, sem contar ninguém duas vezes.
- **Com $\theta = 0$ e $GA = GA_0$ a conta é idêntica à da Era 0**, até a última casa decimal. Por isso o código escreve `(pop - la0) * (1 - θ)` e `x * ((1 + ga) / (1 + ga0))`: outra ordem de parênteses muda o arredondamento.
- **Pausa de Engels.** Não tem fator próprio. O salário segue o produto marginal no campo, que quase não sobe enquanto a população cresce.
- **Piso de −0,005.** Fica inativo: nada na 3a derruba $\theta$, porque o termo com $\max(0, \cdot)$ nunca é negativo.
- **Capital limita o ritmo, e não o retorno (3c).** Somado à barreira, ele não mudava nada: quem decola já tem capital de 0,9 a 1,6 do PIB. Com 1,0 no lugar de 0,8, o protótipo tinha agitação ludista de menos e uma rodada com 5 revoluções de 1789.

## Alavancas

| Alavanca | Efeito | Trava |
|---|---|---|
| Canais, estradas e prospecção (gasto, 0–3% do PIB) | enche a malha de canais | $C_{\text{est}} > 0{,}15$ |
| Escolas (gasto, 0–2% do PIB antes da Era 3) | acima de 0,5%, sobe o salário no campo | $C_{\text{est}} > 0{,}15$ |
| Lei de patentes (decreto, 12 meses) | conhecimento; SIN −0,05, GC +0,05, IE +0,10 | Lib ≥ 0,20 (doc), alfabetização > 15% (design) |
| Indústria nascente e banco de fomento (decreto, 6 meses) | $Merc$ +0,20; até $\theta = 0{,}22$, barreira −2 p.p. e salário real −5%; capital +0,3 do PIB, sem prazo; SIN −0,05, GC +0,10 | $\theta < 0{,}22$, $B_{\text{fin}} > 0{,}30$ e outro país à frente com $\theta \ge 0{,}10$ |

Bloquear: proteger guildas (B1) e proibir cercamentos (`sociedade-3b.md`). Fechar os portos (decreto da 5a, só na Era 0) corta 85% da abertura que entra em $dTech$, na difusão do conhecimento e na desindustrialização: `geopolitica-doc4.md`.

## Resultado da agronomia e das caixas de poupança (dez. 2026)

Duas rodadas de 100 sementes em 1771 (até 1913) e duas de 50 em 1950 (75 anos), antes e depois com as mesmas sementes. A segunda rodada não entrou no ajuste.

| Medida | Antes | Depois |
|---|---|---|
| D1 de 1771, menor marco da campanha | 91% e 92% (1900) | 89% e 95% (1900) |
| D1 de 1950, menor marco | 98% e 96% | 96% e 98% |
| Pioneiro na Era 2, mediana por lote de 10 sementes | 1803 a 1820 | 1802 a 1821, e um lote em 1841 |
| Dois industriais até 1871 (sementes 1000 a 1049) | — | 82% |
| Reino continental sem dívida, com escolas e canais a 1,5% do PIB (12 sementes): indústria em 5% | mediana de 1924 nas 9 que decolam; 3 não decolam até 1931 | 1885 a 1907, mediana de 1898, nas 12 |

As diferenças do D1 ficam em até 4 pontos por marco, para os dois lados, dentro do erro de amostra. O reino continental ainda não decola antes de 1881: sem as máquinas estrangeiras baratas, o salário dele não basta.

## Resultado no sim da 3a (100 sementes × 100 anos)

Com as guerras da 5b (300 sementes): pioneiro por volta de 1811 (98% das sementes), segundo país em 74% das partidas até 1871, com mediana por lote de 1836 a 1854, e D1 de 1870 em 89%. O `tools/sim.ts --d1` falha com menos de 60% das partidas com dois industriais.

Com o crédito e o comércio da 3c: pioneiro em 1802 / 1811 / 1825 (97% das sementes), segundo país na mediana de 1843, agitação ludista em 0,58 por país industrializado e D1 de 1870 em 97%.

Com a sociedade da 3b: pioneiro em 1803 / 1810 / 1823 (95% das sementes), segundo país na mediana de 1846, agitação ludista em 0,93 por país industrializado e D1 de 1870 em 91%.

Calibrado com 50 sementes em duas rodadas; as outras 50 não entraram no ajuste.

| Medida | Alvo | Resultado |
|---|---|---|
| Pioneiro na Era 2 | mediana entre 1810 e 1835; ≥ 80% das sementes até 1870 | quartis 1805 / 1814 / 1830; 91% |
| Quem é o pioneiro | sem roteiro | 82 Impérios Marítimos e 9 Cidades-Estado |
| Segundo país | — | mediana 1859; em parte das sementes, nunca |
| Países na Era 2 em 1870 | mediana 2 a 5 | 2 (máximo 4) |
| Soberanos com $\theta < 0{,}10$ em 1870 | ≥ 60% | mediana 86% |
| Agitação ludista por país industrializado | 0,3 a 1,5 | 0,88 |
| D1 em 1800, 1820 e 1850 | ≥ 80% | 95%, 95%, 97% |
| D1 em 1870 | só relatório até a 3b | 77% |

- O que reprovava 1870 na 3a: TFR (30 de 100), spread (20), bancos centrais (20) e urbanização (11). Na 3b: bancos centrais (25), spread (15), urbanização (7) e alfabetização (6).
- **As alavancas importam.** Com o jogador num Império Marítimo, 20 sementes até 1851: sem ordens, $\theta$ mediano de 3% e 5 partidas na Era 2; com canais a 2%, patentes, dívida consolidada e guildas abolidas, 36% e 12 partidas.
- **O Reino Agrário não decola até 1851** nem com tudo isso: a armadilha de salário baixo e energia cara segura. A saída são as máquinas baratas, depois do 2º país na Era 2.
