# Equações — O mundo de 1950, FMI por decreto e calote negociado (Fase 7)

Fonte: doc 9 C1 a C4, Tabela A3.2 e Anexo 2 (resumo em `mundo1950-c.md`); doc 5, arquétipo 2, para o calote. O que não tem fonte é **design (Politia)**. Código: `src/engine/gen/world1950.ts`, `src/engine/gen/allocate.ts` e `src/engine/systems/state.ts`.

## A ideia

O gerador monta o mundo direto da Tabela C4.1, e **cada país nasce parado**: produto, filhos, vida, escola e orçamento já estão na própria meta. O que muda depois vem da simulação, e não de um acerto de contas no primeiro ano. Nenhuma constante das Eras 4 a 6 precisou mudar para chegar a 2025.

**A partida abre em fevereiro de 1950.** Janeiro é o mês em que o motor fecha o ano (safra, eleições de bloco, beira do abismo, pandemia, independências), e quem fecha o de 1950 é o gerador. A primeira virada é a de 1951. O relógio conta meses desde janeiro de 1771 nos dois cenários: 1950 abre no tick 2149.

## O que vem da fonte

PIB por pessoa, povo, $C_{est}$, $K_{cad}$, dívida e quatro dos nove eixos: C4.1. Cidades, leitura, fecundidade, vida e Gini: A3.2. Mundo: norma territorial 0,85; descolonização 0,42; tensão 0,62; 100 a 160 ogivas contra 8 a 12; ≥ 55% do metal na superpotência capitalista; ajuda com 3 a 4 anos pela frente; líderes de 38 a 72 anos.

Dentro de cada faixa, um só sorteio de renda puxa cidades, leitura, vida e capacidade para cima, e fecundidade, campo e privilégio para baixo, com folga de ±25% da faixa.

## Design e calibração

| Escolha | Valor | Por quê |
|---|---|---|
| Fronteira técnica | 4,62, com 1.620 invenções e máquinas em 1,8 | Era 5 perto de 1972 e fim de Bretton Woods em 1973–74 |
| Colônias tardias | 84 a 104 províncias somadas | Área colonial de 18% a 55% em 1950. Com 12 cada, 46% dos mundos ficavam abaixo |
| Recém-independentes | 1 ou 2 com 250 a 400 milhões; os demais, 5 a 120 | PIB, leitura e fecundidade do mundo na faixa |
| Democracias além das ocidentais | 1 a 3, entre semiperiferia e desenvolvimentistas | Sem elas, 19% dos mundos ficavam abaixo do piso |
| Partida do desenvolvimentista | $\theta$ de 0,05 a 0,16, com a técnica da Era 2 instalada de 0,75 a 0,98 | Com $\theta$ de 0,08 a 0,24, os mais ricos batiam cedo no teto de 0,55, e o crescimento de 1950 a 1973 ficava em 4,8% ao ano, abaixo dos 5,5% da C3.1 |
| Transição demográfica já contratada | meta de filhos $2\cdot\text{clip}((TFR-3{,}5)/3)$ abaixo do dado | A fecundidade de 1990 a 2025 ficava em 4 |
| Pirâmide etária | a de uma geração antes: +0,8 filho, −11 anos de vida | Com a de equilíbrio, os ricos teriam os idosos de 2020 |
| Cicatriz da guerra | −10% de 25 a 44 anos nos ocidentais, satélites e superpotência socialista | Anexo 2 |
| Partido único | proscreve tudo menos leninismo e socialismo | Sem isso, só 2 dos 6 planos chegavam a 1973 |
| Superpotências de muitos povos | nascem federações, com autonomia regional | A capitalista abria 1951 com revolta regional |

**Fábrica.** O operário rende $13{.}200 \times 1{,}5^{(\cdot)} \times 2{,}12^{(\cdot)}$ conforme a era instalada, com a indústria limitada a $\min(0{,}78;\ f + 0{,}9\,\theta)$ do PIB. $f$ é 0,30; 0,45 no desenvolvimentista e 0,22 no satélite, para o crescimento cair na C3.1.

**Salário.** $WR = \max(0{,}7;\ 0{,}95\,(y/1500)^{0{,}85})$, com ±8%: a relação dos mundos que o motor leva de 1771 a 1950.

**Orçamento.** O gerador repete a regra 23 da IA (`modernBudget`) até parar, com a trava da dívida solta, porque uma dívida de guerra de 140% do PIB deixava o gasto social em zero. Depois, quem ainda tem déficit de paz acima de 2,5% do PIB corta com a austeridade da mesma regra.

**Metas presas ao dia de hoje** (`anchorSociety`): vida, filhos e escola são retas em $k$, então $k = (\text{hoje} - \text{meta}(0))/(\text{meta}(1) - \text{meta}(0))$. A escola tem piso em zero.

**Comércio parado** (`settleTrade`): 48 trimestres de comércio sem mover mais nada, até reservas e dívidas externas pararem. A demanda normal já nasce com o fluxo que sobrou. Sem isso o PIB dos ocidentais pulava 11% no primeiro ano, e exportadores pobres nasciam com pressão cambial de 45.

**Ouro da âncora** (mudou o motor, vale também no 1771 depois de Bretton Woods): o metal acima da meta foge a 3% ao ano do país-âncora, e não a 30%. O mundo queria dólares, e não o ouro deles.

**Beira do abismo:** o bloqueio vira guerra em 0,5% das vezes. Era 1% até a 8a, quando 6 dos 100 mundos da rotina noturna passaram do limite de 5, e 1,5% antes. Com 1,5%, 4,4% dos mundos de 1950 tinham guerra direta até 1990.

## Quem começa no governo

O modelo da C3 sai das leis, e as leis, de quem governa. Por isso: desenvolvimentistas no asiático; nacionalistas, populistas ou socialistas na semiperiferia, que são as famílias que fecham a alfândega; social-democratas ou democratas-cristãos em 85% dos ocidentais; leninistas nos planificados.

## Pedir ao FMI

Decreto imediato, com veto e negociação como qualquer outro. Exige ser membro, não ter empréstimo em curso, e reservas abaixo de 80% da meta ou juros acima de 25% da receita. Faz o mesmo que a opção das crises (`blocos-6c.md`), com sindicatos −0,15 e Ψ +0,05.

## Renegociar a dívida

$$Corte = 0{,}20 + 0{,}20\ \text{clip}\Big(\frac{Juros/Receita - 0{,}25}{0{,}35}\Big) + 0{,}05\,[\text{programa do FMI}]$$

| | Renegociação | Calote |
|---|---|---|
| Dívida | −20% a −45% | −50% |
| Juro médio | × 0,85, no mínimo 1,5% | igual |
| Credibilidade | −0,12 | −0,45 |
| Crédito racionado | 3 anos | 10 anos |
| Grande capital | −0,10 | −0,25, e mais 0,25 por 10 anos |

O doc 5 dá a ordem (desconto moderado, 12 meses, volta rápida ao mercado); os números são design. Exige a conferência mundial, juros acima de 25% da receita, paz e crédito livre. Por decreto leva 12 meses e caduca se a guerra chegar antes. Na crise fiscal vale na hora, porque com juros acima de 80% da receita a crise reabriria todo mês até o prazo vencer. A IA renegocia em 55% das crises fiscais em que pode, e em 15% com populistas ou leninistas.

O prazo fica em `fiscal.rationUntil`, opcional: save sem o campo é crédito livre.
