# Equações — sociedade: coortes, escola, cidades, povos e estado observado (Fase 3b)

Parte do doc 3 (§1, §2 e §4; image8 e image13) e do doc 9 (B1, cercamentos). O doc 2 §2 descreve o grupo das regiões sem dar equações. Onde o doc não dá número, a linha diz **design (Politia)**. Código: `src/engine/systems/society.ts`, `src/engine/observed.ts` e `src/engine/economy/organic.ts`.

## Símbolos

| Símbolo | Significado | No código |
|---|---|---|
| $P_0 \dots P_4$ | População de 0–14, 15–24, 25–44, 45–64 e 65+ anos | `soc.ages` |
| $TFR$, $e_0$ | Filhos por mulher e expectativa de vida ao nascer | `demo.tfr`, `demo.e0` |
| $w$ | Salário em cestas básicas, sem o choque da safra | `wageBase(c)` |
| $\theta$ | Peso da indústria | `econ.theta` |
| $Enc$ | Terra cercada, 0–1 | `econ.enclosure` |
| $m$ | Fatia das minorias na população | `soc.minority` |
| $RQ$ | Polarização étnica, 0–1 | `soc.rq` |

## Coortes (§1, janeiro)

Desde a 4a, cada coorte também leva os seus valores, e o crime acima do de partida baixa $e_0^*$ (`instituicoes-4a.md`).

As 5 coortes são do doc (versão enxuta do CCMPP). As saídas são simultâneas, por envelhecimento e morte, e a tábua de mortalidade é **design**:

$$P_k' = P_k\,(1 - a_k - f\,\mu_k) + a_{k-1}\,P_{k-1}, \qquad P_0' = P_0\,(1 - a_0 - f\,\mu_0) + \frac{0{,}488}{30}\,TFR\,(P_1 + P_2)$$

- $a = (1/15;\ 1/10;\ 1/20;\ 1/20;\ 0)$ e $\mu = (0{,}042;\ 0{,}009;\ 0{,}013;\ 0{,}028;\ 0{,}105)$.
- $f$ é o fator de mortalidade que reproduz $e_0$, achado por bisseção.
- A população é a soma das coortes. **O freio malthusiano do B1 ($\beta_M$, `economia-era0.md`) deixou de ser uma fórmula**: agora vem do efeito do salário sobre $TFR$ e $e_0$.
- A fome multiplica todas as coortes por $1 - \mu_{\text{choque}}$, por cima das mortes normais.

Metas, com ajuste de 12% ao ano (doc: $TFR_t = 0{,}88\,TFR_{t-1} + 0{,}12\,TFR^*$):

$$TFR^* = \text{clip}_{[1{,}2;\ 8]}\big(k_T\,w^{0{,}20}\,e_0^{-0{,}30} - 1{,}5\,Lit - 2\,Urb\big)$$

$$e_0^* = \text{clip}_{[20;\ 85]}\big(k_e\,w^{0{,}25}\,(1 + 0{,}25\,U_{\text{know}}) - 8\,Urb\big)$$

As elasticidades são design. A identidade de Bongaarts (image14) não entra: ela pede nupcialidade, contracepção e aborto, que nenhum sistema das Eras 0 a 2 move. $k_T$ e $k_e$ são calibrados por país para ele nascer na própria meta, como `kappa` e `ga0`.

**Partida.** O gerador escolhe, dentro da faixa da A3.1, a $TFR$ que faz a população crescer $0{,}015\ln(w/(0{,}85 + Lit)) + 0{,}2\%$ ao ano. Com a $TFR$ sorteada, os impérios cresceriam 0,9% ao ano. O sorteio antigo continua sendo consumido: a mesma semente dá o mesmo mapa.

**Colônia de povoamento.** A terra cresce a 70% do crescimento da população e nunca encolhe (design: fronteira aberta).

**Jovens em Ψ.** $A_{20\text{–}29} = \text{clip}_{[0{,}7;\ 1{,}4]}\big(\frac{P_1}{P_1 + P_2 + P_3 + P_4} / 0{,}28\big)$ (`psi.md`).

## Escola (janeiro, design)

Cada coorte leva a sua instrução ao envelhecer. Só quem faz 15 anos traz a escola de hoje. A alfabetização do país é a média dos adultos.

$$s^* = s_0 + 0{,}3\,Urb + 0{,}35\,G_{\text{escolas}}\,\frac{C_{\text{est}}}{0{,}5}, \qquad \Delta s = 0{,}06\,(s^* - s)$$

$G_{\text{escolas}}$ está em % do PIB e, desde a 4a, é multiplicado pela eficiência do gasto (`instituicoes-4a.md`). $s_0$ é calibrado para o país nascer parado.

## Cidades (§4, Harris–Todaro, image8, trimestral)

O doc dá a condição de equilíbrio: o campo para de mandar gente quando o salário urbano esperado iguala o rural. No motor (design):

- Empregos formais por habitante: $J = j_0\,(1 - 0{,}5\,\theta) + 0{,}6\,\theta$.
- Prêmio urbano: $\pi = \text{clip}_{[1{,}05;\ 3]}\big(1{,}2\sqrt{\rho/\rho_0}\big)$, com $\rho = \frac{(Y_{\text{man}} + Y_{\text{mod}})/L_{\text{não agr}}}{w}$.
- Meta: $Urb^* = \text{clip}_{[0{,}01;\ 0{,}85]}\big(J\,\frac{\pi - 0{,}4}{0{,}6}\big)$, com ajuste de 15% ao ano (7,5% com servidão, desde a 4a).
- Setor informal: $\max(0;\ 1 - J/Urb - u)$, com $u$ = desemprego aberto (`sfc-3c.md`). Os dois juntos nascem em 25%. Cada emprego novo atrai mais de um migrante: é o paradoxo de Todaro.
- $j_0 = \max\big(0;\ \frac{0{,}75\,Urb - 0{,}6\,\theta}{1 - 0{,}5\,\theta}\big)$ na partida, para um save com indústria também nascer parado.

O comércio ficou fora de $\rho$: com ele, a urbanização de 1870 derrubava a aprovação no D1 de 100% para 80% no protótipo.

Formal + informal + desemprego = 100% da cidade. Até a 3b, quem não tinha emprego formal contava todo como informal. O desemprego aberto vem do ciclo, dos bancos e da folga de Todaro (`sfc-3c.md`). $J$ é o emprego formal estrutural: numa crise aguda (menos de 0,02% dos trimestres), $J/Urb + u$ passa de 1, o informal zera e a tela mostra o formal já descontado.

**No mapa (janeiro).** Cada província guarda a sua fração urbana. O ganho vai por peso $P_i\,(1 + 7\,\mathbb{I}_{\text{capital}} + 3\,\mathbb{I}_{\text{litoral}} + 2\,rio + 6\,carvão\,\min(1;\ \theta/0{,}22))$, com teto de 90% por província; o que passa dele vai para as outras. O campo encolhe por igual. Se a cidade encolhe, o povo volta para o campo na mesma proporção.

## Cercamentos (doc 9 B1, design nos números)

| Situação | Avanço de $Enc$ por ano | Indústria |
|---|---|---|
| Sem decreto | $0{,}01 \cdot open$ | ritmo × $(1 + 0{,}2\,Enc)$ |
| Promovidos (decreto de 12 meses) | 0,03 | ritmo × $(1 + 0{,}2\,Enc)$ |
| Proibidos (decreto imediato) | 0 | ritmo × 0,6 |

Produção agrária × $(1 + 0{,}15\,Enc)$ e salário × $\frac{1 - 0{,}05\,Enc}{1 + 0{,}15\,Enc}$: o ganho vai para o dono da terra, e o salário cai até 5%. $Enc$ nasce em 0, e com ele em 0 a conta é idêntica à da 3a.

O doc diz que proibir rende apoio da elite agrária. Aqui é **neutro** para ela: foi ela quem cercou a terra na Inglaterra.

| Política da IA (60 sementes, 100 anos) | Pioneiro na Era 2 | Segundo país |
|---|---|---|
| Promove quem pode se industrializar (vale) | 1814 | 1845 |
| Nunca promove | 1815 | 1848 |
| Todos proíbem | 1844 | nunca |

## Povos e regiões (§2)

- **Povos:** ~1 por 12 províncias de terra, em sedes distantes, com rng próprio. Fora do núcleo, 80% da província é do povo local e 20% do povo da capital (design).
- **Polarização** (image13): $RQ = 4\sum_i \pi_i^2\,(1 - \pi_i)$. Desde a 4a, pesa na confiança e nas clivagens cruzadas e é um dos gatilhos da guerra civil (`instituicoes-4a.md`).
- **Desigualdade regional:** renda da província = $(1 - urb) + urb \cdot R$, com $R$ = produto por trabalhador da cidade ÷ do campo, em [1; 4]. Desigualdade = $\max(0;\ 1 - \bar y_{\text{minoria}}/\bar y_{\text{núcleo}})$.
- **Grupo GER e revolta regional:** `grupos.md` e `crises-era0.md`.

## Estado observado (§5, design)

O governo só conhece a sociedade por estimativa. PIB, salário, população, urbanização, alfabetização, $TFR$, $e_0$ desde a 3c, Gini e desemprego e, desde a 4a, integridade, confiança e crime aparecem com uma faixa. Tesouro, dívida, crédito e reservas são exatos. Ψ e lealdades também, até a censura passar de 50% (`instituicoes-4a.md`).

$$e = 0{,}01 + 0{,}25\,(1 - q)^2, \qquad q = \frac{L_{\text{adm}} + K_{\text{cad}}}{2}$$

$$\text{valor} = \text{real}\cdot e^{\,b\,e}, \qquad \text{faixa} = \text{valor}\cdot e^{\,\pm e}, \qquad b \in [-1;\ 1]$$

- A faixa sempre contém o número real. Proporções são recortadas em 1.
- $b$ vem de um hash de semente, país, indicador e década, interpolado entre décadas. Não usa o rng do estado.
- **A simulação nunca lê a estimativa**: economia, crises e IA usam o valor real.
- O histórico guarda a estimativa da época, e o "Por quê?" escala total e causas pelo mesmo fator.
- O erro anda devagar, então parte da subida ou queda de uma década é erro de medida. Um país com $q$ = 0,26 erra até 15%. O cadastro resolve.

## Alavancas

| Alavanca | Efeito | Trava |
|---|---|---|
| Escolas (gasto, 0–2% do PIB, passo 0,1) | alfabetização dos jovens; meta do GER −0,05 por 1% | $C_{\text{est}} > 0{,}15$ |
| Promover cercamentos (12 meses) | $Enc$ +3% ao ano; EA +0,10, SIN −0,10, IR −0,05 | $C_{\text{est}} > 0{,}15$ e ainda não promovidos |
| Proibir cercamentos (imediato) | para $Enc$ e freia a indústria; IR +0,05, SIN +0,05 | ainda não proibidos |
| Autonomia regional (6 meses) | base da terra × $(1 - 0{,}25\,m)$; GER +0,25, BUR −0,05, EA −0,05 | $m \ge 10\%$ e ainda não concedida |

Promover e proibir se substituem, inclusive na fila. Conceder e revogar a autonomia (4a) também.

## Resultado no sim (100 sementes × 100 anos)

| Medida | Alvo | Resultado |
|---|---|---|
| D1 em 1771 / 1800 / 1820 / 1850 | ≥ 80% | 100% / 93% / 95% / 100% |
| **D1 em 1870** | **≥ 80%, agora reprova a simulação** | **91%** |
| $TFR$ em 1870 | 4,4–5,8 | 5,1 |
| $e_0$ em 1870 | 29–40 | 32,5 |
| Urbanização em 1870 | 11–22% | 12,9% |
| Alfabetização em 1870 | 13–28% | 23,5% |
| Revolta regional por soberano com minoria, por 50 anos | 0,2–0,8 | 0,35 (0,61 nos primeiros 50 anos) |
| Soberanos que nascem com o GER abaixo de 0,30 | 0 | 0 |
| Crise fiscal da Coroa por soberano, por 50 anos | 0,3–1,5 | 1,47 (1,49 nos primeiros 50 anos) |

No protótipo, a minoria mediana é de 41% da população nos Impérios Continentais, 20% nos Reinos Agrários e 0% nas Cidades-Estado. O setor informal em 1870 vai de 27% (Reino Agrário) a 40% (Império Marítimo) das cidades: quem mais se industrializa atrai mais gente do que emprega.
