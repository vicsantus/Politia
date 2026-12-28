# Equações — instrumentos fiscais e desbloqueio da Era 0 (A1, Anexo 1)

Transcrito dos PNGs do doc 9 (§A1, Anexo 1) e conferido contra o texto em volta. Imagens em `docs/game-politica/media/doc9/`. Onde o doc não dá número, a linha diz **design (Politia)**.

## Símbolos

| Imagem | LaTeX | Significado |
|---|---|---|
| image3 | $K_{\text{cad}}$ | Estoque cadastral, 0–1 |
| image88 | $B_{\text{fin}}$ | Profundidade bancária, 0–1 |
| image178 | $F_{\text{lab}}$ | Formalização laboral, 0–1 |
| image40 | $L_{\text{adm}}$ | Legibilidade administrativa, 0–1 |
| image180 | $C_{\text{est}}$ | Capacidade estatal (doc 2) |
| image187 | $Lit$ | Alfabetização adulta |
| image56 | $I_{\text{cad}}$ | Investimento administrativo em cadastro (fração do PIB) |
| image89 | $\tau_{k,t}$ | Alíquota do instrumento $k$ |
| image28 / image96 | $\chi_k$ / $\chi_k^{\max}$ | Vazamento fiscal / vazamento máximo |
| image117 | $\gamma_k \in [0{,}8;\ 2{,}0]$ | Curvatura informacional |
| image382 / image12 | $U_k$ / $U_k >$ … | Prontidão do instrumento (limiar cortado) |
| image17 | $E_{\text{Perez}} >$ … | Era mínima (limiar cortado; vem da coluna "Era Perez Mín.") |

## Equações

Legibilidade administrativa (image60):

$$L_{\text{adm},t} = 0{,}40\,C_{\text{est},t} + 0{,}35\,K_{\text{cad},t} + 0{,}25\,Lit_t$$

Receita efetiva por instrumento (image73):

$$R^{\text{efetiva}}_{k,t} = \tau_{k,t}\cdot \text{Base}_{k,t}\cdot\big(1 - \chi_k^{\max}(1 - L_{\text{adm},t})^{\gamma_k}\big)\cdot \mathbb{I}(U_{k,t} \ge 1)$$

Cadastro (image81):

$$K_{\text{cad},t+1} = \text{clip}_{[0,1]}\big(K_{\text{cad},t} + \eta_{\text{cad}}\,I_{\text{cad},t}\,C_{\text{est},t}\,(0{,}5 + 0{,}5\,Lit_t) - \delta_{\text{cad}}\,K_{\text{cad},t}\big)$$

com $\eta_{\text{cad}} = 2{,}5$ (image121) e $\delta_{\text{cad}} = 0{,}005$/ano (image122).

**Contradição no doc.** O texto diz que esses valores reproduzem os 20–40 anos de um cadastro parcelar nacional. Com $I_{\text{cad}}$ em fração do PIB (0,3%–0,8%), $\eta = 2{,}5$ dá ~0,004/ano, ou seja ~250 anos. **Design (Politia):** $\eta_{\text{cad}} = 25$. Com 0,5% do PIB, $C_{\text{est}} = 0{,}45$ e $Lit = 0{,}3$, o cadastro sobe ~0,036/ano e vai de 0,3 a 0,9 em ~20 anos.

## Instrumentos da Era 0

Os limiares dos pré-requisitos estão **cortados nas próprias imagens**: image92 mostra só "$C_{\text{est}} >$", image98 "$B_{\text{fin}} >$", image141 "$K_{\text{cad}} >$", image84 "$Lit >$", image223 "$F_{\text{lab}} >$", image312 "$G_{\text{guild}} >$", image340 "$Merc >$", image316 "$R_{\text{fx}} >$". Os números abaixo são design.

| Instrumento | $\chi^{\max}$ (doc) | $\gamma$ (design) | Base (design) | Pré-requisito (design onde cortado) |
|---|---|---|---|---|
| Imposto sobre a terra | 0,55 | 1,5 | $Y_{\text{agr}}\,(1 - 0{,}6\,Priv_{\text{est}})$ | $C_{\text{est}} > 0{,}15$; alíquota > 5% exige $K_{\text{cad}} > 0{,}40$ |
| Dízimo | 0,30 | 1,0 | $Y_{\text{agr}}$ | $Cler \ge 0{,}25$ (doc) |
| Alfândega | 0,25 | 0,8 | $\text{open}\cdot Y\cdot(1 + 0{,}5\,Merc)$ | $C_{\text{est}} > 0{,}15$ e litoral ou fronteira terrestre |
| Excise | 0,35 | 1,2 | $\text{urb}\cdot s_C\cdot Y$ | $C_{\text{est}} > 0{,}15$, urbanização ≥ 10% (doc), $L_{\text{adm}} \ge 0{,}35$ (burocracia assalariada) |
| IR cedular (3c) | 0,65 | 1,8 | $(Y_{\text{ind}} + Y_{\text{merc}} + 0{,}5\,Y_{\text{man}})/Y^*$ | Era 1, $C_{\text{est}} > 0{,}45$, alfabetização > 30%; teto de 15% |
| Dívida consolidada | — | — | — | $B_{\text{fin}} > 0{,}30$, $C_{\text{est}} > 0{,}15$, ≥ 10 anos sem calote (doc) |
| Banco central | — | — | — | $B_{\text{fin}} > 0{,}40$, $C_{\text{est}} > 0{,}15$, dívida consolidada |
| Abolir / proteger guildas | — | — | — | $G_{\text{guild}} > 0$ / $G_{\text{guild}} < 1$ |
| Atos de Navegação / companhia | — | — | — | Capital no litoral e $Merc < 1$ |
| Cadastro ($I_{\text{cad}}$) | — | — | — | $C_{\text{est}} > 0{,}15$ |
| Canais, estradas e prospecção (3a, `industria-b2.md`) | — | — | — | $C_{\text{est}} > 0{,}15$ |
| Escolas (3b, `sociedade-3b.md`) | — | — | — | $C_{\text{est}} > 0{,}15$ |
| Autonomia regional (3b) | — | — | reduz a base da terra em $0{,}25\,m$, com $m$ = fatia das minorias | $m \ge 10\%$ |
| Emprestador de última instância (3c) | — | — | — | Era 2, banco central, $B_{\text{fin}} > 0{,}50$ |
| Adotar o Padrão-Ouro (3c) | — | — | alfândega × 1,18 | Era 1, banco central, reservas ≥ 8% do PIB, ≥ 10 anos sem calote |
| Suspender o Padrão-Ouro (3c) | — | — | — | estar no Padrão-Ouro |
| Abolir o arrendamento fiscal (4a, `instituicoes-4a.md`) | −0,12 na terra e na excise | — | — | arrendamento em vigor, e $C_{\text{est}} > 0{,}25$ com $K_{\text{cad}} > 0{,}25$, ou $K_{\text{cad}} > 0{,}40$ |
| Tributar nobreza e clero | — | — | — | $Priv_{\text{est}} > 0$ |
| Subsídio do pão | — | — | — | nenhum (A3, alavanca sem linha no Anexo 1) |

- **Integridade (4a):** o vazamento de todos os tributos muda com a integridade do governo, em torno da de partida, e o arrendamento fiscal soma 0,12 na terra e na excise. Ela também move $r_{\text{sov}}$ e a eficiência do gasto em cadastro (`instituicoes-4a.md`).
- **Terra acima de 5% (4c).** Exige cadastro > 0,40 **ou** arrendamento fiscal em vigor: o arrendatário conhece a terra que o Estado não conhece. Abolir o arrendamento com cadastro até 0,40 corta a alíquota para 5%. Os países nascem com o teto de quem não tem cadastro: com a terra livre já em 1771, a lealdade da EA dos Continentais caía de 0,64 para 0,36.
- **Ritmo da abolição (4c).** Com a IA da regra 11 (`ia-minima.md`), o arrendamento está em 51 a 56% dos soberanos no fim de 1772 (era 41%) e em 12 a 16% em 1870 (era 14%). O alvo de 15% falha só no lote 5000+ (16,2%): nele, 14% dos soberanos nascem com capacidade do Estado ≤ 0,25, abaixo da trava do decreto, e quase nenhum sai dali.
- **Ninguém mais fica preso (24/12/2026).** Com arrendatários a meta da capacidade para perto de 0,24, e a trava pedia 0,25. Agora cadastro > 0,40 também serve, o mesmo que cobra a terra acima de 5%. Com capacidade no piso e a burocracia sabotando, 1% do PIB em cadastro chega lá em menos de 20 anos. Em 102 sementes (73000 a 73101), o arrendamento está em 5,7% dos soberanos em 1800, 0,05% em 1820 e nenhum de 1850 em diante, fora um ou outro ex-protetorado de meados do século XX, que guardou o arrendamento de quando perdeu a soberania. A IA só abole com o cadastro pronto ou a terra até 5%.
- **Dívida de decreto (4a):** abolir o arrendamento e o pacote anticorrupção somam 2 p.p. do PIB à dívida quando entram em vigor (`DECREE_DEBT`).
- **Dízimo vai para a Igreja**, não para o Tesouro: design (Politia). Baixá-lo agrada C1/C2 e desagrada IR (2b).
- **Privilégio:** $0{,}6$ é a fração da terra nas mãos de EA e IR (design). "Tributar nobreza e clero" reduz $Priv_{\text{est}}$ em 0,40, como a Carta outorgada da B3.
- **Atos de Navegação:** $Merc$ +0,30 e $Comp_{\text{priv}}$ +0,20 (design; B1 dá +1%–2% do PIB em alfândega).
- **Guildas:** abolir dá $G_{\text{guild}}$ −0,50 (doc B1); proteger dá +0,20 (design).
- **Consolidar dívida:** Leg +0,20 (doc B1: ConfLeg +0,20).
- **Banco central:** $B_{\text{fin}}$ +0,10 (design).
- **IR cedular:** o único tributo que baixa o Gini (`classes-a3.md`). Pesa na lealdade do GC (`grupos.md`).
- **Padrão-Ouro:** $r_{\text{sov}}$ −1,5 p.p. (doc A2: −100 a −250 pontos-base). Suspender custa $\Phi_{\text{cred}}$ −0,10 (design).

## Gatilhos do A1 (para a 2b)

| Evento | Condição | Imagem |
|---|---|---|
| Revolta fiscal | receita/PIB sobe > 2,5 p.p. em 2 anos com $L_{\text{adm}} < 0{,}40$ e sem consentimento legislativo | image320 |
| Queda de credibilidade | calote externo derruba o acesso a crédito em 50% por 8–15 anos | texto |

### Crédito racionado (2b)

O calote de um soberano raciona o crédito por **10 anos** (meio da faixa de 8–15 do texto; mesma janela da trava do calote e da consolidação). Enquanto durar:

- só **50% do déficit** do trimestre vira dívida (e entra na média do cupom). Em superávit, 100% abate a dívida;
- a outra metade são **atrasos**: soldos e fornecedores não pagos, que não viram dívida. Eles são derivados ($0{,}5\cdot\text{déficit}$) e não ficam no estado;
- os atrasos derrubam a meta da FA (`grupos.md`), e a IA não sobe o exército (`ia-minima.md`).

Sem dinheiro (fases 3 e 4 da transição, `transicao-8a.md`), não há déficit, dívida nova nem atraso: o prazo segue contando e só vale se o dinheiro voltar.

Sem isso, impérios continentais e reinos agrários caíam numa armadilha: terra travada em 5% sem cadastro, excise travada, exército no piso e $r_{\text{sov}}$ de ~12,5% depois do calote. O déficit era só de juros, a dívida virava bola de neve e a crise fiscal da Coroa reabria a cada fim de cooldown (3,5 por soberano em 50 anos; um país chegava a 30).

- shortcut: dependências e fronteiras seguem com o calote automático, sem racionamento. Na guerra de independência ele espera a paz.
- O Tesouro da metrópole ganhou duas linhas na 5c: o tributo das colônias e a defesa e administração do império (`colonias-b4.md`).
- shortcut: sob racionamento, cadastro e subsídio do pão entregam 100% do efeito, e a BUR não sente os atrasos além do termo de 2 anos pós-calote. Validado na 2c: não é exploit. Um jogador com cadastro e pão sempre no máximo, dando calote sempre que pode, tem 9,7 crises fiscais em 50 anos (a IA tem 1,5) e sofre a 1789 em 20% das partidas.

### Caixa do Tesouro (3c, design)

O superávit abate a dívida e depois enche o caixa, até 20% do PIB. O que passa disso no fechamento volta ao setor privado. O déficit, e a dívida que uma crise cria, gastam o caixa antes de virar dívida (`adjustDebt`). Colônias e fronteiras não têm caixa. Na 3c, a mediana dos soberanos chegava a 1870 com o caixa cheio, porque não havia guerra onde gastá-lo.

### Contrabando (2c, design)

Subir a alfândega não tinha custo: a 40%, o jogador arrecadava 11,2% do PIB contra 7,6% da IA, com menos crises fiscais (0,31 contra 1,54). Irritar o GC não resolvia. Agora a base da alfândega encolhe quando a alíquota $\tau$ passa da inicial $\tau_0$ e cresce quando ela cai:

$$\text{Base}_{\text{alf}} = \text{open}\cdot(1 + 0{,}5\,Merc)\cdot\frac{1 - \tau/80}{1 - \tau_0/80}$$

- Em $\tau_0$ o fator é 1, então o gerador e os saves antigos não mudam.
- A receita máxima fica em $\tau = 40\%$, o teto da alavanca.
- Origem: o doc 9 (B1) cita retaliação e insumos mais caros como efeito de 2ª ordem das tarifas, sem número. A retaliação veio com a diplomacia da 5a.

| Força (sim, 50 sementes) | Crise fiscal | 1789 | Jogador a 40%: receita / crise fiscal |
|---|---|---|---|
| Sem contrabando | 1,47 | 28% | 11,2 / 0,31 |
| 100 | 1,42 | 38% | 9,2 / 0,58 |
| **80** | **1,47** | **32%** | **8,6 / 0,91** |
| 70 | 1,64 (fora do alvo) | 42% | 8,2 / 1,18 |

A 40% ainda sobra uma vantagem de 14% de receita sobre a IA. Duas mudanças acompanham o contrabando: a IA escolhe o tributo pela receita marginal (`ia-minima.md`), e o serviço inicial da dívida cai de 45% para 40% da receita. Sem elas, a crise fiscal subia para 2,2 por soberano (medido com força 100).

## Gastos (design, Politia)

| Item | Valor |
|---|---|
| Corte e administração | 1,5% do PIB (Cidade-Estado 1,0%) |
| Exército | alavanca −/+; nasce no que sobra da receita após corte, serviço da dívida e cadastro, limitado às faixas do arquétipo |
| Serviço da dívida | $i_{\text{eff}} \cdot d$ (ver `economia-era0.md`) |
| Canais, estradas e prospecção (3a) | alavanca de 0 a 3% do PIB, nasce em 0 (ver `industria-b2.md`) |
| Escolas (3b) | alavanca de 0 a 2% do PIB, nasce em 0 (ver `sociedade-3b.md`) |
| Subsídio do pão | $\text{urb}\cdot s_C\cdot Y\cdot(0{,}05 + \max(0, 1 - h))$ |
| Guerra civil (4a) | 1,5% do PIB enquanto durar (ver `crises-era0.md`) |

A receita-alvo do gerador por arquétipo é design: Marítimo 10–13%, Cidade-Estado 10–14%, Continental 6–9%, Agrário 5–8%, Colônia 3–5% e Fronteira 0%. Âncora: Tabela D1.1, avançados 1771 = 8–12% [6–15%]. Países endividados nascem com receita maior: alvo $= \max(\text{faixa},\ \min(14\%,\ \text{serviço}/0{,}5))$. Se nem assim o serviço couber, a dívida inicial é cortada até o serviço ficar ≤ 50% da receita-alvo, abaixo do calote automático (60%). Na 2b, depois de escalar as alíquotas, a dívida é cortada de novo até o serviço ficar ≤ 40% da receita **real** (45% na 2b): os tetos (terra a 5% sem cadastro, excise travada) deixavam países nascendo com serviço de 80–100% e crise fiscal no primeiro mês. As Fronteiras não têm Tesouro nem gasto de corte.

Tributo travado (`available` falso) nasce com alíquota **0**, em `policy.rates` e em `policy.target`. Antes ele nascia com a alíquota do arquétipo escalada: não arrecadava (`revenueOf` devolve 0), mas pesava na meta dos grupos (78% dos soberanos nasciam com o SIN sabotando por uma excise que não era cobrada) e, ao destravar, a receita saltava de 0 para a alíquota cheia. Hoje o tributo destrava em 0 e só sobe pela correção fiscal (IA) ou pelo jogador. shortcut: saves migrados da v3 mantêm as alíquotas antigas; os grupos leem só a alíquota efetiva (`grupos.md`).
