# Equações — grupos de interesse (doc 2 §2, doc 9 B3)

O doc 2 §2 descreve os grupos, sua "arma de crise" e o limiar de radicalização, mas não dá equações. Tudo aqui é **design (Politia)**, exceto o choque de −0,35 em EA e IR ao tributar nobreza e clero (doc 9 B3) e as coalizões da Tabela B3.1 (`regime-b3.md`).

Oito grupos: Forças Armadas (FA), Grande capital (GC), Trabalhadores urbanos (SIN), Elite agrária (EA), Burocracia (BUR), Igreja (IR), Intelectuais e imprensa (IE) e, desde a 3b, Regiões e minorias (GER). Sem minorias, o GER pesa 0 e a tela o esconde. Só soberanos têm grupos.

## Peso (anual, normalizado para somar 1)

Lê parcelas do PIB de `MacroSignals` (agr, merc, man, ind).

| Grupo | Peso bruto |
|---|---|
| FA | (exército/4) · (0,5 + Mil) |
| GC | 3 · (merc + 0,5 · man · (1 − $G_{\text{guild}}$) + 0,5 · ind) |
| SIN | 1,5 · (man · $G_{\text{guild}}$ + Urb + 0,5 · ind) |
| EA | 1,5 · agr · (0,5 + $Priv_{\text{est}}$) |
| BUR | 0,2 · receita/PIB · $C_{\text{est}}$ |
| IR | Cler · (agr + dízimo efetivo/20) |
| IE | 8 · Lit · Urb |
| GER | 0,8 · fatia das minorias ($m$, `sociedade-3b.md`) |

Calibração: no Absolutismo, EA + IR + FA + BUR somam 68–86% do peso em 1771 (mediana 80%; alvo > 50%).

## Lealdade

- Todo mês: $\text{loy} \mathrel{+}= (\text{meta} - \text{loy})/12$, meia-vida de ~8 meses.
- Choques (decreto, crise, ruptura) entram direto e se dissipam rumo à meta.
- Nasce na meta: sem crise no primeiro mês.

**Meta** = 0,65 para grupos da coalizão no poder e 0,50 para os demais, mais os termos abaixo, recortada em [0,05; 0,95].

| Grupo | Termos |
|---|---|
| FA | $+0{,}5\,\text{clip}_{[-1;\ 0{,}3]}(\text{exército}/\text{alvo} - 1)$; −0,20 com calote há < 2 anos; $-0{,}8\max(0;\ \text{serviço/receita} - 0{,}45)$ (soldos atrasados; zero sem dinheiro); $-0{,}35\min(1;\ \text{atrasos}/\max(0{,}5;\ \text{exército}))$ sob crédito racionado |
| GC | +0,15 · protecionismo; +0,05 com banco central; −0,25 com calote há < 10 anos; −0,15 · $Priv_{\text{est}}$; −IR/40 (3c); $\text{clip}(0{,}03 \cdot NetEmp;\ \pm 0{,}06)$ (5c) |
| SIN | +0,15 · $G_{\text{guild}}$; +0,08 com subsídio do pão; −excise efetiva/60; −0,15 com WR < 1; $-0{,}4\max(0;\ u - 0{,}06)$, com $u$ = desemprego urbano (3c) |
| EA | +0,15 · $Priv_{\text{est}}$; −terra/50 |
| BUR | $+0{,}15\,\text{clip}_{[-1;1]}(\text{receita}/10 - 1)$; +0,05 com cadastro; −0,20 com calote há < 2 anos |
| IR | +dízimo efetivo/50; +0,10 · Cler; +0,10 · $Priv_{\text{est}}$; +0,06 · $\Delta cens$ (4a) |
| IE | +0,20 · Lib; −0,15 · $Priv_{\text{est}}$; −0,10 · Cler; −0,25 · $\Delta cens$; $-0{,}15\max(0;\ IQ_0 - IQ)$ (4a); −0,08 · pressão abolicionista, a partir de 0,45, com escravidão (5c) |
| GER | $-0{,}20\max(0;\ L_{\text{adm}} - 0{,}30)$, 30% disso com autonomia; $-\text{clip}_{[0;\ 0{,}3]}((\text{terra} - \text{terra de partida})/30)$; −0,20 · desigualdade regional; −0,05 por 1% do PIB em escolas (língua da capital); +0,20 com autonomia; −0,15 na guerra civil (4a) |

Desde a 4c, todo grupo soma $0{,}025\,(A_{m,g} - A_{\text{cons},g})$, a afinidade com a família no poder em relação à do Conservadorismo (`ideologias-a4.md`), e o bônus das habilidades dela (`docs/specs/skills.md`). Sob planificação, a receita conta até 14% do PIB no peso da BUR: com os 45 a 60% inteiros, ela teria metade do poder.

$\Delta cens$ é a censura menos o costume do país, e $IQ$ a integridade (`instituicoes-4a.md`).

A terra do GER é medida contra a alíquota de partida do país, e não pelo valor em si: com terra acima de 4% contando como pressão, 39% dos Impérios Continentais com minoria nasceriam em revolta.

Calibração: cortar 50% do exército leva a FA de 0,65 para baixo de 0,45 em 19 meses (alvo ≤ 24; teste em `politics.test.ts`).

O termo de soldos atrasados na FA é o que liga a crise fiscal ao exército desleal da 1789. Sem ele, a FA só caía abaixo de 0,45 por corte de exército e a 1789 quase não ocorria (1 em 20 rodadas).

**Atrasos sob crédito racionado** (`fiscal-a1.md`): depois de um calote, metade do déficit não é paga. Em % do PIB, $\text{atrasos} = 0{,}5\cdot\text{déficit}$, lido do sinal `deficit` (0–100, em que 100 = 10% do PIB) como $0{,}5\cdot\text{deficit}/10$. Fora do racionamento ou em superávit, o termo é 0. $K = 0{,}70$ (design): metade do soldo sem pagar já põe abaixo de 0,45 até o exército que apoia o governo. Era 0,35 até a conformidade: com os grupos mais calmos e mais comércio, a 1789 cai, e o $K$ dobrado devolve só parte. Em 900 mundos ela ocorre em 31% das rodadas, contra 36% antes da conformidade (alvo ≥ 25%). Com $K = 1$ quase não muda: 33% contra 31%, em 300 mundos.

## Conformidade e memória (28/12/2026)

Pedido do jogador: nenhum grupo odeia o governo para sempre. O jovem cresce, os velhos morrem, e quem nasceu com a lei já não sabe por que o avô se irritou. Sem isto, num governo popular de 1950 a 2024, a EA ficava abaixo de 0,30 em 99% do tempo. Tudo aqui é design.

Os termos da meta se dividem em dois: a **dor de agora** (calote recente, juros, soldo atrasado, salário abaixo da cesta, desemprego, inflação e guerra civil), a que ninguém se acostuma, e o **de costume**, que é todo o resto. Seja $u$ a soma do de costume, nunca menor que 0,05:

$$\text{mágoa} = \max(0;\ 0{,}50 - u), \qquad \text{calma} \mathrel{+}= (\text{mágoa} - \text{calma})\,(1 - 0{,}5^{1/168})$$

$$\text{meta} = \text{clip}(u + \text{dor de agora} + \text{calma};\ 0{,}05;\ 0{,}95)$$

- **Meia-vida de 14 anos.** No pior caso, o grupo sai da sabotagem em uns 17 anos. Com 10 anos, somada aos golpes e aos acordos novos, a 1789 caía de 29% para 14% dos mundos.
- **Só a raiva passa.** Acima de 0,50 a mágoa é zero, e o contentamento fica enquanto a causa durar.
- **O fundo entra antes da calma.** Sem isso, impostos empilhados levavam $u$ a −0,7, e a raiva passava de 30 anos.
- **Golpe novo irrita de novo**, porque o grupo se acostumou ao que havia. Aliviar esquece na hora: apertar outra vez conta como novo.
- **Memória:** uma piora de 0,02 ou mais na mágoa, ou um choque de −0,05 ou pior, acorda parte do que estava esquecido: a calma perde $\tfrac16 \cdot Lit \cdot (1 - cens)$. É pouco de propósito: só um grupo pequeno se revolta com o que é antigo.
- **Tela:** "Conformidade com o tempo" no Por quê?, e "A raiva não passa daqui" quando o fundo segura a conta.

**Alíquota efetiva:** tributo travado (`available` falso) conta como 0 nos grupos. Vale para a excise no SIN e para o dízimo na IR (meta e peso), que trava com Cler < 0,25 e depois da 1789. Antes, 78% dos soberanos nasciam com o SIN sabotando por uma excise que não era cobrada. O divisor da excise passou de 40 para 60 (design): com a excise cobrada a 12%, o SIN perde 0,20 em vez de 0,30.

## Choques de decreto (`enactDue`, jogador e IA)

| Decreto | Choque | Origem |
|---|---|---|
| Tributar nobreza e clero | EA −0,35, IR −0,35 | doc 9 B3 ("−35 pontos") |
| Abolir guildas | SIN −0,25 | design (B1 cita o protesto de C2/C3, sem número) |
| Proteger guildas | SIN +0,10, GC −0,08 | design |
| Atos de Navegação | GC +0,10 | design |
| Consolidar a dívida | GC +0,10, EA −0,05 | design (cessão do orçamento ao Legislativo) |
| Lei de patentes | SIN −0,05, GC +0,05, IE +0,10 | design (B2 diz que desagrada as guildas, sem número) |
| Indústria nascente | SIN −0,05, GC +0,10 | design |
| Promover cercamentos | EA +0,10, SIN −0,10, IR −0,05 | design (`sociedade-3b.md`) |
| Proibir cercamentos | IR +0,05, SIN +0,05 | design; o doc dá apoio da EA, aqui ela fica neutra |
| Autonomia regional | GER +0,25, BUR −0,05, EA −0,05 | design |
| Emprestador de última instância (3c) | GC +0,10, BUR +0,05 | design |
| Adotar o Padrão-Ouro (3c) | GC +0,10, SIN −0,05 | design |
| Suspender o Padrão-Ouro (3c) | GC −0,15, BUR −0,05 | design |
| Abolir o arrendamento fiscal (4a) | EA −0,15, GC −0,10, BUR +0,15 | design |
| Serviço civil por mérito (4a) | BUR +0,10, IE +0,10, EA −0,15 | design |
| Pacote anticorrupção (4a) | EA −0,20, GC −0,15, BUR −0,10, IE +0,15, SIN +0,10 | design |
| Abolir a servidão (4a) | EA −0,30, SIN +0,15, IE +0,10 | design |
| Revogar a autonomia (4a) | GER −0,35, BUR +0,05, EA +0,05 | design |
| Outorgar constituição (4b) | EA −0,20, IR −0,15, GC +0,15, IE +0,20, SIN +0,10 | design |
| Ampliar o sufrágio (4b) | EA −0,12, SIN +0,15, IE +0,12 | design |
| Tornar a coroa hereditária (4b) | EA −0,15, GER −0,10, BUR +0,10 | design |
| Preparar um sucessor (4b) | EA −0,12, GC −0,08, BUR +0,08, FA +0,05 | design |
| Planificação central (4c) | GC −0,35, EA −0,25, BUR +0,15, SIN +0,10 | design |
| Transição de mercado (4c) | GC +0,15, BUR −0,20, SIN −0,15 | design |
| Abolição com indenização / ventre livre / imediata (5c) | EA −0,05, IE +0,10, GC +0,04 / EA −0,10, IE +0,04 / EA −0,60, IE +0,15, SIN +0,10 | a de −0,60 é do doc 9 B4; o resto é design |
| Proscrever uma família (4c) | IE −0,04 (−0,08 em democracia); −0,08 em quem tem afinidade ++ | design |
| Purgar o círculo do poder (4b) | BUR −0,15, EA −0,10, IE −0,15, FA +0,10 (−0,10 com FA abaixo de 0,45) | design |

Uma opção de crise que promulga um decreto não repete o choque: ele vem só do `enactDue`.

**Desde a 4b, os choques também decidem o veto.** Quem perde 0,10 ou mais com o decreto, está abaixo de 0,45 de lealdade e tem poder de veto barra o decreto (`regime-b3.md`). Promulgado contra a vontade do governante, o decreto custa 50% a mais em cada choque negativo.

## Coalizões dos rótulos novos (4b, `coalitionOf`)

`ind` vale com θ ≥ 0,15 ou com o SIN maior que a EA. Design, a partir da B3.1.

| Rótulo | Coalizão |
|---|---|
| República Censitária | GC, BUR, IE |
| Monarquia Constitucional, Democracia Parlamentar | com `ind`: GC, SIN, IE; sem: GC, IE, EA |
| República Presidencial | GC, BUR e, com `ind`, SIN; sem, EA |
| Autocracia Eleitoral | BUR, FA e o maior entre GC e EA |
| Ditadura Militar | FA, BUR e o maior entre GC e EA |
| Ditadura Personalista | FA, BUR |
| Estado de Partido Único | BUR, SIN, FA |
| Teocracia | IR, FA, BUR |

O GER sai quando não há minoria. O pacto de autonomia regional mantém o GER na coalizão depois de uma troca de regime, menos sob generais (Mil > 0,8) ou com Pers ≥ 0,65.

## Sabotagem (lealdade < 0,30)

O limiar de radicalização do doc 2. Cada grupo usa uma "arma de crise":

| Grupo | Efeito |
|---|---|
| FA | risco de golpe sobe (multiplicador em `lideres-a6.md`); a repressão falha (FA < 0,45) |
| GC | $B_{\text{fin}}$ −0,02/ano; $r_{\text{sov}}$ +1 p.p. (greve de capital) |
| SIN | MMP +0,10 |
| EA | vazamento do imposto sobre a terra +0,15 (boicote) |
| BUR | $L_{\text{adm}}$ −0,05 (corpo mole); $C_{\text{est}}$ −0,008/ano (4a) |
| IR | SFD +0,10 (deslegitimação) |
| IE | EMP +0,10 |
| GER | vazamento do imposto sobre a terra +0,20 · $m$; com $m \ge 10\%$, revolta regional (`crises-era0.md`) |

## Confiança

Confiança = $\sum_g w_g\,\text{loy}_g$. Entra no SFD (`psi.md`).
