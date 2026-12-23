# Equações — eleições, máquina do Estado e queda de regimes (doc 2, Fase 6)

Resumo da fonte para planejar sem reler o doc 2. O motor já tem regime em 9 eixos, coalizão, vetos, impeachment e golpe (`regime-b3.md`, `lideres-a6.md`, `crises-era0.md`), 8 grupos (`grupos.md`) e integridade (`instituicoes-4a.md`), com fórmulas próprias. As fórmulas de duração do mandato e de partidos efetivos entraram na 6d (`moderna-6d.md`). **As outras não estão no motor**, salvo onde dito.

## Democracia medida (V-Dem)

$$P = 0{,}5\,(E_{off}F_{elec}F_{assoc}S_{uffr}F_{exp}) + 0{,}5\,(\tfrac18E_{off} + \tfrac14F_{elec} + \tfrac14F_{assoc} + \tfrac18S_{uffr} + \tfrac14F_{exp})$$

$$LDI = 0{,}25\,P^{1{,}585} + 0{,}25\,L + 0{,}5\,P^{1{,}585}L$$

Oficiais eleitos, eleições limpas, associação, sufrágio e expressão, de 0 a 1. Democracia eleitoral: $P$ > 0,50. Liberal: também $L$ > 0,80.

Episódio de mudança de regime: começa com $|\Delta P| \ge$ 0,01 no ano; acaba com reversão de 0,03 no ano ou 0,10 em 5 anos. A erosão ataca primeiro parlamento e tribunais, depois imprensa e sociedade civil, por último a eleição.

## Eleições

| O quê | Equação |
|---|---|
| Partidos no parlamento (ENPP) | $N_S = (MS)^{1/6}$ |
| Fatia do maior partido | $s_1 = (MS)^{-1/8}$ |
| Partidos no voto (ENEP) | $N_V = ((MS)^{1/4} + 1)^{2/3}$ |
| Duração do gabinete | $C \approx 42\text{ anos}/(MS)^{1/3}$ |
| Desproporção (Gallagher) | $G = \sqrt{\tfrac12\sum_i(v_i - s_i)^2}$ |
| Limiar no distrito; nacional | $75\%/(M+1)$; $75\%/[(M+1)\sqrt{S/M}]$ |
| Necessidade de coalizão | $ICN = ENPP \times (100 - \%\text{ do partido do presidente})/10$ |

$M$ = cadeiras por distrito, $S$ = tamanho da assembleia. Conferência: EUA ($MS$ = 435) dá 2,75 partidos e 5,5 anos; Holanda ($150^2$) dá 5,3 e 1,5.

- D'Hondt (divisores 1, 2, 3) favorece os grandes: ENPP −0,3. Sainte-Laguë (1, 3, 5) é neutra.
- Distrital: maioria fabricada, mais polarização afetiva; viés de mídia de 0,2 rende ~57% das cadeiras contra 40–43% na proporcional.
- Dois turnos: o segundo colocado vira em ~30% das vezes. Colégio eleitoral: quem perde o voto vence em ~8%, e em 39–43% se a margem é ≤ 1 pp.
- Partidos se movem por regra: fixo, média dos seus eleitores, caçador (repete o passo que deu certo) e predador (vai na direção do maior). Eixos: econômico, GAL–TAN, transnacional.

## Do decreto à execução

$$P(\text{execução integral}) = \prod_{i=1}^n p_i$$

Com 95% por etapa: 15 etapas dão 46,3%; 30 dão 21,5%. Reduz-se encurtando a cadeia ou pondo quem executa para desenhar a lei.

- Meritocracia +1 desvio-padrão: controle da corrupção +⅓, qualidade burocrática +½.
- Autonomia da burocracia tem ponto ótimo, que sobe com a capacidade.
- Corrupção = oportunidades (discricionariedade + recursos) − restrições (leis + normas).
- Auditoria central: desvio de 30,3 para 19,2%. Auditoria aleatória com imprensa e justiça: −8% persistente. Prefeito reelegível desvia 27% menos.

## Quem sustenta o autocrata

Coalizão vencedora $W$ dentro do seletorado $S$. Lealdade $= 1 - W/S$. Fração da receita que o líder precisa pagar a $W$: $\dfrac{1-\delta}{1-\delta(W/S)}$, com $\delta$ o peso do futuro. Quebra com queda de receita ou com $\delta \to 0$ (doença, sucessão, fim de mandato).

## Revolta

| Modelo | Regra |
|---|---|
| Epstein | Rebela-se se $G - N > T$. Agravo $G = H(1-L)$; risco $N = R\cdot P$; prisão $P = 1 - e^{-k(C/A)_v}$, $k$ = 2,3 |
| | Polícia/manifestante de 1,0 para 0,1: risco de 90,0 para 20,5% |
| | Perder legitimidade devagar (0,90→0,20) não detona; de uma vez (0,90→0,70) detona |
| Granovetter (parecido com a cascata da 4a) | $r_{t+1} = F(r_t)$. Média 25%: desvio 12,2 mobiliza 5,5%; 12,3 mobiliza 100% |
| Austeridade | Corte > 3% do PIB: agitação sobe; ≥ 5%: ~4 incidentes por ano (base < 1,4) |
| Chenoweth | 3,5% da população na rua quase sempre vence; não é lei |
| Defecção do exército | Multiplica por 46 a chance de vitória |

O Ψ do doc 2 (image5) é o mesmo do doc 5: `psi.md`.

## Risco anual por gatilho

| | Golpe | Impeachment |
|---|---|---|
| Base | ~2% | ~1% |
| PIB −8% | ~6% | ~4% |
| 5 grandes protestos no ano | ~10% | ~7% |
| Golpe nos últimos 5 anos | +10 pp | — |

- Golpe do topo vence ⅔ das vezes; no geral 47–51%. Criar milícia de contrapeso aumenta a chance de tentativa no ano seguinte.
- Junta dura 8 anos na mediana. 85% dos golpistas depois de 1990 prometem eleição (35% antes).
- 25% das guerras civis nascem de golpe falho. 90 de 110 conflitos étnicos são de grupos fora do governo.
- Autocracia derrubada vira democracia em menos de 25% dos casos.
- Democracia morre em 12,5% ao ano abaixo de US\$ 1.000 per capita, 1,64% entre 3.001 e 6.055 e nunca acima disso (1950–90). Riqueza protege contra golpe, não contra erosão legal.
