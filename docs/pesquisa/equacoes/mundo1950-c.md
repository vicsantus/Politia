# Equações — mundo de 1950 e moeda moderna (doc 9 A1, A2, A5, C1 a C4; Fases 6 e 7)

**Implementado em parte:** moeda e impostos em `moeda-6b.md`, C1 e era nuclear em `blocos-6c.md`, C2 em `eras-6a.md`, C3 em `moderna-6d.md`. O cenário de 1950 (C4) é da Fase 7. Resumo da fonte para planejar sem reler o doc 9. "design" aqui é o próprio doc 9 dizendo que o número é escolha dele. Onde a imagem está cortada, a linha diz **cortado**.

## Regimes monetários (A2)

$$i_t = \beta_{tri}(i^*_t + \sigma_{risco,t}) + (1-\beta_{tri})\,i^{dom}_t - \phi_{FR}FR_t, \qquad \beta_{tri} = \text{clip}_{[0,1]}(E_{fix,t}\,K_{open,t})$$

- $i^*$ é o juro do hegemon, $i^{dom}$ o que o banco central quer, $E_{fix} \in \{0;\,0{,}5;\,1\}$, $\phi_{FR}$ = 0,035.
- A pressão cambial $EMP$ (image363) já está no motor: `sfc-3c.md`.

| Regime | Inércia da inflação $\rho_\pi$ | Crises por ano (bancária / cambial / gêmea) | Quebra quando |
|---|---|---|---|
| Metálico, bimetálico | 0,15 | — | Guerra com déficit > 10% do PIB sem crédito; Gresham (`economia-era0.md`) |
| Padrão-Ouro (3c) | 0,15 | 2,30 / 1,23 / 1,38% | Déficit > 12% do PIB, ou reservas baixas (cortado) |
| Entreguerras | — | 4,84 / 4,30 / 4,03% | Deflação competitiva e queda de reservas (meses de importação: cortado) |
| Bretton Woods | 0,45 | 0,00 / 6,85 / 0,19% | Global: passivo externo do hegemon > 1,2 × ouro e inflação > 5% por 8 trim. Local: EMP alto (cortado) força realinhar 10–25% |
| Flutuante | 0,80 | 2,29 / 7,48 / 2,38% | Não quebra. Inflação ≥ 20% = crise; ≥ 40% = descontrole; câmbio −15% ao ano = colapso |

- Ouro: comércio entre membros +15 a +20%, prêmio soberano −100 a −250 bps. Inflação ~0,7% ao ano.
- Bretton Woods: banda de ±1%, inflação de 2–4%, repressão financeira liquida 1–5% do PIB da dívida por ano.
- Banco central independente (depois de 1970): $\rho_\pi$ de 0,80 para 0,35 em 3 anos.
- Atrasos: repasse cambial 0,25–1 ano; refazer credibilidade depois de inflação ≥ 40%, 5–10 anos.

| Gatilho | Condição |
|---|---|
| Crise cambial | Depreciação ≥ 15% em 12 meses, ou reservas −35% em 2 trim. |
| Crise bancária | $\Delta K_{open}$ > +0,30 em 3 anos, com PIB −3% ou juro real +5 pp |
| Fim de Bretton Woods | Passivo/ouro do hegemon > 1,2 por 4 trim. |
| Câmbio paralelo | Repressão financeira com inflação > 15% |

## Instrumentos fiscais modernos (A1)

As equações de $L_{adm}$, receita e cadastro já estão no motor: `fiscal-a1.md`. Faltam:

| Instrumento | Era | Pré-requisito que a fonte mostra | Evasão máxima $\chi^{max}$ | Efeito |
|---|---|---|---|---|
| IR progressivo | 1+ | $C_{est}$, $F_{lab}$ e alfabetização (cortados) | 0,65 | Receita +1,5 a +4,0% do PIB |
| Seguro social | 3 | os mesmos, e cadastro patronal | 0,40 | — |
| Salário mínimo | 3–4 | $F_{lab}$, $C_{est}$ (cortados), inspetoria | — | Abaixo disso, só vale no setor formal |
| Regulação bancária | 2; sistêmica na 4 | BC supervisor, $B_{fin}$, $C_{est}$ (cortados) | — | — |
| IVA | 4 | $K_{cad} \ge 0{,}65$, $C_{est}$ e alfabetização (cortados) | 0,45 | Receita +2,0 a +3,5 pp; pesa em C1 e C2 |
| Papel-moeda | 1 emergência; 4 normal | BC e $C_{est}$ (cortado) | — | Sem âncora, inflação |
| FMI e Banco Mundial | 4 | Adesão e 25% da cota em ouro ou divisas | — | — |

- Catraca de guerra: gasto militar > 15% do PIB corta em 60% a resistência a novo imposto, e 65% do aumento fica depois.
- A tabela completa de alavanca por era é o Anexo 1 do doc 9 (`doc9-*.md`, "Anexo 1").

## Era nuclear (A5)

- Destrava: Era 4 de Perez e P&D de ~1% do PIB por 4–6 anos. O programa custa 0,8–1,5% do PIB por 5 anos e atrai sanção.
- Poder como na guerra industrial (`guerra-a5.md`), com $T_{mil}^{1{,}4}$. Efetivo de 1–4% da população (até 8% em guerra convencional). Gasto de 4–15% do PIB (até 40%).
- Se os dois lados têm $N_{war} \ge 20$: chance de guerra direta × 0,03. O conflito vai para guerras por procuração.
- Com $\nu_{terr} \ge 0{,}75$ (depois de 1945), conquistar um Estado inteiro dispara coalizão e sanção total. A IA prefere fato consumado pequeno.
- Dano de guerra em 5 anos: palco −30% do PIB e +15 pp de inflação; vizinhos −10% e +5 pp.
- Fim de guerra industrial: Gini −4 a −10 pontos.

## Guerra Fria (C1)

| Variável | Faixa | Regra |
|---|---|---|
| $Bloc_i$ | OESTE, LESTE, NAM, NEUTRO | Guarda-chuva nuclear, FMI ou COMECON, pactos |
| $T_{CW}$ | 0–1, global; 0,62 em 1950 | Sobe com crise nuclear, guerra por procuração e corrida; cai com tratado |
| $Aid_{MP}$ | 0–4% do PIB ao ano | 4–5 anos, condicionada a estabilizar |
| $Q_{IMF}$ | % do PIB | 1ª parcela (25%) automática; o resto exige metas |
| $Proxy_{p\to r}$ | 0–10% do PIB do alvo | Custa 0,3–1,0% do PIB de quem paga |
| $ArmRace_p$ | 4–18% do PIB | Piso militar das superpotências |

$$\Delta g^{MP}_{Y,i} = 0{,}25\,Aid_{MP,i} + 0{,}018\,CompEstab_i\,\mathbb I(Aid_{MP,i} > 0)$$

$$P(Proxy_{r,t}) = P^{civil}_{base}(r)\,\left(1 + 1{,}4\,T_{CW,t}\,FracEtn_r + 0{,}8\,\mathbb I(IdeoShift_r)\right), \quad \text{só com } C_{est,r} < 0{,}50$$

- $CompEstab \in [0,1]$ é o quanto o país cumpre as metas. Guerra por procuração tira 40% da vantagem convencional do Estado e dobra a duração.
- **Beira do abismo:** $T_{CW} \ge 0{,}85$ e vetores na fronteira do rival.
- **Fim da Guerra Fria:** superpotência com $g_y$ < 0,5% por 5 anos, $ArmRace$ > 14% do PIB e 40% dos satélites perdidos. Aí $T_{CW}$ < 0,25 e onda liberal.
- $ArmRace$ > 14% com crescimento < 2% exaure em 10–20 anos.
- Stand-By do FMI: dá reservas; corta subsídio e sobe juro, o que custa SIN, C1 e C2.

## Descolonização tardia (C2)

O desejo de independência e a guerra colonial da Era 1 já estão no motor (`colonias-b4.md`). Isto é a onda de 1945–1975.

$$P(Decol_{c,t}) = \sigma\!\left(-3{,}2 + 2{,}5\,Norm_{dec,t} + 2{,}2\,S_{c,Nac} + 1{,}8\,DesgasteMet_{m,t} - 1{,}5\,\frac{NetEmp_{m,c}}{PIB_m}\right)$$

$$P(GuerraIndep_c \mid Decol) = \text{clip}_{[0{,}05;\ 0{,}92]}\left(0{,}10 + 3{,}5\,s_{settler,c} + 0{,}35(1 - Pol_m) + 0{,}25\,T_{CW,t}\,\mathbb I(S_{c,Com} > 0{,}12)\right)$$

$$RiscoCivil_i = RiscoBase_i(1 + 0{,}28\,Part_{etn,i}), \quad IntensidadeCivil_i = IntBase(1 + 0{,}50\,Part_{etn,i})$$

A duração (terceiro termo) está cortada. O texto dá +55% em grupo partido pela fronteira (+75% contra o Estado).

- $Norm_{dec}$: 0,40 em 1950 (0,42 no gerador), > 0,90 depois de 1965. $s_{settler}$ de 0 a 0,25; acima de 0,03 a guerra fica bem mais provável.
- Saída por guerra destrói ~20% do capital e fortalece FA; negociada preserva burocracia e comércio.
- **Colapso da metrópole:** 2 guerras coloniais com gasto > 4% do PIB por 5 anos e $WW$ > 0,55. Golpe e retirada de tudo.
- **Secessão pós-independência:** saída negociada com $C_{est}$ < 0,20 e $Part_{etn}$ > 0,45. Guerra civil em até 36 meses.
- Partilhar o gabinete com os grupos: risco de guerra civil −45%.
- Guerra de independência dura 4–12 anos; a capacidade fiscal nova leva 10–20.

## Cinco modelos econômicos (C3)

| | Bem-estar (GOLDEN) | ISI | Asiático (DEV_ASIA) | Planificado (PLAN) | Agroexportador (AGRO) |
|---|---|---|---|---|---|
| PIB/cap ao ano, 1950–73 | 2,5–5,5% | 2,5–3,5% | 5,5–8,5% | 3,0–5,0% | 0,8–2,2% |
| Investimento/PIB | 20–26% | 15–21% | 22→34% | 25→38% | 10–16% |
| Receita/PIB | 24→37% | 15–22% | 14–22% | 45–60% | 8–16% |
| Gasto social/PIB | 10→22% | 4–10% | 2–6% | 15–22% | 1–4% |
| Tarifa | 8–15% | 35–70% | 15–30%, com meta de exportar | Monopólio estatal | 10–25% |
| $\sigma_{KL}$ | 0,55–0,70 | 0,50–0,60 | 0,60–0,90 | 0,30–0,40 | 0,45–0,55 |
| Inflação | 2,0–4,5% | 12–35% | 4–12% | 0–2%, com filas | 3–15% |
| Repressão financeira | 0,50–0,75 | 0,45–0,70 | 0,65–0,85 | 1,00 | 0,15–0,35 |
| Gargalo | Energia, salário rígido, fim de BW: estagflação | Divisas, déficit, juro externo: dívida e hiperinflação | Catch-up satura, câmbio, bolha | Fim da mão de obra rural, K/Y × 2,5 | Termos de troca: calote ou golpe |

$$\Delta g^{ind}_{PTF,i} = 0{,}012\,ExpDisc_i\,\frac{ExpManuf_i}{PIB_i} - 0{,}008\,\max(0,\ Tarifa_i - 0{,}25)(1 - ExpDisc_i)$$

$$Y_{plan,t} = A_t\left[\alpha_K K_t^{\frac{\sigma-1}{\sigma}} + (1-\alpha_K)L_{ind,t}^{\frac{\sigma-1}{\sigma}}\right]^{\frac{\sigma}{\sigma-1}}, \qquad \sigma = 0{,}35$$

- A produção planificada já existe no motor (`sfc-3c.md`, modo `PLAN`), sem forma de chegar lá jogando.
- PTF da URSS: +2,8% (1950–59), +0,8, +0,1 e −0,2% (1980–87). Cresce enquanto $L_{agr}$ > 25%.
- Bem-estar: +1% de capital por trabalhador dá +0,75% de produtividade. Com $y/y_{front}$ > 0,75, choque de energia e salário rígido, o desemprego fica.

| Gatilho | Condição |
|---|---|
| Barreira inflacionária da ISI | Câmbio > 25% valorizado, déficit externo > 5% do PIB e inflação > 25% por 4 trim.: maxidesvalorização |
| Choque de energia | Corte de oferta > 15% pelos exportadores: preço dobra |
| Estagnação do plano (no motor, 4c) | K/Y > 2,2 × 1950 e PTF ≤ 0 por 4 anos |

Atrasos: ISI vira exportadora em 6–12 anos; o plano se exaure 15–25 anos depois do pico de investimento; o juro do hegemon chega à periferia em 1–3 anos.

## Mundo inicial de 1950 (C4, 34 a 38 países)

| Arquétipo (quantos) | Modelo, bloco | PIB/cap (US\$ 2021) | Pop. (M) | $C_{est}$ / $K_{cad}$ | Pol / Lib / Pers / Part | Dívida/PIB |
|---|---|---|---|---|---|---|
| Superpotência capitalista (1) | GOLDEN, OESTE | 16.500–19.000 | 130–180 | 0,80–0,90 / 0,85–0,95 | 0,72 / 0,75 / 0,15 / 0,05 | 90–115% |
| Superpotência socialista (1) | PLAN, LESTE | 3.800–4.800 | 160–220 | 0,70–0,82 / 0,75–0,85 | 0,06 / 0,08 / 0,75 / 0,95 | 15–30% |
| Potência ocidental (5–6) | GOLDEN, OESTE | 7.000–14.500 | 10–60 | 0,75–0,90 / 0,80–0,95 | 0,68–0,84 / 0,70–0,86 / 0,10 / 0,05 | 60–180% |
| Satélite planificado (4–5) | PLAN, LESTE | 2.300–4.800 | 8–35 | 0,55–0,72 / 0,65–0,80 | 0,08–0,14 / 0,10–0,18 / 0,35 / 0,90 | 10–25% |
| Semiperiferia (5–6) | ISI, OESTE ou NEUTRO | 2.700–9.500 | 15–65 | 0,42–0,60 / 0,40–0,65 | 0,25–0,55 / 0,25–0,50 / 0,45 / 0,25 | 25–60% |
| Desenvolvimentista (3–4) | DEV_ASIA, OESTE | 1.200–3.800 | 10–85 | 0,50–0,72 / 0,65–0,85 | 0,18–0,65 / 0,22–0,65 / 0,45 / 0,35 | 20–50% |
| Oligarquia exportadora (6–7) | AGRO, NEUTRO ou OESTE | 1.300–10.000 | 3–30 | 0,22–0,42 / 0,15–0,40 | 0,10–0,30 / 0,12–0,28 / 0,55 / 0,20 | 15–45% |
| Colônia tardia ou recém-livre (6–8) | AGRO ou ISI, NAM | 600–2.200 | 5–400 | 0,15–0,35 / 0,10–0,35 | 0,08–0,45 / 0,10–0,40 / 0,40 / 0,30 | 10–35% |

Estado global: `perezEra` 4, fronteira US\$ 18.600, $\nu_{terr}$ 0,85, $Norm_{dec}$ 0,42, $T_{CW}$ 0,62. Superpotência capitalista com ≥ 100 ogivas e ≥ 55% do ouro oficial; socialista com ~10 ogivas.

Ordem do gerador (Anexo 2):

1. Relógio, instituições (FMI, Banco Mundial, ONU) e blocos.
2. Geografia, petróleo, urânio e $Part_{etn}$ de 0,15 a 0,65 (média 0,28).
3. Os 8 arquétipos.
4. 4–5 colônias ligadas a potências ocidentais; 1–2 com $s_{settler}$ de 0,05 a 0,15; $Indep$ de 0,35 a 0,70. Outras 2–3 já nascem livres.
5. Demografia: TFR 2,2–6,9, $e_0$ 35–69, urbanização 8–68%, alfabetização 10–98%, cicatriz de guerra nas coortes.
6. Modelo econômico, $\sigma_{KL}$, $ExpDisc$, $\theta$, tarifas e dívida.
7. Bretton Woods, cotas do FMI, $FR$ de 0,45 a 0,80, ajuda Marshall com 3–4 anos restantes.
8. Classes, com Gini de 0,24–0,30 (planificado), 0,30–0,39 (bem-estar) e 0,46–0,62 (ISI e agro).
9. Regime, 8 grupos, ideologias ativas (Fascismo recuado; Neoliberalismo e Ecologismo latentes), líderes de 38 a 72 anos.
10. Exércitos, ogivas, pactos, comércio com embargo entre blocos.
11. Destravar instrumentos das Eras 0 a 4. O IVA fica preso até $K_{cad} \ge 0{,}65$.

## Validação depois de 1870 (D1.1, faixas de tolerância)

O critério é o do motor (`src/engine/d1.ts`): no máximo 2 indicadores fora em 80% das partidas.

| | 1900 | 1913–20 | 1937–40 | 1950 | 1970–73 | 1990 | 2000 | 2025 |
|---|---|---|---|---|---|---|---|---|
| PIB/cap (mil US\$ 2021) | 1,8–3,5 | 2,15–4,2 | 2,5–5,0 | 3,0–5,8 | 5,5–11 | 7,5–14,5 | 8,5–16 | 15–28 |
| Razão topo/base | 5–12 | 6–14 | 7,5–18 | 9–24 | 8–22 | 8–22 | 7–21 | 6–20 |
| Urbanização % | 13–25 | 15–29 | 18–34 | 22–38 | 30–48 | 36–55 | 40–60 | 48–68 |
| Alfabetização % | 16–34 | 20–42 | 28–54 | 40–65 | 50–76 | 62–86 | 70–90 | 78–95 |
| TFR | 4,2–5,7 | 4,0–5,6 | 3,8–5,5 | 3,8–5,6 | 3,4–5,2 | 2,5–4,2 | 2,1–3,5 | 1,7–2,9 |
| Expectativa de vida | 30–42 | 31–45 | 35–50 | 40–55 | 50–65 | 57–70 | 61–73 | 67–79 |
| Democracias % | 15–42 | 22–52 | 15–42 | 22–50 | 22–48 | 35–68 | 42–75 | 35–68 |
| Área colonial % | 45–88 | 45–90 | 35–80 | 18–55 | 0–18 | 0–8 | 0–5 | 0–4 |
| Bancos centrais % | 20–48 | 25–55 | 35–70 | 50–85 | 68–95 | 78–98 | 85–100 | 88–100 |
| Receita, avançados % | 10–21 | 12–26 | 15–30 | 18–33 | 23–39 | 25–42 | 26–43 | 27–44 |

- Pobreza extrema (US\$ 3,00/dia): de > 75% em 1820 para 6–16% em 2025.
- Recalibrar se em 1900 nenhum país tem $\theta$ > 0,25 ($\psi_{ind}$ +15%), ou se em 1950 a razão topo/base < 5 (reduzir $D^{ext}_{tech}$ de quem tem alfabetização < 30% ou guildas > 0,50).
- Guerra sistêmica com 4 ou mais potências em guerra total eleva $\nu_{terr}$ e convoca conferência multilateral se quem vence tem Lib ≥ 0,55.
