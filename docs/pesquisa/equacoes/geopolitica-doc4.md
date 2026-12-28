# Equações — comércio bilateral, diplomacia e migração internacional (Fase 5a)

Doc 4 (gravidade image4, CINC image13, ameaça image14, sanções, contágio, operações secretas), doc 3 §4 (migração) e doc 9 A4, B1 e B2 (propaganda, bancos centrais, portos). Onde a fonte não dá número, a linha diz **design (Politia)**.

Código em `src/engine/systems/`: `geo.ts` (topologia), `trade.ts` (gravidade), `diplomacy.ts` (relações) e `migration.ts`. As crises estão em `crises-era0.md` e as decisões da IA em `docs/specs/ia-completa.md`.

Guerra, conquista e Estado sucessor vieram na 5b: `guerra-a5.md`. Independência das colônias e hegemonia vieram na 5c: `colonias-b4.md` e `hegemonia-doc6.md`. Elas somam ao comércio as rotas do hegêmona, os tratados desiguais e o bloqueio a quem mantém a escravidão.

## Topologia

Sai das províncias e não vai para o save. Fica em cache até `global.borderVersion` mudar: **quem trocar o dono de uma província soma 1 a esse campo**.

- Litoral, vizinhos terrestres e continentes de cada país.
- Distância entre os centros: 1 = 250 unidades do mapa, com piso de 0,45 entre vizinhos e 0,7 entre os demais. Entre continentes, × 0,95 se os dois têm litoral e × 1,5 se não (design).
- **País sem litoral** paga um custo de trânsito: 0,75 sem nenhum vizinho costeiro livre, 0,45 com um e 0,22 com dois ou mais, os dois últimos × $(1 - 0{,}5\,IQ)$. Vizinho rival, inimigo de guerra ou com sanção em qualquer sentido não conta como livre.

## Comércio bilateral (image4)

Comerciam os soberanos e as colônias (`trading`). As fronteiras vivem de escambo.

$$\ln \phi_{ij} = -1{,}10\ln d_{ij} + 0{,}52\,\text{vizinhos} + 0{,}33\,\text{povo comum} + (0{,}84 + 0{,}25\,\text{Merc})\,\text{metrópole} + 0{,}45\,\text{moeda comum} - t_i - t_j + \text{política}_{ij}$$

- Moeda comum: metrópole e colônia, ou dois países no Padrão-Ouro. $t$ é o custo de trânsito.
- A política soma:

| Termo | Valor | Origem |
|---|---|---|
| Acordo de comércio | 0,36 no 1º ano até 0,70 em 8 anos (+43% a +100% de comércio) | Baier e Bergstrand, doc 4 |
| Aliança | +0,05 | design |
| Rivalidade | −0,06 | design |
| Propaganda do exportador | até +0,08, fora de rivalidade e sanção | design |
| Tarifa do importador | −0,025 por p.p. acima da de partida | design; a própria tarifa já custa em contrabando |
| Sanção, em qualquer sentido | −1,5, ou −2,2 com 3 ou mais países contra o mesmo alvo | design sobre o doc 4 |

**Acesso.** Compara o comércio de hoje com o de um mundo sem atritos nem pactos:

$$access_i = \text{clip}_{[0{,}35;\ 1{,}08]}\left(\frac{\sum_j \phi_{ij} V_j}{\sum_j \phi^0_{ij} V_j}\right)^{0{,}45}, \qquad V_i = \tfrac12\,open_i\,Y_i$$

Ele multiplica a abertura na alfândega (`state.ts`) e no comércio mundial (`sfc-3c.md`). Fica guardado em `sfc.access`.

**Fluxos.** $X_{ij} = A_i\,\phi_{ij}\,B_j$, com $A$ e $B$ de 6 rodadas de RAS (Sinkhorn) sobre os totais $V_i\,access_i$. É a resistência multilateral: quem perde um parceiro vende mais aos outros. Daí saem a dependência $dep_{ij} = (X_{ij} + X_{ji})/Y_i$ e a concentração dos parceiros (HHI).

**Perda por sanção.** $L_i$ usa a mesma razão, só com sanções e saída ao mar bloqueada, elevada a 0,55. Tira da PTF $0{,}03\,L_i\,\text{clip}_{[0{,}25;\ 1{,}2]}(2\,open_i)$ por ano.

**Portos fechados** (doc 9 B2) deixam 15% da abertura. O corte vale em tudo o que lê a abertura: alfândega, comércio, desindustrialização, difusão técnica e ideias (`reach`, em `organic.ts`).

## Poder e ameaça

- **CINC (image13):** média das fatias mundiais de população, população urbana, indústria (mais 0,3 da manufatura), gasto militar, PIB e, desde a 5b, efetivo em armas. Soma 1 entre os soberanos.
- **Ameaça de $j$ sentida por $i$ (Walt, image14):** $T = 0{,}28\,P + 0{,}32\,V + 0{,}18\,F + 0{,}22\,I$, de 0 a 1.
  - Poder $P = \ln(1 + CINC_j/CINC_i)/\ln 8$.
  - Proximidade $V$: 1 com fronteira, 0,38 no mesmo continente, 0,12 fora dele.
  - Força ofensiva $F$: era à frente, exército e indústria.
  - Intenção $I$: 0,2 + distância ideológica + personalismo + traços do líder + hostilidade + rivalidade; cai com democracia nos dois lados, aliança e acordo.
- **Distância ideológica** (0 a 0,35): soma das diferenças entre as afinidades das duas famílias no poder com os 8 grupos (tabela A4.1), dividida por 24 e × 0,35.

Os pesos dentro de cada termo são design.

## Relações

`World.dip` é esparso: só guarda o que existe. A hostilidade tem direção, vai de −1 a 1, perde 10% por ano e some abaixo de 0,02.

Uma só trava (`canDip`) serve ao motor, à IA e à tela, e uma só função (`accepts`) diz se o outro país assinaria.

| Ação | Regra | Efeito |
|---|---|---|
| Aliança | até 3; sem rivalidade nem sanção entre os dois. O outro exige ideologia próxima (≤ 0,15), hostilidade < 0,25 e um inimigo comum que o ameace em 0,55 ou mais e a você em 0,45 ou mais | ameaça menor entre os dois; hostilidade −0,15 |
| Romper aliança | aliança em vigor | hostilidade +0,12; antes de 10 anos e entre afins (< 0,22), +0,35 e $\Phi$ −0,03 |
| Acordo de comércio | sem limite; sem guerra nem sanção entre os dois; portos abertos nos dois. O outro exige ganho (abaixo) | comércio cresce por 8 anos; GC +0,02 e EA −0,02 nos dois; hostilidade −0,05, menos entre rivais. Romper desfaz tudo |
| Rivalidade | com menos de 3 rivais, contando os que declararam rivalidade a você; sem aliança | hostilidade +0,25 nos dois. O acordo de comércio continua |
| Sanção | portos abertos; sem aliança; exige rivalidade, hostilidade ≥ 0,20 ou distância ideológica ≥ 0,20. A retaliação a tarifa dispensa as duas últimas regras e vale até contra aliado | corta o comércio; hostilidade +0,25 no alvo. Depois de 3 anos, o alvo perde 0,008 de integridade por ano (giro estatista, doc 4 §4) |
| Operação secreta | $C_{\text{est}}$ ≥ 0,30; rivalidade ou hostilidade ≥ 0,25; uma a cada 3 anos por alvo | dívida +0,5 p.p.; 39% de sucesso (Ψ +0,10 e coalizão −0,08 no alvo); 70% de exposição (hostilidade +0,50, e +0,20 nos aliados dele), sorteados à parte (O'Rourke). O alvo só fica sabendo se ela vier a público |

**Acordo por lucro (28/12/2026; design).** Acordo não depende de ideologia: Estados Unidos e China comerciam e rivalizam. Cada lado compara o ganho do 1º ano, como fração do próprio PIB, com o que exige:

$$0{,}43 \cdot \text{comércio}/PIB \;\ge\; 0{,}0012\,\big(1 + 8\,Merc^2 + 1{,}2\,[\text{rivais}] + 2\max(0;\ \text{hostilidade})\big)$$

O 0,43 é o efeito do 1º ano (Baier e Bergstrand). `accepts` confere só quem recebe a proposta: quem propõe já decidiu por si, e a tela mostra os dois ganhos. A IA exige o ganho dos dois lados antes de propor. O quadrado de Merc deixa o século XVIII quase como era, e pouco pesa nas economias abertas. A regra antiga barrava de 39% a 60% dos pares que comerciam bastante, só pela ideologia.

Uma operação exposta contra um Estado já frágil (minoria ≥ 15%, clivagens cruzadas < 0,40 e Ψ > 0,60) abre guerra civil em 15% dos casos.

**O jogador só assina o que ele mesmo propõe.** Nenhuma proposta de pacto da IA chega a ele: uma aliança que ele não escolheu o arrastaria para uma guerra.

**Propaganda externa** (doc 9 A4: 0,2% a 0,6% do PIB). Multiplica por até 2,5 o peso do país na difusão das ideias (`ideologias-a4.md`), aumenta um pouco o comércio e irrita as autocracias vizinhas de ideologia distante (≥ 0,20): até +0,03 de hostilidade por ano.

**Guerra ao lado** (doc 4 §5): −0,7 p.p. por ano na PTF de ofícios e fábricas por vizinho em guerra civil. Desde a 5b, −1,1 p.p. por vizinho invadido, até −2,2 p.p. somados, e a lavoura fica de fora (`guerra-a5.md`).

**Contágio bancário** (doc 4 §5): crise bancária ou parada súbita em $j$ soma ao estresse de quem depende dele em 10% do PIB ou mais:

$$\Delta S_i = 0{,}12\,\min\Big(1{,}5;\ \frac{dep_{ij}}{0{,}15}\Big)\,\max\Big(0{,}3;\ 1{,}2 - \frac{R_i}{R^*_i}\Big)$$

O segundo fator não passa de 1.

## Migração (janeiro)

Saída voluntária, como fração da população, até 1,2%:

$$m_i = e\,\Big[0{,}00015 + \frac{0{,}0036\,y^{1{,}5}}{1 + y^{2{,}5}} + 0{,}0015\,(0{,}9 - WR)^+ + 0{,}006\,(u - 0{,}14)^+\Big], \qquad y = \frac{Y/pop}{8000}$$

- É a corcova de Clemens: quem é muito pobre não paga a passagem, e quem é rico não precisa ir. $e$ = 0,10 / 0,35 / 0,75 pela era do mundo, porque o vapor barateia a travessia (design).
- **Destino:** peso $pop^{0{,}72} \cdot terra \cdot razão^{0{,}76} \cdot laços / d$, e zero se a renda de lá não passa da daqui em 12%. O expoente 0,76 é de Ortega e Peri. A diáspora multiplica por $1 + 2\,D^{0{,}6}$, e a sanção corta à metade.
- **Refugiados:** fome a partir de 3,2% de mortalidade, guerra civil ou invasão mandam até 1,5% da população para os vizinhos de fronteira.
- **Teto do destino por ano:** 2,5% da população nas colônias de povoamento, 1,5% nos países da Era 1 em diante, 0,8% nos demais (design).
- Migram crianças (10%), 15 a 24 anos (40%) e 25 a 44 (50%). **População e alfabetizados do mundo se conservam.**
- **Fuga de cérebros** (Beine, Docquier e Rapoport): perda líquida de qualificados, em média móvel, com peso dobrado em país pequeno. Acima de 0,20 tira conhecimento útil; quem recebe ganha um pouco.
- **Remessas:** 4% da renda da diáspora, menos quanto mais alfabetizada a origem. Até 8% do PIB de quem recebe e 2% do PIB de quem hospeda. A diáspora se assimila 2% ao ano. O que um país recebe sai de outro, então as remessas do mundo somam zero.
- Portos fechados: ninguém entra nem sai.

## Bancos centrais depois de 1870

Quem não tem banco central nem indústria passa a copiar os bancos dos industriais quando as máquinas baratas se espalham (`mach` > 0):

$$B_{\text{fin}}^* \mathrel{+}= 0{,}6\,\min(1;\ \sqrt{mach})\,\text{clip}(0{,}25 + 0{,}75\,C_{\text{est}} + 0{,}35\,\text{Lit})$$

A profundidade bancária desses países anda a 6% por ano, e não 2%. Com `mach` = 0 nada muda. Aplicado também aos países da Era 2, o termo triplicava as crises bancárias.

## Partida

1771 começa sem pactos, rivais, sanções nem diáspora. Os soberanos nascem idênticos aos da versão anterior. As colônias passam a ter crédito, reservas e desemprego, e por isso nascem com crime (até 2,4%) e valores (até 0,08%) um pouco diferentes.

## Medido

100 sementes × 143 anos (5 lotes de 20), média e faixa entre lotes:

| Medida | Alvo | Resultado |
|---|---|---|
| D1 em 1800 / 1820 / 1850 / 1870 | ≥ 80% | 95 / 96 / 87 / 89% (um lote com 75% em 1850) |
| Crise bancária por país da Era 2 em 50 anos | 1–2,5 | 2,0 (1,50–2,60) |
| Parada súbita / revolta juvenil por país da Era 2 em 50 anos | 0,1–0,6 / 0,2–1,2 | 0,11 / 0,29 |
| Crise da Coroa por soberano em 50 anos | 0,30–1,55 | 1,33 (1,21–1,41) |
| Rodadas com 1789 | ≥ 25% | 48% (30–65%) |
| 2º país na Era 2, mediana de cada lote | 1835–1850 | 1828 a 1856 |
| Bancos centrais na faixa em 1900 | ≥ 80% | 80% |
| **Bancos centrais na faixa em 1913** | ≥ 80% | **68% (55–75%): abaixo do alvo** |
| Soma mundial de $CA$, $F$ e remessas | 0 | ≤ $2{,}9\cdot10^{-15}$ |
| Save em 1871 | < 520 KB | 397–403 KB |

**1913 fica em 68%.** Variei o coeficiente (0,44 a 1), a velocidade (0,04 a 0,10) e a chance de consolidar a dívida (1,5% a 30%). Nenhuma combinação chegou a 80%: as mais fortes passam do teto da faixa (55% dos soberanos) ou não ajudam. A faixa das crises bancárias teve prioridade.

Uma partida de 143 anos tinha, até 27/12/2026, em média 24 alianças assinadas, 2,3 acordos de comércio, 12 sanções e 5 operações secretas.
