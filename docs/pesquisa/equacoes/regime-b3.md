# Equações — regimes do Antigo Regime e caminhos de transição (B3)

Transcrito dos PNGs do doc 9 (§B3) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image211 | $Priv_{\text{est}}$ | Privilégio fiscal estamental, 0–1 |
| image210 | $Dyn_{\text{stab}}$ | Estabilidade dinástica (primogenitura 1,0; eletiva 0,4). Não usado na Fase 2 |
| image200 | $P_{\text{const}}$ | Pressão constitucional (Fase 4) |
| image206 | $Wave_{\text{rev}}$ | Onda revolucionária global; decai em 24 meses (Fase 4) |
| image2 | $\Psi$ | Indicador de stress político (doc 5; ver `psi.md`) |
| image156 | $G_{\text{guild}}$ | Força das guildas |
| image212, image209 | — | Conversão de corporações em sindicatos; campesinato (Fase 3) |

## Probabilidade de crise sucessória (image204)

$$P(\text{CriseSuc}) = \text{clip}_{[0,1]}\big(0{,}04 + 0{,}45\,\mathbb{I}(\text{Heir}=0) + 0{,}22\,\mathbb{I}(\text{Regra}=\text{Eletiva}) + 0{,}18\,\mathbb{I}(\text{Heir}=1) + 0{,}15\,(\text{Olig} - 0{,}5)_+\big)$$

**Contradição no doc.** O texto aplica a fórmula "após o falecimento de um monarca (Her > 0,50)", mas a B3.1 dá Her 0,10–0,30 à Monarquia Eletiva. O termo eletivo nunca valeria. **Design (Politia):** a fórmula vale para Her > 0,5 **ou** Monarquia Eletiva.

## Caminhos de transição

| Caminho | Gatilho | Efeito | Fase |
|---|---|---|---|
| Revolução tipo 1789 | serviço da dívida > 45% da receita + $Priv_{\text{est}} > 0{,}55$ (image216) + $\Psi > 0{,}72$ (image218) + lealdade de FA < 0,45 | Her = 0; $Priv_{\text{est}}$ e $G_{\text{guild}}$ abolidos; poder para GC/IE/SIN; janela de instabilidade com deriva bonapartista "caso o caos ultrapasse 36 meses" | **2b** |
| Constitucionalização outorgada | $P_{\text{const}} \ge 0{,}50$ (image214) e $T_{\text{edu}} > 0{,}30$ (image213) ou crise fiscal iminente | Lib +0,20, Leg +0,25, Pers −0,25, $Priv_{\text{est}}$ −0,40 | 4 |
| Onda tipo 1848 | $Wave_{\text{rev}} > 0{,}50$ (image217) + image54 + image231 | levantes em 1–3 meses; contrarrevolução se FA ≥ 0,55 | 4 |
| Constitucionalização gradual | Leg ≥ 0,50 | Pol +0,08 a +0,15 a cada 15–25 anos | 4 |

Alavancas da B3 já no jogo: "Tributar nobreza e clero" ($Priv_{\text{est}}$ −0,40; receita direta; lealdade de EA e IR −35 pontos, ou seja −0,35). "Convocar assembleia" alivia Ψ em −0,20 (usado como opção da crise fiscal da Coroa).

## Coalizões dominantes (Tabela B3.1)

| Regime | Coalizão no motor |
|---|---|
| Monarquia Absoluta (e Mercantil) | EA, IR, FA, BUR |
| Monarquia Limitada | EA, GC |
| República Oligárquica | GC, BUR |
| Monarquia Eletiva | EA, IR (o GER entra na Fase 3) |
| Império Patrimonial | BUR, FA, EA |
| República Revolucionária (design) | GC, IE, SIN |
| Império Bonapartista (design) | FA, BUR, GC |

## Escolhas de design (Politia) da 1789

| Item | Valor | Por quê |
|---|---|---|
| Eixos | Pol = max(Pol, U(0,45; 0,60)); Lib +0,25; Leg = max(Leg; 0,6); Pers = 0,2; Cler −0,30; Olig −0,25; Her = 0 | Assembleia soberana com sufrágio amplo; o doc só fixa Her |
| Lealdades | EA e IR = 0,10; GC, IE e SIN = 0,70; FA −0,10 | Expropriação da nobreza e do clero; o Terceiro Estado no poder |
| Rótulo | "República Revolucionária"; usa a linha República Oligárquica da A6.1 | Convenção e Diretório trocam de chefe com frequência |
| Janela bonapartista | aos 36 meses, se o caos $\sqrt{\text{MMP}\cdot\text{SFD}} > 0{,}75$: golpe bonapartista; senão a república se consolida | "caos > 36 meses" (doc). O caos exclui o EMP: a abolição do privilégio abre os cargos e zera a disputa de elites, então com o Ψ inteiro (plano: Ψ > 0,60) o golpe nunca ocorria. Com 0,75, cerca de 1 em 3 revoluções vira império |
| Golpe bonapartista | Pers = 0,75, Mil +0,30, Pol −0,30, Lib −0,15; rótulo "Império Bonapartista"; coalizão FA, BUR, GC | Deriva cesarista |
| Nova 1789 | não dispara de novo enquanto $Priv_{\text{est}} \le 0{,}55$ | O privilégio foi abolido |

## Resultado no sim (50 sementes × 50 anos)

| Medida | Motor | Alvo (design) |
|---|---|---|
| Revoluções tipo 1789 | 17 no total; mediana 0 por rodada; 28% das rodadas com pelo menos 1 (12 com 1, 1 com 2, 1 com 3) | 0–2 por rodada, mediana ≤ 1, ≥ 25% das rodadas |
| Golpes bonapartistas | 4 (de 17 revoluções) | — |

Todas as 1789 vêm de reinos agrários e impérios continentais com privilégio alto, depois de calote (FA com soldos atrasados) e quebra de safra (MMP alto). É o caminho francês, sem roteiro.

Com o crédito racionado depois do calote (`fiscal-a1.md`), a 1789 caía para 17% das rodadas: a dívida parava de virar bola de neve e o serviço não passava mais de 45%. O termo de atrasos na FA (`grupos.md`, $K = 0{,}35$) devolve o elo francês: o Tesouro sem crédito deixa de pagar soldos, e o exército fica desleal.
