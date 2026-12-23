# Equações — Eras 3 a 6, população moderna e descolonização (Fase 6a)

Fontes: doc 5 §3 (eras de Perez, paradoxo do dínamo), doc 9 C2 e D1 (`mundo1950-c.md`), doc 3 §1 (`sociedade-doc3.md`). Os docs dão a forma e os marcos; os números são **design (Politia)**, calibrados na tabela D1.1 até 2025. Código: `src/engine/economy/eras.ts`, `content/eras.ts`, `systems/order.ts` e `systems/society.ts`.

## Símbolos

| Símbolo | Significado | No código |
|---|---|---|
| $E$, $i$ | Era do país (0 a 6) e parte da tecnologia dela já instalada (0–1) | `era`, `econ.inst` |
| $F$ | Líder do mundo: maior $E + i$ já visto | `global.front` |
| $I$ | Estoque mundial de invenções | `global.ideas` |
| $K$ | Capacidade de absorver | `capability(c)` |
| $M$ | Modernidade do mundo, 0–1 | `modernity(g)` |

## Instalar a era

$$\dot i = \frac{S\,K\,\big(1 + 0{,}5\,(F - E - i - 0{,}3)^+\big)\,\prod pace}{T_E}, \qquad T = (46;\ 36;\ 60;\ 42;\ 42)\text{ anos nas Eras 2 a 6}$$

$$K = \text{clip}_{[0{,}05;\ 1{,}25]}\,1{,}25\,\big(0{,}35\,Lit + 0{,}25\,C_{\text{est}} + 0{,}2\,IQ + 0{,}1\,B_{\text{fin}} + 0{,}1\min(1;\ 2\,open)\big)$$

A dependência absorve 45% disso. A era seguinte abre em $i = 1$. A Era 3 pede também $\theta \ge 0{,}35$ (0,25 com o líder além da Era 4) e alfabetização de 45%.

**Ciência do mundo (Kremer, Jones).** $\dot I = \big(\sum Pop\,Lit\big)^{0{,}4}$, em milhões de leitores, e

$$S = \text{clip}_{[0{,}35;\ 2{,}5]}\left(\frac{I}{I^*(F)}\right)^3, \qquad I^* = (305;\ 705;\ 1056;\ 1960;\ 2780)\text{ no começo das Eras 2 a 6}$$

$I^*$ é a mediana dos mundos em 1820, 1872, 1908, 1971 e 2010. Sem isto a Era 4 começava entre 1895 e 1944, conforme a semente, e tudo o que vem depois saía da faixa. Não há data no código: um mundo que lê mais inventa antes.

## Produtividade

$$\Delta\ln A = \ln G_E\,\Delta(i^{1{,}5})\,\cdot\,\text{clip}_{[0{,}3;\ 1{,}3]}\frac{\ln(1{,}6\,y^*/y)}{0{,}6}\cdot\prod gain, \qquad G = (1;\ 1{,}5;\ 2{,}12;\ 1{,}28;\ 1{,}1)$$

O expoente 1,5 é o paradoxo do dínamo: a segunda metade da era rende mais. A fábrica recebe $\Delta\ln A$, os ofícios e serviços 60%, o campo 105%, e o campo solta $\Delta\ln A$ do trabalho, com 0,62 emprego formal na cidade por pessoa. Na planificação o ganho vai para a produtividade do plano.

**Atrasados**, só com o líder na Era 3 ou além:

- Ritmo de $\theta$ × $\big(1 + 20\min(1{,}2;\ F - 3)\,K\big)$ até a Era 3 (Gerschenkron: máquinas prontas). A 6b multiplica esse impulso pelo capital à procura de mercado e o apaga de $F = 4{,}7$ em diante (`moeda-6b.md`).
- Energia importada: $+0{,}3\,(F - 3)$ no carvão acessível.
- Difusão básica nas Eras 0 a 2: até 12% ao ano × $\min(1;\ F-3)\,K\,K_0\,\text{clip}\big(\tfrac12\ln(y^*/y) - 0{,}7\big)$, com $K_0$ = capacidade sem o desconto da dependência. O produto $K K_0$ é o que separa quem cresce de quem fica. Com o desconto ao quadrado, em 1 de 4 mundos as colônias paravam e o PIB de 1950 ficava abaixo da faixa.
- Antes da Era 3, o ritmo de $\theta$ é × $\text{clip}_{[1;\ 4]}\big((I/I^*)^3/2\big)$: num mundo que já inventou bem mais do que usa, o pioneiro atrasado corre. Sem isso, em 8 de 100 mundos ele só surgia no século XX.
- As máquinas barateiam no ritmo cheio com 2 países na Era 2 **ou** $I \ge 825$ (~1885), e pela metade com um pioneiro solitário além de 2,6. Sem isso, em 1 de 6 mundos ninguém mais se industrializava.

## Adaptações

Doc 5 §3: três respostas por era. Em $i = 0{,}5$ a bolha estoura (crédito −5%, estresse bancário +0,12) e abre a carta. A escolhida vale na hora, sem veto. As outras ficam como decreto na aba Indústria. As leis de uma era mudam no máximo uma vez a cada 5 anos; a oposta substitui, e promulgar de novo revoga, com os choques de lealdade invertidos.

| Era | Adaptação | Oposta | Efeito |
|---|---|---|---|
| 3 | Reforma progressista | Cartéis | integridade +0,05, Gini −0,02, massas −10% |
| 3 | Cartéis e trustes | Reforma | ritmo +15%, PTF +0,05 p.p. ao ano, Gini +0,02, massas +5%, integridade −0,03 |
| 3 | Eletrificação pública | — | ganho +12%, ritmo +5%, dívida +3 |
| 4 | Pacto fordista | Ortodoxia | ganho +8%, massas −12%, Gini −0,03, bancos −0,03 |
| 4 | Ortodoxia | Pacto | juro −0,6 p.p., comércio +5%, ganho −5%, massas +8% |
| 4 | Economia corporativa | — | ritmo +15%, golpes −10%, massas −5%, liberdades −0,10 |
| 5 | Desregulação financeira | Antitruste | ritmo +10%, bancos +0,08, Gini +0,03, massas +5% |
| 5 | Antitruste digital | Desregulação | ganho +5%, escola +10%, Gini −0,02, massas −6% |
| 5 | Campeões digitais | — | ritmo +10%, capacidade +0,04, comércio −5%, integridade −0,02, dívida +2 |
| 6 | IA sem freios | — | ritmo +20%, Gini +0,03, massas +8% |
| 6 | Transição justa | Proteção fóssil | ganho +10%, confiança +0,03, Gini −0,01, massas −6%, dívida +3 |
| 6 | Proteção fóssil | Transição justa | ritmo −10%, ganho −5%, massas −6%, juro −0,2 p.p. |

## População

$M = \text{clip}\big((F - 3{,}1)/2{,}3\big)$ e alcance $R = M\,(0{,}35 + 0{,}4\,Lit + 0{,}35\,C_{\text{est}})$. Tudo zero antes da Era 3.

- $e_0^*$: $+35\,R$ anos. $TFR^*$: $-2{,}8\,R^3 - 0{,}7\,(Fem - 0{,}5)^+$. O cubo faz a fecundidade cair décadas depois da mortalidade.
- Na $TFR^*$ a vida entra só até 42 anos, e o salário, até 4 cestas da Era 3 em diante (também na $e_0^*$).
- Meta da escola: $+0{,}85\,M^{1{,}5}(0{,}4 + C_{\text{est}})$, a norma mundial da escola de massa.
- Escola das meninas: $Fem$ anda 3% ao ano rumo a $Lit_{\text{jovem}}\,\text{clip}(0{,}4 + 0{,}35\,SEC + 0{,}25\,Lib + 0{,}3\,M)$. Nasce em 0,7 da alfabetização.
- Retorno da confiança na PTF × $(1 - 0{,}6\,M)$.
- Cargos para diplomados em Ψ × $\big(1 + 0{,}5\,\text{clip}((E + i - 3)/3)\big)$.

## Conferência e descolonização

A conferência ocorre uma vez: com $F \ge 4{,}3$ e $I \ge 1300$ (~1930), com $F \ge 4$ e $I \ge 1550$ (~1950), ou na paz de uma guerra total entre 4 potências ou mais, com o mundo na Era 3. Depois dela, as normas andam 5% ao ano rumo a 0,85 (fronteiras) e $0{,}55 + 0{,}4\,Dem_8$ (descolonização; $Dem_8$ = fração de democracias entre os 8 maiores).

A chance por ano é a do C2 × 0,38, com $Norm \ge 0{,}25$ e o nacionalismo da colônia (`colonias-b4.md`) em $S_{c,Nac}$. A saída é pela guerra com a chance do C2 ($s_{settler}$ = 0,15 no povoamento, até 0,04 nas demais); o Domínio sai em paz. Sair pela guerra destrói 20% do capital. Com duas guerras coloniais e cansaço acima de 0,55, a metrópole larga tudo.

- Se a metrópole é do jogador, abre a carta `colonialRevolt`. Ninguém liberta uma colônia por ele.
- O Estado novo nasce com banco central em 35% dos casos e, de metrópole democrática e em paz, com uma constituição em 40%.
- Partição étnica: com capacidade abaixo de 0,35, guerra civil com chance $0{,}35\,Part\,\min(1;\ m/0{,}4)$.
- Banco central depois da conferência: basta $B_{\text{fin}} > 0{,}10$.
- Voto: passo de 0,20 a cada 5 anos, em vez de 0,13 a cada 15.

**Maré democrática (Huntington).** Recuo com $F \ge 4$ até a conferência: autogolpe com $T_{\text{Pers}} > 0{,}35$ e país menos dividido, e a queda é de uma vez. Segunda onda nos países da Era 1 em diante (Era 2 até a 6b), da conferência até $F = 4{,}75$. Terceira onda com $5 \le F < 6$, em todos: mais voto e mais constituições.

**Partilha.** A IA procura menos protetorados quando mais de 55% da terra já é dependente, e para em 80%.

## Erro da 5b corrigido

A guerra que recruta o povo devia baixar a desigualdade. O piso `Math.max(0.18, …)` estava na base `g0`, que costuma ser negativa, e não no Gini: cada guerra dessas **subia** o Gini para perto de 0,8. O teto da belle époque em `hegemony.ts` tinha o mesmo engano. Corrigidos os dois, o Gini mediano dos países modernos caiu de 0,82 para 0,47.
