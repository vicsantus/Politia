# Equações — Blocos, armas nucleares, ajuda e FMI (Fase 6c)

Fonte: doc 9 A5 e C1 (`mundo1950-c.md`) e doc 4 (`choques-doc4.md`). O doc dá a forma; o que não tem fonte é **design (Politia)**, calibrado para 40% a 80% dos mundos terem Guerra Fria e no máximo 2% trocarem ogivas. Código: `src/engine/systems/blocs.ts`, com a doutrina em `war.ts` e `state.ts`.

Tudo depende da conferência mundial. Antes dela não há bloco, FMI, ajuda nem armas para colônias. Não há data nem país marcado: um mundo pode nunca ter Guerra Fria.

## Dois polos

Os dois candidatos são os soberanos da Era 4 em diante com mais poder (CINC). O segundo precisa de 7% do poder mundial, e os dois não podem ser aliados.

$$Racha = Dist_{ideo} + 0{,}10\,[voto \neq autocracia] + 0{,}12\,[mercado \neq plano], \qquad P(\text{Guerra Fria no ano}) = \text{clip}\Big(\tfrac{Racha - 0{,}2}{0{,}15}\Big)^2$$

Depois de uma, 20 anos sem outra. Só a distância entre famílias não bastava: liberalismo contra leninismo dá 0,16, menos que conservadorismo contra liberalismo (0,19).

## Alinhamento

$$Pende_k = 0{,}55\,(1 - Racha/0{,}4)^+ + 0{,}25\,Aliado + 0{,}20\,Ajuda + 0{,}35\,Ameaca_{\text{outro}} - 0{,}5\,Hostilidade$$

Um soberano sem posição reavalia com 30% por ano; com posição, 8%. Entra no bloco se a diferença passa de 0,10, ou 0,22 se nasceu de um império (Bandung); senão, é não alinhado ou fica sem posição. **O jogador só muda de lado quando manda**, quantas vezes quiser. Sair irrita o líder (+0,25 de hostilidade).

Cada bloco dá: guarda-chuva nuclear, ajuda, e a ideologia do líder no lugar da do hegêmona, 1,3 vez mais forte.

## Tensão

$$T^* = 0{,}1 + 0{,}6\,Racha + 0{,}04\min(4;\ guerras\ civis) + 0{,}03\,\overline{Exercito} + 0{,}1\,[ogivas\ nos\ dois] + 0{,}12\,[em\ guerra], \qquad T \mathrel{+}= 0{,}2\,(T^* - T) + 0{,}07\,\varepsilon$$

- $T \ge 0{,}62$: 35% por ano de **beira do abismo**. Recuar baixa 0,30; tratado, 0,40, com arsenais 30% menores; o bloqueio funciona em 70% dos casos, não resolve em 28,5% e vira guerra em 1,5%.
- Os líderes somam $1 + 4T$ pontos do PIB ao alvo do exército.
- **Fim:** um líder com 5 anos seguidos de crescimento abaixo de 0,5% (ou 3, com Ψ acima de 0,6), com menos de 4,2% do poder mundial, ou extinto. Também quando o racha cai abaixo de 0,12 com $T < 0{,}2$. O bloco que cai leva Ψ aos satélites e reabre a onda revolucionária.

## Guerra por procuração

$$P = 0{,}009\,\frac{T}{0{,}45}\,\big(1 + 1{,}4\,T\,RQ + 0{,}8\,[governo\ novo]\big), \quad \text{só com } C_{\text{est}} < 0{,}5$$

Guerra civil de 3 a 6 anos, paga pelos dois líderes. Nunca cai sobre o país do jogador.

## Armas nucleares

- **Programa:** Era 4, capacidade acima de 0,50 e alfabetização acima de 70%. 1% do PIB por ano durante 60 meses, depois 0,3%. Nasce com 3 ogivas. Os líderes somam 14 por ano até 300; os outros, 3 até 45. Sem Guerra Fria, os arsenais encolhem 5% ao ano até 80.
- **Quem constrói:** líder, 50% por ano; grande potência, 4%; quem teme um dono de ogivas, 5%. No máximo 9 donos.
- **Dissuasão:** vontade de atacar × 0,03 com 20 ogivas dos dois lados; × 0,1 contra quem tem 20; × 0,2 contra quem está sob o guarda-chuva de um líder armado.
- **Doutrina `NUC`:** efetivo de 1% a 4% do povo (8% com conscrição), gasto até 15% do PIB (40%), poder × 1,5.
- **Uso:** com placar abaixo de −60, um governo da IA com 5 ogivas ou mais ataca com 1,2% por mês (0,4% se o outro tem 20). 60 ogivas matam 18% do povo e destroem metade do capital. Quem tem ogivas, ou o líder do bloco dele, responde na mesma hora. A guerra acaba em paz branca, e o mundo inteiro fica hostil. O país do jogador nunca ataca sozinho.

## Ajuda e armas

- **Ajuda:** 2% do PIB de quem recebe por 5 anos, até custar 1,2% do PIB de quem dá. Passa pelas contas das indenizações, então o mundo fecha em zero. Crescimento: $0{,}25\,Ajuda + 0{,}01\,IQ\,C_{\text{est}}$ por ano (C1, com o prêmio de cumprir metas reduzido).
- **Armas** a quem está em guerra: força × 1,4 por fornecedor, até dois, por 3 anos, a 0,3% do PIB por ano. Depois da conferência a IA arma colônias rebeladas contra o outro bloco ou um rival.

## FMI

Adesão com banco central e economia de mercado; a cota custa 0,5 p.p. Vira uma saída a mais na parada súbita e na crise fiscal: reservas +5% do PIB, até a meta do país, e até 15 pontos da dívida a 4% ao ano, credibilidade da moeda +0,10. Em troca acabam os subsídios, as transferências caem 1 ponto, e SIN perde 0,12 a 0,15. Um empréstimo por vez, de 36 meses.

## O que mais mudou

- **Coalizão por escolha:** aliados em paz, com alcance e motivo próprio contra o alvo, atacam junto. A IA a usa só com o mundo na Era 3 em diante, para não mexer nas guerras que calibram 1771 a 1870.
- **Proposta de pacto ao jogador:** 12% por ano de cada país que assinaria se ele pedisse, no máximo uma a cada 3 anos. Vale desde 1771. A IA nunca responde por ele.
