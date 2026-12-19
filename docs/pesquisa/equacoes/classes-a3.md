# Equações — classes híbridas e Markov anual (A3)

Transcrito dos PNGs do doc 9 (§A3) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image42 | $y$ | PIB per capita, US\$ PPC 2021 |
| image1 | $\bar c$ | Consumo per capita médio |
| image6 / image4 | $\bar c = $ … / $s_C \approx$ … | $\bar c = s_C\,y$; o valor de $s_C$ em 1771 está cortado na imagem |
| image30 | $G$ | Gini |
| image7 / image11 | IER | Razão de extração $G/G^*$ |
| image9 | $\alpha_f$ | Progresso da fronteira global |
| image13, image15 | $z_1 < z_2 < z_3$ | Limiares de classe |
| image16, image22, image23 | $\boldsymbol\pi_t$, $\sum \pi_i = 1$, $[0,1]^4$ | Vetor de classes |
| image18, image14, image133, image21 | $C_1, C_2, C_3, C_4$ | Subsistência, Vulnerável/Operária, Respeitável/Média, Elite |
| image19 | $WR_{\text{bb}}$ | Welfare ratio, 0,5–25 |
| image24 | $WR_{\text{bb}} = (w_{\text{dia}}\cdot 250)/(3{,}15\cdot$ … | Cortado na imagem |
| image5 | $s_{\text{phys}} \approx$ … | Mínimo fisiológico: US\$ 580/ano (texto) |

## Distribuição log-normal (image26, image31)

$$\sigma_t = \sqrt2\,\Phi^{-1}\!\left(\frac{G_t + 1}{2}\right), \qquad c_{\text{med},t} = \bar c_t \exp(-\sigma_t^2/2), \qquad \mu_{\ln} = \ln c_{\text{med}}$$

## Fronteira de Possibilidade de Desigualdade (image29, image389)

$$G_t \le 0{,}96\,G^*_t = 0{,}96\,(1 - 580/y_t), \qquad G^*(\mu) = (1-\varepsilon)(1 - s_{\text{phys}}/\mu)$$

## Fronteira global e limiares (image34, image27, image41, image39)

$$\alpha_f = \text{clip}_{[0,1]}\!\left(\frac{\ln y_{\text{front}} - \ln 3500}{\ln 75000 - \ln 3500}\right)$$

$$z_1 = \max\big(730(1-\alpha_f) + 1095\,\alpha_f,\ \ 493 + 0{,}50\,c_{\text{med}}\big)$$

$$z_2 = \max\Big(1{,}40\,z_1,\ \min\big(\max(2190(1-\alpha_f) + 3030\,\alpha_f,\ 1{,}10\,c_{\text{med}}),\ \max(1{,}90\,c_{\text{med}},\ 1{,}10\,c_{\text{med}})\big)\Big)$$

$$z_3 = \max(1{,}75\,z_2,\ 2{,}80\,c_{\text{med}})$$

## Metas (image35, image38, image36, image37)

$$\pi^*_1 = \Phi\!\left(\frac{\ln z_1 - \mu_{\ln}}{\sigma}\right),\quad \pi^*_2 = \Phi(\cdot)_{z_2} - \pi^*_1,\quad \pi^*_3 = \Phi(\cdot)_{z_3} - \Phi(\cdot)_{z_2},\quad \pi^*_4 = 1 - \Phi(\cdot)_{z_3}$$

## Markov anual tridiagonal (image33, image44, image47, image45, image43, image46)

$$\boldsymbol\pi_{t+1} = \boldsymbol\pi_t\,\mathbf M_t, \qquad F_{k,t} = \sum_{i \le k}\pi_{i,t}$$

$$M_{k,k+1} = \min\!\left(0{,}35,\ \omega_{\text{churn}} + \frac{\lambda_{\text{mob}}\max(0, F_{k,t} - F^*_{k,t})}{\max(\pi_{k,t}, 10^{-4})}\right), \quad M_{k+1,k} = \min\!\left(0{,}35,\ \omega_{\text{churn}} + \frac{\lambda_{\text{mob}}\max(0, F^*_{k,t} - F_{k,t})}{\max(\pi_{k+1,t}, 10^{-4})}\right)$$

$$\omega_{\text{churn}} = 0{,}015, \qquad \lambda_{\text{mob}} = 0{,}08 + 0{,}10\,(\text{Urb}_t\cdot Lit_t)$$

A diagonal fecha a linha em 1. Nos testes do doc, $\lambda_{\text{mob}} = 0{,}15$ converge em ~20 anos (image46).

## Gatilhos (para a 2b)

| Evento | Condição | Imagem |
|---|---|---|
| Crise de subsistência | $WR_{\text{bb}} < 0{,}85$ ou $\pi_1$ sobe > 8 p.p. em 1 ano | image49, image91 |
| Choque de extração | IER > 0,88 por 3 anos → dobra o crescimento mensal de Ψ | image50 |

## Escolhas de design (Politia)

| Item | Valor | Por quê |
|---|---|---|
| $s_C$ em 1771 | 0,80 | Cortado na imagem; a faixa é 0,50–0,88, com 0,68 em 1950 e 0,65 hoje |
| Gini inicial | faixa da A3.1 por tipo, cortada pela IPF | Anexo 2: "sorteia Gini sob a restrição IPF" |
| $\boldsymbol\pi$ inicial | $\boldsymbol\pi^*$ | Estado nasce no alvo |
| Gini desde a 3c | $G$ anda 8% ao ano rumo a $G^*$ (abaixo), entre 0,22 e o teto da IPF. O teto é conferido a cada trimestre | Na Fase 2 era fixo |
| Urbanização, alfabetização, TFR, e0 | nascem na faixa da A3.1 e mudam com coortes, escola e migração (`sociedade-3b.md`) | A TFR inicial sai da faixa pelo crescimento populacional que o B1 pede, e não por sorteio |

## Gini dinâmico (3c, design)

$$G^* = g_0 - 0{,}08\,\ln\frac{w}{y} + 0{,}04\,\theta + 0{,}04\,Enc - 0{,}004\,\tau_{\text{IR}} + 0{,}05\,Priv_{\text{est}} + 0{,}08\,u$$

- $w$ é o salário e $y$ o PIB per capita, os dois sem a safra do ano, e $y$ também sem o hiato: quando o salário fica para trás do produto, a desigualdade sobe (pausa de Engels). Com o PIB efetivo no lugar, recessão e fome baixavam o Gini.
- $u$ é o desemprego urbano (`sfc-3c.md`): a recessão sobe a desigualdade por ele.
- $Enc$ é a terra cercada (`sociedade-3b.md`) e $\tau_{\text{IR}}$ a alíquota do IR em % (`fiscal-a1.md`): 10% de IR baixam a meta em 0,04.
- $g_0$ (`soc.g0`) é calibrado para o país nascer na própria meta, como `kappa`.
- Em 100 anos, o Gini sobe 0,058 nos países industriais e cai 0,014 nos agrários.
