# Equações — hegemonia mundial (Fase 5c)

Doc 6 (Wallerstein, Arrighi, Kennedy, Gallagher e Robinson) e doc 9 §D1. O doc 6 descreve mecanismos e quase não dá números: salvo onde está dito, os valores são **design (Politia)**.

Código: `src/engine/systems/hegemony.ts`. Estado: `World.hegemony`. Petrodólar, refino de minerais, patentes e arbitragem são de eras que o motor ainda não tem (Fase 8).

## As três lideranças

Todo janeiro, para cada soberano, cada liderança anda uma fração rumo ao valor de hoje. A produção puxa o comércio, e o comércio, as finanças. Na queda, as finanças são as últimas.

| Liderança | Valor de hoje | Ritmo por ano |
|---|---|---|
| Produtiva | $\text{clip}\big(\frac{s_{ind}}{0{,}45}(0{,}6 + 0{,}4\,U)\big)$, da Era 1 em diante | 15% |
| Comercial | $\text{clip}\big(\frac{s_{com}}{0{,}22}(0{,}65 + 0{,}35\,\text{marinha})\big)(0{,}55 + 0{,}45\,LP)$, zero com portos fechados | 8% |
| Financeira | $\text{clip}\big(\frac{s_{fin}}{0{,}35}\big)(0{,}45 + 0{,}55\,LC)(1 - 0{,}30\,W)$ | 4% |

$s_{ind}$ e $s_{com}$ são as fatias da indústria e do comércio do mundo. $s_{fin}$ é a fatia de $B_{fin}\,Y$, com peso maior para banco central, Padrão-Ouro, crédito e posição de credor. $W$ é o desgaste por coerção, só no hegêmona.

**Assume** quem tem LP ≥ 0,45, LC ≥ 0,35 e LF ≥ 0,35, na Era 1 em diante e de portos abertos. **Perde** quem cai a menos de 0,35 em produção e finanças, ou deixa de ser soberano. **Troca** quando outro cumpre os três limiares com nota ($0{,}4\,LP + 0{,}3\,LC + 0{,}3\,LF$) 0,12 acima e LP 0,10 acima.

Banco central não é exigido à parte: já pesa em LF. Com a exigência, só 61 a 73% das rodadas tinham hegêmona até 1870.

## O ciclo de Arrighi

| Fase | Entra quando | Efeito |
|---|---|---|
| 1. Expansão material | assume | juro até 0,8 p.p. menor ($0{,}008\,LF$), comércio +$0{,}10\,LC$, ideologia difundida |
| 2. Crise sinalizadora | fatia industrial abaixo de 75% do auge e de 55% do mundo; ou rival com LP maior; ou dívida externa > 15% do PIB; ou desgaste ≥ 0,35; ou sobre-extensão ≥ 0,65 | volta à 1 se tudo isso passa e LP ≥ 0,55 |
| 3. Belle époque | na 2, com LF ≥ 0,48 e 10 anos ou mais no posto | Gini de partida +0,003 por ano |
| 4. Crise terminal | rival com LP 0,10 acima, e juros ≥ 25% da receita, LF < 0,42 ou sobre-extensão ≥ 0,65 | acaba o privilégio do juro |

**O auge só conta com dois países na Era 1.** Sozinho, o pioneiro tem 100% da indústria do mundo, e a chegada do segundo pareceria decadência.

## Usar o poder gasta o poder

O desgaste $W$ sobe 0,08 por sanção ou operação secreta descoberta e 0,10 por tratado desigual, e cai 0,03 por ano. Ele reduz LF, a força das sanções do hegêmona ($1 - 0{,}35\,W$) e a difusão da sua ideologia ($1 - 0{,}30\,W$).

**Tratado desigual:** o hegêmona o impõe a um país sem indústria e com menos de 1/1,8 da sua força. As exportações dele entram sem tarifa, e o comércio entre os dois cresce 0,35 (em log). Cai quando o outro entra na Era 1 ou em guerra com ele.

## Os três freios

| Escala | Freio | Gatilho |
|---|---|---|
| Meses | mercado de títulos (`bondVigilantes`) | dívida ≥ 85% do PIB, déficit ≥ 3,5% e Φ < 0,55, tarifa agressiva ou desgaste ≥ 0,30 |
| Anos | liga (`coalitionWarning`) | império com mais de 35% do PIB do mundo (doc 9 D1), em guerra de conquista e com exército ≥ 4,5% do PIB, e ao menos 2 potências com ameaça ≥ 0,55 |
| Décadas | fadiga imperial (`imperialFatigue`) | sobre-extensão ≥ 0,65 e Ψ ≥ 0,45 |

**Sobre-extensão (Kennedy):** anda 15% ao ano rumo a $\text{clip}\big(1{,}6(\text{compromissos}/\text{receita} - 0{,}35) + 0{,}20\,\mathbb{I}(\ge 7\ \text{dependências})\big)$. Compromissos são exército, guerra, juros e império. A partir de 0,60, a produtividade perde 0,2% por ano, e Ψ sobe 0,015.

**Guerra colonial não junta a liga:** o doc fala em expansão militar, e a liga lê só a conquista de outro soberano. Se a liga vence, até 2 protetorados do vencido se libertam. O que já lutava pela independência a ganha pela paz da própria revolta, com trégua. O jogador nunca entra numa liga sem escolher.

**Retração gerida:** com sobre-extensão ≥ 0,45, exército −1 p.p., fim dos tratados desiguais, sobre-extensão × 0,65, desgaste × 0,70, Φ +0,04 e FA −0,08.

## Difusão de ideologias

`ideology.ts` usa o hegêmona como fonte da difusão vertical. Antes de haver um, vale a regra antiga: o maior PIB aberto já industrializado, com a mesma força (`ideologias-a4.md`).

## Medido

| Medida | Alvo | Resultado |
|---|---|---|
| Partidas com hegêmona até 1870 (300 sementes × 100 anos) | ≥ 75% | 94% |
| Partidas na fase 2 ou além até 1914 | ≥ 40% | 38% em 48 partidas da versão final; 43% nas 144 medidas com a mesma regra |
| Ligas contra um império por rodada, em 100 anos | 0–1 | 0,04 (0,21 em 143 anos) |
| Tratados desiguais por rodada | — | 0,7 |

A fase 2 está na beira do alvo, e a diferença entre as duas contas é do tamanho do sorteio.
