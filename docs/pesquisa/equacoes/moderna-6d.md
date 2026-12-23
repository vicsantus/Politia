# Equações — Petróleo, modelos, eleições e sociedade moderna (Fase 6d)

Fontes: doc 4 (`choques-doc4.md`), doc 9 C3 (`mundo1950-c.md`), doc 2 (`politica-doc2.md`), doc 3 (`sociedade-doc3.md`) e doc 5 §2 e §4. Os docs dão a forma; o que não tem fonte é **design (Politia)**. Código: `economy/oil.ts`, `systems/energy.ts`, `systems/elections.ts`, `systems/modern.ts` e `content/crises.ts`.

Fora as eleições, nada disto age antes da Era 3 do mundo ($F \ge 3{,}1$), e o petróleo, antes de $F = 3{,}8$. O mapa e os países de 1771 são idênticos aos da 5c.

## Petróleo

**Jazidas.** 5 bacias sorteadas à parte (`seed` com sal próprio), de tamanho $0{,}25 + 0{,}75u^2$, com queda gaussiana. Uma ou duas mandam no mercado.

**Renda**, em % do PIB. O volume tem teto suave de 26% do PIB com preço normal, e o preço vale por cima, até 60%:

$$R_i = \min\big(60;\ 26\,p\,(1 - e^{-r_i/26})\big), \qquad r_i = 1{,}2\%\cdot Dem(F)\cdot s_i\cdot \frac{PIB_{mundo}}{PIB_i}, \qquad Dem = \text{clip}\Big(\tfrac{F-3{,}8}{0{,}9}\Big)\,(1 - 0{,}6\,\text{clip}(F-6))$$

$p$ é o preço (1 = normal) e $s_i$ a fatia das jazidas. O Estado fica com 45%.

- **Maldição** (doc 4): a produtividade muda $0{,}5R\,(-14{,}34 + 15{,}40\,IQ)$ p.p. por ano por unidade de $R$. Equilíbrio em $IQ = 0{,}93$.
- **Doença Holandesa:** a fábrica perde até 1,2% ao ano com renda de 26% do PIB; subida de renda aprecia o câmbio real em 0,05.
- **Fundo soberano:** guarda 70% da parte do Estado, devolve 3% ao ano e corta a maldição e a Doença Holandesa para 40%. Gastar tira 12% ao ano.
- **Preço:** volta 30% do caminho por ano. Com $p \le 1{,}3$, corta-se a oferta com chance $1{,}2\% + 30\%\times$ fatia de produtores em guerra, mais 5% se um país tem 15% das jazidas. O preço sobe de 0,8 a 1,3.
- **Quem importa:** dependência $\text{clip}\frac{E-2{,}5}{1{,}5}\,(1 - R/3)^+\,(1 - Subst)$. O corte soma até 5 p.p. à inflação, tira demanda e abre a crise.

## Modelos de desenvolvimento (C3)

O rótulo **sai das leis**, como o do regime. Vale da Era 4 do mundo em diante, nesta ordem:

| Modelo | Condição |
|---|---|
| Planificado | planificação em vigor |
| Bem-estar | democracia com saúde + transferências + escola ≥ 12% do PIB |
| Desenvolvimentista exportador | disciplina ≥ 0,35 |
| Substituição de importações | alfândega ≥ 24% |
| Exportador primário | indústria < 15%, ou renda do petróleo > 12% do PIB |
| De mercado | o resto |

$$Disc = \text{clip}\tfrac{Subs}{1{,}5}\;\text{clip}\tfrac{C_{est}-0{,}3}{0{,}25}\;\text{clip}(4\,Abertura), \qquad \Delta g_{ind} = 0{,}012\,Disc\,\min(1;\ 4\,Abert\,\theta) - 0{,}032\,(Tarifa - 0{,}25)^+(1 - Disc)$$

O segundo termo é 4 vezes o da fonte: com o original a tarifa de 40% custava 0,1% ao ano, e ninguém notaria.

## Eleições (doc 2)

Nas democracias e na autocracia eleitoral, a saída regular deixa de ser um sorteio por mês e passa ao dia da eleição. A duração média no cargo é a mesma da tabela A6.1.

| Regra | Mandato | Partidos efetivos | Polarização |
|---|---|---|---|
| Distrital, um turno | 54 meses | 2,6 | 0 |
| Distrital, dois turnos | 48 | 3,3 | −0,02 |
| Proporcional | 36 | 5,0 | −0,05 |

$$P(\text{perder}) = \text{clip}_{[0{,}05;\ 0{,}95]}\big(reg \cdot anos \cdot H\big), \quad H = \text{clip}_{[0{,}4;\ 1{,}9]}\big(1 + 3(u-8\%)^+ + 3(\bar\pi-5\%)^+ - 5\hat y - 1{,}2(\overline{Leal}-0{,}6)\big)$$

Mais partidos aumentam o índice de conflito com o Congresso. Derrotado, da Era 3 em diante, com polarização acima de 0,42, o governo pode não aceitar: 15% + 60% × personalismo acima de 0,4 + 50% × integridade abaixo de 0,6.

## Sociedade

- **Moradia:** $+M(6{,}4\,\Delta Urb^+ + 8{,}8\,Imig^+ + 0{,}02\,Cred) - 0{,}014(1 + Obras/1{,}5) - 0{,}025H$. Acima de 0,6 tira filhos; acima de 0,75 vira crise.
- **Fecundidade:** abaixo de 2, a meta desce cada vez menos, até 1,15. Com 5 anos abaixo de 1,65, perde mais 0,15 (armadilha).
- **Idosos:** acima de 20% do povo, a mesma lei de aposentadoria custa 1,2% a mais por ponto.
- **Eleitor mediano:** média das coortes pelo comparecimento 0,55 / 0,70 / 0,82 / 0,88.
- **Nativismo:** anda 20% ao ano rumo a $0{,}12 + 14\,Imig^+(1 + 0{,}5Net) + 0{,}3(0{,}6 - EVI)^+ + 0{,}8(u - 6\%)^+$.
- **Internet:** da Era 5 do mundo, pela renda. Soma $0{,}22\,Net\,(1 - Conf)$ à polarização; o nativismo soma $0{,}25\,(Nat - 0{,}15)^+$.
- **Populismo:** −0,65% de produtividade por ano de governo, por até 15 anos.

**Famílias políticas no mundo moderno.** Com capacidade administrativa alta, a viabilidade do nacionalismo travava em 0,99, e só ele e o liberalismo chegavam a disputar o poder. Agora ele perde até 60% em paz e sem nativismo; a social-democracia, o neoliberalismo e o populismo ficam viáveis com valores da época; e uma família entra na disputa com 10% de força, e não 15%. Tudo na medida de $M$, zero antes da Era 3 do mundo.

## Crises

11 novas, todas com três saídas livres:

| Crise | Gatilho (janeiro, salvo o choque e a eleição) | Fonte |
|---|---|---|
| Choque do petróleo | corte de oferta com dependência > 0,35 | doc 5, nº 7 |
| Cadeia cortada | parceiro em guerra com 7% do PIB em comércio, Era 4 | nº 9 |
| Impasse com o Congresso | conflito > 30 com dívida > 80% ou Ψ > 0,35; 8% | nº 14 |
| Eleição contestada | derrota nas urnas (acima) | nº 15 |
| Greve geral | trabalhadores < 0,68, com desemprego, inflação ou salário parado; 12% + sindicatos | nº 17 |
| Pandemia | 1,6% ao ano no mundo inteiro, gravidade $0{,}25 + 0{,}75u^2$ | nº 19 |
| Crise da moradia | aperto > 0,75; 15% | nº 20, doc 3 |
| Guerra diversionária | autocracia com Ψ > 0,5 e um alvo ao alcance; 10% | nº 25 |
| Catástrofe | $0{,}4\%\,(F-3)(0{,}6 + Urb)$ | nº 26 |
| Inverno demográfico | 5 anos abaixo de 1,65 e idosos > 27% | doc 3 |
| Previdência travada | idosos > 24%, dívida > 85%, transferências ≥ 7% | doc 3 |

Os outros 17 arquétipos do doc 5 já existiam: calote e hiperinflação, bancos, balanços, parada súbita, estagflação, maldição dos recursos (contínua), guerra comercial, safra, revolta fiscal, escândalo, separatismo, motim, refugiados, golpe, guerra civil, operação secreta. As outras quatro cadeias do doc 3 ficaram em crises que já havia: diplomados em `youthRevolt`, escândalo viral na polarização da internet, metrópole de consumo em `housingCrisis` e lugares politizados em `refugeeWave`.

**Policrise** (doc 5 §4): três crises em 24 meses, da Era 3 em diante, acendem um aviso, e cada crise a mais soma 0,03 a Ψ.

## Legado

Cinco marcos do país do jogador, sem efeito no mundo: primeira nação industrial, fim da escravidão, 20 anos de hegemonia sem declínio, 80 anos seguidos de democracia, e sobreviver a uma policrise.

## IA (regra 26)

Guarda o petróleo com chance de $50\%\,(IQ - 0{,}55)$ por ano; o populista e o endividado gastam o fundo. O desenvolvimentista subsidia a fábrica que exporta. Nacionalistas, socialistas e populistas até a Era 3 sobem a alfândega a 28% entre a conferência e $F = 5{,}3$. Uma democracia troca a regra do voto com 1,2% ao ano. Um produtor com 15% das jazidas embarga 5% dos anos calmos.
