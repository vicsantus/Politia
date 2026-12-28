# Equações — surgimento e difusão das 13 ideologias (doc 9 A4, Fase 4c)

Transcrito dos PNGs do doc 9 (§A4) e conferido contra o texto em volta. Tudo que não cita o doc é **design (Politia)**. Código em `src/engine/systems/ideology.ts`. As árvores de habilidades estão em `docs/specs/skills.md`.

## Símbolos

| Símbolo | Significado | Campo |
|---|---|---|
| $S_{m,i}$ | Força da família $m$ no país $i$; somam 1 | `pol.ideo.share` |
| $V_{m,i}$ | Viabilidade estrutural, 0–1 | `viability` |
| $D_{m,i}$ | Difusão que chega de fora, por ano | `yearIdeologies` |
| $P_i$ | Imprensa e comunicação, mínimo 0,08 | `press` |
| $R_{m,i}$ | Repressão: 0 se legal, $0{,}45 + 0{,}55\,cens$ se proscrita | `pol.ideo.banned` |
| $O_{\text{pol}}$ | Abertura política, a "densidade organizacional" do doc | `oPol` (`regime-b3.md`) |
| — | Tick da última revolução | `pol.ideo.pulse` |

## Força (image63, janeiro)

$$\Delta S_{m,i} = \big[0{,}06\,V + 0{,}09\,D\,(0{,}35 + 0{,}65\,V) - 0{,}08\,R\big]\,P_i - 0{,}04\,(1 - V)\,S_{m,i}$$

Depois o vetor é normalizado para somar 1. Todos os países leem as forças do ano anterior: a ordem deles não muda o resultado.

$$P_i = \text{clip}_{[0{,}08;\,1]}\big(0{,}45\,\text{Lit} + 0{,}35\,(1 - cens)(0{,}4 + 0{,}6\,\text{Lib}) + 0{,}05\,(1 + \text{Era})\big)$$

## Difusão (image66)

$$D_{m,i} = \sum_j w_{ij}\,S_{m,j}\,H_j + 0{,}25 \cdot 0{,}35\,\text{clip}(2\,open_i)\,\frac{Y_h\,\pi_h}{Y_h + Y_i}\,S_{m,h}$$

- **Horizontal.** Desde a 5a, o peso bruto é o comércio bilateral, $(X_{ij} + X_{ji}) \cdot \text{Prox}_{ij} \cdot \pi_j$ (`geopolitica-doc4.md`): sanção e distância também seguram ideias. $\pi = 1 + 1{,}5\,\frac{\text{propaganda}}{0{,}6\%\,\text{do PIB}}$. Os pesos de cada país são normalizados e multiplicados por $\text{clip}_{[0{,}35;\,1]}(0{,}35 + 2\,open_i)$: país fechado recebe pouco. Com os portos fechados, $open$ conta 15%.
- **Exemplo da revolução.** $H_j = 1 + 1{,}8/(0{,}25 + O_{\text{pol},i})$ nos 12 meses depois de uma revolução em $j$; senão, 1. É a heurística de Weyland: onde há poucos partidos e sindicatos, a revolução do vizinho convence mais.
- **Vertical.** $h$ é o hegêmona (`hegemonia-doc6.md`), com força $1 - 0{,}30\,W$ pelo desgaste. Antes de haver um, é o maior $Y\,(0{,}4 + open)$ entre os países da Era 1 em diante.

**Proximidade cultural** (o doc não dá fórmula):

$$\text{Prox}_{ij} = 0{,}45\,\mathbb{I}(\text{um povo nos dois países}) + 0{,}55\,\max\Big(0;\ 1 - \frac{|\Delta\overline{\text{SEC}}| + |\Delta\overline{\text{EVI}}|}{2 \cdot 0{,}25}\Big)$$

Os pesos são 0,45 e 0,55, e não 0,5 e 0,5: com metades iguais, o limiar de 0,5 vira "tem um povo em comum?". Em 30 mundos de 1771, 27% dos pares passam do limiar; 8,8% entram pelos valores e 8,2% são cortados por eles. O continente não entra na fórmula, porque todos os soberanos nascem no mesmo.

## Três estados

| Estado | Regra |
|---|---|
| Sem presença | $S < 5\%$ |
| Emergente | $S \ge 5\%$ e fora da disputa |
| Disputa o poder | entra com $S \ge 15\%$, ou 12% numa onda; sai com $S < 10\%$. A família do governante está sempre aqui |

Há onda com $Wave_{\text{rev}} > 0{,}50$ ou com a revolução de um país a 0,5 ou mais de proximidade nos últimos 12 meses.

**Pulso.** Numa 1789, na queda de um regime em 1848 ou numa revolta contra uma autocracia, os países com proximidade ≥ 0,5 e Ψ ≥ 0,50 recebem já $+0{,}04\,\text{Prox}/(0{,}25 + O_{\text{pol}})$ na família vitoriosa. O exemplo vale até o janeiro seguinte.

## Viabilidade (Tabela A4.1)

Cada pré-condição vira uma sigmoide $\sigma(x) = 1/(1 + e^{-k(x - x_0)})$, e a viabilidade é o produto delas. **Desvio do doc:** os pontos médios ficam em cerca de 85% dos limiares da tabela. No limiar exato, a sigmoide já vale 0,6 a 0,8, e o produto de quatro delas não zera a família que cumpre tudo por pouco.

| Família | Pré-condições no motor (ponto médio) | O que falta do doc |
|---|---|---|
| Liberalismo | Urb 0,10; Lit 0,25; burguesia e profissionais 0,17; imprensa 0,20; comércio 0,13 | — |
| Conservadorismo | presente desde 1771; sobe com privilégio e peso de EA e IR; +0,15 com Lib + Soc ≥ 10%; entre 0,15 e 0,90 | — |
| Nacionalismo | Lit 0,18; imprensa 0,18; e um entre: $L_{\text{adm}}$ 0,35, minorias 10%, guerra (civil ou, desde a 5b, entre Estados), conscrição, onda | — |
| Socialismo | θ 0,13; Urb 0,19; Lit 0,25; e um entre Gini 0,42, salário parado há 3 anos e desemprego 7% | — |
| Anarquismo | θ 0,13 ou camponeses 0,35; censura ou proscrição 0,50; Pol < 0,25; alienação clerical; Lit 0,20 | migração e portos |
| Social-Democracia | θ 0,13; Pol 0,38; peso do SIN 0,12; Lit 0,38 | densidade sindical (usa o peso do SIN) |
| Democracia Cristã | SEC 0,38; Pol 0,34; IR com peso 0,07 ou Cler 0,25 | o limiar da IR era 0,30; nenhum país da 4c chega lá |
| Leninismo (no doc 9, "Comunismo Leninista") | Soc 0,09; e um entre Ψ 0,58, guerra, e Pol < 0,20 com θ 0,12 | patrocínio de bloco (Fase 6) |
| Fascismo | Pol ou abertura 0,30; recessão ou desemprego 12%; Soc + Len 0,13; e um entre Mil 0,40, exército 4,5% do PIB e guerra | veteranos, inflação (Fases 5 e 6) |
| Desenvolvimentismo | renda < 60% da fronteira; Urb 0,18; $C_{\text{est}}$ 0,38; θ < 0,24; × 0,15 antes da Era 2 mundial | termos de troca (Fase 6) |
| Neoliberalismo | dívida 75% do PIB ou receita 24%; $B_{\text{fin}}$ 0,52; SD + Desenv + Len 0,15; × 0,05 antes da Era 2 | estagflação e FMI (Fase 6) |
| Ecologismo | renda US$ 16 mil; EVI 0,62; Lit 0,80; desemprego < 8% | serviços e ensino superior (Fase 6) |
| Populismo | polarização 0,45; integridade < 0,45, recessão ou salário parado; Pol 0,38; imprensa 0,45 | custo de longo prazo no PIB (Fase 6) |

## Proscrever

- Nunca a família no poder, nem numa democracia com Lib > 0,80. Legalizar é sempre livre.
- Custa lealdade: IE −0,04 (−0,08 numa democracia) e −0,08 em cada grupo com afinidade ++ pela família. Numa democracia, também confiança −0,02 e integridade −0,01.
- **Clandestinidade (2ª ordem do doc).** Com θ ≥ 0,15 e Pol < 0,25, proscrever Socialismo ou Social-Democracia, ou censurar a 60% ou mais, alimenta Leninismo e Anarquismo. O Leninismo leva 55% com Socialismo ≥ 8% ou Ψ > 0,45, e 25% sem isso.

## Quem assume

O novo governante vem de uma das famílias que disputam o poder, com peso $S \times$ ajuste ao modo de chegar (democracia, autocracia, golpe ou levante; tabela `FIT`).

- Com uma só candidata não há sorteio. Por isso, o mundo de 1771 é idêntico ao da 4b, semente por semente.
- Numa monarquia, a dinastia mantém a família em 70% das sucessões, ou 45% com Leg ≥ 0,45.
- Só um levante leva ao poder uma família proscrita, e ela volta à legalidade.
- Uma revolução nunca entrega o poder ao Conservadorismo. Onde só ele disputa, assume o Liberalismo, com força de 22% ou mais.
- Uma revolta leninista instaura o partido único: Part ≥ 0,85, Her 0, Pol ≤ 0,15, Lib ≤ 0,20, Cler ≤ 0,15, sem privilégio nem servidão.

## O que a família no poder muda

- **Lealdade:** $+0{,}025\,(A_{m,g} - A_{\text{cons},g})$ na meta de cada grupo, com $A$ de −2 (−−) a +2 (++) da Tabela A4.1. O Conservadorismo é o zero, então nada muda em 1771. Onde a tabela dá "+/−", o valor é 0.
- **Pressão por constituição:** $+0{,}12\min(1;\ S_{\text{lib}}/0{,}30)$.
- **Decisões da IA:** regra 13 de `docs/specs/ia-minima.md`.
- **Título:** "Secretário-Geral" no Estado de Partido Único leninista.
- **Habilidades e decretos:** `docs/specs/skills.md` e a planificação, em `sfc-3c.md`.

## Resultado no sim (100 sementes de 100 anos, lote 1000+)

| Ano | Disputam o poder (% dos soberanos): Lib / Nac / Soc | Governam: Cons / Lib / Nac / Soc |
|---|---|---|
| 1771 | 0 / 0 / 0 | 100 / 0 / 0 / 0 |
| 1800 | 30 / 30 / 0 | 88 / 5 / 7 / 0 |
| 1820 | 30 / 32 / 1 | 84 / 6 / 10 / 0 |
| 1850 | 30 / 33 / 9 | 80 / 7 / 12 / 1 |
| 1870 | 30 / 33 / 12 | 78 / 8 / 12 / 2 |

Em 1870, o Liberalismo e o Nacionalismo disputam o poder em algum país em todas as rodadas, e o Socialismo, em 92 a 96%, conforme o lote. O Desenvolvimentismo aparece em 32 a 50% das rodadas, e a Democracia Cristã, em 10 a 16%. Leninismo e Anarquismo são raros. As outras cinco famílias não disputam o poder até 1870.
