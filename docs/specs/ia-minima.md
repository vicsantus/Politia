# Mini-spec — IA mínima dos países (Fases 2 a 4c)

PLANO5 §6.2: os docs descrevem como o sistema reage, não como a IA decide. Esta é a versão mínima, antes da Fase 2. A diplomacia da 5a (regras 14 a 16) está em `ia-completa.md`; guerra, colônias e blocos vêm nas fatias seguintes.

## Escopo

- Decide por todo país soberano que não é o do jogador. No `tools/sim.ts`, decide por todos.
- Colônias e fronteiras não decidem na Fase 2: mantêm as alíquotas iniciais.
- Usa as mesmas alavancas e decretos do jogador (`content/levers.ts`), com as mesmas travas do `unlock.ts`. Nenhum atalho exclusivo da IA.
- Usa o `rng` do estado, em ordem de `id`, para manter o determinismo.

## Quando decide

- **Alavancas:** uma vez por ano, em janeiro, depois da economia.
- **Crises:** no mês em que a crise abre.

## Como decide

1. **Alvo por arquétipo.** Cada país guarda em `policy.target` as alíquotas iniciais do gerador, ancoradas na B5.1. Em 1771, todos os países têm Conservadorismo como ideologia (A4), então o alvo não varia por ideologia. Desde a 4c, a ideologia muda as decisões, e não o alvo (regra 13).
2. **Passo lento.** Cada alavanca anda no máximo 1 passo por ano rumo ao alvo, o mesmo passo do jogador. Só desce até o alvo com folga fiscal (serviço < 25% e superávit). Com superávit > 1% do PIB e serviço < 10%, o exército sobe 1 passo até o teto do arquétipo (design: assim o Tesouro não acumula sem fim).
3. **Correção fiscal.** Se o serviço da dívida passar de 35% da receita, ou se o déficit passar de 2% do PIB:
   - sobe o tributo que mais rende com +1 p.p. ainda abaixo do teto, já descontados vazamento, base e contrabando (até a 2b era o de menor vazamento, o que levava a alfândega a 40% mesmo rendendo pouco);
   - se não houver, corta o exército até o piso do arquétipo.
   - Não corta o exército se a FA estiver abaixo do limiar crítico (0,45).
   - Com crédito racionado (calote há menos de 10 anos, `fiscal-a1.md`), nenhuma regra sobe o exército: nem o alvo, nem o superávit, nem a pressão da FA. Sem crédito não há soldo extra, e subir o soldo só aumentaria o déficit não pago.
4. **Correção de subsistência.** Se $WR < 1{,}0$ depois de uma quebra de safra, liga o subsídio do pão. Desliga quando $WR \ge 1{,}1$.
5. **Pressão dos grupos.** O grupo mais insatisfeito abaixo do limiar de radicalização tem sua alavanca de maior peso aliviada em 1 p.p.: dízimo para IR, exército para FA, imposto sobre a terra para EA, excise para SIN. A FA tem prioridade quando sua lealdade fica abaixo de 0,45, por causa do gatilho da 1789.
6. **Decretos.** Promulga um decreto só se o pré-requisito estiver cumprido e:
   - consolidar a dívida, se o serviço passar de 30% da receita;
   - banco central, com dívida consolidada e $B_{\text{fin}} > 0{,}40$, com chance de 0,7% por ano na Era 0 e 2% da Era 1 em diante (design: calibra o indicador de bancos centrais do D1);
   - cadastro: sobe $I_{\text{cad}}$ até 0,3% do PIB se $K_{\text{cad}} < 0{,}40$ e houver superávit. Com a terra no teto de 5% sem cadastro, sobe até 0,6% mesmo com déficit: é a reforma que destrava o imposto sobre a terra (A1). Com arrendamento fiscal, serviço < 35% e déficit < 1% do PIB, sobe até 0,4%, e o alvo passa a $K_{\text{cad}}$ = 0,42: parando em 0,40, a perda anual deixava alguns países logo abaixo da trava do decreto.
   - Só tributa nobreza e clero e só abole guildas nos casos das regras 8 e 13.
7. **Crises.** Entre as opções destravadas, escolhe a de menor custo de lealdade para o grupo de maior peso da coalizão dominante (B3.1). O custo inclui o choque do decreto que a opção promulga. Desempata pelo `rng`.
   - Tentação autoritária, cascata, guerra civil e estagnação do plano seguem a regra 13.
   - Na crise fiscal da Coroa, a nota soma o alívio do serviço (calote +0,5; tributar os privilegiados +0,2; antecipações −0,1).
   - Na revolta regional (3b), todas as opções empatam e o `rng` escolhe: pela coalizão, quase ninguém daria autonomia (EA −0,05) e a revolta voltaria a cada 3 anos. Com serviço ≥ 35% da receita, baixar o imposto da terra sai da lista.
   - Nas crises financeiras (3c), a lealdade esconde o custo da saída. Na bancária, quem tem emprestador de última instância sempre empresta: é a opção que menos derruba o crédito, e pede menos dívida que o resgate. Na parada súbita, quem está no Padrão-Ouro suspende a conversão com pressão cambial de 22 ou mais (design; a crise abre acima de 20). Pela coalizão, a IA usava o emprestador em 13% das crises e nunca saía do ouro.
   - Com serviço > 55%, as antecipações saem da lista: sem isso, um Absolutismo com a elite agrária dominante fugiria sempre do custo dela e cairia numa espiral de cupom.
8. **Indústria (3a, `industria-b2.md`).** Em janeiro, depois das regras 1 a 6. Só aposta quem já tem IRR acima da metade da barreira:
   - promulga a lei de patentes assim que ela destrava;
   - sobe os canais 1 passo por ano até 2% do PIB, com serviço < 30% da receita, sem déficit, com crédito e com carvão acessível < 1;
   - corta os canais 1 passo por ano com serviço > 35%, déficit > 2% do PIB, crédito racionado ou malha cheia. É o primeiro gasto a cair no aperto.

   Para todos: abole as guildas acima de 0,60 se só elas seguram a decolagem (sem elas o IRR passaria da barreira), e promulga a indústria nascente quando ela destrava.

9. **Sociedade (3b, `sociedade-3b.md`).** Em janeiro, depois da regra 8:
   - sobe as escolas 1 passo (0,1% do PIB) por ano com serviço < 20% da receita, superávit ≥ 0,5% do PIB e crédito, até 0,1%, 0,2% ou 0,6% do PIB nas Eras 0, 1 e 2. Com tetos maiores, a alfabetização de 1870 passa da faixa do D1;
   - corta as escolas 1 passo por ano com serviço > 35%, déficit > 2% do PIB ou crédito racionado, e só depois que os canais chegam a 0;
   - promove os cercamentos se já tem metade do retorno industrial exigido. Nunca os proíbe.
   - Só concede autonomia como resposta à revolta regional.

10. **Moeda e crédito (3c, `sfc-3c.md`).** Em janeiro, depois da regra 9:
   - com o IR destravado, abaixo de 5%, alfândega acima de 10% e GC acima de 0,45, troca 1 p.p. de alfândega por 1 p.p. de IR por ano. O IR também entra na escolha de tributo da regra 3. Para a regra 2 não desfazer a troca, o alvo da alfândega passa a ser min(alvo, max(10%, alvo − IR)); o `policy.target` guardado não muda, porque o contrabando e o setor externo leem o valor inicial;
   - cria o emprestador de última instância com chance de 30% por ano, e adota o Padrão-Ouro com 15%, quando destravam. Só suspende o ouro como resposta à parada súbita;
   - não corta imposto quando o caixa do Tesouro enche. Testado: o D1 de 1870 caía para 57–63%.

11. **Instituições (4a, `instituicoes-4a.md`).** Em janeiro, depois da regra 10:
   - abole o arrendamento fiscal com serviço < 40% da receita e com cadastro > 0,40 ou terra até 5%. A chance por ano é de 30% num governo reformista ou com a capacidade do Estado abaixo de 0,33, de 18% na Era 1 ou com Leg ≥ 0,45, e de 8% nos demais. Com arrendatários a capacidade definha: por isso a pressa no limite. Ela não dispensa a condição do cadastro: sem ele, abolir corta a terra para 5%, e a crise da Coroa passava de 1,55 por soberano nos primeiros 50 anos. Negocia o veto quem é reformista, está no limite, já está na Era 1 ou tem cadastro > 0,40 e serviço < 32%;
   - cria o serviço civil com chance de 5% por ano (8% num governo reformista), com serviço < 30% e Era 1 ou Leg ≥ 0,45;
   - abole a servidão com EA ≥ 0,30 se a indústria está perto, na Era 1, com Lib ≥ 0,35 ou, nos demais, com chance de 1,5% por ano (12% num governo reformista, que negocia o veto);
   - promulga o pacote anticorrupção com chance de 3% por ano na armadilha da corrupção;
   - censura, 1 passo por ano: sobe com Ψ > 0,55 e Lib < 0,30; desce com Lib ≥ 0,50 (até 20%) ou com Ψ < 0,45 (até o costume);
   - nunca revoga a autonomia. Lê sempre Ψ e lealdades reais, mesmo sob censura.

12. **Regime (4b, `regime-b3.md`).** Em janeiro, depois da regra 11, com as mesmas travas, vetos e vontade do governante que valem para o jogador:
   - outorga a constituição, negociando o veto, com Leg < 0,50, Pol < 0,90, pressão por constituição ≥ 0,50 e um motivo: competência > 0,30, formação ocidental > 0,50, serviço ≥ 45% da receita ou janela de reforma aberta. Chance de 3,2% por ano, +6 p.p. na janela e +3 p.p. com formação ocidental > 0,50. A chance é × 1,5 com uma família aberta no poder, × 0,8 com um conservador personalista e 0 com Leninismo ou Fascismo. O mesmo vale para o sufrágio;
   - amplia o sufrágio, negociando, com Leg ≥ 0,50, Pol < 0,80 e EA ≥ 0,30. Chance de $0{,}22 \cdot \text{press} \cdot \max(0{,}04;\ 1 - \text{Olig}) \cdot \max(0{,}35;\ 1 - w_{EA})$, × 1, 1,4 ou 1,8 por era e × 1,5 na janela, com $\text{press} = 0{,}30\min(1;\ (w_{GC} + w_{SIN})/0{,}45) + 0{,}30\,\text{Lit} + 0{,}25\,\overline{\text{EVI}} + 0{,}15\,T_{\text{west}}$. O 0,22 calibra a democracia do D1;
   - sem negociar: torna a coroa hereditária (1,2% por ano, com EA ≥ 0,45), prepara um sucessor (4%, com 50 anos ou mais e sem filho herdeiro) e purga o círculo (3%, com Pers entre 0,50 e 0,85, líder personalista e Ψ > 0,50);
   - na onda revolucionária, outorga a constituição censitária se o exército deixa; senão concede em 90% dos casos e reprime em 10%;
   - a junta sai com Ψ > 0,35 ou depois de 96 meses; antes disso, 50% de chance;
   - na tentação autoritária, com integridade e BUR em 0,55 ou mais, as instituições resistem em 25% dos casos, e com uma família aberta no poder, em mais 65% do resto. Nos outros casos, concentra poder em 85% das vezes quem já tem Pers ≥ 0,35, é populista ou é de uma família autoritária, e em 50% os demais. O resto convoca eleição.

13. **Ideologia (4c, `ideologias-a4.md`).** Famílias reformistas: Liberalismo, Nacionalismo, Socialismo, Social-Democracia, Democracia Cristã, Leninismo e Desenvolvimentismo. Abertas: Liberalismo, Social-Democracia, Democracia Cristã, Ecologismo e Anarquismo. Números de design, calibrados nos 6 lotes:
   - governo reformista tributa nobreza e clero com chance de 15% por ano, com EA ≥ 0,45 ou serviço > 35%. Nesse caso, negocia o veto;
   - Liberalismo e Neoliberalismo abolem guildas acima de 0,30 com chance de 10% por ano, com SIN ≥ 0,40;
   - Leninismo promulga a planificação assim que ela destrava, e qualquer outra família, a transição de mercado;
   - família aberta baixa a censura até 20% e legaliza quem foi proscrito, menos Leninismo e Fascismo;
   - autocracia fechada com censura de 50% ou mais proscreve uma rival com 8% de força ou mais, com chance de 25% por ano: Socialismo, Anarquismo e Leninismo, ou, sob Leninismo e Fascismo, Liberalismo e Social-Democracia;
   - na cascata, abre a imprensa com família aberta, exército desleal (FA < 0,45) ou, em 60% dos casos, com pressão por constituição ≥ 0,45 e Liberalismo ≥ 10%. Senão censura, ou faz concessões em 35% dos casos com serviço < 35%;
   - na guerra civil, negocia sempre com família aberta e nunca com Nacionalismo, Fascismo, Leninismo ou junta. Nos demais, a chance é de 70% com exército desleal, 50% com serviço > 40% e 18% sem motivo;
   - na estagnação do plano, sai para o mercado quem não é leninista; o leninista reforma com Ψ > 0,55 ou em metade dos casos;
   - ganha pontos de habilidade, mas não compra nós.

## Fora do escopo

Guerra, colônias e compra de habilidades. A diplomacia está em `ia-completa.md`.
