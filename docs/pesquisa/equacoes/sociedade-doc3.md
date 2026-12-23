# Equações — sociedade moderna (doc 3, Fase 6)

Resumo da fonte para planejar sem reler o doc 3. Escalas de 0 a 100 na fonte; o motor usa 0 a 1. A coluna **Motor** diz o que já existe: `3b` = `sociedade-3b.md`, `4a` = `instituicoes-4a.md`, `4b` = `regime-b3.md`, `5a` = `geopolitica-doc4.md`. `6a`, `6b` e `6d` = `eras-6a.md`, `moeda-6b.md` e `moderna-6d.md`. **Não** = não implementado.

## Demografia

| Variável | Regra da fonte | Gatilho | Motor |
|---|---|---|---|
| Fecundidade (Bongaarts) | $TFR = C_m\,C_c\,C_a\,C_i\,TF$, $TF \approx 15{,}3$, $C_c = 1 - 1{,}18\,u\,e$ | — | Não |
| TFR | $0{,}88\,TFR_{t-1} + 0{,}12\,TFR^*$; o alvo cai com educação feminina, cidade, EVI e moradia, sobe com mortalidade infantil | < 1,5 começa a armadilha; < 1,3 alerta | 3b, sem os três freios |
| Armadilha da baixa fecundidade | Abaixo de 1,65: menos mães em 30 anos, ideal de família menor, moradia e imposto caros | TFR < 1,35 por 5 anos e idosos > 32% | 6d |
| Expectativa de vida | $49 + 0{,}38\,Saúde - 0{,}06\,Crime$ | −1,5 no ano: crise sanitária | 3b, outra forma |
| Educação feminina | +3% ao ano rumo ao alvo de gasto e renda | — | 6a |
| Bolha jovem | jovens / adultos; acima de 19,3% amplifica corrupção e desemprego | > 25% e desemprego > 15% | 3b, 3c |
| Razão de idosos | +1 ponto: gasto +0,34% do PIB, poupança −0,66 pp | 65+ > 14%; > 20% | 6d, outra forma |
| Eleitor mediano | média das coortes pelo comparecimento (0,55; 0,70; 0,82; 0,88) | > 50 anos: reforma custa o dobro | 6d, em parte |

## Identidade e conflito

| Variável | Regra da fonte | Gatilho | Motor |
|---|---|---|---|
| Fracionalização | $FRAC = 1 - \sum\pi_i^2$ | Atrapalha bens públicos, não explica guerra civil | Não |
| Polarização étnica | $RQ = 4\sum\pi_i^2(1-\pi_i)$ | RQ > 70, desigualdade entre grupos > 55 e CC < 35 | 3b |
| Clivagens cruzadas | $CC = 1 - \sqrt{\frac{\sum(O-E)^2/E}{n\,m}}$ | < 30: megablocos | 4a, por aproximação |
| Mobilidade | $100(1 - IGE)$, inversa do Gini | < 45 com muito diploma | Não |
| Polarização afetiva | $0{,}35(100-CC) + 0{,}25\,EMP + 0{,}22\,\frac{Net\cdot Maj\,(100-TI)}{100} + 0{,}18\,\lvert\Delta Val\rvert$ | — | 4b, outra forma |
| Voto populista | +2 a +4 pp por pp de desemprego; reação cultural; internet com governo ruim | > 44%: governo populista, PIB/cap −0,65% ao ano | 6d, outra forma |
| Risco de ruptura | $100/(1 + e^{-0{,}11(Agravo - 48)})$ | > 60 | Não |

$\Psi = MMP^{\alpha}\,EMP^{\beta}\,SFD^{\gamma}$ (image7) é o de `psi.md`.

## Confiança, crime e informalidade

$$T_{t+1} = T_t + \lambda(T^* - T_t) - Choque_t, \qquad \lambda = \begin{cases}0{,}18\text{ a }0{,}30 & T^* < T_t\\ \lambda_{rec}\,\phi_{trap} = 0{,}01\text{ a }0{,}08 & T^* \ge T_t\end{cases}$$

| Variável | Regra da fonte | Gatilho | Motor |
|---|---|---|---|
| Confiança nas pessoas | $T^* = 0{,}45\,Impart + 0{,}35(100 - Gini) + 0{,}20\,CC - 0{,}20\,RQ$; −5 pontos por −10% de PIB | < 20 com Impart < 45: armadilha, reforma pequena não pega | 4a |
| Confiança no governo | específica (emprego, inflação, escândalo) + difusa (média lenta) | < 25: crise | 4a, em parte |
| Informalidade | $56 - 0{,}36\,Impart - 0{,}24\,ConfInst - 0{,}14\,Renda + \beta\,Carga$ | > 45%: crise de receita | 6b |
| Crime | $0{,}86\,C_{t-1} + 0{,}14\,C^*$ | > 60: facções | 4a |

## Cidade e migração

Todaro (image8): migra-se enquanto $w_A < \frac{L_F}{L_F+L_I+U}w_F + \frac{L_I}{L_F+L_I+U}w_I$. Já está na 3b.

| Variável | Regra da fonte | Gatilho | Motor |
|---|---|---|---|
| Favelas | sobe com cidade rápida e renda de recursos; cai com indústria e governo bom | > 35% | Não |
| Emigração | curva de Clemens × diferença de renda × $(1 + Diáspora^{0{,}7})$ | — | 5a, outra forma |
| Imigração | $(PIBpc/Ref)^{0{,}76}(1 - Restrição)$ | > +1% ao ano com mídia | 5a, outra forma |
| Fuga de cérebros | emigrados com diploma − 5% de incentivo | > 50 | 5a |
| Moradia | $\Delta H = Inelast\,(1{,}6\,\Delta Urb^+ + 2{,}2\,Imig^+) - Reforma$ | > 75: TFR cai, protesto | 6d |
| Nativismo | $18 + 30\,Imig^+(1 + \frac{Net}{100}) - 0{,}45\,Estoque\cdot Integração + 0{,}30\max(0, 65 - EVI) + 0{,}40\,Desemp$ | > 65: pressão por fronteira | 6d |

## Valores e mídia

| Variável | Regra da fonte | Gatilho | Motor |
|---|---|---|---|
| Secularização (jovens) | $0{,}45\,Seg + 0{,}25\,EduF + 0{,}30\,Âncora$ | média > 60 | 4a |
| Autoexpressão (jovens) | $(0{,}40\,Seg + 0{,}25\,EduTerc + 0{,}15\,Net)(1 - 0{,}5\,Censura) + 0{,}20\,Âncora$ | > 55 em autocracia | 4a, sem internet |
| Coortes | 15–24 absorve 15% ao ano; 25+, 1,5% | — | 4a |
| Fosso de gerações | EVI dos jovens − EVI dos idosos | > 20 com eleitor mediano > 45 | Não |
| Internet | logística no PIB/cap | > 50 com governo < 45: escândalo viral (confiança −12 a −18, populismo +7 pp) | 6d, sem o escândalo viral |

## Cadeias de evento que faltam

| Evento | Condição | Escolhas da fonte |
|---|---|---|
| Inverno demográfico | TFR < 1,35 por 5 anos e idosos > 32% | Creche e moradia; imigração; automação |
| Motim dos diplomados | EMP > 65 e jovens > 20% | Emprego público; inovação; repressão |
| Escândalo viral | internet > 55, governo < 45, censura < 50 | Investigar; censurar |
| Metrópole de consumo | favela > 40%, moradia > 70, cidade +1,2% ao ano | Infraestrutura; remoção |
| Lugares politizados | imigração > 0,9% ao ano e moradia > 65 | Dispersar e integrar; fechar |
| Bloqueio da previdência | eleitor mediano > 50 e dívida > 110% | Indexar idade; taxar jovens |
