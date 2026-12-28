# Mini-spec — IA completa: diplomacia (Fase 5a), guerra (Fase 5b) e impérios (Fase 5c)

Continua `ia-minima.md` (regras 1 a 13), que segue valendo. Equações e travas: `docs/pesquisa/equacoes/geopolitica-doc4.md`. Código: `src/engine/systems/ai.ts`. Guerra e paz: `docs/pesquisa/equacoes/guerra-a5.md`. Impérios e hegemonia: `colonias-b4.md` e `hegemonia-doc6.md`. As chances são design.

## Princípios

- Usa `canDip`, `accepts` e `doDip`, as mesmas funções do jogador. Nenhum atalho exclusivo.
- **Nunca assina com o jogador sem ele escolher.** A proposta chega por card, e só quando os dois ganham. Pode romper, rivalizar, sancionar, agir em segredo e declarar guerra contra ele. Ofertas de paz chegam a ele por card.
- Decide uma vez por ano, em janeiro, em ordem de `id` e com o `rng` do estado.

## Regras

14. **Bancos centrais modernos.** Com `mach` > 0,15, consolida a dívida com chance de 14% por ano mesmo sem aperto, e soma $0{,}04\,\min(1{,}5;\ \sqrt{mach})$ à chance de fundar o banco central (0,7% na Era 0 e 2% depois).

15. **Portos, propaganda e comércio.**
    - Fecha os portos com 1,5% de chance por ano só a autocracia rural (Lib < 0,18, Leg < 0,25, indústria < 5%, abertura ≤ 0,14), com serviço < 25% e sem déficit, quando já existe um país industrial (θ ≥ 0,15). Reabre com Lib ≥ 0,35, na Era 1 ou com serviço > 45%.
    - Propaganda: sobe 1 passo por ano com serviço < 18%, superávit ≥ 0,5% do PIB e crédito, até 0,4% do PIB (0,6% para potência não conservadora com 6% ou mais do poder mundial). Desce com serviço > 30% ou déficit > 1,5%.
    - Acordo de comércio: sem limite, com chance de 6% por ano, com qualquer país em que os dois ganhem o que exigem (`geopolitica-doc4.md`), rival ou não. Encerra o que rende menos de metade do que ela exige.
    - Tarifa agressiva de um parceiro de 5% ou mais do PIB soma 0,12 de hostilidade por ano. Baixada a tarifa, a sanção de retaliação cai.
    - Uma tarifa agressiva vira a crise `tradeWar` com 30% de chance por ano. O jogador sempre recebe a carta. Na crise, a família aberta recua; a linha-dura ou o mercantilista (Merc ≥ 0,60) retalia; os demais absorvem.
    - Refugiados: a família aberta acolhe; a linha-dura e quem tem Lib < 0,25 fecham a fronteira; os demais recolhem os refugiados em campos.

16. **Balanceamento (Walt).**
    - Rivaliza com quem mais ameaça, com ameaça ≥ 0,62, menos de 2 rivais e chance de 18%.
    - Encerra a rivalidade entre democracias, ou com ameaça < 0,38 e hostilidade < 0,12.
    - Alia-se, com ameaça ≥ 0,62, menos de 2 alianças e chance de 6%, a quem teme o mesmo inimigo. Entre os candidatos, escolhe o mais ameaçado por ele, e não o de menor `id`.
    - Rompe com distância ideológica ≥ 0,22, com hostilidade ≥ 0,25, ou com 10% de chance por ano depois de 15 anos sem inimigo comum.
    - As 5 maiores potências sancionam um rival de outra ideologia (distância ≥ 0,15, chance de 5%) e, com $C_{\text{est}}$ ≥ 0,45 e serviço < 20%, agem em segredo contra o rival mais ameaçador (2,5%).
    - Levanta a sanção depois de 8 anos se a rivalidade acabou, ou com 15% de chance por ano.

17. **Exército e financiamento da guerra.**
    - Corrida armamentista (Collier e Hoeffler, doc 4 §3): soma ao alvo do exército 0,65 do que o vizinho mais armado gasta acima do alvo dele, se for rival ou ameaçar em 0,55 ou mais, e 1 p.p. depois de uma derrota. Só com serviço < 15% da receita e superávit > 1% do PIB. Sem essa folga, ela dobrava as crises da Coroa.
    - Sem dinheiro, a guerra custa trabalho, e não há o que escolher.
    - Financia com títulos. Passa a imposto de guerra com dívida ≥ 90% do PIB ou juros ≥ 10% da receita de paz, se a lealdade do GC for de 0,40 ou mais; só o larga abaixo de 0,30. Passa a emissão com crédito racionado ou dívida > 130%. Revê na declaração e a cada trimestre.
    - Decreta a conscrição se está perdendo e ela destrava. Encerra em paz, com chance de 30% por ano, passada a janela de derrota.
    - O orçamento anual (regras 1 a 11) olha a receita e o gasto de paz: a IA não sobe imposto comum para cobrir a guerra.

18. **Guerra e paz.**
    - Só procura guerra sem nenhuma em curso, com serviço < 12%, crédito, cansaço < 0,25 e Ψ < 0,62, e com menos de 4 guerras no mundo.
    - Chance de 6% por ano: × 0,4 na Era 2; × 1,25 com líder de experiência militar > 0,5; × 0,7 com autocrata de formação ocidental; × 1,35 na linha-dura; × 0,65 na família aberta; × 1,6 contra portos fechados.
    - Exige vantagem de 1,25, com os dois mobilizados e 75% da força dos aliados do alvo ao lado dele. Prefere o rival e o mais odiado. Democracias não se atacam.
    - Honra a aliança defensiva em cerca de 3 de cada 4 chamados. Os termos estão em `guerra-a5.md`.
    - Pede a paz mais cara que o outro lado aceita. Paz dura e anexação, só o governante de linha-dura ou com experiência militar > 0,6. Troca de governo, só com distância ideológica ≥ 0,20.
    - No colapso da retaguarda, pede a paz com FA desleal ou placar < −20; se não, a família aberta promete reformas e as outras reprimem.

19. **Colônias e abolição.** Em janeiro, no fim do tick, porque só aí um país muda de estado.
    - Com serviço > 35% ou déficit > 1,5%, sobe 0,25 p.p. o tributo da colônia mais calma, até 2%, e só abaixo de 0,55 de desejo de independência. A família aberta não aperta o povoamento agitado. Com serviço < 15%, alivia as que passam de 0,55.
    - Dá Domínio ao povoamento com desejo ≥ 0,50: 30% por ano na democracia ou com família aberta, 20% com serviço > 30% ou em guerra, nunca nos demais.
    - Abole com pressão ≥ 0,40, ou com família aberta e Lib ≥ 0,40. Com indenização (12% por ano) na Era 1, com serviço < 22% e dívida < 80%; senão, ventre livre (10%). A imediata (8%) só vem de governo revolucionário, ou aberto com a elite agrária abaixo de 15% do poder.
    - Diante da ruptura, quem está em guerra, falido, exausto, em revolução ou com serviço > 40% reconhece em 35% dos casos e dá Domínio em 35%. A família aberta dá Domínio em 65% e reconhece em 15%. Os demais lutam em 75%, dão Domínio em 20% e reconhecem em 5%. Cedendo mais, o império de 1870 encolhia abaixo da faixa do D1.
    - Diante da revolta escrava, reconhece em 50% (fraco), 30% (aberto) ou 10% dos casos.

20. **Expansão.**
    - Coloniza a fronteira mais próxima com serviço < 35% e déficit até 0,5%: 25% por ano na potência marítima ou industrial, 15% nas demais. Com serviço < 20%, as metrópoles de 1771 só podiam agir em 1 de cada 4 anos.
    - Protetorado, com serviço < 18%, em paz, com menos de 3 guerras coloniais no mundo e 2 vezes a força do alvo. Exige sem guerra com 3% de chance por ano (5% na Era 2) e declara guerra com 1,5% (4%). Prefere o mais fraco e mais perto.
    - Na guerra colonial, a paz pedida é o protetorado. Nas outras, vai do termo mais caro ao mais barato que o inimigo aceita.

21. **Hegemonia.**
    - O hegêmona que não é de família aberta impõe um tratado desigual por ano com 10% de chance, a quem vale 3% ou mais do seu PIB em comércio, até o desgaste chegar a 0,25.
    - Contra o mercado de títulos, recua a democracia e quem deve mais de 110% do PIB; com banco central e Φ ≥ 0,50, ele compra os títulos; os demais desafiam.
    - Na fadiga imperial, encolhe com sobre-extensão ≥ 0,70 ou serviço > 30%; a família aberta acomoda o rival; a linha-dura insiste.
    - Diante da liga, enfrenta em 60% dos casos na linha-dura e em 30% nos demais.

22. **Eras 3 a 6** (6a, `eras-6a.md`).
    - Na carta da virada escolhe a adaptação que a família prefere (`PREFER`, em `ai.ts`); em 15% dos casos, qualquer uma. Depois, com 6% de chance por ano, promulga outra de que gosta.
    - Escolas até 2% do PIB nas Eras 5 e 6. Banco central com 12% × capacidade por ano depois da conferência.
    - Voto e constituição seguem a maré democrática: vontade × 0,25 no recuo do entreguerras e × 1,2 na segunda e na terceira onda, que também somam 3% por ano à chance de constituição.
    - Procura menos protetorados quando mais de 55% da terra já é dependente, e para em 80%.

23. **Estado moderno** (6b, `moeda-6b.md`). Vale da Era 3 em diante, ou para todos depois da conferência, e troca as regras 3 e 9.
    - Escolhe o gasto pela renda, pela técnica do mundo, pelo voto e pela família (`WELFARE`), e depois o imposto que rende mais por ponto de incômodo (`LEVY`).
    - O gasto social vai de 7% do PIB no país pobre a 25,3% no rico (`7 + 18,3 × renda`), antes do peso da família. Era `19,5`: com os grupos mais calmos o imposto passa mais fácil, e o D1 de 2025 no cenário de 1950 caía para 88%.
    - Aceita déficit menor quanto maior a dívida, e corta o maior gasto quando o imposto chega ao limite.
    - Mantém o cadastro até 0,60, porque o IVA o exige.
24. **Moeda** (6b). Regra de Taylor, menos 2 p.p. no populismo; adere a Bretton Woods, dá autonomia ao banco central (mais à direita e com inflação alta), e o populismo a tira.

25. **Ordem bipolar** (6c, `blocos-6c.md`).
    - Escolhe lado pelo que pende para cada líder, e os líderes gastam mais com o exército quanto maior a tensão.
    - Líder com folga ajuda até o teto de 1,2% do PIB, primeiro os seus e os mais pobres. Arma colônias rebeladas contra o outro lado.
    - Começa um programa nuclear se lidera, se é grande potência ou se teme quem tem ogivas. Ataca muito menos quem está protegido.
    - Entra no FMI com 25% por ano e pede o empréstimo em 65% das crises (20% com populistas e leninistas).
    - Numa crise fiscal em que não foi ao FMI, renegocia a dívida em 55% das vezes (15% com populistas e leninistas); o resto escolhe como antes (7, `mundo1950.md`).
    - Propõe ao jogador o pacto que assinaria se ele pedisse.

26. **Petróleo, modelos e voto** (6d, `moderna-6d.md`).
    - Guarda a renda do petróleo conforme a integridade; o populista e o endividado gastam o fundo. Com 15% das jazidas do mundo, embarga 5% dos anos calmos.
    - O desenvolvimentista subsidia a fábrica que exporta. Nacionalistas, socialistas e populistas, até a Era 3, fecham a alfândega entre a conferência e a Era 5 do mundo.
    - Uma democracia troca a regra do voto com 1,2% ao ano. Derrotado, o governante personalista às vezes não aceita.
    - Na pandemia o populista nega, e os outros isolam ou confinam conforme o crédito.

27. **A transição socialista, passo a passo** (8a, `transicao-8a.md`; `systems/aiWay.ts`).
    - Começa com 35% ao ano no leninismo, 3% no anarquismo e 1,1% no socialismo (o dobro dos dois últimos com desigualdade, stress ou autocracia). Nacionalistas, populistas e desenvolvimentistas, 0,2%, e só em crise.
    - Leva o orçamento às duas condições mais atrasadas do próximo passo, com as travas da regra 23, e promulga quando está tudo pronto: 35% ao ano para o plano, 8% para os vales e para o fim do dinheiro.
    - Leninista em guerra ou com Ψ acima de 0,55 salta para os vales em 10% dos anos. Depois do desastre, não repete.
    - Quem herda o caminho sem acreditar nele o larga: de 5% ao ano (populistas) a 50% (neoliberais).
28. **Habilidades** (8a), da Era 1 em diante. Em janeiro compra um nó da família no poder: primeiro o que ajuda o caminho, depois o mais barato. Desde 1771, os nós das monarquias acalmavam a rua, e a revolução de 1789 caía de 51% para 38% dos mundos.
29. **Lições** (8a; `systems/lessons.ts`). Cada país julga as próprias decisões 5 anos depois, contra o próprio ritmo de antes, e muda a chance de repeti-las. Nas crises que voltam, da Era 3 em diante, se a resposta de sempre teve nota ruim, ou se a mesma crise voltou em menos de 10 anos, tenta outra. **Nunca olha o vizinho** (decisão de 27/12/2026). O jogador não recebe lições.

## O que falta

As regras do Estado mínimo (8b) e da hegemonia moderna (8c).
