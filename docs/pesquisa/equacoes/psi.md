# Equações — stress político Ψ (doc 5, Turchin)

Transcrito do doc 5 (image4 e image2) e normalizado para o motor. O doc 5 é multiplicativo e sem escala; o doc 9 usa um limiar de 0,72 (image218) que pressupõe Ψ entre 0 e 1. A normalização e os coeficientes são **design (Politia)**, calibrados nas âncoras abaixo.

## Forma do doc

- image4: $\Psi = \text{MMP} \times \text{EMP} \times \text{SFD}$.
- image2: MMP com o salário relativo inverso, a urbanização e a coorte de 20–29 anos; EMP com os aspirantes à elite sobre as posições de elite; SFD com dívida/PIB e a desconfiança nas instituições.

O doc diz que a instabilidade precisa dos três componentes ao mesmo tempo. O motor mantém isso com a média geométrica.

## Forma no motor (trimestral, só soberanos)

$$\Psi = \text{clip}_{[0,1]}\Big((\text{MMP}\cdot\text{EMP}\cdot\text{SFD})^{1/3} + \text{choque}\Big)$$

| Componente | Fórmula | Leitura |
|---|---|---|
| MMP | $\text{clip}\big(0{,}6 \cdot (1{,}2 / WR)^{1{,}2} \cdot (\text{Urb}/0{,}10) \cdot A_{20\text{–}29} \cdot (1 - 0{,}3\,\Delta cens)\big)$ | salário inverso × urbanização × coorte jovem × censura |
| EMP | $\text{clip}\big(0{,}7 \cdot (\text{asp} / \max(0{,}02;\ C_{\text{est}}(1 - Priv_{\text{est}})))^2\big)$, com asp $= \pi_4 + \text{Lit}\cdot\text{Urb}$ | aspirantes (classe alta + alfabetizados urbanos) sobre os cargos que o privilégio não reserva |
| SFD | $\text{clip}\big(2{,}75\,(\max(0{,}035;\ \text{serviço/receita}) + 0{,}08\,(PC + \min(1;\ S))) \cdot D\big)$, com $D = \text{clip}((0{,}75 - \text{confiança})/0{,}5)$ | estresse fiscal, custo do Estado e crise financeira × desconfiança |

- $WR$ vem de `MacroSignals.wage`; serviço/receita, de `MacroSignals.fiscalStress`. Ψ não lê `econ.*`.
- $PC$ é a pressão cambial (o $EMP$ do doc 9, outro nome aqui para não confundir com o EMP das elites) e $S$ o estresse bancário. Vêm de `MacroSignals` desde a 3c (`sfc-3c.md`).
- Confiança = lealdade média dos 8 grupos, ponderada pelo peso (`grupos.md`). $D = 0$ com confiança 0,75 (grupos satisfeitos) e $D = 1$ com 0,25.
- Sabotagem (lealdade < 0,30, `grupos.md`): SIN soma 0,10 ao MMP, IE ao EMP e IR ao SFD.
- $\Delta cens$ é a censura menos o costume do país (4a, `instituicoes-4a.md`): 0 na partida, então as âncoras abaixo não mudam. Com a censura acima de 50%, a tela mostra um Ψ estimado; o motor e os gatilhos usam sempre o real.
- O choque vem de opções de crise e de revoltas. Soma na hora e decai 10% por trimestre.
- $A_{20\text{–}29} = \text{clip}_{[0{,}7;\ 1{,}4]}(\text{parte de 15–24 anos nos adultos} / 0{,}28)$ desde a 3b (`sociedade-3b.md`): 1 é a coorte de referência das âncoras abaixo.

## Por que SFD por serviço/receita, e não dívida/PIB

Na B5.1, o Império Marítimo nasce com dívida de 60–160% do PIB e a Cidade-Estado com 80–180%, contra 15–70% do Continental. Com dívida/PIB, a Grã-Bretanha teria SFD maior que a França e as âncoras ficariam impossíveis. O texto do doc 5 descreve o SFD como o serviço "ultrapassando a base fiscal", que é o `fiscalStress`. A credibilidade não entra: ela já pesa no cupom e, por ele, no serviço.

## Por que o SFD tem um piso (3c, design)

Até a 3b o SFD era só $3 \cdot \text{serviço/receita} \cdot D$. Quem quitava a dívida ficava com SFD = 0, e a média geométrica zerava Ψ: 49% dos soberanos em 1850, imunes a motim e revolução mesmo com salário baixo e grupos desleais. O 0,035 é o custo do Estado mesmo sem dívida, e só vale para quem paga menos que isso de juros. O coeficiente caiu de 3 para 2,75 para as âncoras ficarem no lugar.

A primeira versão somava 0,06 ao serviço de todos, com coeficiente 2,4. Isso achatava o SFD: subia o de quem deve pouco e baixava o de quem deve muito. Com o piso, o motim em 50 anos cai de 1,03 para 0,97 por soberano e a 1789 sobe de 35% para 40% das rodadas (300 sementes).

Hoje, menos de 0,5% dos soberanos tem Ψ = 0: os que têm todos os grupos satisfeitos ($D = 0$).

## Âncoras de calibração

| Caso | Entradas | Ψ no motor | Alvo |
|---|---|---|---|
| Tipo França 1788 | WR 1, Urb 0,11, Lit 0,35, $\pi_4$ 0,10, $C_{\text{est}}$ 0,45, Priv 0,7, serviço 50%, lealdades 0,45 | 0,80 | 0,75–0,85 |
| Tipo Grã-Bretanha | WR 3, Urb 0,20, Lit 0,50, $\pi_4$ 0,15, $C_{\text{est}}$ 0,50, Priv 0,34, serviço 20%, lealdades 0,55 | 0,33 | < 0,40 |
| Soberano mediano em 1771 | gerador, 100 sementes (3c) | 0,41 | 0,35–0,50 |

As duas primeiras estão em `test/politics.test.ts`; a terceira também (10 sementes) e no `tools/sim.ts --verbose`. A mediana de 1771 era 0,47 até a correção da excise fantasma: 78% dos soberanos nasciam com o SIN sabotando (MMP +0,10); hoje nenhum grupo nasce abaixo de 0,30.

## Limiares que leem Ψ

| Uso | Limiar | Origem |
|---|---|---|
| Revolução tipo 1789 | Ψ > 0,72 | doc 9, image218 |
| Cascata de protestos (4a) | Ψ > 0,65 com censura ≥ 70% | design (`crises-era0.md`) |
| Motim (crise) | Ψ > 0,60 | design: o aviso antes da 1789 |
| Revolta contra o líder | risco × $(1 + 4\max(0;\ \Psi - 0{,}5)/0{,}5)$ | design (`lideres-a6.md`) |
| Janela bonapartista | $\sqrt{\text{MMP}\cdot\text{SFD}} > 0{,}75$ aos 36 meses | design (`regime-b3.md`) |
