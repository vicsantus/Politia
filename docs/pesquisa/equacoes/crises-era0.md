# Crises das Eras 0 a 2 (doc 9 A1, A2, A6, B1, B2, B3; doc 1; doc 2 §2; doc 3 §1; doc 4 §4 e §5; doc 5)

Os gatilhos vêm do doc onde a fonte dá número. Opções, efeitos, cooldowns e a carência inicial são **design (Politia)**. Código: `src/engine/content/crises.ts` (dados) e `src/engine/systems/crises.ts` (gatilhos e resolução). Textos: `src/ui/text.ts`.

## Regras gerais

- Só soberanos. No máximo uma crise aberta por país.
- Checagem mensal na fase 5 do tick, depois da 1789 e do líder. Ordem: fiscal da Coroa → bancária → parada súbita → Gresham → juvenil → cascata → guerra civil → motim → revolta regional; em janeiro também subsistência → revolta fiscal → agitação ludista → companhia → escândalo de corrupção → refugiados → guerra comercial.
- No país do jogador a crise fica pendente e o jogo pausa (card). Nos demais, a IA escolhe na hora (`ia-minima.md`, regra 7).
- Cooldown de 24 meses depois da escolha (36 na revolta regional e nas três da 3c; 48 na cascata e no escândalo e 120 na guerra civil, da 4a; 48 nas duas da 5a). O vácuo e os cards informativos não têm cooldown.
- Carência de 12 meses no início da partida (e na migração de um save para a versão que traz a crise): o jogador conhece o país antes da primeira crise. O vácuo depende da morte do monarca e não espera.
- Cada crise guarda `trigger`, os valores que a dispararam. O card mostra esses valores.
- Opção que equivale a um decreto chama `decree()`; o choque nos grupos vem do `enactDue` e não é repetido.
- Opção que liga o subsídio do pão faz `subsidy = true`, porque `decree('breadSubsidy')` alterna.

## Gatilhos e opções

### Revolta fiscal — A1 (image320)

Gatilho (janeiro): receita/PIB +2,5 p.p. em 2 anos (`revHist`), $L_{\text{adm}} < 0{,}40$ e Leg < 0,5 ("sem consentimento", design).

| Opção | Efeito |
|---|---|
| Recuar as alíquotas | tributos voltam ao nível de 2 anos antes (`ratesHist[0]`, só para baixo); SIN e EA +0,05 |
| Reprimir | SIN −0,10. Com FA ≥ 0,45: Ψ +0,05. Com FA < 0,45 falha: Ψ +0,10, FA −0,10 e as alíquotas recuam à força |
| Negociar com os estamentos | Leg +0,05, EA +0,10, $Priv_{\text{est}}$ +0,05 |

Os históricos nascem com 3 cópias do estado atual: sem revolta falsa nos 2 primeiros anos nem após a migração.

### Crise de subsistência — B1 (image174)

Gatilho (janeiro): safra < 0,80 e WR < 1,0.

| Opção | Efeito |
|---|---|
| Subsídio do pão | liga o subsídio; SIN +0,10 |
| Abrir os celeiros | dívida +1 p.p. do PIB; SIN +0,10, IR +0,05 |
| Reprimir | SIN −0,20, FA −0,05; Ψ +0,10 |
| Não fazer nada | SIN −0,15, IE −0,05; Ψ +0,05 |

### Quebra de companhia — B1 (image173)

Gatilho (janeiro): $Comp_{\text{priv}} > 0{,}60$ e custo militar colonial > lucro da companhia por 3 anos seguidos.

- Custo = 0,5 · exército · (pop. das colônias / pop. do império).
- Lucro = 0,3 · $Comp_{\text{priv}}$ · parcela mercantil do PIB · safra média das colônias (modelo Bengala 1770).
- Sem colônias, o contador fica em 0: só impérios com colônias disparam.

| Opção | Efeito |
|---|---|
| Estatizar a administração | dívida +3 p.p.; $Comp_{\text{priv}}$ −0,30; GC e BUR +0,05 |
| Deixar quebrar | GC −0,30; $B_{\text{fin}}$ −0,10; $K_{\text{merc}}$ −15% |
| Resgatar | dívida +5 p.p.; Φ −0,05; GC +0,10 |

### Crise fiscal da Coroa — B1 (image172)

Gatilho (mensal): serviço > 45% da receita com Φ < 0,40, ou serviço > 60% com qualquer Φ. Acima de 80% ignora o cooldown. Substitui o calote automático da 2a nos soberanos (colônias e fronteiras mantêm o automático).

| Opção | Efeito | Trava |
|---|---|---|
| Calote parcial | dívida × 0,5; Φ −0,45; GC −0,25, BUR −0,05 | calote há < 10 anos, exceto com serviço > 80% |
| Tributar nobreza e clero | `decree('taxPrivileged')`: $Priv_{\text{est}}$ −0,40; EA e IR −0,35 | sem privilégio ($Priv_{\text{est}} = 0$) |
| Convocar os estamentos | Leg +0,15; Ψ −0,20 (B3); EA e IR −0,10; GC e IE +0,10 | — |
| Antecipações e venda de ofícios | cupom +1 p.p.; IE −0,10 | — |

O calote mantém o cupom do estoque que sobra; só a dívida nova paga o $r_{\text{sov}}$ do pós-calote. Na 2a o estoque era repreçado, o que anulava o alívio e repetia o calote (`fiscal-a1.md`).

### Vácuo sucessório — A6 + image204

Gatilho: morte, abdicação ou assassinato de monarca (Her > 0,5 ou Monarquia Eletiva) com sorteio positivo de $P(\text{CriseSuc})$; ou morte de ditador personalista (Pers > 0,65) sem herdeiro. Abre uma janela de 12 meses com golpe × 3.

| Opção | Efeito |
|---|---|
| Reconhecer o pretendente da nobreza | EA +0,15; a janela cai para 6 meses |
| Regência do conselho | BUR +0,15; Leg +0,05 |
| Eleição pela nobreza | EA +0,10; Olig +0,10; Her −0,15 |

### Motim — Ψ > 0,60 (design)

O aviso antes do 0,72 da 1789.

| Opção | Efeito |
|---|---|
| Reprimir | SIN −0,10. Com FA ≥ 0,45: Ψ −0,15 e IE −0,10. Com FA < 0,45 falha: Ψ +0,05 e FA −0,10 |
| Concessões | liga o subsídio do pão; excise −2 p.p.; SIN +0,15 |
| Reforma limitada | Leg e Lib +0,05; EA −0,10; IE +0,15 |

### Lei de Gresham — A2

Gatilho: país BIM com $\lvert\rho_{\text{mkt}} - \rho_{\text{legal}}\rvert > 0{,}5$ (limiar de design; a fonte está cortada, `economia-era0.md`). $\rho_{\text{mkt}}$ deriva todo mês: $\rho \mathrel{+}= 0{,}01\,(15{,}5 - \rho) + 0{,}05\,Z$.

| Opção | Efeito |
|---|---|
| Recunhar à razão de mercado | $\rho_{\text{legal}} = \rho_{\text{mkt}}$; dívida +0,5 p.p. |
| Padrão de um só metal | moeda MET; GC −0,05 |
| Ignorar | $B_{\text{fin}}$ −0,05; Φ −0,03; reabre depois do cooldown |

### Agitação ludista — B2 (image201, Fase 3a)

Gatilho (janeiro): $\theta$ subiu ≥ 1,2 p.p. em 12 meses e o salário real, sem o choque da safra, subiu no máximo 3% em 3 anos. Os dois vêm de `econ.hist`, que guarda os 4 últimos janeiros.

1,2 p.p. é o número do doc. A 3a usava 1,0 (0,88 vez por país industrializado). Com a população da 3b, que muda o salário, 1,0 chegava a 2,2 vezes; com 1,2 abre 0,93 vez (alvo 0,3 a 1,5).

| Opção | Efeito | Trava |
|---|---|---|
| Reprimir | SIN −0,10. Com FA ≥ 0,45: Ψ +0,05. Com FA < 0,45 falha: Ψ +0,10 e FA −0,10 | — |
| Proteger os artesãos | `decree('protectGuilds')`: guildas +0,20, SIN +0,10, GC −0,08 | guildas com monopólio pleno |
| Leis fabris e auxílio | dívida +1 p.p.; SIN +0,10, GC −0,05 | — |

A IA quase sempre reprime (289 de 298): o país que se industrializa costuma ter o grande capital na coalizão.

### Revolta regional — doc 2 §2 (GER, Fase 3b, design)

Gatilho (mensal): minorias com 10% ou mais da população e lealdade do GER < 0,30. Cooldown de 36 meses.

| Opção | Efeito | Trava |
|---|---|---|
| Reprimir | GER −0,10. Com FA ≥ 0,45: Ψ +0,05. Com FA < 0,45 falha: Ψ +0,10 e FA −0,10 | — |
| Conceder autonomia | `decree('autonomy')`: vale em 6 meses; GER +0,25, BUR −0,05, EA −0,05 | autonomia já concedida ou na fila |
| Baixar o imposto da terra em 2 p.p. | GER +0,15 | terra < 2% |

- A revolta não mexe no mapa. Quem separa províncias é a guerra civil longa (`guerra-a5.md`).
- A IA sorteia entre as opções livres (`ia-minima.md`, regra 7).
- Frequência: 0,35 por soberano com minoria a cada 50 anos (alvo 0,2 a 0,8).

### Crise bancária — doc 1 (Basileia III) e A2 (Fase 3c)

Gatilho (mensal): $B_{\text{fin}} \ge 0{,}25$ e crédito 10 p.p. do PIB acima da tendência, ou 2 p.p. com o produto 2,6% abaixo do normal (o 2,6% é design; era 1,7% até a 5b e 2,0% até a 5c). 10 e 2 p.p. são os limiares do doc. Cooldown de 36 meses.

| Opção | Efeito | Trava |
|---|---|---|
| Emprestar sem limite (Bagehot) | dívida +2 p.p.; crédito −8%; estresse +0,20; GC +0,05 | sem o decreto Emprestador de última instância |
| Resgatar com o Tesouro | dívida +5 p.p.; crédito −15%; estresse +0,35; GC +0,10, SIN −0,10 | — |
| Deixar quebrar | crédito −20%; estresse +0,50; $B_{\text{fin}}$ −0,05; GC −0,20 | — |

O estresse derruba crédito e demanda, sobe juro e desemprego, e perde 12% por trimestre (`sfc-3c.md`).

### Parada súbita — A2 (image384) e doc 1, ciclo 5 (Fase 3c)

Gatilho (mensal): pressão cambial acima de **20** de 100 (design: o limiar está cortado na imagem), ou conta corrente abaixo de −1% do PIB com reservas 35% menores em 2 trimestres. Cooldown de 36 meses.

**É súbita:** com a pressão alta, o cooldown nunca fica abaixo de 12 meses. A crise só reabre depois de a pressão ceder por um ano.

| Opção | Efeito | Trava |
|---|---|---|
| Defender a moeda | crédito −10%; estresse +0,40; SIN −0,15, GC +0,05 | — |
| Suspender o Padrão-Ouro | `decree('leaveGold')`: volta a MET; Φ −0,10; GC −0,15, BUR −0,05 | fora do Padrão-Ouro |
| Tarifa de emergência | alfândega +3 p.p.; estresse +0,20; GC −0,10 | alfândega ≥ 38% |

A primeira versão tinha limiar 31 e nenhuma regra de rearme. A média parecia certa (0,13 por soberano), mas vinha de 27 países em 1.004: cidades-estado sem reservas reabriam a mesma crise a cada 36 meses, até 22 vezes em 100 anos. O fluxo de metal em log (`sfc-3c.md`), o rearme e o limiar 20 espalham a crise: 79 a 120 países, no máximo 13 vezes.

### Revolta da juventude — doc 3 §1 (Fase 3c)

Gatilho (mensal): urbanização ≥ 15%, jovens de 15–24 anos ≥ 25% dos adultos e desemprego urbano ≥ 15%. Cooldown de 36 meses.

| Opção | Efeito |
|---|---|
| Reprimir | SIN e IE −0,10. Ψ +0,05. Com FA < 0,45: Ψ +0,12 e FA −0,10 |
| Obras públicas | dívida +1,5 p.p.; desemprego × 0,85; SIN +0,10, IE +0,05 |
| Auxílio e pão | liga o subsídio; dívida +1 p.p.; SIN +0,08, IR +0,05 |

### Cascata de protestos — doc 3 §5, Kuran (Fase 4a)

Gatilho (mensal): censura ≥ 70% e Ψ > 0,65. Sob censura, cada um acha que só ele discorda; um protesto desfaz o engano de todos ao mesmo tempo. Cooldown de 48 meses. Toda opção impede o motim por 12 meses.

| Opção | Efeito |
|---|---|
| Abrir a imprensa | censura −30 p.p.; Lib e Leg +0,08; Ψ −0,15; IE +0,15, SIN +0,10, EA −0,10 |
| Reprimir em massa | confiança −0,06; SIN e IE −0,15. Ψ +0,08. Com FA < 0,45: Ψ +0,18 e FA −0,12 |
| Alívio econômico | liga o subsídio do pão; dívida +2 p.p.; Ψ −0,10; SIN +0,12 |

### Guerra civil — doc 2 §5 e doc 3 §2 (Fase 4a)

Gatilho (mensal), tudo junto: minorias ≥ 15%, $RQ > 0{,}70$, exclusão $HI > 0{,}45$, clivagens cruzadas $CC < 0{,}45$ e lealdade do GER < 0,30, com

$$HI = \text{clip}\big(0{,}55\,\mathbb{I}(\text{GER fora da coalizão})\,(1 - GER) + 0{,}60\,Ineq - 0{,}25\,\mathbb{I}(\text{autonomia})\big)$$

| Opção | Efeito | Trava |
|---|---|---|
| Combater | guerra por $24 + 36\,RQ$ meses (`instituicoes-4a.md`); GER −0,15; Ψ +0,08; FA −0,05 se abaixo de 0,45 | — |
| Pacto de autonomia | `decree('autonomy')`; GER entra na coalizão; EA −0,10, BUR −0,05 | autonomia já concedida ou na fila |
| Indenizar e anistiar | dívida +3 p.p.; GER +0,20, EA −0,10; $CC$ +0,04 | — |

- **Cooldown de 120 meses.** O prazo conta da abertura, e a guerra dura até 60 meses. Com 60, entre 44% e 55% das guerras recomeçavam em menos de 2 anos.
- A revolta regional fica bloqueada por 12 meses depois do acordo ou do fim da guerra.
- Desde a 5b, uma guerra civil de 12 meses pode acabar em secessão (`guerra-a5.md`).

### Escândalo de corrupção — doc 2 §4 (Fase 4a)

Gatilho (janeiro): $IQ < 0{,}55$, com chance de $0{,}30\,(0{,}55 - IQ)(1 - cens)(0{,}3 + 0{,}7\,Lib)$. Só há escândalo onde a imprensa consegue publicar. Cooldown de 48 meses.

| Opção | Efeito | Trava |
|---|---|---|
| Auditoria central | $IQ$ +0,06; confiança +0,03; dívida +0,5 p.p.; BUR e EA −0,10, IE +0,10 | — |
| Abafar o caso | censura +20 p.p.; $IQ$ e confiança −0,04; Ψ +0,05; IE −0,15, GC −0,05 | censura em 100% |
| Sacrificar ministros | confiança −0,02; Ψ −0,05; BUR −0,12, GC −0,05 | — |

### Cards informativos (só no país do jogador)

Revolução tipo 1789 e golpe bonapartista (`regime-b3.md`): uma opção, "Continuar". Pausam o jogo e mostram a causa.

## Resultado no sim (50 sementes × 50 anos, por soberano em 50 anos)

| Crise | Frequência | Alvo |
|---|---|---|
| Fiscal da Coroa | 1,47 (mediana 1; 90% dos soberanos ≤ 4; máximo 16) | 0,3–1,5 |
| Motim | 0,9 | — |
| Gresham | 1,1 | — |
| Subsistência | 0,6 | — |
| Vácuo | 0,4 | — |
| Companhia | 0,4 | — |
| Revolta fiscal | 0 (só o jogador sobe imposto rápido o bastante) | — |

Medido na 2c, com o contrabando (`fiscal-a1.md`). Opções escolhidas na crise fiscal da Coroa (50 sementes): calote 1.007 (403 por 20 sementes, contra 451 na 2b e 1.070 na 2a), convocar os estamentos 320, antecipações 141, tributar nobreza e clero 7.

**Armadilha fiscal (corrigida).** A primeira versão da 2b dava 3,5 crises fiscais por soberano: impérios continentais e reinos agrários ficavam com a terra travada em 5% sem cadastro, a excise travada, o exército no piso e $r_{\text{sov}}$ de ~12,5% depois do calote. O déficit era só de juros, a dívida virava bola de neve e a crise reabria a cada fim de cooldown (um país chegava a 30 em 50 anos). Três mudanças a romperam:

1. calote raciona o crédito por 10 anos: só metade do déficit vira dívida (`fiscal-a1.md`);
2. a metade não paga são soldos atrasados, que derrubam a FA (`grupos.md`);
3. a IA não sobe o exército sem crédito (`ia-minima.md`).

Testadas e descartadas: cooldown de 48 meses (3,0 crises, mas a 1789 subia para 62 em 50 rodadas) e reabrir só se o serviço piorasse 10 p.p. desde a última escolha (3,0 crises). O cooldown ficou em 24 meses.

Na 2b, o motim caiu de 1,7 para 0,7 porque o SIN deixou de nascer sabotando por uma excise que não era cobrada (`grupos.md`): a sabotagem dava +0,10 no MMP.

**Na 3a** (100 sementes × 50 anos), com a indústria e os canais no Tesouro, a crise fiscal da Coroa ficou igual: 1,48 por soberano. A 1789 subiu de 32% para 43% das rodadas, ainda com no máximo 3 por rodada.

**Na 3b** (100 sementes), com coortes, escolas e regiões: crise fiscal da Coroa 1,49 por soberano em 50 anos (1,47 em 100 anos), perto do teto de 1,5. Em 100 anos o motim sobe de 0,59 para 0,81 por soberano a cada 50 anos. A 1789 aparece em 44% das rodadas de 50 anos (máximo 2) e em 63% das de 100 anos (máximo 4, em uma semente).

**Na 3c** (3 lotes de 100 sementes × 100 anos: 1000+, 5000+ e 9000+):

| Medida | Alvo | Resultado |
|---|---|---|
| Crise bancária por país da Era 2, em 50 anos | 1–2,5 | 2,06 / 2,21 / 1,68 |
| Parada súbita por soberano, em 50 anos | 0,1–0,6 | 0,12 / 0,16 / 0,14 |
| Revolta da juventude por país da Era 2, em 50 anos | 0,2–1,2 | 0,19 / 0,32 / 0,30 |
| Crise fiscal da Coroa por soberano, nos primeiros 50 anos | 0,3–1,5 | 1,45 / 1,49 / 1,56 |
| Motim por soberano, nos primeiros 50 anos | < 1,0 | 0,94 / 0,94 / 1,03 (em 100 anos, 0,76 a cada 50) |
| 1789 nas rodadas de 50 anos | ≥ 25%, máximo 3 | 45 / 35 / 39%, máximo 3 |
| 1789 nas rodadas de 100 anos | — | 57 / 55 / 57%, máximo 4 |

A crise fiscal segue encostada no teto, e o motim e a revolta juvenil saem um pouco do alvo em um lote cada. Num quarto lote (2000+), uma rodada teve 4 revoluções de 1789 em 50 anos, como na 3b com as mesmas sementes.

O limiar de 1,7% da crise bancária, em vigor até a 5b, foi calibrado com a IA usando o emprestador de última instância (`ia-minima.md`, regra 7). Com os 2,3% da primeira versão, só corrigir a IA baixava a crise bancária para 0,84 a 1,24 e a revolta juvenil para ~0,15.

A parada súbita fica perto do piso e é rara sob o Padrão-Ouro (102 em 300 rodadas; a IA suspende o ouro em 56), porque só adota quem tem reserva de sobra. Nos primeiros 50 anos ela quase não aparece (0,03 a 0,05).

**Na 4a** (6 lotes de 50 sementes, com 50 e 100 anos: 1000+, 5000+ e 9000+):

| Medida | Alvo | Resultado |
|---|---|---|
| Crise fiscal da Coroa por soberano, nos primeiros 50 anos | 0,3–1,55 | 1,38 / 1,43 / 1,37 |
| 1789 nas rodadas de 50 anos | ≥ 25%, máximo 3 | 46 / 50 / 40%, máximo 3 |
| 1789 nas rodadas de 100 anos | — | 52 / 54 / 54%, máximo 4 |
| Guerra civil por soberano, em 50 anos | rara | 0,08 / 0,06 / 0,06 |
| Guerras que recomeçam em até 24 meses | 0 | 0 |

A abolição do arrendamento alivia o Tesouro, e a crise da Coroa saiu do teto. Em 100 sementes de 100 anos, por soberano a cada 50 anos: cascata 0,10, escândalo 0,16 e guerra civil 0,04.

## Crises da 4b (regime)

Gatilhos do doc 9 (B3 e A6) e dos docs 2 e 7; os números que eles não dão são **design (Politia)**. Código em `src/engine/content/crises.ts` e `systems/crises.ts`. As quatro primeiras têm 12 meses de carência no começo da partida e na migração de um save antigo.

| Crise | Gatilho | Cooldown |
|---|---|---|
| Onda revolucionária (`wave1848`) | onda mundial > 0,50, abertura política < 0,35, Ψ > 0,45, autocracia fora de janela revolucionária; 45% ao mês | 120 meses |
| Impeachment | República Presidencial; aliado menos leal < 0,48 ou média da coalizão < 0,58; polarização > 0,35; e um estopim: hiato < −2%, Ψ > 0,42, escândalo nos últimos 12 meses ou carisma < −0,20 | 60 meses |
| Tentação autoritária (`autogolpe`) | democracia, personalismo do líder > 0,65, polarização > 0,42 e Ψ > 0,30, hiato < −1,5% ou integridade < 0,52; 6% ao mês. Desde a 4c: 18% ao mês com líder populista, de família autoritária ou que já fechou o Legislativo, e nesse último caso a polarização baixa para 0,35 | 18 meses (36 na 4b) |
| Volta aos quartéis (`juntaExit`) | janeiro, junta com 48 meses ou mais; 25% ao ano, 35% com Ψ > 0,45 | 24 meses |
| Golpe militar (`militaryCoup`) | aviso para o jogador, quando a junta assume ou o golpe falha | — |

**Quem acende a onda.** Uma 1789 num império marítimo ou continental com 6 milhões de habitantes ou mais, ou uma revolta numa autocracia com Ψ > 0,65 e 12 milhões. Nos dois casos, o país precisa estar entre os 5 maiores PIB. A onda some em 24 meses.

**Opções:**

1. **Onda.**
   - Constituição censitária (exige FA ≥ 0,55): Lib e Leg +0,10, Pol +0,03, Ψ −0,18.
   - Conceder: Pol +0,12, Lib +0,15, Leg +0,20, Pers −0,25, privilégio −0,30, Ψ −0,25.
   - Reprimir: com FA ≥ 0,55, censura +20 p.p., Ψ −0,05 e confiança −0,06. Com menos, o regime cai e vira uma república.
   - As duas primeiras e a queda acabam com a servidão. Qualquer saída dá 12 meses sem motim.
2. **Impeachment.**
   - Recompor a base: dívida +1,5 p.p. do PIB, integridade e Leg −0,05.
   - Aceitar a saída: governante novo, Ψ −0,12, confiança −0,02 (−0,06 com polarização > 0,60).
   - Fechar o Congresso (exige FA ≥ 0,50 e personalismo ≥ 0,40): com FA ≥ 0,55 e integridade < 0,55, a democracia acaba. Senão falha, e o governante cai.
3. **Tentação autoritária.**
   - Concentrar poder: Pers +0,18 e um degrau por vez, primeiro o Legislativo, depois as liberdades (−0,25), depois o voto. Desde a 4c, o risco de sair do cargo numa democracia é × $\text{clip}_{[0{,}45;\ 1]}(1{,}42 - 1{,}2\,\text{Pers})$: quem concentra o poder fica mais tempo, e a escada passa a chegar ao fim.
   - As instituições resistem (exige integridade ou BUR em 0,40 ou mais): Pers −0,15, Lib +0,05, confiança +0,03.
   - Eleição antecipada: governante novo, Ψ −0,10.
4. **Volta aos quartéis.**
   - Transição: governo civil, Mil 0,28, censura até 30%. Com pressão por constituição ≥ 0,45 ou Era 1, nasce uma democracia.
   - Prolongar: Ψ +0,08, confiança −0,04, FA +0,05.

**Resultado** (100 anos; lotes 1000+ × 100, 5000+ × 50 e 9000+ × 50; a Coroa e a 1789 de 50 anos vêm de 1000+ × 50):

| Medida | Alvo | Resultado |
|---|---|---|
| Crise fiscal da Coroa por soberano, nas rodadas de 50 anos | até 1,55 | 1,38 |
| Crise fiscal da Coroa por soberano a cada 50 anos, em 100 anos | até 1,55 | 1,23 / 1,22 / 1,22 |
| 1789 nas rodadas de 50 anos | ≥ 25% | 54%, máximo 2 |
| 1789 nas rodadas de 100 anos | ≥ 25% | 68 / 70 / 66%, máximo 4 |
| Onda por soberano a cada 50 anos | rara | 0,04 / 0,05 / 0,04 |
| Tentação autoritária; volta aos quartéis | raras | 0,01; 0,02 |
| Impeachment | raro | 16 em 100 rodadas de 100 anos |
| Guerras que recomeçam em até 24 meses | 0 | 0 |

A 1789 ficou mais comum que na 4a (52 a 54%). Os golpes voltaram à frequência do doc e cada um desgasta o regime.

## Crise da 4c: estagnação do plano (`planStagnation`)

Só na economia planificada (`sfc-3c.md`). Abre com o K/Y acima de 2,2 vezes o da entrada e 4 anos seguidos de produtividade parada. Cooldown de 48 meses. Números de design.

1. Reforma limitada: exército −2 p.p. do PIB, elasticidade +0,10 (até 0,65); FA e BUR −0,15, IE +0,10.
2. Transição de mercado: fim do plano, Lib +0,12 e recessão; GC +0,15, BUR −0,20, SIN −0,15.
3. Manter o plano: Ψ +0,10, BUR +0,08, FA +0,05. A crise volta em cerca de 4 anos.

A crise bancária não abre sob planificação. As medidas da 4c estão em `regime-b3.md`. A crise fiscal da Coroa fica entre 1,00 e 1,38 por soberano a cada 50 anos, dentro da faixa de 0,30 a 1,55.

## Crises da 5a: guerra comercial e refugiados

As duas abrem só em janeiro. Efeitos e limiares são design; a origem é o doc 4 §4 e §5. Equações: `geopolitica-doc4.md`.

### Guerra comercial (`tradeWar`)

Gatilho: um parceiro de 5% do PIB ou mais subiu a alfândega de uma vez (26% ou mais e 10 p.p. acima da de partida; ou 32% ou mais com Merc ≥ 0,70), ou sancionou o país por causa da tarifa dele. Se há mais de um, conta o parceiro mais caro. A IA trata a tarifa como guerra comercial em 30% dos anos; o jogador sempre recebe a carta.

| Opção | Efeito |
|---|---|
| Retaliar | alfândega +4 p.p.; sanção ao parceiro; hostilidade +0,25; GC +0,05, SIN −0,05 |
| Recuar | alfândega −4 p.p.; levanta a própria sanção de tarifa; hostilidade −0,20; GC −0,08 |
| Absorver o golpe | dívida +0,5 p.p.; GC −0,05 |

### Onda de refugiados (`refugeeWave`)

Gatilho: refugiados de guerra civil, invasão ou fome vizinha somam 0,5% da população ou mais no ano.

| Opção | Efeito |
|---|---|
| Integrar com trabalho | dívida +0,6 p.p.; confiança +0,02; SIN −0,08 |
| Recolher em campos | dívida +1 p.p.; Ψ +0,06; crime +0,03 |
| Fechar a fronteira | IE −0,10, EA +0,05 |

Quem já entrou fica: a escolha decide como o país os recebe.

Frequência por soberano em 50 anos (6 sementes × 143 anos): guerra comercial 0,01; refugiados 0,05. A guerra comercial é rara: a IA sobe a alfândega no máximo 1 p.p. por ano, e quem costuma dar o salto é o jogador.

**Contágio:** crise bancária e parada súbita também assustam os bancos dos parceiros mais dependentes.

## Crises da 5b: guerra

Equações e termos de paz: `guerra-a5.md`. As opções são design; a origem dos gatilhos é o doc 9 A5 e o doc 4.

### Chamado às armas (`callToArms`)

Gatilho: um aliado do jogador é atacado. A IA responde na hora, sem card.

| Opção | Efeito |
|---|---|
| Honrar a aliança | entra na guerra do lado do aliado; FA +0,05 |
| Recusar | o pacto acaba; hostilidade do aliado +0,35; Φ −0,03; FA −0,05 |

### Colapso da retaguarda (`rearCollapse`, image128 e image134)

Gatilho (mensal), em guerra: cansaço ≥ 0,80; ou mais de 45% do povo no campo e a comida 25% abaixo do normal por safra ruim, terra arrasada e braços em armas. Cooldown de 18 meses.

| Opção | Efeito |
|---|---|
| Pedir a paz | aceita a paz mais cara que o inimigo consegue impor, até a anexação; FA −0,10 |
| Reprimir os motins | cansaço −0,10; Ψ +0,12; SIN −0,15, FA −0,05 |
| Prometer reformas | cansaço −0,20; Lib e Leg +0,05; SIN +0,10, EA −0,10 |

Quando a IA pede a paz ao jogador, quem decide é ele, pelo card abaixo.

### Proposta de paz (`peaceOffer`)

Gatilho: a guerra que o jogador lidera chega ao ponto de paz. Assinar aplica os termos do card. Recusar continua a guerra, e nova proposta só vem depois de 6 meses.

### Espiral da dívida de guerra (`warDebtSpiral`, image164)

Gatilho (mensal), em guerra: dívida acima de 130% do PIB e Φ < 0,50. Cooldown de 24 meses.

| Opção | Efeito | Trava |
|---|---|---|
| Calote parcial | dívida pela metade; Φ −0,45; crédito racionado por 10 anos; GC −0,25, BUR −0,05 | — |
| Imposto de guerra | muda o financiamento; GC −0,10, EA −0,05 | já em vigor |
| Emitir moeda | muda o financiamento; SIN −0,10 | já em vigor |

O card informativo `successor` avisa o jogador de que o país rachou e de que ele segue no maior pedaço.

A quebra bancária por queda do produto passou de 1,7% para 2,0%: com as guerras agitando o comércio, vários lotes da calibração passavam de 2,5 crises por país da Era 2 em 50 anos com o limiar antigo.

## Fase 5c: impérios e hegemonia

Equações: `colonias-b4.md` e `hegemonia-doc6.md`. As opções são design.

| Crise | Quem recebe | Opções |
|---|---|---|
| Uma colônia rompe (`colonialRevolt`) | metrópole | lutar, FA +0,05; dar Domínio, GC −0,05 e IE +0,05; reconhecer, FA −0,08 e GC −0,05 |
| Revolta dos escravizados (`slaveRevolt`) | metrópole | mandar uma expedição, EA +0,05; reconhecer, EA −0,15, GC −0,10 e IE +0,10 |
| Revolta dos escravizados (`slaveUprising`) | colônia do jogador | proclamar a república livre; ventre livre, dívida +1 p.p. e agitação +0,20 |
| Ultimato colonial (`protectorateDemand`) | o país ameaçado | aceitar o protetorado; resistir, FA e IE +0,05 |
| O mercado cobra (`bondVigilantes`, 36 meses) | hegêmona | recuar, GC +0,06 e SIN −0,06; banco central compra, Φ −0,08 e LF −0,06; desafiar, juro +1,2 p.p., estresse +0,12 e Φ −0,10 |
| Fadiga imperial (`imperialFatigue`, 60 meses) | hegêmona | retração gerida; acomodar o rival, sobre-extensão −0,25 e FA −0,06; insistir, exército +0,5 p.p., Ψ +0,08 e FA +0,08 |
| O mundo se junta (`coalitionWarning`, 60 meses) | império em conquista | recuar, FA −0,08; enfrentar a liga, FA +0,05 |

A quebra bancária por queda do produto passou de 2,0% para 2,2%. Com impérios que se formam e se desfazem, 3 dos 6 lotes passavam de 2,5 crises por país da Era 2 em 50 anos. Desligar uma peça de cada vez (tributo, comércio com ex-colônias, bloqueio dos rebeldes, orçamento da IA) não mudou o número. Na 8a foi a 2,6%: as habilidades que a IA passou a comprar barateiam o juro, e com o limiar antigo as quebras subiam de 2,5 para 3,1.

As duas crises da revolta escrava existem à parte porque a metrópole e a colônia têm escolhas diferentes.
