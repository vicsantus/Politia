# Equações e limiares — geração do mundo 1771 (Fase 1)

Transcrito dos PNGs do doc 9 (§B4, §B5, Anexo 2) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image227 | $Mort_{\text{set}}$ | Mortalidade de colonos, óbitos/1.000/ano |
| image331 | $Mort_{\text{set}} \in [12,\ 250]$ | Faixa por província (teto 250, AJR 2012) |
| image336 | $Coal$ | Bacia carbonífera da província |
| image211 | $Priv_{\text{est}}$ | Privilégio estamental |
| image190 | $\Phi_{\text{cred}}$ | Credibilidade soberana (B1), 0–1 |
| image19 | $WR_{\text{bb}}$ | Welfare ratio sobre a cesta *bare-bones* de Allen, 0,5–25 |

## Invariante 1 — candidato industrial (B5, B2)

Ao menos 1 Império Marítimo (ou Cidade-Estado com bacia carbonífera adjacente) nasce com:

$$Coal_i \ge 0{,}75 \quad WR_{\text{bb}} \ge 3{,}0 \quad G_{\text{guild}} \le 0{,}30 \quad U_{\text{know}} \ge 0{,}50$$

(image238, image239, image242, image243; no Anexo 2 a checagem resumida é image323: $Coal \ge 0{,}75$ e salário alto.)

Se nenhum país cumprir, promove a bacia carbonífera de uma província do maior Império Marítimo e leva os atributos do país ao limiar.

## Invariante 2 — colônias coerentes (B4, B5)

Cada Império Marítimo recebe 3–6 colônias: ≥ 1 povoamento, 1–2 plantation e 1–2 extrativas/entrepostos.

Plantation nasce com trabalho forçado $s_{\text{forced}} \in [0{,}35;\ 0{,}75]$ (image240).

Classificação do subtipo pela província-sede (texto de B4):

| Subtipo | Regra |
|---|---|
| Povoamento | $Mort_{\text{set}} \le 25$ e bioma temperado |
| Extrativa | $Mort_{\text{set}} \in [70,\ 250]$ ou população nativa densa; minas de prata/ouro |
| Plantation | bioma tropical/subtropical com aptidão de plantation (açúcar, algodão, tabaco, café) |
| Entreposto | porto estratégico, baixo custo administrativo (o que sobrar com costa) |

## Invariante 3 — assimetria fiscal-militar (B5)

Exatamente 1 Império Marítimo e 1–2 Cidades-Estado iniciam com Banco Central emissor e dívida consolidada, com $\Phi_{\text{cred}} \ge 0{,}65$ (image235; Anexo 2 image325).

Impérios Continentais começam com crédito caro, $\Phi_{\text{cred}} \le 0{,}35$ (image249), e $Priv_{\text{est}}$ elevado (image211).

## Estado global inicial (Anexo 2, passo 1)

`year = 1771`, `month = 1`, `perezEra = 0`, `yFrontier = 4300` (US\$ PPC 2021), `normTerritorialIntegrity = 0.15`, `normDecolonization = 0.05`, `globalMetallicRatio = 15.5`, `globalWaveRev = 0`.

## Faixas sem número no doc — design (Politia)

| Variável | Faixa usada | Base |
|---|---|---|
| $WR_{\text{bb}}$ Império Marítimo / Cidade-Estado | 1,8–4,0 / 2,0–4,0 | Londres 3,5–5,0 vs. Pequim ~1 (B2, Allen) |
| $WR_{\text{bb}}$ Continental / Agrário / Fronteira | 0,9–1,8 / 0,8–1,6 / 0,75–1,0 | idem. Fronteira sobe de 0,6 para 0,75: abaixo disso o malthusiano esvazia as chefias antes de 1800. |
| $WR_{\text{bb}}$ Colônia | 0,8–3,0 (povoamento no topo) | B4: poder de compra das 13 Colônias ≈ Inglaterra |
| $\Phi_{\text{cred}}$ sem Banco Central | 0,30–0,60 (Continental 0,10–0,35) | invariante 3 |
| Mortalidade de colonos por bioma | temperado 12–25, subtropical 25–120, tropical 70–250 (−40% em altitude) | B4 |

## Calibração para o D1 (Fase 2) — design (Politia)

| Item | Valor | Por quê |
|---|---|---|
| PIB/cap × população em Continental e Agrário | quantil do PIB/cap $= (1 - q_{\text{pop}})^{8} \pm 0{,}05$ | Os impérios mais populosos nascem mais pobres (âncora Qing/Índia). Sem isso, o PIB/cap mundial de 1771 fica em 1.560–1.890, acima da faixa 1.050–1.500 da D1.1. |
| PIB/cap das colônias | povoamento 2.560–3.150; plantation e extrativa 1.050–1.950 | B4: as 13 Colônias ≈ Inglaterra; o resto, perto da subsistência |
| Ordem de absorção das províncias órfãs | colônias primeiro | Leva a área colonial para perto da faixa 22–40% de 1771 |
| Banco Central na 2ª Cidade-Estado | só com ≥ 20 soberanos | Mantém BC entre 8% e 15% dos soberanos, faixa comum a 1771, 1800 e 1820 |
| Spread do D1 | PIB/cap do decil mais rico da população mundial ÷ o do decil mais pobre | Com quintis (20%), o spread de 1771 dava ~2,3. Os decis reproduzem o ~3 de Maddison para 1820. |
