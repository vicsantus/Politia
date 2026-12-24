# Equações — regimes do Antigo Regime e caminhos de transição (B3)

Transcrito dos PNGs do doc 9 (§B3) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image211 | $Priv_{\text{est}}$ | Privilégio fiscal estamental, 0–1 |
| image210 | $Dyn_{\text{stab}}$ | Estabilidade dinástica (primogenitura 1,0; eletiva 0,4). Não usado na Fase 2 |
| image200 | $P_{\text{const}}$ | Pressão constitucional (4b) |
| image206 | $Wave_{\text{rev}}$ | Onda revolucionária global; decai em 24 meses (4b) |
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
| Constitucionalização outorgada | $P_{\text{const}} \ge 0{,}50$ (image214) e $T_{\text{edu}} > 0{,}30$ (image213) ou crise fiscal iminente | Lib +0,20, Leg +0,25, Pers −0,25, $Priv_{\text{est}}$ −0,40 | **4b** |
| Onda tipo 1848 | $Wave_{\text{rev}} > 0{,}50$ (image217) + image54 + image231 | levantes em 1–3 meses; contrarrevolução se FA ≥ 0,55 | **4b** |
| Constitucionalização gradual | Leg ≥ 0,50 | Pol +0,08 a +0,15 a cada 15–25 anos | **4b** |

Alavancas da B3 já no jogo: "Tributar nobreza e clero" ($Priv_{\text{est}}$ −0,40; receita direta; lealdade de EA e IR −35 pontos, ou seja −0,35). "Convocar assembleia" alivia Ψ em −0,20 (usado como opção da crise fiscal da Coroa).

## Coalizões dominantes (Tabela B3.1)

| Regime | Coalizão no motor |
|---|---|
| Monarquia Absoluta (e Mercantil) | EA, IR, FA, BUR |
| Monarquia Limitada | EA, GC |
| República Oligárquica | GC, BUR |
| Monarquia Eletiva | EA, IR, GER (desde a 3b) |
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
| Revoluções tipo 1789 | 20 no total; mediana 0 por rodada; 32% das rodadas com pelo menos 1 (12 com 1, 4 com 2) | 0–2 por rodada, mediana ≤ 1, ≥ 25% das rodadas |
| Golpes bonapartistas | 4 (de 20 revoluções) | — |

Todas as 1789 vêm de reinos agrários e impérios continentais com privilégio alto, depois de calote (FA com soldos atrasados) e quebra de safra (MMP alto). É o caminho francês, sem roteiro.

Com o crédito racionado depois do calote (`fiscal-a1.md`), a 1789 caía para 17% das rodadas. O termo de atrasos na FA (`grupos.md`, $K = 0{,}35$) devolve o elo francês: o Tesouro sem crédito deixa de pagar soldos, e o exército fica desleal.

# Fatia 4b

O rótulo do regime passa a sair dos 9 eixos. Tudo que não cita o doc é **design (Politia)**. Código em `src/engine/systems/regime.ts` e `policy.ts`.

## Do eixo ao rótulo (`regimeLabel`, a primeira regra que vale)

1. Sem soberania: mantém o rótulo.
2. Janela revolucionária aberta: República Revolucionária.
3. Democracia (Pol ≥ 0,50 e Lib ≥ 0,40): Her > 0,5 → Monarquia Constitucional; Leg > 0,5 → Democracia Parlamentar; senão República Presidencial.
4. Já é Império Bonapartista, com Pers ≥ 0,55 e Pol < 0,45: mantém. Vem antes da regra militar, porque o golpe bonapartista soma 0,30 a Mil.
5. Mil > 0,8 → Ditadura Militar; Cler > 0,75 → Teocracia; Part > 0,8 → Estado de Partido Único.
6. Her > 0,5: Leg ≥ 0,45 → Monarquia Limitada; senão mantém Império Patrimonial ou Absoluta Mercantil; senão Monarquia Absoluta.
7. Já é Monarquia Eletiva, com Olig ≥ 0,60: mantém.
8. Pol entre 0,2 e 0,5 com Pers ≥ 0,45 → Autocracia Eleitoral.
9. Pers ≥ 0,6 → Ditadura Personalista.
10. Olig ≥ 0,75 → República Oligárquica.
11. Leg ≥ 0,35 → República Censitária.
12. Pol ≥ 0,2 → Autocracia Eleitoral; senão Ditadura Personalista.

O título do governante sai do rótulo por tabela. Desde a 4c, o Estado de Partido Único leninista tem um "Secretário-Geral". A outra exceção é "Imperador": Império Patrimonial, Bonapartista, império colonial com Lib < 0,35, ou população de 30 milhões ou mais com minorias em 30% ou mais. São 25% a 55% dos reis hereditários de 1771.

**A Monarquia Constitucional troca o primeiro-ministro, não o rei.** Quando uma coroa entra ou sai dela, o governante muda.

## Índices

$$P_{\text{const}} = \text{clip}\big(0{,}35\min(1;\ \tfrac{w_{GC} + w_{IE}}{0{,}35}) + 0{,}25\,\overline{\text{EVI}} + 0{,}20\,\text{Lit} + 0{,}20\min(1;\ \tfrac{\text{svc}}{0{,}50}) + 0{,}12\min(1;\ \tfrac{S_{\text{lib}}}{0{,}30})\big)$$

O último termo é a difusão liberal (4c, `ideologias-a4.md`).

$$O_{\text{pol}} = \text{clip}\big(0{,}35\,\theta + 0{,}25\,\text{Pol} + 0{,}20\,\text{Urb} + 0{,}10\,\tfrac{\text{Era}}{2} + 0{,}10\,(1 - G_{\text{guild}})\,\mathbb{I}(\theta \ge 0{,}05)\big)$$

$$\text{ENPP} = 1{,}8 + 3{,}5(1 - CC) + 2{,}5\,\text{AffPol} + 2m, \quad s_1 = \text{clip}_{[15;\,55]}(58 - 6\,\text{ENPP}), \quad \text{ICN} = \text{ENPP}\,(100 - s_1)/10$$

## Decretos de regime

| Decreto | Trava | Efeito |
|---|---|---|
| Outorgar constituição | (Leg < 0,50 ou Lib < 0,40) e Pol < 0,90 | Lib +0,20; Leg +0,25; Pers −0,25; $Priv_{\text{est}}$ −0,40 (doc); censura até 50%; Ψ −0,20 |
| Ampliar o sufrágio | Leg ≥ 0,45, Pol < 0,90 e 15 anos desde o último | Pol +0,13 (doc: 0,08 a 0,15 a cada 15–25 anos); Lib +0,04; Olig −0,08; Ψ −0,10 |
| Tornar a coroa hereditária | Monarquia Eletiva | Her ≥ 0,75; Olig −0,15; legitimidade ≥ 0,85 |
| Preparar um sucessor | autocracia, líder com 40 anos ou mais | um quarto do risco de disputa na próxima sucessão |
| Purgar o círculo do poder | autocracia, Pers < 0,92 | Pers +0,15; Leg −0,08; $C_{\text{est}}$ −0,08 (piso de 0,20); integridade −0,05; confiança −0,04; fim do vácuo |

Levam 12 meses, menos a purga, que é imediata. Um decreto de regime já promulgado **caduca** se o regime muda e a trava deixa de valer antes do prazo: sem isso, uma república recém-criada receberia uma coroa hereditária.

## Vontade do governante

- **Bloqueado:** constituição, com Pers > 0,70, Ψ < 0,50, $P_{\text{const}}$ < 0,50, competência ≤ 0,30, formação ocidental ≤ 0,50 e serviço da dívida < 45%. Sufrágio, com Pers > 0,65, Ψ < 0,45 e formação ocidental ≤ 0,50.
- **Atrito:** constituição ou sufrágio, com Pers > 0,55, Ψ < 0,45, competência ≤ 0,30 e formação ocidental ≤ 0,50; consolidar a dívida, com Pers > 0,75, serviço < 30% e competência negativa; revogar a autonomia numa democracia sem guerra civil. O prazo e as perdas de lealdade crescem 50%, a confiança cai 0,04 e a integridade, 0,03.
- **Censura acima de 20% em democracia:** com Lib > 0,80, só pode baixar. Nas outras, cada subida custa confiança −0,02 e integridade −0,01.

## Quem pode vetar

A coalizão; a EA com Olig ≥ 0,65 (o GC na República Oligárquica); a IR com Cler ≥ 0,50; a FA com Mil ≥ 0,50; e, com Leg ≥ 0,50, o maior grupo fora da coalizão, exceto FA e BUR. Um grupo veta só se o decreto lhe custar 0,10 de lealdade ou mais e ela estiver abaixo de 0,45.

Na República Presidencial, o Congresso veta decretos políticos com ICN > 35 e lealdade média da coalizão abaixo de 0,50.

**Negociar** faz o decreto passar. Custa dívida de $\min(1;\ 0{,}4 + 0{,}25n + 0{,}01\,\text{ICN})$ p.p. do PIB (o ICN só entra na Presidencial), integridade $-0{,}02\,(0{,}5 + \text{AffPol})$ e 6 meses a mais. Opções de crise e o subsídio do pão passam por cima do veto.

A tela calcula veto e vontade pelas estimativas do governo (`observed.ts`), nunca pelos valores reais: sob censura, o aviso pode errar.

## Resultado no sim (100 anos)

| Medida | 1000+ × 100 | 5000+ × 50 | 9000+ × 50 |
|---|---|---|---|
| D1 1771/1800/1820/1850/1870 (%) | 100/93/97/96/95 | 100/98/98/96/100 | 100/98/96/98/96 |
| Rodadas com 1789 (máximo) | 67% (3) | 70% (2) | 66% (4) |
| Rodadas com onda revolucionária | 26% | 30% | 28% |
| Juntas militares | 98 | 58 | 67 |

Em 1870, a democracia está em 5 / 15 / 25% dos soberanos (p10 / mediana / p90, lote 1000+; faixa do D1: 8 a 30%). No lote de 20 sementes com 200 anos, o D1 de 1870 ficou em 100%.

Medidas depois da correção da troca de Peel na IA (`docs/fase4/b/plano-correcao2.md`). Antes dela, o D1 de 1850 e 1870 ficava em 87/83, 86/98 e 88/92%: a alfândega voltava ao alvo e a receita dos países ricos passava do teto.

# Fatia 4c

Quem chega ao poder traz uma ideologia (`ideologias-a4.md`). Os traços do governante não mudam com ela, nem os do general da 1789.

**A 1789 ficou mais rara.** A regra nova do imposto da terra (`fiscal-a1.md`) explica a maior parte da queda (sozinha, levava as rodadas de 100 anos de 70–72% para 36–50%): quem arrenda os impostos pode passar de 5% de terra, o Tesouro respira e a crise fiscal que abre a revolução ocorre menos. O resto vem da IA nova, e não foi medido regra por regra. Com menos revoluções, a onda de 1848 também cai, de 26–30% para 10–18% das rodadas.

| Medida | 0+ × 50 | 1000+ × 100 | 5000+ × 50 | 9000+ × 50 | 1000+ × 50, 50 anos | 2000+ × 20, 200 anos |
|---|---|---|---|---|---|---|
| D1 1771/1800/1820/1850/1870 (%) | 100/90/92/94/92 | 100/92/94/94/91 | 100/96/96/96/94 | 100/100/98/90/94 | — | 100/100/100/85/90 |
| Rodadas com 1789 (antes) | 44% | 38% (67%) | 34% (70%) | 38% (66%) | 38% (54%) | 25% |
| Cascata em que a IA abre a imprensa | 23% | 20% | 17% | 20% | 22% | 21% |
| Guerra civil negociada | 21% | 24% | 19% | 27% | 21% | 17% |
| Democracias derrubadas por autogolpe | 1 | 1 | 3 | 0 | 0 | 1 |

O mínimo de 1789 é 25% das rodadas. O lote de 200 anos fica no limite, com 5 de 20 rodadas: qualquer mudança que alivie o Tesouro precisa medir isso de novo.

**Medido de novo em 24/12/2026**, com o fim do arrendamento preso (`fiscal-a1.md`), que alivia o Tesouro: 32% das rodadas de 50 anos têm uma 1789 (204 sementes, 73000+ e 74000+), contra 40% antes (102 sementes, 69000+). A folga sobre o mínimo é de 7 pontos.
