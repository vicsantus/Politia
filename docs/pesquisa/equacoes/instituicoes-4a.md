# Equações — instituições, cultura e censura (Fase 4a)

Parte do doc 2 (§4 integridade, §5 guerra civil), do doc 3 (§2 coesão, §3 capital social, §5 valores e censura), do doc 1 (histerese da qualidade institucional) e do doc 9 (A1 arrendamento fiscal, B3 servidão). Os docs dão a forma das relações. Pesos e velocidades sem fonte citada são **design (Politia)**, calibrados no sim. Código: `src/engine/systems/state.ts`, `systems/society.ts`, `systems/policy.ts`, `observed.ts` e `content/crises.ts`.

## Símbolos

| Símbolo | Significado | No código |
|---|---|---|
| $IQ$, $IQ_0$ | Integridade do governo, hoje e na partida | `fiscal.iq`, `fiscal.iq0` |
| $C_{\text{est}}$ | Capacidade estatal | `cest` |
| $T$, $T_0$ | Confiança generalizada, hoje e na partida | `soc.trustGen`, `soc.trust0` |
| $Cr$, $Cr_0$ | Criminalidade, hoje e na partida | `soc.crime`, `soc.crime0` |
| $CC$ | Clivagens cruzadas | `soc.cc` |
| $SEC_k$, $EVI_k$ | Valores seculares e de autoexpressão da coorte $k$ | `soc.sec`, `soc.evi` |
| $cens$ | Censura, 0–1 | `rates.censorship / 100` |
| $\Delta cens$ | Censura menos o costume do país | `rates` − `target` |
| $Arr$, $SC$, $BB$ | Arrendamento fiscal, serviço civil e Big Bang em vigor (0 ou 1) | `fiscal.taxFarming`, `civilService`, `bigBangUntil` |
| $G$ | Guerra civil em curso (0 ou 1) | `soc.civilWarUntil` |

Só soberanos têm essa dinâmica. Colônias e fronteiras recebem os campos e ficam paradas.

## Partida

Nada é sorteado, então a mesma semente dá o mesmo mapa e os mesmos países. Integridade, confiança, crime, clivagens e valores nascem na própria meta.

- Censura: $10 \cdot \text{round}(10 \cdot \text{clip}_{[0{,}1;\ 0{,}9]}(1 - Lib - 0{,}15\,Leg))$. Dá 80–90% no Absolutismo e 30–40% na República Oligárquica.
- Arrendamento: impérios continentais e reinos agrários com $K_{\text{cad}}$ e $C_{\text{est}}$ abaixo de 0,45.
- Servidão: os mesmos arquétipos, com $Priv_{\text{est}} \ge 0{,}55$ e $Lib < 0{,}30$.
- Serviço civil: cidades-estado com $C_{\text{est}} \ge 0{,}65$.

## Integridade (doc 2 §4, anual)

A corrupção cresce com as oportunidades e cai com as restrições:

$$R = 0{,}45\,Lib + 0{,}30\,Leg + 0{,}25\,C_{\text{est}} + 0{,}12\,SC - 0{,}12\,cens$$

$$O = 0{,}35\,Priv_{\text{est}} + 0{,}25\,G_{\text{guild}} + 0{,}20\,Comp_{\text{priv}} + 0{,}20\,Pers + 0{,}12\,Arr$$

$$IQ^* = \text{clip}_{[0{,}05;\ 0{,}95]}\big(0{,}55 + 0{,}50\,(R - O) + 0{,}15\,BB\big)$$

**Histerese** (doc 1): cai 16% da distância por ano e sobe 4,5%. Com Big Bang, sobe 10%.

**Armadilha de Rothstein** (doc 3 §3): com $T < 0{,}22$ e $IQ < 0{,}48$, a integridade e a confiança se recuperam a 30% do ritmo. Só o Big Bang destrava.

Efeitos, todos neutros em $IQ = IQ_0$:

- vazamento de todos os tributos × $\text{clip}_{[0{,}5;\ 1{,}5]}(1 - 0{,}5\,(IQ - IQ_0))$; com arrendamento, mais 0,12 na terra e na excise, que é a parte do arrendatário;
- gasto em cadastro, canais e escolas × $\text{clip}_{[0{,}65;\ 1{,}35]}(1 + 0{,}5\,(IQ - IQ_0))$;
- $r_{\text{sov}} - 0{,}02\,(IQ - IQ_0)$.

## Capacidade estatal (anual)

Até a 3c, $C_{\text{est}}$ era fixa. Agora:

$$C_{\text{est}}^* = \text{clip}_{[0{,}1;\ 0{,}95]}\big(0{,}14 + 0{,}24\,K_{\text{cad}} + 0{,}20\,Lit + 0{,}16\,IQ + 0{,}10\,SC + 0{,}08\min(1;\ \text{receita}/14) - 0{,}10\,Arr\big)$$

$$C_{\text{est}} \mathrel{+}= 0{,}03\,(C_{\text{est}}^* - C_{\text{est}}) - 0{,}015\,G - 0{,}008\,\mathbb{I}(\text{BUR sabotando})$$

**O piso é 0,20.** Abaixo de 0,15 os tributos travam (`fiscal-a1.md`), e a receita ia a 0 sem volta.

## Valores por coorte (doc 3 §5, anual)

$$Seg = 0{,}45\,\text{clip}\big(\tfrac{w - 0{,}6}{3}\big) + 0{,}30\,\text{clip}\big(\tfrac{\ln(y/700)}{\ln(15000/700)}\big) + 0{,}25\,(1 - Cr)$$

$$SEC^* = \text{clip}_{[0{,}05;\ 0{,}95]}\big(0{,}35\,Seg + 0{,}25\,Lit + 0{,}15\min(1;\ \theta/0{,}35) + 0{,}25\,Anc_{SEC}\big)$$

$$EVI^* = \text{clip}_{[0{,}05;\ 0{,}95]}\big((0{,}40\,Seg + 0{,}25\,Lit + 0{,}15\,(1 - cens))(1 - 0{,}5\,cens) + 0{,}20\,Anc_{EVI}\big)$$

- $w$ e $y$ (PIB por habitante) vêm sem a safra do ano.
- As âncoras são a herança cultural do país: $Anc_{SEC} = 1 - Cler$ e $Anc_{EVI} = Lib$ de partida.
- As coortes de 0–14 e 15–24 anos andam 15% por ano, e as outras 1,5%: os valores se formam na juventude (Inglehart). Cada coorte leva os seus ao envelhecer, como a instrução.
- Fosso geracional = $EVI_{15\text{–}24} - EVI_{65+}$.

Na 4a, os valores só aparecem na tela e na polarização afetiva. Partidos e transições, que os leem, são das fatias 4b e 4c.

## Coesão, confiança e crime (doc 3 §2 e §3, anual)

$$CC^* = \text{clip}_{[0{,}1;\ 0{,}95]}\big(0{,}35 + 0{,}30\,Urb + 0{,}25\,(1 - Priv_{\text{est}}) + 0{,}15\,\theta - 0{,}50\,Ineq - 0{,}15\,RQ\big), \quad \text{6\% ao ano}$$

$$T^* = \text{clip}_{[0{,}05;\ 0{,}95]}\big(0{,}45\,IQ + 0{,}35\,(1 - Gini) + 0{,}20\,CC - 0{,}20\,RQ\big)$$

$$Cr^* = \text{clip}_{[0{,}05;\ 0{,}95]}\big(0{,}12 + 0{,}55\,Gini + 0{,}40\,Jov + 0{,}15\,Inf - 0{,}35\,IQ - 0{,}25\,T + 0{,}30\,(-gap)^+\big), \quad Cr = 0{,}86\,Cr + 0{,}14\,Cr^*$$

- $Jov$ é a parte de 15–24 anos nos adultos, e $Inf$, o setor informal (`sociedade-3b.md`). $gap$ é o hiato do produto (`sfc-3c.md`).
- $T$ cai 18% da distância por ano e sobe 3,5% (7% com Big Bang, 30% disso na armadilha). O doc pede a assimetria: confiança se perde rápido e volta devagar.
- Choques em $T$: $-0{,}5\max(0;\ -gap - 0{,}04\,G - 0{,}03)$, $-0{,}04$ por ano de guerra e $-0{,}05$ por calote. O $0{,}04\,G$ evita contar a guerra duas vezes. Safra ruim não entra: $gap$ é só demanda.
- $e_0^*$ perde $3\max(0;\ Cr - Cr_0)$ anos.

**Produtividade (design).** A PTF ganha, por ano:

$$0{,}004\,(T - T_0)\,(1{,}2 - 0{,}6\,IQ) - 0{,}003\max(0;\ Cr - Cr_0)$$

A confiança rende mais onde as instituições são fracas, como em Knack e Keefer. O coeficiente da literatura mede países do século XX e, aplicado desde 1771, somaria dezenas de pontos de PIB em 100 anos. O 0,004 é o valor da Era 0; rever quando houver eras modernas (Fase 6).

**Polarização afetiva** (só tela, sem memória): $\text{clip}(0{,}35\,(1 - CC) + 0{,}25\,EMP + 0{,}18\,|fosso| + 0{,}12\,(1 - T) + 0{,}10\,G)$.

## Servidão e guerra

| Situação | Efeito |
|---|---|
| Servidão | cidades crescem na metade do ritmo (`sociedade-3b.md`); ritmo da indústria × 0,75 |
| Guerra civil | produto −4%, dentro dos limites do hiato; gasto de 1,5% do PIB ao ano; $C_{\text{est}}$ −0,015 ao ano; golpe × 1,5; GER −0,15 na meta |

## Censura

É uma alavanca de 0 a 100%. Os efeitos contam a partir do **costume do país** ($\Delta cens$): pelo nível, o grupo dos intelectuais nasceria sabotando em 3 de cada 4 soberanos.

| Sobe a censura | Cai a censura |
|---|---|
| MMP × $(1 - 0{,}3\,\Delta cens)$: as massas se calam | os intelectuais sobem 0,25 por ponto |
| a Igreja sobe 0,06 por ponto | $IQ^*$ sobe 0,06 por ponto |
| o escândalo de corrupção fica raro | a autoexpressão cresce mais rápido |
| acima de 50%, o governo deixa de ver Ψ e lealdades | a cascata (70% ou mais) deixa de ser possível |

**Um passo por trimestre.** A ordem do jogador muda no máximo 10 p.p. por trimestre. Solta, ele baixaria a censura, leria os números e voltaria ao normal sem custo. As opções de crise não passam pelo limite, e a IA anda 1 passo por ano.

**Estado observado** (Kuran, falsificação de preferências). Até 50%, Ψ e lealdades são exatos. Acima, com $e = 0{,}30\,\frac{cens - 0{,}5}{0{,}5}$ e $h \in [-1;\ 1]$ do mesmo hash por década de `sociedade-3b.md`:

| | Relatório | Faixa |
|---|---|---|
| Ψ | $real\,(1 - 0{,}45\,e) + 0{,}25\,e\,h$ | $[rel - e/2;\ rel + e]$ |
| Lealdade | $real + 0{,}35\,e\,(1 - real) + 0{,}15\,e\,h$ | $[rel - e/2;\ rel + 0{,}15\,e]$ |

- A faixa sempre contém o valor real. O erro pende para o lado bom, porque quem informa tem medo.
- **O motor, os gatilhos e a IA leem sempre o valor real.** Uma revolução pode estourar com o relatório calmo.
- Sob censura, nenhuma tela deixa reconstruir o número: metas, partes de Ψ e polarização afetiva somem, e o "Por quê?" mostra só ▲ ou ▼, da maior causa para a menor. O card de crise mostra o número real: o estopim revela o que estava escondido.
- O limiar de 50% é design. Com 15%, como propunha o rascunho do plano, todos os soberanos ficariam cegos de 1771 a 1870.

## Decretos

| Decreto | Prazo | Trava | Efeito |
|---|---|---|---|
| Abolir o arrendamento fiscal | 12 m | em vigor, e $C_{\text{est}} > 0{,}25$ com $K_{\text{cad}} > 0{,}25$, ou $K_{\text{cad}} > 0{,}40$ | $Arr = 0$; dívida +2 p.p. |
| Serviço civil por mérito | 24 m | $C_{\text{est}} > 0{,}35$, $Lit > 0{,}20$ | $SC = 1$ |
| Pacote anticorrupção (Big Bang) | 12 m | $IQ < 0{,}5$, $C_{\text{est}} > 0{,}3$ | $BB = 1$ por 120 meses; dívida +2 p.p. |
| Abolir a servidão | 12 m | em vigor, $C_{\text{est}} > 0{,}25$ | fim da servidão; $Priv_{\text{est}}$ −0,20 |
| Revogar a autonomia regional | 6 m | em vigor | a base da terra volta inteira; $CC$ −0,05 |

Os choques de lealdade estão em `grupos.md`, e as três crises novas, em `crises-era0.md`. A 1789 acaba com a servidão e baixa a censura e o seu costume para no máximo 30%. O golpe bonapartista sobe a censura para no mínimo 70% e deixa o costume onde está.

## "Por quê?" e saves

- A receita ganhou a causa "Corrupção e arrendamento fiscal". Ψ ganhou "Censura", que troca alíquota e costume juntos: a 1789 baixa os dois, e culpar a censura ali seria falso.
- Um save v8 carrega **sem arrendamento**, para a receita não mudar na carga. A integridade nasce na meta do dia, e a coluna de Ψ do histórico é deslocada pelo desvio de hoje, para o gráfico não saltar.

## Resultado no sim (100 sementes × 100 anos, 1000+)

| Medida | Alvo | Resultado |
|---|---|---|
| D1 em 1771 / 1800 / 1820 / 1850 / 1870 | ≥ 80% | 100 / 95 / 89 / 95 / 92% |
| Crise fiscal da Coroa por soberano, nos primeiros 50 anos (50 sementes) | 0,3–1,55 | 1,38 |
| Rodadas com 1789 | ≥ 25% | 48% (máximo 3) |
| Guerra civil por soberano, a cada 50 anos | rara | 0,04; nenhuma recomeça em 24 meses |
| Meses com receita 0 | 0 | 0 |
| Integridade, mediana em 1771 / 1870 | — | 0,35 / 0,42 |
| Confiança, mediana em 1771 / 1870 | — | 0,29 / 0,32 |
| Soberanos na armadilha em 1771 / 1870 | — | 21% / 18% |
| Arrendamento em 1771 / 1820 | — | 59% / 11% |
| Servidão em 1771 / 1870 | — | 62% / 20% |
| Serviço civil em 1771 / 1870 | — | 9% / 28% |

**A IA abole o arrendamento cedo demais.** Quase toda a queda ocorre em 1772. Espaçar a abolição (4%, 8% ou 15% de chance por ano) levava a crise da Coroa acima de 1,55 na maioria dos lotes de 50 anos. A regra fica, e o ritmo vai para a IA da 4c.

**Depois da trava pelo cadastro (24/12/2026, `fiscal-a1.md`).** Em 204 sementes de 50 anos (73000+ e 74000+), a crise da Coroa fica em 1,16 e 1,07 por soberano, e a 1789 ocorre em 32% das rodadas.

Dois limites conhecidos: em 1850, o indicador `tax` do D1 sai da faixa em 18 a 25% das rodadas (16% antes da 4a), e a 1789 chegou a 4 por rodada em um lote de 100 anos.
