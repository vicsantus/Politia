<!-- Gerado por tools/convert-docs.mjs a partir de "9- Simulador Político_ Especificação Histórica.docx". Não editar à mão. -->
<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\dots" no fim: cortada no original. [123] é citação. -->

# Documento 9: Especificação Técnica de Profundidade Histórica e Cenários Procedurais (1771 e 1950)

Esta especificação técnica define os subsistemas históricos, institucionais, econômicos, militares e de liderança necessários para que o motor em TypeScript execute dois pontos de partida procedurais — 1771 (véspera da Revolução Industrial) e 1950 (ordem bipolar de Bretton Woods e descolonização) — com progressão contínua até o presente e além, sem roteiros cronológicos fixos. O documento estende e conecta, sem duplicar, a macroeconomia estoque-fluxo moderna (Documento 1), os sistemas políticos baseados no V-Dem e os 8 grupos de interesse (Documento 2), a demografia em coortes (Documento 3), a geopolítica procedural (Documento 4), as 6 eras tecnológicas de Perez e o índice $\Psi$ de Turchin (Documento 5), os ciclos de hegemonia de Arrighi (Documento 6), o Estado mínimo (Documento 7) e a transição socialista-comunista (Documento 8). O princípio arquitetural central é o desbloqueio institucional endógeno: nenhum tributo, banco central, ideologia ou doutrina militar surge por data fixa do calendário, mas sim quando combinações quantificáveis de capacidade estatal, cadastro, alfabetização, urbanização, estrutura ocupacional e difusão internacional cruzam limiares definidos.

Para garantir rigor na calibração e manutenção transparente do motor, todos os dados empíricos reportam sua safra explícita — incluindo a Maddison Project Database 2023 (dólares internacionais constantes de 2011)[1], a revisão de junho de 2025 das linhas de pobreza do Banco Mundial (PPC de 2021)[3], o World Population Prospects 2024 da ONU[5], o V-Dem (séries históricas e relatórios de 2025–2026)[7] e as bases Archigos, Correlates of War e Reinhart–Rogoff[10]. Todos os pesos, velocidades de ajuste, janelas de atraso e limiares de jogabilidade propostos sem série histórica direta estão marcados com (design). Onde não há dado empírico primário disponível para uma taxa ou cronologia específica (como datas de adoção do salário mínimo no século XIX ou padrões modernos de Basileia), a lacuna é declarada explicitamente e suprida por parâmetros calibrados para consistência sistêmica.

A execução no motor obedece estritamente à cadência do jogo: tick mensal para eventos políticos, mobilização militar, desgaste bélico, crises cambiais, eleições e mortalidade de líderes; tick trimestral para agregados macroeconômicos, inflação, juros, dívida, câmbio e adoção tecnológica; e tick anual para demografia em coortes, transição de 4 classes por cadeia de Markov, atualização cadastral, difusão ideológica e testes automatizados de validação histórica.

## Parte A — Fundamentos Comuns aos Dois Cenários

### A1. Calendário de Instrumentos de Política e Desbloqueio Institucional

No simulador, as 19 alavancas modernas do Documento 1 e os instrumentos históricos pré-industriais coexistem em um único grafo de disponibilidade (PolicyUnlockGraph). Empiricamente, a viabilidade de tributos e instituições financeiras dependeu da infraestrutura informacional do Estado, não apenas do século: a Suécia manteve cadastro cartográfico integral desde 1628 e a França concluiu o cadastro parcelar napoleônico entre 1807 e 1846, enquanto o Império Otomano retrocedeu do cadastro narrativo para o arrendamento fiscal (tax farming) por volta de 1600, retomando o registro fundiário apenas em 1858[13]. Da mesma forma, o imposto de renda moderno exigiu trabalho assalariado formal, contabilidade auditável e pacto fiscal com empregadores — surgindo como tributo de guerra na Grã-Bretanha em 1799, em caráter permanente em 1842 e na Prússia em 1891 com obrigação legal de abertura contábil[17] —, ao passo que o IVA moderno (França, 1954; 27 de 122 países amostrados em 1981 e 95 de 122 em 2008, superando 140 países no total) demanda cadastro formal de empresas acima do limiar de isenção[21].

#### Tabela de Variáveis (Subsistema A1)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Estoque Cadastral | $K_{cad}$ | Estoque | 0–1 | índice | Precisão fundiária e fiscal (0 = sem cadastro; 0,25–0,50 = narrativo; 0,75–1,0 = cartográfico/digital), baseado na métrica de D'Arcy e Nistotskaya[13]. |
| Profundidade Bancária | $B_{fin}$ | Estoque | 0–1 | índice | Penetração de depósitos, câmaras de compensação e crédito formal sobre o PIB; condiciona banco central, dívida consolidada e papel-moeda (design). |
| Formalização Laboral | $F_{lab}$ | Latente | 0–1 | fração | Proporção da força de trabalho em emprego assalariado urbano/industrial registrável; condiciona IR, seguro social e salário mínimo[18]. |
| Legibilidade Administrativa | $L_{adm}$ | Latente | 0–1 | índice | Composto de capacidade estatal ($C_{est}$, Doc. 2), alfabetização adulta ($Lit$) e $K_{cad}$; determina eficiência de arrecadação e evasão (design). |
| Prontidão de Instrumento $k$ | $U_k$ | Latente | 0–1 | índice | Grau de maturação institucional para destravar a alavanca $k$; desbloqueia quando $U_k>\dots$ e a era tecnológica $E_{Perez}>\dots$ (design). |
| Vazamento Fiscal do Instrumento | $\chi_k$ | Fluxo | 0–0,65 | fração | Perda de arrecadação por evasão, intermediários (tax farmers) e custo administrativo; cai com $L_{adm}$ (âncora otomana: apenas 25%–46% chegava ao Tesouro central, ou 54%–75% de vazamento[24]). |

#### Equações e Pré-Requisitos por Instrumento

A legibilidade administrativa e a receita efetiva de cada tributo $k$ são atualizadas anualmente, com o cadastro evoluindo sob investimento administrativo $I_{cad}$ (fração do PIB) e depreciando-se quando subfinanciado ou substituído por arrendamento fiscal:

$L_{adm,t}=0,40\,C_{est,t}+0,35\,K_{cad,t}+0,25\,Lit_t$

$R^{efetiva}_{k,t}=\tau_{k,t}\cdot Base_{k,t}\cdot(1-\chi^{max}_k(1-L_{adm,t})^{\gamma_k})\cdot\mathbb I(U_{k,t}\ge1)$

$K_{cad,t+1}=\mathrm{clip}_{[0,1]}(K_{cad,t}+\eta_{cad}I_{cad,t}C_{est,t}(0,5+0,5\,Lit_t)-\delta_{cad}K_{cad,t})$

Na equação de arrecadação, $\tau_{k,t}$ é a alíquota escolhida, $\chi^{max}_k$ é o vazamento máximo sob baixa capacidade e $\gamma_k\in[0,8;\,2,0]$ controla a curvatura informacional (design). Com $\eta_{cad}=2,5$ e $\delta_{cad}=0,005$/ano (design), a trajetória reproduz o horizonte de 20–40 anos de um cadastro parcelar nacional como o francês (1807–1846)[15]; cadastros apenas narrativos apresentam legibilidade cerca de 40% inferior à de cadastros cartográficos[23].

| Instrumento / Alavanca | Âncora Histórica Empírica (Origem / Difusão) | Era Perez Mín. (Doc. 5) | Pré-Requisitos Institucionais para Viabilidade (design) | Evasão Máx. χkmax⁡\chi_k^{\max}χkmax​ (design) |
| --- | --- | --- | --- | --- |
| Tributo Fundiário / Capitação | Universal pré-1771; land tax inglesa, tributação fundiária continental, hut tax colonial[25]. | Era 0 (1771) | $C_{est}>\dots$; para alíquota > 5% sem arrendamento exige $K_{cad}>\dots$. | 0,55 |
| Dízimo / Tributação Confessional | Antigo Regime (Clero/Primeiro Estado); abolido gradualmente na secularização[27]. | Era 0 (1771) | Tutela clerical ≥ 0,25 ou Igreja estabelecida. | 0,30 |
| Alfândega (Tarifas Externas) | Principal base pré-industrial; bens comerciados geraram > 40%–50% dos tributos indiretos britânicos por volta de 1800[29]. | Era 0 (1771) | $C_{est}>\dots$ + acesso a portos/postos de fronteira. | 0,25 |
| Excise (Consumo Específico) | Grã-Bretanha (1643–1783, pilar do Estado fiscal-militar de Brewer, cobrindo bens domésticos e importados)[25]. | Era 0 (1771) | $C_{est}>\dots$, urbanização ≥ 10%, burocracia fiscal assalariada. | 0,35 |
| Dívida Pública Consolidada | Anuidades holandesas (séc. XVII) e Consols britânicos (1751, cupom de 3,5% convertido a 3% em 1757)[32]. | Era 0 (1771) | $B_{fin}>\dots$, $C_{est}>\dots$, mercado secundário e ≥ 10 anos sem calote. | — |
| Banco Central (Emissor) | Riksbank (1668; origem em 1664), Bank of England (1694), Banco de Assinação russo (1769), Banco da Espanha (1782), Banco da França (era napoleônica); 18 BCs em 1900, 59 em 1950, 180 em 2010[34]. | Era 0 (1771) | $B_{fin}>\dots$, $C_{est}>\dots$. Função LOLR moderna (Bagehot 1873) exige $B_{fin}>\dots$ e câmara de compensação[38]. | — |
| Imposto de Renda (IR) | GB guerra 1799, permanente 1842; Áustria-Hungria 1849, Itália 1864, Japão 1887, Prússia e Nova Zelândia 1891[17]. | Era 1 (1771–1829) | Versão cedular/guerra: $C_{est}>\dots$, $Lit>\dots$. Versão sintética progressiva: $C_{est}>\dots$, $F_{lab}>\dots$, $Lit>\dots$. | 0,65 |
| Papel-Moeda Fiduciário (Inconversível) | Emissões emergenciais de guerra e bancos estatais (ex.: Banco de Assinação russo, 1769); suspensão do ouro em 1914 e 1931; inconversibilidade plena pós-1971[36]. | Era 1 (emergência) / Era 4 (normal) | Banco Central ativo + $C_{est}>\dots$; sem âncora fiscal ou credibilidade, dispara inflação (A2). | — |
| Seguro Social Contributivo | Legislação social de Bismarck na década de 1880 (Alemanha: doença, acidentes, velhice e invalidez); expansão universal pós-1940[44]. | Era 3 (1875–1908) | $C_{est}>\dots$, $F_{lab}>\dots$, $Lit>\dots$, cadastro patronal de folha[18]. | 0,40 |
| Salário Mínimo Estatutário | Lacuna empírica: sem série primária de datas do século XIX nos registros consultados; consolidado nos anos 1930–1950 (p. ex., políticas de recuperação e pacto pós-guerra)[46]. | Era 3–4 (pós-1890, design) | $F_{lab}>\dots$, $C_{est}>\dots$, inspetoria do trabalho ativa (abaixo disso atinge apenas o setor formal e amplia informalidade). | — |
| Regulação Bancária Prudencial | Bank Charter Act (1844, limite fiduciário de £14 milhões)[38]; Glass-Steagall (1933, separação bancária)[48]; repressão financeira pós-1945 (Regulation Q)[49]; regras prudenciais modernas (sem série Basileia nos dados; parametrizado via design). | Era 2 (emissão) / Era 4 (sistêmica) | Banco Central com poder de supervisão + $B_{fin}>\dots$ + $C_{est}>\dots$. | — |
| IVA (Imposto sobre Valor Agregado) | França (1954); 27 de 122 países (1981) → 85 (2000) → 95 (2008), ultrapassando 140 países globalmente[22]. | Era 4 (pós-1950) | $C_{est}>\dots$, $K_{cad}\ge0,65$, $Lit>\dots$, registro formal de firmas acima do limiar de faturamento[21]. | 0,45 |
| Acesso a FMI e Banco Mundial | Acordos de Bretton Woods (jul. 1944; vigor dez. 1945, cotas iniciais de US$ 8,8 bi; Stand-By Arrangements)[50]. | Era 4 (pós-1945) | Arquitetura multilateral pós-guerra global ativa (C1) + adesão formal + subscrição de 25% da cota em ouro/divisas[51]. | — |

Atrasos em anos: Levantamento cadastral nacional: 10–30 anos (âncora francesa: 39 anos, 1807–1846[15]); construção de credibilidade soberana após reforma constitucional: 15–35 anos (Sussman e Yafeh evidenciam declínio gradual dos juros britânicos entre 1695 e meados do século XVIII, contestando a queda abrupta sugerida por North e Weingast[32]); maturação arrecadatória do IVA e IR após promulgação: 2–5 anos (design).

Gatilhos quantitativos de eventos: (1) Revolta Fiscal: dispara se a receita/PIB sobe > 2,5 p.p. em 2 anos com $L_{adm}<0,40$ e sem consentimento legislativo (resistência fiscal e hut tax rebellions[26]); (2) Catraca Fiscal de Guerra (Peacock–Wiseman): durante guerra com gasto militar > 15% do PIB, a resistência política à criação de IR ou excise cai 60% e o patamar pós-guerra retém 65% do aumento (design, ancorado em[55]); (3) Queda de Credibilidade Soberana: calote externo derruba o acesso a crédito externo em 50% por 8–15 anos (duração mediana histórica de calote externo: 8 anos; média: 15,1 anos[58]).

Alavancas do jogador (1ª e 2ª ordem):

- Investir em Cadastro Parcelar ($I_{cad}$) — 1ª ordem: drena 0,3%–0,8% do PIB/ano e reduz apoio da Elite Agrária e de arrendatários locais (design); 2ª ordem: eleva $K_{cad}$, viabiliza tributação fundiária direta e IVA futuro, reduz terras comunais e formaliza direitos de propriedade individuais (âncora francesa[15]).

- Abolir Arrendamento Fiscal (Tax Farming) e Criar Corpo de Excise — 1ª ordem: choque imediato de liquidez pela perda dos adiantamentos dos arrendatários e hostilidade da oligarquia; 2ª ordem: dobra a fração efetiva da arrecadação que chega ao Tesouro central em 5–10 anos (de ~33% para > 70%, ancorado na comparação otomano-europeia[24]).

- Instituir Imposto de Renda Progressivo — 1ª ordem: eleva a receita em +1,5 a +4,0% do PIB após maturação (design) e reduz apoio do Grande Capital; 2ª ordem: desloca a carga da terra para indústria e capital (na Prússia de 1891, 58% da renda tributável veio de comércio, indústria, mineração e capital, 22% de trabalho remunerado e 20% da terra[19]) e altera o equilíbrio eleitoral sob sistemas censitários.

- Implementar IVA — 1ª ordem: substitui tributos cumulativos e eleva a receita indireta em +2,0 a +3,5 p.p. do PIB (design, coerente com o aumento significativo de arrecadação indireta documentado por Keen e Lockwood 2010[59]); 2ª ordem: expande permanentemente o tamanho fiscal do Estado ("máquina de receita")[60], mas possui incidência regressiva sobre $C_1$ e $C_2$ se não compensada por transferências.

### A2. Regimes Monetários e Cambiais

O subsistema monetário-cambial opera sobre o Trilema Macroeconômico de Obstfeld, Shambaugh e Taylor: uma economia aberta só sustenta simultaneamente dois de três objetivos — estabilidade cambial ($E_{fix}$), livre mobilidade de capitais ($K_{open}$) e autonomia monetária ($M_{aut}$)[42]. A violação persistente dessa restrição acumula pressão especulativa e desencadeia crises cambiais, bancárias ou gêmeas (twin crises), cuja frequência empírica varia acentuadamente entre regimes históricos[63].

[Figura doc9/image355: Bretton Woods eliminou crises bancárias, mas dobrou crises cambiais frente ao padrão-ouro]

Os padrões empíricos acima estruturam os trade-offs do motor cambial. O Padrão-Ouro Clássico (1880–1913) ancorou expectativas com inflação próxima de zero (cerca de 0,7%/ano no período 1800–1913 contra ~5% em 1914–2009[10]) e estimulou o crescimento do comércio mundial em torno de 20% entre 1880 e 1910[65], mas eliminou a autonomia monetária e expôs as economias a ondas seculares de deflação (1880–1895) e inflação (1896–1914) ditadas pela oferta global de ouro[42]. Já Bretton Woods (1945–1971) combinou paridades ajustáveis com controles de capital e repressão financeira (tetos de juros como a Regulation Q e mercados cativos de títulos públicos), mantendo taxas de juros reais ex post negativas em cerca de metade dos anos entre 1945 e 1980 e reduzindo o fardo real da dívida pública de economias avançadas em 1% a 5% do PIB ao ano[49]. Contudo, essa arquitetura rompeu-se sob o Dilema de Triffin — quando os passivos externos oficiais em dólar excederam o lastro metálico do país-centro — agravado pela inflação doméstica americana e pela relutância dos países superavitários (como a Alemanha) em revalorizar suas moedas[42].

#### Tabela de Variáveis (Subsistema A2)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Regime Monetário Ativo | $M_{reg}$ | Estoque (enum) | {MET, BIM, GOLD, INTW, BW, FLOAT} | categoria | Define regras de paridade, lastro metálico, liquidez e transmissão internacional de juros. |
| Estoque de Reservas Metálicas/Divisas | $R_{fx}$ | Estoque | ≥ 0 | % do PIB | Ouro/prata (MET/BIM/GOLD) ou ouro + moeda de reserva (BW/FLOAT). |
| Razão Prata/Ouro Legal vs. Mercado | $\rho_{legal},\rho_{mkt}$ | Fluxo | 10–30 | razão | Em BIM (âncora: 15,5:1 na França de 1803[35]), divergência aciona Lei de Gresham. |
| Índice de Abertura Financeira | $K_{open}$ | Estoque | 0–1 | índice | 0 = controles estritos de capital (Bretton Woods); 1 = livre mobilidade (Padrão-Ouro / pós-1980). |
| Índice de Repressão Financeira | $FR$ | Estoque | 0–1 | índice | Tetos de juros + compulsórios + dívida cativa; reduz o juro real soberano[49]. |
| Pressão de Ataque Especulativo | $EMP$ | Fluxo | ≥ 0 | índice | Mede pressão no mercado cambial; ao superar o limiar rompe a âncora (design). |
| Credibilidade da Âncora | $\Theta_{mon}$ | Estoque | 0–1 | índice | Confiança na manutenção da paridade ou meta inflacionária; cai após desvalorizações ou aviltamento metálico (debasement). |

#### Regras de Operação, Ruptura e Efeitos Macroeconômicos por Regime

A taxa de juros doméstica $i_t$ e a pressão de ataque especulativo $EMP_t$ acoplam-se ao núcleo macroeconômico do Documento 1 sob a restrição do Trilema (atualização trimestral):

$i_t=\beta_{tri}(i^*_t+\sigma_{risco,t})+(1-\beta_{tri})i^{dom}_t-\phi_{FR}FR_t,\quad\beta_{tri}=\mathrm{clip}_{[0,1]}(E_{fix,t}\cdot K_{open,t})$

$EMP_t=0,45\max(0,Overval_t)+0,35\max\left(0,\frac{R_{min}-R_{fx,t}}{R_{min}}\right)+0,20\max(0,Def_{fisc,t}-0,05)\cdot(1+K_{open,t})$

Na equação de juros, $i^*_t$ é a taxa do hegemon (Documento 6), $i^{dom}_t$ é a taxa desejada pelo banco central doméstico, $E_{fix,t}\in\{0;\,0,5;\,1\}$ mede a rigidez cambial e $\phi_{FR}=0,035$ limita o alívio real máximo da repressão financeira em -3,5 p.p. (design, consistente com[67]). A persistência autorregressiva da inflação $\rho_\pi$ muda conforme o regime: sob âncora metálica (MET/BIM/GOLD), $\rho_\pi=0,15$ (comportamento próximo de ruído branco com reversão à média[43]); sob Bretton Woods (BW), $\rho_\pi=0,45$; sob câmbio fiduciário flutuante (FLOAT), $\rho_\pi=0,80$ (elevada persistência até a consolidação de metas de inflação independentes[72]) (design).

| Regime Monetário | Regras Operacionais no Motor | Condição de Ruptura (Endógena) | Efeitos sobre Inflação, Dívida e Crises |
| --- | --- | --- | --- |
| Metálico (MET) e Bimetálico (BIM) | Base monetária lastreada em prata/ouro ($M_0<\dots$); em BIM, cunhagem livre a $\rho_{legal}$ (âncora: 15,5:1[71]). Sem autonomia monetária ($M_{aut}=\dots$). | (1) Debasement: déficit bélico > 10% do PIB sem crédito induz redução do teor metálico[74]. (2) Lei de Gresham em BIM: se $ | \rho_{\text{mkt}} - \rho_{\text{legal}} |
| Padrão-Ouro Clássico (GOLD) | Paridade fixa em ouro + $K_{open}>\dots$ + regra de ajuste da taxa de redesconto (Bagehot em pânicos[38]). Bônus de +15% a +20% no comércio bilateral entre membros[65]. | Guerra sistêmica (déficit > 12% do PIB) ou corrida bancária-cambial com $R_{fx}<\dots$ da base monetária (ou $EMP_t>\dots$) força suspensão da conversibilidade[43]. | Inflação média próxima de zero (~0,7%/ano no longo séc. XIX) com baixa persistência[10]; maior volatilidade do PIB real sob choques externos[68]; incidência anual base: 2,30% bancária, 1,23% cambial, 1,38% gêmea[64]. |
| Entreguerras (INTW) | Padrão ouro-divisas assimétrico ou flutuação suja com restrições comerciais e desvalorizações competitivas (beggar-thy-neighbor)[51]. | Deflação competitiva de credores + queda de reservas ($R_{fx}<\dots$ meses de importações) causa abandono em cascata do ouro (âncora: GB 1931, EUA 1933, França 1936[42]). | Deflação média leve, pior crescimento real e máxima volatilidade[68]; pico de crises (4,84% bancária, 4,30% cambial, 4,03% gêmea[64]) e quase metade dos países em calote soberano[10]. |
| Bretton Woods (BW) | Paridade ajustável em banda estreita (±1%, design[52]) contra a moeda do hegemon (atrelada ao ouro); controles de capital ($K_{open}<\dots$) e repressão financeira ($FR\in\dots$)[51]. | Dilema de Triffin global: passivos externos oficiais do hegemon > 1,2× suas reservas de ouro e inflação do hegemon > 5% por 8 trimestres fecham a janela do ouro (âncora: 1968–1971[52]). Local: $EMP_t>\dots$ força realinhamento de 10%–25% com apoio do FMI (design). | Fase conversível com inflação baixa e estável (~2%–4%/ano) e maior crescimento real[72]; crises bancárias 0,00%, cambiais 6,85%/ano[64]; repressão financeira liquida 1%–5% do PIB/ano em dívida[67]. |
| Câmbio Flutuante (FLOAT) | Moeda fiduciária inconversível, $K_{open}\in\dots$, $M_{aut}\in\dots$; estabilidade depende de meta de inflação e independência do BC[41]. | Sem ruptura de paridade fixa, mas sujeito a sudden stops[42] e espirais inflacionárias: inflação ≥ 20% = crise inflacionária; ≥ 40% = freely falling; depreciação ≥ 15%/ano = currency crash[10]. | Maior isolamento a choques reais externos[41]; alta persistência inflacionária se $\Theta_{mon}<\dots$[73]; crises frequentes (2,29% bancária, 7,48% cambial, 2,38% gêmea na amostra de 56 países)[64]. |

Atrasos em anos: Repasse cambial à inflação (pass-through): 0,25–1 ano; efeitos deflacionários de adesão sobrevalorizada ao padrão-ouro sobre desemprego e falências: 1–3 anos; reconstrução de $\Theta_{mon}$ após episódio de inflação ≥ 40%: 5–10 anos (design).

Gatilhos quantitativos de eventos: (1) Crise Cambial: depreciação nominal ≥ 15% em 12 meses[10] ou queda de $R_{fx}>35\%$ em 2 trimestres (design); (2) Crise de Inflação: inflação anual ≥ 20% (e freely falling se ≥ 40%, conforme Reinhart–Rogoff[10]); (3) Crise Bancária Sistêmica: liberalização financeira recente ($\Delta K_{open}>+0,30$ em 3 anos eleva a probabilidade condicional[79]) combinada com contração real do PIB > 3% ou choque de juros reais > +5 p.p. (design); (4) Colapso Sistêmico de Bretton Woods: passivos externos oficiais/ouro do hegemon > 1,2 por 4 trimestres (design).

Alavancas do jogador (1ª e 2ª ordem):

- Aderir / Abandonar Padrão Metálico ou Paridade Fixa — 1ª ordem: adesão reduz o prêmio de risco soberano em 100–250 bps (design) e expande o comércio bilateral em +15%–20%[43]; 2ª ordem: suprime autonomia monetária e aprofunda recessões deflacionárias frente a choques externos[41].

- Aplicar Repressão Financeira ($FR$) e Controles de Capital ($1-K_{open}$) — 1ª ordem: reduz o custo real da dívida pública em 1%–5% do PIB/ano e zera pânicos bancários especulativos[64]; 2ª ordem: comprime poupança privada, cria câmbio paralelo se a inflação passar de 15% e reduz eficiência alocativa de longo prazo (design).

- Conceder Independência ao Banco Central (pós-1970 / Era 4–5) — 1ª ordem: eleva $\Theta_{mon}$ e reduz a persistência inflacionária $\rho_\pi$ de 0,80 para 0,35 em 3 anos (design); 2ª ordem: restringe financiamento monetário de déficits e reduz apoio de facções populistas ou desenvolvimentistas.

### A3. Classes Sociais e Renda em Termos Relativos (1771, 1950 e Ponte para 2021 PPC)

O Documento 1 classifica a população contemporânea em 4 classes usando as linhas de pobreza do Banco Mundial em PPC de 2021 (atualização de junho de 2025: pobreza extrema em US$ 3,00/dia, média-baixa em US$ 4,20/dia e média-alta em US$ 8,30/dia[3]). Projetar essas linhas absolutas modernas diretamente para 1771 concentraria quase toda a humanidade pré-industrial na Classe 1, apagando a clivagem política entre camponeses miseráveis, artesãos remediados, burguesia mercantil e aristocracia.

Para preservar um único motor contínuo de 1771 ao século XXI, adota-se uma Unidade Real Unificada (US$ internacionais constantes de 2021 PPC) acoplada a um Sistema Híbrido Absoluto-Relativo apoiado em três pilares empíricos. Primeiro, a conversão entre safras históricas usa o fator 1,22 para passar de dólares internacionais de 2011 (Maddison Project Database 2023) para US$ PPC 2021 — calibrado pela razão entre o PIB per capita mundial de 2022 na MPD (US$ 16.677) e de 2025 no Banco Mundial (US$ 21.914) ajustado pelo crescimento real, bem como pelos EUA em 2018 na MPD (US$ 55.335) versus 2023 na PWT 11.0 (US$ 72.887)[80]; para séries antigas em dólares Geary–Khamis de 1990 (Maddison 2007 e Milanovic–Lindert–Williamson 2011), o fator composto equivalente é 1,94[83].

Segundo, a base pré-industrial ancora-se nas cestas de subsistência e nos welfare ratios de Robert Allen (2009): em 1750–1800, a bare-bones basket (1.920–1.940 kcal/dia por homem adulto, ou 2.100 kcal/capita no padrão FAO/USDA, composta pelo cereal local mais barato, leguminosas, vestuário e combustível mínimos mais 5% de aluguel, dimensionada para uma família de 4 pessoas equivalente a 3 homens adultos trabalhando 250 dias/ano) define o piso de subsistência ($s_{bb}\approx\dots$ US$ 2,00/dia ou US$ 730/ano em PPC 2021), enquanto a respectability basket (pão, carne, cerveja/vinho, tecido de linho/algodão) custava cerca de 3 vezes a cesta básica no Noroeste Europeu (~US$ 6,00/dia ou US$ 2.190/ano em PPC 2021)[83]. Enquanto trabalhadores de Londres e Amsterdã atingiam welfare ratios de 3,0 a 5,0 na cesta bare-bones (~1,0 na cesta de respeitabilidade), trabalhadores em Viena, Florença, Pequim e Délhi situavam-se em torno de 1,0 na bare-bones e < 0,5 na de respeitabilidade[84].

Terceiro, o teto de desigualdade obedece à Fronteira de Possibilidade de Desigualdade (IPF) de Milanovic, Lindert e Williamson (2011): nenhuma sociedade sustenta um Gini acima de $G^*(\mu)=(1-\varepsilon)(1-s_{phys}/\mu)$, em que $s_{phys}\approx\dots$ US$ 300/ano em 1990 GK$ (≈ US$ 580/ano ou US$ 1,59/dia em PPC 2021) é o mínimo fisiológico de sobrevivência[83]. A razão de extração $IER=\dots$ aproximava-se de 85%–100% em colônias extrativas, contra ~60%–70% nas sociedades europeias mais ricas[83]. No topo do desenvolvimento, o motor incorpora a estrutura da Societal Poverty Line (SPL) do Banco Mundial — definida em PPC 2017 como o maior valor entre US$ 2,15/dia e US$ 1,15/dia + 50% do consumo mediano[90] —, reescalada para PPC 2021 para garantir transição contínua até o Documento 1.

#### Tabela de Variáveis (Subsistema A3)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| PIB per Capita Real (PPC 2021) | $y$ | Estoque | 600–120.000 | US$ 2021/ano | Escala contínua única de 1771 ao futuro ($y_{2021}=\dots$). |
| Consumo Familiar per Capita Médio | $\bar c$ | Fluxo | 0,50$y$–0,88$y$ | US$ 2021/ano | $\bar c=\dots$, com $s_C\approx\dots$ em 1771, 0,68 em 1950 e 0,65 no presente (design). |
| Coeficiente de Gini Efetivo | $G$ | Estoque | 0,20–0,96$G^*$ | índice | Limitado endogenamente pela IPF de Milanovic–Lindert–Williamson[86]. |
| Razão de Extração de Desigualdade | $IER$ | Latente | 0–1 | razão | $IER=\dots$; valores > 0,85 amplificam o potencial revolucionário ($\Psi$, Doc. 5) (design). |
| Progresso da Fronteira Global | $\alpha_f$ | Latente | 0–1 | índice | Função logarítmica do PIB per capita do país-fronteira mundial $y_{front}$ (sem data fixa). |
| Limiares de Classe | $z_1,z_2,z_3$ | Latente | $z_1<z_2<\dots$ | US$ 2021/ano | Separam $C_1$ (Subsistência/Extrema), $C_2$ (Vulnerável/Operária), $C_3$ (Respeitável/Média) e $C_4$ (Elite). |
| Vetor de População por Classe | $\boldsymbol\pi_t$ | Estoque | $[0,1]^4$, $\sum\pi_i=1$ | fração | Evolui anualmente via matriz de Markov 4×4 $\mathbf M_t$ direcionada pelas metas log-normais $\boldsymbol\pi^*_t$. |
| Welfare Ratio (Cesta Básica) | $WR_{bb}$ | Latente | 0,5–25 | razão | $WR_{bb}=(w_{dia}\cdot250)/(3,15\cdot\dots$, no padrão de Allen[84]. |

#### Equações dos Limiares Híbridos e Matriz de Markov Anual

A distribuição de consumo per capita é modelada como log-normal com $\sigma_t=\sqrt2\,\Phi^{-1}\left(\frac{G_t+1}{2}\right)$ e mediana $c_{med,t}=\bar c_t\exp(-\sigma_t^2/2)$, respeitando $G_t\le0,96\,G^*_t=0,96(1-580/y_t)$. O índice endógeno da fronteira global $\alpha_f$ e os três limiares anuais (em US$ PPC 2021/ano, com o termo fixo da SPL de US$ 1,15/dia em PPC 2017 reescalado para US$ 1,35/dia = US$ 493/ano em PPC 2021) dispensam datas fixas:

$\alpha_f=\mathrm{clip}_{[0,1]}\left(\frac{\ln y_{front}-\ln3500}{\ln75000-\ln3500}\right)$

$z_1=\max(730(1-\alpha_f)+1095\alpha_f,\ 493+0,50\,c_{med})$

$z_2=\max(1,40\,z_1,\ \min(\max(2190(1-\alpha_f)+3030\alpha_f,\ 1,10\,c_{med}),\ \max(1,90\,c_{med},\ 1,10\,c_{med})))$

$z_3=\max(1,75\,z_2,\ 2,80\,c_{med})$

As proporções-alvo $\pi^*_{1,t}=\Phi\left(\frac{\ln z_1-\mu_{\ln}}{\sigma}\right)$, $\pi^*_{2,t}=\Phi(\cdot)_{z_2}-\pi^*_{1,t}$, $\pi^*_{3,t}=\Phi(\cdot)_{z_3}-\Phi(\cdot)_{z_2}$ e $\pi^*_{4,t}=1-\Phi(\cdot)_{z_3}$ governam a cadeia de Markov anual $\boldsymbol\pi_{t+1}=\boldsymbol\pi_t\mathbf M_t$ ($\mathbf M_t$ tridiagonal estocástica por linha):

$M_{k,k+1}=\min\left(0,35,\ \omega_{churn}+\frac{\lambda_{mob}\max(0,F_{k,t}-F^*_{k,t})}{\max(\pi_{k,t},10^{-4})}\right),\ M_{k+1,k}=\min\left(0,35,\ \omega_{churn}+\frac{\lambda_{mob}\max(0,F^*_{k,t}-F_{k,t})}{\max(\pi_{k+1,t},10^{-4})}\right)$

onde $F_{k,t}=\sum_{j\le k}\pi_{j,t}$, $\omega_{churn}=0,015$ (mobilidade simétrica anual de fundo) e $\lambda_{mob}=0,08+0,10\,(Urb_t\cdot Lit_t)$ (mobilidade estrutural mais lenta em sociedades estamentais e mais veloz em economias urbanas escolarizadas) (design). Em testes numéricos com $\lambda_{mob}=0,15$, o vetor de classes converge monotonicamente em ~20 anos mantendo soma de linhas igual a 1,000[83].

[Figura doc9/image53: O modelo híbrido preserva pirâmides sociais realistas de 1771 a 2025 sem quebrar as 4 classes]

#### Faixas Estruturais de Calibração por Tipo de País em 1771 e em 1950

As duas tabelas abaixo sintetizam as faixas de referência (convertidas para US$ PPC 2021 a partir dos valores originais da MPD 2011$) utilizadas pelos geradores procedurais (B5 e C4) e pelos testes da Parte D.

Tabela A3.1 — Faixas Estruturais por Tipo de País em 1771 (Âncoras Empíricas e Faixas de Design)

| Tipo de País (1771) | PIB/cap (US$ 2011 MPD) | PIB/cap (US$ 2021 PPC) | Urbanização (%) | Alfabetização Adulta (%) | Fecundidade (TFR) | Expectativa de Vida (anos) | Gini / IER Típicos |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cidade-Estado Comercial (âncora: Holanda, Veneza) | 3.200–4.400[81] | 3.900–5.370 | 25%–45% (design; acima da média europeia de 12,1%[92]) | 50%–65% (design; acima dos 31% da Europa Oc.[93]) | 4,5–5,2[94] | 34–40[95] | 0,52–0,60 / 60%–70%[83] |
| Império Marítimo (âncora: Grã-Bretanha, Portugal) | 2.000–3.000[81] | 2.440–3.660 | 15%–24% (Inglaterra ~18% em 1750[97]) | 35%–55% (Inglaterra ~2/3 homens, ~2/5 mulheres[98]) | 4,8–5,5[94] | 33–39[95] | 0,46–0,54 / 60%–70%[83] |
| Império Continental (âncora: França, Áustria, Rússia, Qing, Otomano) | 950–1.800[81] | 1.160–2.200 | 7%–14%[92] | 8%–32%[93] | 5,0–6,5[94] | 24–34[101] | 0,32–0,55 / 70%–85%[83] |
| Reino Agrário (âncora: Polônia, Espanha, Índia regional, Japão) | 950–1.550[81] | 1.160–1.890 | 6%–13%[92] | 5%–25%[93] | 4,8–6,5[94] | 25–34[101] | 0,38–0,50 / 75%–95%[89] |
| Colônia de Povoamento (âncora: 13 Colônias 1774) | 2.100–2.600[81] | 2.560–3.170 | 6%–12%[92] | 55%–75% livres (Nova Inglaterra próxima da Inglaterra[98], design) | 6,0–7,5 (design) | 35–42 (design) | 0,35–0,44 / 45%–58%[83] |
| Colônia Extrativa / Plantation (âncora: Nova Espanha, Caribe, Brasil) | 850–1.600[81] | 1.040–1.950 | 8%–15%[92] | 4%–15%[100] | 5,5–7,0 (design) | 22–32 (escravizados < 25, design) | 0,52–0,65 / 85%–100%[86] |
| Fronteira sem Estado (âncora: interior africano/americano) | 600–850[105] | 730–1.040 | 1%–4%[92] | 0%–3%[100] | 5,5–7,0 (design) | 22–29[101] | 0,25–0,35 / 60%–80% (design) |

Tabela A3.2 — Faixas Estruturais por Tipo de País em 1950 (Âncoras Empíricas e Faixas de Design)

| Tipo de País / Modelo (1950) | PIB/cap (US$ 2011 MPD) | PIB/cap (US$ 2021 PPC) | Urbanização (%) | Alfabetização Adulta (%) | Fecundidade (TFR) | Expectativa de Vida (anos) | Gini Típico |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Superpotência / Idade de Ouro (EUA, Europa Oc., Dominions) | 5.500–15.240[106] | 6.710–18.590 | 50%–68%[92] | 85%–98% (piso de 1%–2% de incapacidade[107], design) | 2,2–3,4[108] | 62–69[110] | 0,30–0,39[83] |
| Bloco Planificado Soviético (URSS, Leste Europeu) | 2.600–4.000[106] | 3.170–4.880 | 35%–48% (design) | 80%–95% (design) | 2,7–3,3[108] | 56–63[110] | 0,24–0,30[83] |
| Economia ISI / Semiperiferia (Brasil, México, Cone Sul) | 2.200–7.950[106] | 2.680–9.700 | 35%–55%[92] | 45%–80%[112] | 3,5–6,8[109] | 48–60[110] | 0,46–0,58[83] |
| Estado Desenvolvimentista Emergente (Japão, Taiwan, Coreia) | 1.000–3.062[106] | 1.220–3.740 | 18%–38% (design) | 55%–95% (design) | 3,5–5,8[109] | 46–60[110] | 0,31–0,38[83] |
| Oligarquia Agroexportadora / Petroleira (incl. enclaves) | 1.200–8.500[106] | 1.460–10.370 | 15%–35%[92] | 15%–45%[112] | 5,8–7,0[109] | 38–48[110] | 0,48–0,62 (design) |
| Colônia Tardia / Recém-Independente (Ásia, África) | 460–1.800[106] | 560–2.200 | 8%–18%[92] | 10%–25%[112] | 5,8–6,9[109] | 35–43[110] | 0,36–0,48[83] |

Atrasos em anos: Ajuste da pirâmide de classes via Markov a choques de renda: 5–15 anos; resposta da fecundidade à escolarização feminina e urbanização: 10–20 anos (design).

Gatilhos quantitativos de eventos: (1) Crise de Subsistência: dispara quando $WR_{bb}<0,85$ ou $\pi_1$ cresce > +8 p.p. em 1 ano → eleva mortalidade infantil e agitação rural/urbana; (2) Choque de Extração: quando $IER>0,88$ por 3 anos consecutivos, dobra a taxa mensal de crescimento do potencial revolucionário $\Psi$ (Documento 5) (design).

Alavancas do jogador (1ª e 2ª ordem):

- Reforma Agrária / Redistribuição Fundiária — 1ª ordem: reduz $G$ em 5–12 pontos e desencadeia hostilidade extrema da Elite Agrária (alto risco de golpe); 2ª ordem: aproxima economias em desenvolvimento da base fundiária mais igualitária do Leste Asiático (Gini fundiário médio de 38,4 vs. 79,9 na América do Sul[114]), elevando produtividade agrícola e ampliando o mercado interno para $C_2$ e $C_3$.

- Subsídio Alimentar / Controle de Preço do Pão — 1ª ordem: eleva $WR_{bb}$ urbano no curto prazo e contém motins imediatos; 2ª ordem: desestimula a oferta agrícola, drena o orçamento fiscal e cria armadilha política de remoção difícil (design).

### A4. Surgimento e Difusão das Ideologias (1771 ao Presente)

Cada líder governa sob uma ideologia dominante que seleciona a árvore de habilidades ativa do país. Em vez de destravar doutrinas por ano fixo, o motor recalcula anualmente a viabilidade estrutural doméstica $V_{i,m}$ (se as condições socioeconômicas sustentam o nascimento da ideologia $m$ no país $i$) e a pressão de difusão internacional $D_{i,m}$ (se ela é importada de vizinhos, parceiros comerciais ou potências hegemônicas).

O mecanismo de difusão formaliza o modelo de Kurt Weyland (2009, 2013, 2016) e a tipologia de ondas de Gunitsky[115]. Na difusão vertical (pressão externa e promoção normativa), potências hegemônicas ou líderes de bloco exportam seu modelo para aliados, colônias ou devedores (como nas ondas pós-guerra, no bloco socialista ou nos programas de ajuste estrutural do FMI)[117]. Na difusão horizontal, o motor distingue heurísticas cognitivas de aprendizado racional: em sociedades com baixa densidade organizacional partidária e sindical ($O_{pol}<0,35$, caso do século XIX), revoluções em países próximos disparam contágio quase imediato via atalhos inferenciais (como em 1848, quando metade da Europa se incendiou em um mês), mas com baixa taxa de sucesso porque a mobilização precipitada enfrenta rápida contrarrevolução aprendida pelas elites[116]. À medida que $O_{pol}$ sobe no século XX com partidos de massa e sindicatos, o contágio torna-se mais lento (anos ou décadas), porém mais seletivo e eficaz[116].

#### Tabela de Variáveis (Subsistema A4)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Força Ideológica no País $i$ | $S_{i,m}$ | Estoque | 0–1 | fração | Peso da ideologia $m$ no espaço político de $i$ ($\sum_mS_{i,m}=\dots$). |
| Status da Ideologia $m$ | $State_{i,m}$ | Estoque (enum) | {LATENTE, EMERGENTE, ATIVA} | categoria | EMERGENTE se $S_{i,m}>\dots$; ATIVA (gera líderes e partidos) se $S_{i,m}>\dots$ (design). |
| Viabilidade Estrutural | $V_{i,m}$ | Latente | 0–1 | índice | Produto suavizado (sigmoide) das pré-condições estruturais da Tabela A4.1 (design). |
| Pressão de Difusão Externa | $D_{i,m}$ | Fluxo | 0–1 | índice/ano | Soma ponderada do contágio horizontal (vizinhos/comércio) e vertical (hegemonia/bloco/FMI). |
| Densidade Organizacional | $O_{pol}$ | Estoque | 0–1 | índice | Função de densidade sindical (TUD), partidos e imprensa; modera velocidade vs. eficácia do contágio[116]. |
| Fator de Imprensa e Comunicação | $Press_i$ | Estoque | 0–1 | índice | Combina alfabetização, liberdade de expressão (Doc. 2) e tecnologia de mídia (imprensa → telégrafo → rádio → digital) (design). |

#### Equações de Emergência e Difusão Ideológica (Tick Anual)

$D_{i,m,t}=\sum_{j\ne i}w_{ij}Prox_{ij}S_{j,m,t}\left(1+\frac{\kappa_{heur}\mathbb I(Rev_{j,t})}{0,25+O_{pol,i,t}}\right)+\lambda_{vert}HegInfl_{h\to i,t}S_{h,m,t}$

$\Delta\tilde S_{i,m,t}=(\alpha_VV_{i,m,t}+\alpha_DD_{i,m,t}(0,35+0,65\,V_{i,m,t})-\delta_{rep}Rep_{i,m,t})\,Press_{i,t}-\gamma_{dec}(1-V_{i,m,t})S_{i,m,t}$

Aqui, $w_{ij}$ é o peso comercial/fronteiriço (Documento 4), $Prox_{ij}$ é a proximidade cultural/linguística (Documento 3), $\mathbb I(Rev_{j,t})=1$ nos 12 meses posteriores a uma revolução bem-sucedida em $j$, $\kappa_{heur}=1,8$, $\alpha_V=0,06$, $\alpha_D=0,09$, $\lambda_{vert}=0,25$, $\delta_{rep}=0,08$ e $\gamma_{dec}=0,04$ (design). Após a atualização bruta, $\mathbf S_i$ é renormalizado no simplex.

#### Tabela A4.1 — Matriz das 13 Famílias Ideológicas (Pré-Condições, Base Social e Árvore de Habilidades)

Legenda dos 8 Grupos de Interesse (GI): FA = Forças Armadas, GC = Grande Capital, SIN = Sindicatos, EA = Elite Agrária, BUR = Burocracia, IR = Instituições Religiosas, IE = Intelectuais/Estudantes, GER = Grupos Étnico-Regionais. Os símbolos ++, +, 0, -, -- indicam afinidade inicial (design).

| Ideologia | Pré-Condições Estruturais Quantificáveis (design, com âncoras empíricas) | Difusão Dominante | Base nos 8 GI (FA / GC / SIN / EA / BUR / IR / IE / GER) | Repertório Histórico de Políticas (Árvore de Habilidades) |
| --- | --- | --- | --- | --- |
| 1. Liberalismo Clássico | Urbanização ≥ 12%, $Lit\ge30\%$, $C_3+C_4>\dots$, $Press>\dots$, comércio/PIB ≥ 15%[28]. | Horizontal (imprensa, comércio atlântico)[117]. | 0 / ++ / 0 / - / + / - / ++ / 0 | Constitucionalização, abolição de guildas e privilégios estamentais, livre comércio, padrão-ouro, independência judicial, sufrágio censitário → ampliado. |
| 2. Conservadorismo | Presente desde 1771; formaliza-se como doutrina reativa quando Liberalismo ou Socialismo ≥ 10%[28]. | Horizontal contrarrevolucionária (Weyland 2016)[116]. | + / + / - / ++ / + / ++ / - / - | Defesa dinástica/tradição, reforma gradual "pelo alto", proteção tarifária agrária, aliança trono-altar, ordem pública e contenção fiscal. |
| 3. Nacionalismo | $Lit>\dots$, $Press>\dots$ + (domínio imperial/colonial OU guerra interestatal recente OU administração estatal direta)[122]. | Horizontal (ondas 1830/1848) + reação anticolonial[117]. | ++ / + / 0 / + / + / 0 / ++ / ++ | Conscrição universal (levée en masse), padronização linguística/escolar, autodeterminação/secessão, protecionismo nascente, irredentismo territorial. |
| 4. Socialismo Utópico e Marxista | Força de trabalho industrial $L_{ind}\ge15\%$ (Bartolini: mineração, manufatura, construção e transporte[121]), urbanização ≥ 22%, $Lit>\dots$, Gini ≥ 0,42 ou $WR_{bb}$ urbano estagnado. | Horizontal via associações operárias e imprensa internacional[121]. | - / -- / ++ / -- / 0 / -- / ++ / 0 | Legalização sindical, redução da jornada, cooperativas, nacionalização de monopólios naturais, IR progressivo, greve geral. |
| 5. Anarquismo | $L_{ind}+L_{artes}>\dots$ OU camponeses sem-terra ≥ 35% + repressão estatal alta ($Rep>\dots$) + exclusão eleitoral (Pol < 0,25) + alienação clerical[124]. | Horizontal (portos, migração, cisão da 1ª Internacional de 1872)[124]. | -- / -- / ++ / -- / -- / -- / + / + | Ação direta, anarcossindicalismo, coletivização descentralizada, abolição do imposto central e do exército permanente, federalismo comunal. |
| 6. Social-Democracia | $L_{ind}>\dots$, Pol >= 0,40, densidade sindical TUD ≥ 15%[121], $Lit>\dots$. | Horizontal (aprendizado eleitoral europeu pós-1890)[121]. | 0 / - / ++ / - / + / 0 / + / 0 | Estado de bem-estar universal, seguro social amplo, negociação coletiva tripartite, keynesianismo anticíclico, IR altamente progressivo, educação pública gratuita[45]. |
| 7. Democracia Cristã | Conflito Igreja–Estado ativo (secularização escolar/civil > 0,40) + Pol >= 0,35 + peso religioso IR >= 0,30 (Kalyvas 1996)[128]. | Horizontal (redes paroquiais e sindicatos confessionais)[126]. | 0 / + / + / + / + / ++ / 0 / 0 | Economia social de mercado, subsidiariedade, welfare contributivo familiar/corporativo, integração regional, anticomunismo moderado[129]. |
| 8. Comunismo Leninista | Socialismo ≥ 10% + (crise de guerra/derrota OU $\Psi>\dots$ OU autocracia fechada Pol < 0,20 com $L_{ind}>\dots$)[119]. | Vertical (bloco/guerrilha treinada pós-1917/1945) + horizontal revolucionária[117]. | + / -- / ++ / -- / ++ / -- / + / 0 | Partido único de vanguarda, reforma agrária/coletivização, planificação central (Doc. 8), industrialização pesada forçada, monopólio estatal do comércio exterior. |
| 9. Fascismo e Corporativismo | Política de massas (Pol >= 0,30 recente) + derrota/humilhação militar ou veteranos ≥ 3% da pop. + crise econômica (queda de $y>\dots$ ou inflação > 30%) + ameaça socialista/comunista ≥ 15% (Mann 2004)[132]. | Horizontal paramilitar e emulação autoritária (entreguerras)[133]. | ++ / + / -- / + / + / 0 / - / -- | Corporativismo estatal (supressão de sindicatos livres), autarquia, obras públicas e rearmamento massivo, paramilitarismo, nacionalismo orgânico/expansionista. |
| 10. Desenvolvimentismo | Periferia/semiperiferia ($y<\dots$) + urbanização ≥ 20% + $C_{est}>\dots$ + choque de termos de troca ou pós-descolonização[135]. | Horizontal (CEPAL 1949, modelo MITI/Ásia) + emulação regional[135]. | + / + / + / - / ++ / 0 / + / 0 | Tarifas seletivas (ISI) ou metas de exportação (Ásia), bancos de desenvolvimento, estatais de insumos básicos, câmbio administrado, política industrial[136]. |
| 11. Neoliberalismo | Estagflação (inflação > 10% e crescimento < 1% por 3 anos) OU crise de dívida soberana com programa do FMI + $B_{fin}>\dots$[118]. | Vertical (FMI/Banco Mundial/Consenso de Washington) + tecnocracia[118]. | 0 / ++ / -- / + / - / 0 / + / 0 | Privatização de estatais, abertura comercial e financeira, desregulamentação laboral/bancária, metas de inflação com BC independente, austeridade fiscal[118]. |
| 12. Ecologismo | Pós-materialismo (Inglehart): $y>\dots$ US$ 18.000 PPC 2021, serviços ≥ 55%, ensino superior ≥ 15%, segurança existencial (desemprego < 8%)[141]. | Horizontal (redes transnacionais; primeiros partidos verdes na Tasmânia/Nova Zelândia em 1972 e parlamento suíço em 1979)[143]. | - / - / 0 / - / 0 / 0 / ++ / 0 | Precificação de carbono, subsídio a renováveis, regulação ambiental estrita, oposição nuclear/fóssil, transporte público e economia circular[141]. |
| 13. Populismos (Esq. e Dir.) | Alta polarização (Doc. 3) + crise de representação (corrupção alta ou queda real de $C_2$ por 4 anos) + Pol >= 0,40 + mídia de massa[144]. | Horizontal (mídia de massa/digital e emulação de liderança; > 25% das nações no pico de 2018)[144]. | 0/+ / - / +/- / +/- / - / +/- / - / +/- | Transferências clientelistas, protecionismo tarifário, erosão de freios judiciais/imprensa e BC independente, plebiscitos e personalização executiva[144]. |

Atrasos em anos: Maturação de ideologia de EMERGENTE para ATIVA: 4–12 anos sob difusão normal; 0,5–2 anos durante ondas revolucionárias de alta heurística (modelo 1848[119]); recuo eleitoral do Ecologismo em recessões graves ("hipótese de bem de luxo"[142]): 1–2 anos (design).

Gatilhos quantitativos de eventos: (1) Onda Revolucionária Regional: quando um país-âncora sofre revolução bem-sucedida, todos os países com $Prox_{ij}\ge0,50$ e $\Psi_i\ge0,50$ recebem pulso $\kappa_{heur}$ por 12 meses; (2) Choque da Estagflação: quando inflação > 10% e crescimento do PIB/cap < 1% persistem por 12 trimestres em economias keynesianas, $V_{Neolib}$ salta para ≥ 0,85 e $S_{Keynes/SocDem}$ perde 30% de adesão no Grande Capital e na tecnocracia[139]; (3) Custo Macroeconômico Populista: segundo Funke, Schularick e Trebesch (2022), governos populistas permanecem no poder o dobro do tempo de não populistas (8 vs. 4 anos), mas, quando corroem instituições judiciais/eleitorais e ampliam o protecionismo, provocam queda acumulada superior a 10% no PIB per capita e no consumo em 15 anos sem redução média na desigualdade[144].

Alavancas do jogador (1ª e 2ª ordem):

- Censura e Proscrição de Partidos ($Rep_{i,m}$) — 1ª ordem: corta o crescimento de $S_{i,m}$ em até 60% no curto prazo (design); 2ª ordem: em países com $L_{ind}\ge15\%$ e exclusão eleitoral, redireciona trabalhadores da Social-Democracia para o Anarquismo ou o Comunismo Leninista (radicalização clandestina[124]).

- Diplomacia Ideológica / Propaganda Externa — 1ª ordem: eleva $HegInfl$ sobre países-alvo (custo fiscal 0,2%–0,6% do PIB, design); 2ª ordem: favorece alinhamento de bloco (Doc. 4), mas pode ativar reação nacionalista se percebida como ingerência (âncora francesa pós-Plano Marshall[147]).

### A5. Guerra e Conflito entre Estados

A guerra no simulador é macroestratégica e fiscal-logística, sem movimentação tática de unidades. Como demonstram Broadberry e Harrison (1998, 2005, 2008), em guerras prolongadas o desenvolvimento econômico atua como multiplicador do tamanho demográfico: economias ricas e industrializadas conseguem desviar 37%–76% da renda nacional para o esforço bélico sem provocar colapso alimentar doméstico, ao passo que grandes impérios agrários pobres (como Rússia, Áustria-Hungria e Império Otomano em 1914–1918) sofrem queda severa de produção e colapso interno quando retiram milhões de camponeses do campo[148].

[Figura doc9/image114: A guerra total absorveu até 76% da renda nacional e destrói 30% do PIB no território conflagrado]

#### Tabela de Variáveis (Subsistema A5)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Era Doutrinária Militar | $W_{era}$ | Estoque (enum) | {PROF, LEVEE, TOTAL, NUC} | categoria | Profissional (1771), Levée en Masse, Guerra Total Industrial, Dissuasão Nuclear. |
| Fração Mobilizada da População | $m_{pop}$ | Estoque | 0–0,15 | fração | Teto cresce com $W_{era}$ e PIB per capita ($y$) sem colapsar a agricultura. |
| Esforço Fiscal Bélico | $g_{mil}$ | Fluxo | 0–0,80 | % do PIB | Gasto militar total; em paz 0,7%–3,5% do PIB (Guerra Fria: ~5%–15%+[152]). |
| Poder de Combate Efetivo | $P_{mil}$ | Latente | ≥ 0 | índice | Combina efetivo $E$, capital industrial-militar, comando, logística e moral. |
| Fator de Projeção Logística | $\Lambda(d)$ | Latente | 0,10–1,0 | multiplicador | Decai com distância geográfica $d$ (na 1ª Guerra, cair 1 faixa de distância reduziu a mobilização em 27 p.p.[148]). |
| Cansaço de Guerra | $WW$ | Estoque | 0–1 | índice | Acumula mensalmente com baixas, inflação, queda de consumo e duração; acima de 0,75 gera motins/colapso (design). |
| Arsenal Nuclear | $N_{war}$ | Estoque | ≥ 0 | ogivas | Destravado na Era 4+ via P&D; ativa Dissuasão Mútua (MAD) quando $N_{war}\ge20$ (design). |
| Norma de Integridade Territorial | $\nu_{terr}$ | Estoque (global) | 0–1 | índice | Baixa pré-1945 (~0,15); alta pós-1945 (~0,85, Carta da ONU); penaliza conquista integral de Estados[153]. |

#### Conversão Econômico-Demográfica em Poder Militar por Era

O teto sustentável de mobilização demográfica $m^{max}_{pop}$ e o poder de combate mensal $P_{mil}$ evoluem entre as quatro eras militares:

| Era Militar | Condição de Desbloqueio (design) | Teto de Efetivo (mpopmax⁡m_{\text{pop}}^{\max}mpopmax​) | Teto Fiscal (gmilmax⁡g_{\text{mil}}^{\max}gmilmax​, % PIB) | Função de Poder de Combate PmilP_{\text{mil}}Pmil​ (design) |
| --- | --- | --- | --- | --- |
| 1. Exército Profissional | Inicial em 1771 | 0,3%–2,2% (estimativas secundárias para 1789: GB 0,3%, França 1,6%, Prússia 2,2%[156]) | 8%–18% PIB (na Inglaterra 1685–1813, defesa consumiu média de 74,6% do orçamento central, nunca abaixo de 55%[157]) | $P=\Lambda(d)\,Q_{of}\,E^{0,65}(G_{mil})^{0,35}(1-\dots$ |
| 2. Levée en Masse | Nacionalismo ≥ 0,15 OU $C_{est}>\dots$ + crise existencial (conscrição francesa 1793/1798[158]) | 2,0%–6,0% (estimativas secundárias no pico napoleônico: GB 2,0%, França 4,6%, Prússia 6,0%[156]) | 15%–30% PIB (design) | $P=\dots$ |
| 3. Guerra Total Industrial | Era Perez ≥ 3 (aço/ferrovias) + $L_{ind}>\dots$ + $C_{est}>\dots$ | 6,0%–14,0% (condicionado a $y>\dots$ US$ 3.500 para evitar colapso agrário[149]) | 35%–76% PIB (picos empíricos WWI/WWII[151]) | $P=\Lambda(d)\,T_{mil}\,E^{0,35}(K_{ind}G_{mil})^{0,65}(1-\dots$ |
| 4. Era Nuclear / Pós-1945 | Era Perez ≥ 4 + P&D nuclear (~1% PIB/ano por 4–6 anos; âncora Projeto Manhattan: ~US$ 2 bi e ~1% PIB no pico[159]) | 1,0%–4,0% (profissional hi-tech) ou até 8% em guerra convencional | 4%–15% PIB em Guerra Fria[152]; até 40% em guerra convencional | Convencional como Era 3 com peso $T_{mil}^{1,4}$; se ambos têm $N_{war}\ge20$, chance de guerra direta × 0,03 (MAD), desviando conflitos para proxy wars[131]. |

A logística e o desgaste mensal obedecem a:

$\Lambda(d)=\frac{1}{1+\phi_d(d/d_0)(1-0,5\,InfraNaval)},\quad\Delta WW_{mês}=0,012\frac{Baixas_{mês}}{0,002\,Pop}+0,015\max\left(0,\frac{C_{pré}-C_t}{C_{pré}}\right)+0,004\,(M\dots$

O choque produtivo e inflacionário separa o país-palco do combate de economias externas, calibrado em Federle et al. (2024, amostra de 176 sítios de guerra de 1870 a 2022, duração média de 2,6 anos)[161]: combates em território próprio aceleram a depreciação de capital ($\delta^{guerra}_K=+3\%$ a $+8\%$/ano, design) e derrubam a PTF temporária, convergindo para contração acumulada de -30% no PIB real e alta de +15 p.p. na inflação em 5 anos; países vizinhos integrados sofrem queda superior a -10% no PIB e alta de +5 p.p. na inflação por ruptura no fornecimento de insumos intermediários[161].

#### Resolução, Anexações, Indenizações e Efeitos Político-Sociais

A pontuação de guerra $WS\in[-100,+100]$ combina ocupação provincial, destruição de forças inimigas e diferencial de $WW$. Quando $\nu_{terr}<0,30$ (pré-1945), $WS\ge70$ permite anexação de múltiplas províncias ou extinção do Estado (state death: 66 polities, ou 32%, morreram desde 1816, à média de 1 a cada 3 anos até 1945[153]). Quando $\nu_{terr}\ge0,75$ (pós-1945), a conquista integral de Estados dispara coalizão punitiva e sanções totais (apenas 4 tentativas desde 1945[154]), direcionando a IA para fatos consumados limitados (fait accompli sobre territórios fronteiriços pequenos: 65 tentativas desde 1945[154]) ou guerras por procuração. As indenizações de guerra variam entre 2% e 22% de um PIB anual do derrotado, quitadas em 3–10 anos (âncoras: França 1815 = 18%–21% do PIB; França 1871 = 5 bilhões de francos = 22% de um PIB anual transferidos entre 1871 e 1873; Alemanha/Versalhes nos anos 1920 = ~2,5% do PIB; Finlândia à URSS nos anos 1940 = 4% do PIB[163]); transferências acima de 8% do PIB/ano provocam desequilíbrio cambial severo e elevam $\Psi$ revanchista em +0,25 (design).

Sobre regimes políticos, a derrota militar produz forte assimetria institucional documentada por Chiozza e Goemans (2004) e Debs e Goemans (2010): perder uma guerra aumenta de forma estatisticamente significativa o risco de perda de poder em todos os regimes autocráticos (ditaduras militares $p<0,001$, autocracias civis $p<0,026$ e monarquias), enquanto em democracias o resultado bélico não altera significativamente a taxa de remoção irregular ($p<0,570$), afetando apenas a competição eleitoral[164]; no motor, a derrota multiplica o risco mensal de golpe/deposição em autocracias por 3,5× a 5,0× (design). Sobre classes sociais e capacidade estatal, guerras industriais de massa comprimem o Gini em 4–10 pontos via tributação altamente progressiva (no Reino Unido, o imposto sobre lucros extraordinários subiu de 60% em 1916 para 80% em 1917, gerando quase um terço da receita[165]) e demanda por equidade fiscal (Scheve–Stasavage[56]), ampliam drasticamente a participação feminina no mercado de trabalho (de 2,6% para 46,7% nas fábricas de munições britânicas em 1914–1918[165]), aceleram o sufrágio e consolidam o efeito catraca fiscal (Peacock–Wiseman[55]).

Atrasos em anos: Conversão da economia civil para guerra total: 1–2 anos; recuperação de capital destruído pós-guerra (catch-up): 5–12 anos (âncora pós-1945 europeia[166]); pico de desmobilização e risco paramilitar de veteranos: 1–4 anos pós-armistício (design).

Gatilhos quantitativos de eventos: (1) Colapso da Retaguarda: $WW\ge0,80$ ou queda agrícola > 25% em economia com $L_{agr}>45\%$ → dispara motim militar e revolução (modelo 1917–1918); (2) Espiral de Dívida Bélica: dívida/PIB > 130% sem credibilidade consolidada ($\Phi_{cred}<0,50$) → calote ou monetização inflacionária (design).

Alavancas do jogador (1ª e 2ª ordem):

- Decretar Conscrição Universal — 1ª ordem: multiplica efetivo disponível $E$ em 2,5×–4,0× em 6 meses (design); 2ª ordem: reduz oferta de trabalho civil, fortalece o Nacionalismo e cria pressão pós-guerra por sufrágio universal e gasto social[122].

- Financiar Guerra (Títulos vs. Emissão Monetária vs. Imposto sobre Lucros) — 1ª ordem: títulos contêm a inflação imediata (os War Loans elevaram a dívida/PIB britânica de 26,2% em 1914 para 127,5% em 1919[165]), enquanto emissão gera imposto inflacionário imediato; 2ª ordem: monetização rompe o padrão metálico e dispara freely falling, ao passo que impostos extraordinários reduzem o apoio do Grande Capital mas contêm o desgaste $WW$.

- Iniciar Programa Nuclear — 1ª ordem: consome 0,8%–1,5% do PIB/ano por 5 anos[160] e atrai sanções/isolamento diplomático (Doc. 4); 2ª ordem: ao atingir $N_{war}\ge20$, confere forte dissuasão contra invasão convencional direta.

### A6. Líderes como Personagens

Os líderes são personagens procedurais cujo impacto macroeconômico é regulado pelas restrições institucionais do país. A literatura empírica debate a magnitude desse efeito individual: Jones e Olken (2005), explorando mortes aleatórias no cargo pós-1945, estimaram um desvio padrão de 1,5 p.p. no crescimento anual do PIB per capita atribuível à qualidade do líder (concentrado em autocracias)[168], enquanto Easterly e Pennings (2014/2020), ao controlar efeitos fixos nacionais e autocorrelação serial, revisaram o desvio padrão autocrático para 0,4–0,7 p.p. (ou zero em uma das bases testadas)[168]. Como síntese calibrada para jogabilidade, o motor define o efeito de competência do líder no intervalo intermediário de ±0,6 a ±1,2 p.p./ano sob autocracia plena, amortecido proporcionalmente pelo Componente Liberal em democracias (design).

[Figura doc9/image139: Dois terços das quedas de autocratas vêm de golpes internos, enquanto a primogenitura dobra o reinado]

#### Tabela de Variáveis (Subsistema A6)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Idade e Saúde do Líder | $Age_L,H_L$ | Estoque | 18–95 / 0–1 | anos / índice | Mortalidade natural segue curva de Gompertz ajustada à era (longevidade adulta de elites europeias saltou para ~55+ após 1400 e subiu novamente por volta de 1650[170]; ~78+ pós-1950). |
| Ideologia do Líder | $Ideo_L$ | Estoque (enum) | 13 famílias (A4) | categoria | Seleciona a árvore de habilidades ativa e a compatibilidade com os 8 GI. |
| Traços Biográficos | $\mathbf T_L$ | Estoque (vetor) | 6 atributos | escalares/flags | Competência Econômica/Educação, Experiência Militar/Rebelde, Formação Democrática Externa, Carisma, Personalismo, Legitimidade Dinástica. |
| Tempo no Cargo | $\tau_L$ | Estoque | ≥ 0 | meses | Modula consolidação da coalizão governante e limites constitucionais de mandato. |
| Presença de Herdeiro | $Heir_L$ | Estoque | {0, 1, 2} | categoria | 0 = sem herdeiro (crise sucessória); 1 = irmão/colateral (risco de deposição 4×–6× maior[172]); 2 = filho/herdeiro direto. |
| Taxas Mensais de Saída | $h_{nat},h_{reg},h_{coup},h_{rev},h_{ass},h_{for}$ | Fluxo | 0–1 | prob./mês | Riscos competitivos (competing risks) avaliados mensalmente; saídas regulares ocorrem em eleições, perda de confiança ou renúncia. |

#### Traços Relevantes e Equações de Sobrevivência

Com base no dataset LEAD (Horowitz, Stam e Ellis 2015), em Barceló (2017/2020) e em Besley, Montalvo e Reynal-Querol (2011)[173], os traços biográficos afetam diretamente as equações de crescimento, guerra e sobrevivência. A Competência Econômica / Educação Superior ($T_{edu}\in[-1,+1]$) modula a PTF anual por $\Delta g_{PTF}=0,008\,T_{edu}(1-0,7\,LibComp)$ (design, reproduzindo ~0,5–0,8 p.p. em autocracias e ~0,2 p.p. em democracias[168]). A Experiência Militar sem Combate ($T_{mil}$) eleva em +25% a propensão da IA a iniciar disputas militarizadas, enquanto a Experiência Rebelde ($T_{reb}$) dobra a propensão à proliferação nuclear[173] (design). A Educação Democrática Externa ($T_{west}$) em países não ocidentais/não democráticos reduz a propensão a iniciar conflitos interestatais em -30% e amplia a chance anual de democratização[174] (design). A Tendência Personalista ($T_{pers}$) reproduz o dilema de Chin, Song e Wright: elevar o personalismo reduz o risco de golpes de rearranjo interno (reshuffling coups), mas faz o risco de assassinato atingir o pico nos níveis mais altos de personalização[176]. Por fim, em monarquias hereditárias de 1771, a endogamia dinástica reduz o valor esperado de $T_{edu}$ (âncora de Ottinger e Voigtländer sobre habilidade de monarcas e crescimento[175]).

A mortalidade natural mensal segue Gompertz calibrado para elites adultas (em 1771, menos de 5% dos nobres europeus morriam em batalha — queda ante 30% antes de 1550[170]):

$h_{nat}(Age_L,Era)=\frac1{12}\alpha_{era}\exp(\beta_{era}(Age_L-20))\cdot(1,5-0,5\,H_L)$

com $(\alpha_{1771},\beta_{1771})=(0,0035;\,0,065)$ (mediana de óbito ~61 anos) e $(\alpha_{1950+},\beta_{1950+})=(0,0009;\,0,078)$ (mediana ~79 anos) (design).

Tabela A6.1 — Modos de Sucessão, Duração Empírica e Taxas Anuais Base de Saída por Regime e Era

| Tipo de Regime / Era | Sucessão Regular | Duração Média Empírica (anos) | Regular / Eleição %/ano (design) | Morte Natural %/ano (design) | Golpe / Elite %/ano (design) | Revolta Popular %/ano (design) | Assassinato %/ano (design) | Remoção Externa %/ano (design) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Monarquia Primogenitura (1771–1850) | Filho mais velho (Heir=2); regência se menor | 21,6[172] | 0,5% | 3,1% | 0,8% (4×–6× se Heir=1)[172] | 0,2% | 0,2% | 0,3% |
| Monarquia Eletiva / Senioridade (1771–1850) | Eleição nobiliárquica ou irmão mais velho | 9,1–12,4[172] | 0,5% | 4,2% | 3,8%[172] | 0,4% | 0,6% | 0,8% |
| República Oligárquica / Censitária (1771–1914) | Eleição restrita ou conselho patrício | 4,5–6,0 (design) | 14,0% | 2,5% | 2,0% | 0,6% | 0,3% | 0,3% |
| Democracia Parlamentar (1875–presente) | Eleição ou voto de desconfiança | 3,8–4,6 (média dem. 4,6; Archigos global 4,2 / med. 2,0)[11] | 22,0% | 0,8% | 0,2% | 0,1% | 0,1% | 0,1% |
| Democracia Presidencial (1875–presente) | Eleição fixa + limite de mandatos + impeachment | 4,5–5,5[11] | 17,5% | 0,8% | 0,8% (se baixa renda) | 0,2% | 0,2% | 0,1% |
| Autocracia de Partido Hegemônico (1946+) | Comitê central / politburo[179] | 8,5–12,0 (regime ~25,7 anos na regressão GWF)[180] | 5,5% | 2,4% | 1,8% | 0,4% | 0,2% | 0,2% |
| Regime Militar / Junta (1946+) | Rotação da junta ou contragolpe | 3,5–5,0 (mediana de regime: 8 anos)[181] | 6,0% | 1,0% | 11,0%[182] | 1,5% | 0,4% | 0,4% |
| Ditadura Personalista (1946+) | Sucessor escolhido à mão ou vácuo[183] | 8,0–11,0 (mediana de regime: 8 anos)[181] | 1,0% | 2,2% | 3,2% (cai c/ personalismo)[176] | 1,6% | 1,1% (sobe c/ personalismo)[176] | 0,6% |
| Modificador Populista (1900–2020) | Reeleição prolongada / erosão de limites | 8,0 (2× não populista)[144] | × 0,45 | × 1,0 | × 1,8 (incl. impeachment/crise)[144] | × 1,5 | × 1,3 | × 1,0 |

Nas autocracias pós-1945, as proporções relativas das saídas não constitucionais preservam os registros de Svolik (2012)[182] (67,7% golpes, 20,5% revoltas e pressão democratizante, 6,6% assassinatos, 5,3% intervenção estrangeira). A taxa empírica de sucesso de tentativas de golpe é de 47,1%, contra 24,3%–26% para atentados de assassinato (taxa anual de atentados contra ditadores de 3,0% ao ano)[176]; em uma amostra ampla (1875–2004, 298 atentados), armas de fogo têm ~30% de letalidade contra 7% de explosivos, e assassinatos bem-sucedidos elevam em +9 p.p. a chance de transição de regime e em +11 p.p. a legalidade das sucessões futuras[184]. O destino pós-cargo — punição (exílio, prisão ou morte) atinge 41% dos autocratas contra 7% dos democratas[164] — amplia a resistência do governante a ceder o poder, a menos que negocie uma constituição herdada (holdover constitution), que reduz o risco de punição pós-transição de 12%–18% para 4%–6%[185].

Atrasos em anos: Janela de oportunidade institucional após morte aleatória de líder em autocracia: 1–5 anos, elevando a probabilidade de reforma institucional coesa em +6 p.p. em regimes com fracas restrições executivas[186].

Gatilhos quantitativos de eventos: Crise de Vácuo Sucessório: morte natural em regime com Pers > 0,65 ou Her > 0,60 sem herdeiro designado (Heir = 0) → janela de 12 meses com risco de golpe ou guerra civil multiplicado por 3,0× (design).

Alavancas do jogador (1ª e 2ª ordem):

- Formalizar Primogenitura / Regra Sucessória Institucionalizada — 1ª ordem: corta o risco de golpe de elite pela metade e mais que dobra a duração esperada do reinado[172]; 2ª ordem: pode colocar no poder um líder jovem ou de baixa competência ($T_{edu}$ aleatório), exigindo regência se menor de idade.

- Construir Base de Poder para Sucessor Designado — 1ª ordem: fortalece lealdade de novos quadros (Burocracia/FA) e protege o sucessor pós-transição[183]; 2ª ordem: marginaliza elites da coalizão anterior, elevando temporariamente o risco de cisão interna[183].

- Purgar Círculo Interno (Personalização) — 1ª ordem: reduz golpes de rearranjo interno em até -60%[176]; 2ª ordem: eleva a incidência de atentados de assassinato (até ~3%/ano[177]), corrói $C_{est}$ e agrava o risco de punição severa em caso de queda.

## Parte B — Cenário 1771

### B1. Economia Pré-Industrial e Mercantilista

Em 1771, o motor substitui a função de produção industrial do Documento 1 (ativada gradualmente pelo peso setorial $\theta_{ind}$) por uma economia orgânica malthusiana acoplada a um setor mercantil-protoindustrial. Conforme Ashraf e Galor (2011) e Galor (2011), sob terra fixa $X$, melhorias pontuais de produtividade $A$ elevam temporariamente o salário real $w_t$, induzindo expansão demográfica — sobretudo pelo freio preventivo (preventive check, via casamento precoce e fecundidade, empiricamente mais forte que o freio positivo da mortalidade[187]) — até que rendimentos decrescentes devolvam o salário ao nível de subsistência[101]. Contudo, como apontam Crafts e Mills (2009), a meia-vida do ajuste malthusiano é secular (> 300 anos em suas estimativas empíricas)[187], permitindo que economias comerciais de salários altos sustentem décadas de renda acima da subsistência e escapem da armadilha se o ritmo de inovação superar a diluição populacional[187].

Quatro instituições pré-industriais moldam esse ambiente. Primeiro, a proto-indústria (putting-out system) mobiliza trabalho rural sazonal com capital mercantil fora do alcance das corporações urbanas. Segundo, as guildas capturam o debate entre Sheilagh Ogilvie (2019) — redes particularistas que extraem rendas monopolistas em aliança com elites políticas, excluem mulheres e forasteiros e bloqueiam inovações técnicas[192] — e S. R. Epstein — contratos de aprendizagem que transmitem ofícios artesanais[195]. Terceiro, as companhias de comércio privilegiadas (como a VOC, 1602–1799, e a EIC, 1600–1858) combinam monopólio marítimo com prerrogativas soberanas (cunhagem, exércitos privados e arrecadação territorial, como o Diwani de Bengala de 1765 sobre > 10 milhões de habitantes), gerando receitas e projeção naval, mas também corrupção, bolhas especulativas (Bengal Bubble de 1769) e resgates parlamentares (Regulating Act de 1773)[196]. Quarto, o Estado fiscal-militar (Brewer, 1989) e a revolução financeira determinam a capacidade de financiar guerras prolongadas mediante burocracia centralizada de excise e alfândega[25] somada a dívida pública consolidada perpétua (Consols a 3%–3,5%[33]). Em 1788, a França carregava dívida/PNB de 65% pagando 4,4% do PIB em juros (taxa efetiva implícita de ~6,8%), enquanto a Grã-Bretanha sustentava dívida/PNB de 182% (e > 300% após 1815) pagando 6,0% do PIB em juros (taxa implícita de ~3,3%)[157]. Conforme Sussman e Yafeh (2006), reformas constitucionais não derrubam o risco soberano da noite para o dia: a convergência exige décadas de cumprimento fiscal[32].

#### Tabela de Variáveis (Subsistema B1)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Terra Arável Efetiva | $X_{eff}$ | Estoque | > 0 | ha equiv. | Terra doméstica $X_{dom}$ acrescida de "acres fantasmas" via comércio/colônias e carvão (B2)[199]. |
| Força das Guildas | $G_{guild}$ | Estoque | 0–1 | índice | 0 = abolidas/enfraquecidas (Inglaterra 1771); 1 = monopólio rígido (Europa Central/Mediterrânea)[192]. |
| Capital Mercantil e Proto-Indústria | $K_{merc}$ | Estoque | ≥ 0 | US$ 2021 | Acumula lucros de comércio exterior, frete e putting-out; financia a mecanização inicial. |
| Monopólio de Companhias Privilegiadas | $Comp_{priv}$ | Estoque | 0–1 | índice | Grau de delegação soberana comercial/colonial (VOC/EIC); gera taxas de concessão e poder naval, mas eleva corrupção e risco de resgate[197]. |
| Índice Mercantilista (Proteção) | $Merc$ | Estoque | 0–1 | índice | Tarifas altas + Atos de Navegação + restrições de exportação de insumos (John Nye demonstra que a proteção britânica permaneceu elevada bem dentro do século XIX[200]). |
| Credibilidade Soberana | $\Phi_{cred}$ | Estoque | 0–1 | índice | Acumula lentamente em regimes com controle legislativo do orçamento e histórico sem calotes[32]. |

#### Equações de Atualização (Trimestral/Anual)

Produção orgânica-agrária ($Y_{agr}$), ajuste populacional malthusiano, efeito dual das guildas e prêmio de risco soberano:

$Y_{agr,t}=A_{agr,t}(X_{eff,t})^{\alpha}(L_{agr,t})^{1-\alpha},\ \alpha=0,35$

$g_{L,malth,t}=\beta_M\ln(w_t/w_s)-\mu_{choque,t},\quad\beta_M=0,015/\text{ano (meia-vida}\approx132\text{ anos)}$

$g_{A,man,t}=g^{base}_A(1-0,65\,G_{guild,t}),\quad\Delta H_{art,t}=0,012\,G_{guild,t}(1-0,5\,G_{guild,t})-\delta_HH_{art,t}$

$r_{sov,t}=0,030+0,075(1-\Phi_{cred,t})+0,040\max(0,d_t-0,80)(1-0,7\,\Phi_{cred,t})$

$\Phi_{cred,t+1}=\Phi_{cred,t}+0,035\,(ConfLeg_t\cdot LibComp_t\cdot B_{fin,t}-\Phi_{cred,t})-0,45\,\mathbb I(Default_t)$

Atrasos em anos: Convergência de $\Phi_{cred}$ após reforma parlamentar/fiscal: 20–35 anos (meia-vida ≈ 20 anos[53]); expansão da proto-indústria rural após relaxamento de guildas ou abertura mercantil: 5–12 anos; resposta demográfica malthusiana a choques salariais: 15–50 anos (design).

Gatilhos quantitativos de eventos: (1) Crise de Subsistência / Fome de Antigo Regime: quebra de safra > 20% com $WR_{bb}<1,0$ e bloqueio a importações de grãos → mortalidade +1,5%–4,0% e motins do pão; (2) Bolha e Resgate de Companhia Privilegiada: $Comp_{priv}>0,60$ e custos militares coloniais > lucro comercial por 3 anos → quebra acionária e crise de liquidez (modelo Bengal Bubble 1769 / Regulating Act 1773[197]), obrigando o Estado a estatizar a administração ou sofrer pânico bancário; (3) Crise Fiscal da Coroa: serviço da dívida > 45% da receita tributária com $\Phi_{cred}<0,40$ (âncora França 1788[157]) → força convocação de estamentos ou calote.

Alavancas do jogador (1ª e 2ª ordem):

- Abolir Privilégios de Guildas — 1ª ordem: reduz $G_{guild}$ em -0,50, barateia manufaturas e gera protestos de artesãos urbanos ($C_2/C_3$); 2ª ordem: destrava mecanização e entrada de trabalhadores rurais e mulheres nos ofícios urbanos (âncora holandesa de 1750[192]).

- Instituir Atos de Navegação e Tarifas Mercantilistas ($Merc$) — 1ª ordem: eleva receita alfandegária (+1%–2% do PIB), fortalece a marinha mercante e agrada o Grande Capital doméstico; 2ª ordem: eleva risco de retaliação/guerra comercial com rivais e encarece insumos importados.

- Consolidar Dívida Perpétua (Consols) com Controle Parlamentar — 1ª ordem: exige cessão de aprovação orçamentária ao Legislativo (ConfLeg +0,20); 2ª ordem: reduz gradualmente o juro soberano de ~7%–10% para 3%–4% em duas décadas, multiplicando o teto de financiamento em guerras longas[33].

### B2. Gatilhos da Revolução Industrial e da Grande Divergência

A transição para o crescimento sustentado combina quatro forças cujos pesos relativos são objeto de vivo debate historiográfico — e que o motor integra de modo multiplicativo para que nenhum fator isolado garanta a decolagem. Primeiro, na tese de preços relativos de Robert Allen (2009), tecnologias poupadoras de trabalho e intensivas em capital/energia só são rentáveis onde salários são altos e o carvão é extraordinariamente barato (como Newcastle e Liège/Mons)[202]: segundo síntese de seus cálculos, uma fiandeira mecânica de Arkwright rendia 40% ao ano na Grã-Bretanha contra 9% na França (abaixo do custo de oportunidade do capital de 15%)[205] — embora análises críticas (como a revisão de Crafts sobre a spinning jenny) mostrem que essa rentabilidade é sensível às premissas de utilização da máquina e reforçam o papel complementar do Iluminismo Industrial de Joel Mokyr (2009), isto é, a oferta de conhecimento científico-técnico e artesãos qualificados que respondem aos sinais de preço[206].

Terceiro, a transição energética orgânica → mineral (Wrigley, 2010) e os "acres fantasmas" coloniais (Pomeranz, 2000) rompem o teto ecológico da terra fixa: na Inglaterra, o carvão saltou de 17% para 81% da matriz energética até 1810 (enquanto seu preço real em Londres caiu 40% mesmo com a produção das minas crescendo 18 vezes[207]), poupando 11,2 milhões de acres equivalentes de floresta em 1800, somados a 25–30 milhões de acres fantasmas provenientes de açúcar, algodão e madeira importados por volta de 1830 (estimativa revisada por Theodoridis, Warde e Kander para 90–127 milhões de acres em 1832)[199]. Como contraponto, Clark e Jacks (2007) estimam que a renda pura das reservas de carvão teve contribuição modesta antes da década de 1830, reforçando que o gargalo energético era o de sustentar a expansão sem estrangulamento[199]. Quarto, seguindo Crafts e Harley (1992) e Bouscasse et al. (2024), o salto da PTF agregada é gradual (cerca de 0,1%/ano em 1760–1800, subindo para 0,35%–0,6%/ano entre 1800 e 1860), enquanto a verdadeira revolução inicial ocorre na realocação estrutural do trabalho da agricultura para a indústria[209].

[Figura doc9/image182: Armadilha malthusiana e decolagem industrial]

#### Tabela de Variáveis (Subsistema B2)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Acessibilidade de Carvão Mineral | $Coal_i$ | Estoque | 0–1 | índice | Função de reservas geológicas provinciais + canais/ferrovias; reduz o preço local da energia $P_E$. |
| Razão Salário-Energia | $\Omega_{wE}$ | Latente | 0,2–10 | índice norm. | $\Omega_{wE}=\dots$ (normalizado em 1,0 na França/Pequim de 1771; 3,5–5,0 nas bacias carboníferas britânicas[202]). |
| Estoque de Conhecimento Útil | $U_{know}$ | Estoque | 0–1 | índice | Iluminismo Industrial (Mokyr): sociedades científicas, patentes, artesãos qualificados ($H_{art}$) e $Lit$[206]. |
| Taxa de Retorno da Mecanização | $IRR_{mec}$ | Latente | -0,10–0,60 | %/ano | Retorno esperado de adotar máquinas da Era Perez ativa[205]. |
| Peso do Setor Industrial | $\theta_{ind}$ | Estoque | 0–0,55 | fração PIB | Interpola continuamente o regime malthusiano (B1) para o motor estoque-fluxo do Documento 1. |
| Índice de Acres Fantasmas | $GA_i$ | Fluxo | 0–2,5 | razão | Terra equivalente poupada por carvão + importações líquidas de algodão/açúcar/grãos sobre a terra doméstica[199]. |

#### Equações da Decolagem Industrial e da Grande Divergência (Tick Trimestral)

$IRR_{mec,t}=0,06\,\Omega^{0,75}_{wE,t}\left(0,4+0,6\frac{w_t}{r_{K,t}}\right)(1-0,45\,G_{guild,t})(0,5+0,5\,ProtProp_t)+0,08\,D^{ext}_{tech,t}$

$\Delta\theta_{ind,t}=\mathrm{clip}_{[-0,005;\,0,025]}(\psi_{ind}\max(0,IRR_{mec,t}-r_{hurdle,t})\,U^{0,6}_{know,t}(1+0,35\,GA_t)(1-\theta_{ind,t}))$

$Y_t=(1-\theta_{ind,t})Y_{agr,t}+\theta_{ind,t}Y_{mod,t},\quad X_{eff,t}=X_{dom}(1+GA_t)$

Onde $r_{hurdle,t}=r_{sov,t}+0,10$ é a taxa mínima de atratividade (âncora de ~15% na Europa do séc. XVIII[205]), $ProtProp_t$ é a segurança jurídica de propriedade (Documento 2), $\psi_{ind}=0,05$/ano (design) e $D^{ext}_{tech,t}$ é a difusão tecnológica internacional (crescente conforme pioneiros barateiam máquinas e elevam a eficiência térmica do carvão, viabilizando o catch-up posterior de economias de salários médios).

Três armadilhas explicam por que países ficam para trás sem necessidade de roteiro: (a) Armadilha de Salários Baixos e Energia Cara ($\Omega_{wE}<1,2$), na qual máquinas iniciais dão prejuízo ($IRR_{mec}<r_{hurdle}$) e economias como China ou Índia permanecem racionalmente na manufatura intensiva em mão de obra até o barateamento futuro das máquinas; (b) Bloqueio Institucional, quando guildas fortes ($G_{guild}>0,60$), baixa proteção de propriedade ou elites agrárias capturam o Estado; e (c) Desindustrialização Periférica, quando a abertura comercial prematura frente a um pioneiro industrial destrói o artesanato local ($K_{merc}$) se o país não combinar tarifas nascentes com infraestrutura e educação.

Atrasos em anos: Da primeira mecanização têxtil ao impacto macroeconômico claro na PTF: 20–40 anos (Crafts–Harley: 0,1%/ano em 1760–1800 → 0,35%/ano em 1800–1830[209]); retorno de escolas técnicas e academias científicas sobre $U_{know}$: 10–18 anos (design).

Gatilhos quantitativos de eventos: (1) Transição de Era Tecnológica (Pioneiro): quando algum país atinge $\theta_{ind}\ge0,22$, $Coal_i\ge0,50$ e $U_{know}\ge0,55$, inicia a Era 2 de Perez (Vapor e Ferrovias), derrubando o custo relativo das máquinas para retardatários; (2) Agitação Ludista: $\Delta\theta_{ind}>+1,2$ p.p./ano com salário médio real estagnado (competição fábrica vs. artesanato durante a fase inicial de desigualdade crescente[191]) → dispara sabotagem industrial e conflito urbano.

Alavancas do jogador para acelerar ou bloquear a industrialização (1ª e 2ª ordem):

- Acelerar — Financiar Canais/Ferrovias e Prospecção de Carvão — 1ª ordem: custa 1,5%–3,0% do PIB/ano e reduz $P_E$ interno em até -40% (âncora da queda real do carvão em Londres[207]); 2ª ordem: eleva $\Omega_{wE}$ e viabiliza $IRR_{mec}>r_{hurdle}$ mesmo longe das minas.

- Acelerar — Lei de Patentes e Sociedades Técnico-Científicas — 1ª ordem: eleva $U_{know}$ (+0,03/ano, design) e desagrada guildas; 2ª ordem: acelera microinvenções e encurta a distância frente ao líder tecnológico.

- Acelerar (Retardatários) — Tarifa de Indústria Nascente + Banco de Fomento — 1ª ordem: encarece bens de consumo (reduz $WR_{bb}$ temporariamente) e gera atrito diplomático com o hegemon industrial; 2ª ordem: protege $K_{merc}$ doméstico até alcançar escala industrial competitiva.

- Bloquear — Proteger Guildas, Proibir Cercamentos e Fechar Portos — 1ª ordem: preserva estabilidade social imediata, apoio da Elite Agrária e do Clero, contendo agitação urbana; 2ª ordem: trava $\theta_{ind}<0,10$, produz defasagem militar crítica em 40–60 anos e eleva o risco de subordinação semicolonial.

### B3. Regimes do Antigo Regime e Caminhos de Transição

Em 1771, quase todos os Estados soberanos exibem Poliarquia abaixo de 0,15 na escala do Historical V-Dem[7] e organizam-se em sociedades de estamentos (Clero, Nobreza e Terceiro Estado) onde direitos fiscais, jurídicos e militares dependem de status corporativo[27]. A Tabela B3.1 mapeia os cinco tipos clássicos do Antigo Regime diretamente para o vetor contínuo de 9 eixos do simulador e para os 8 Grupos de Interesse do Documento 2.

#### Tabela B3.1 — Mapeamento do Antigo Regime para o Vetor Contínuo de 9 Eixos (design, âncora Historical V-Dem [cite: 7, 213])

Eixos (todos em [0, 1]): Pol = Poliarquia, Lib = Componente Liberal, Leg = Dependência de Confiança Legislativa, Pers = Personalismo, Mil = Poder Militar, Part = Partido Hegemônico, Cler = Tutela Clerical, Olig = Oligarquia, Her = Hereditariedade.

| Regime do Antigo Regime | Título Gerado | Pol | Lib | Leg | Pers | Mil | Part | Cler | Olig | Her | Coalizão Dominante nos 8 GI |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Monarquia Absoluta (ex.: França 1771, Espanha, Rússia) | Rei / Imperador / Czar | 0,03–0,08 | 0,08–0,22 | 0,00–0,10 | 0,65–0,85 | 0,40–0,65 | 0,00 | 0,35–0,65 | 0,55–0,75 | 0,90–1,00 | EA (Nobreza) + IR (Alto Clero) + FA + BUR da coroa[27] |
| Monarquia Limitada / Parlamentar (ex.: Grã-Bretanha 1771, Suécia) | Rei (com Primeiro-Ministro) | 0,16–0,28 | 0,45–0,62 | 0,55–0,80 | 0,15–0,30 | 0,15–0,30 | 0,00 | 0,15–0,30 | 0,55–0,70 | 0,80–0,95 | EA (Gentry) + GC (Mercantil/Finanças) + Parlamento[32] |
| República Oligárquica (ex.: Holanda, Veneza, Gênova, cantões suíços) | Stadtholder / Doge / Conselho | 0,12–0,25 | 0,38–0,58 | 0,50–0,75 | 0,10–0,25 | 0,15–0,35 | 0,00 | 0,10–0,25 | 0,75–0,95 | 0,15–0,45 | GC (Patriciado Comercial) + BUR urbana |
| Monarquia Eletiva / Estamental (ex.: Polônia-Lituânia, Sacro Império) | Rei Eleito / Imperador | 0,08–0,18 | 0,20–0,35 | 0,35–0,60 | 0,15–0,35 | 0,35–0,55 | 0,00 | 0,30–0,50 | 0,80–0,95 | 0,10–0,30 | EA (Magnatas com veto) + IR + GER[172] |
| Império Patrimonial / Burocrático (ex.: Qing, Otomano, Tokugawa) | Imperador / Sultão / Xogum | 0,02–0,06 | 0,05–0,18 | 0,00–0,05 | 0,55–0,80 | 0,50–0,75 | 0,00 | 0,25–0,70 | 0,45–0,70 | 0,85–1,00 | BUR (Mandarins/Divã) + FA (Janízaros/Samurais) + EA |

Os três estamentos mapeiam-se nos 8 GI da seguinte forma: o Primeiro Estado (Clero) corresponde a IR (guardando a clivagem empírica entre alto clero oriundo da nobreza — ≥ 75% dos bispos — e baixo clero paroquial camponês[27]); o Segundo Estado (Nobreza) concentra-se em EA e nos oficiais de FA; e o Terceiro Estado desdobra-se em GC (burguesia comercial/financeira), IE (advogados, profissionais liberais e filósofos), SIN (corporações e artesãos urbanos em 1771, convertidos em sindicatos modernos quando $L_{ind}\ge12\%$) e campesinato ($C_1/C_2$)[27].

#### Tabela de Variáveis (Subsistema B3)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Privilégio Fiscal Estamental | $Priv_{est}$ | Estoque | 0–1 | índice | Parcela da riqueza de EA e IR isenta de impostos diretos; gera ressentimento burguês e camponês[28]. |
| Estabilidade Dinástica | $Dyn_{stab}$ | Estoque | 0–1 | índice | Função de primogenitura (1,0) vs. eletiva (0,4), presença de herdeiro (Heir) e coesão da casa real[172]. |
| Pressão Constitucional | $P_{const}$ | Latente | 0–1 | índice | Cresce com o peso econômico de GC + IE, difusão liberal (A4) e estrangulamento fiscal da Coroa. |
| Onda Revolucionária Global | $Wave_{rev}$ | Fluxo (global) | 0–1 | índice | Pulso regional após colapso revolucionário de uma grande potência (tipo 1789/1848); decai em 24 meses[117]. |

#### Equações de Crise Dinástica e Caminhos de Transição

A probabilidade de Crise ou Guerra de Sucessão Dinástica após o falecimento de um monarca (Her > 0,50) ancora-se em Kokkonen e Sundell (2014, 2017)[172]:

$P(CriseSuc)=\mathrm{clip}_{[0,1]}(0,04+0,45\,\mathbb I(Heir=0)+0,22\,\mathbb I(Regra=Eletiva)+0,18\,\mathbb I(Heir=1)+0,15\,(Olig-0,5)_+)$

Os quatro caminhos de transição transformam diretamente o vetor de 9 eixos sem eventos roteirizados. Na Reforma "pelo Alto" (Constitucionalização Outorgada), quando $P_{const}\ge0,50$ e o governante possui $T_{edu}>0,30$ ou enfrenta crise fiscal iminente, o regime concede uma Carta (Lib +0,20, Leg +0,25, Pers -0,25, $Priv_{est}$ -0,40), reproduzindo os picos históricos de liberalização guiada das décadas de 1820 e 1860[217]. Na Revolução Burguesa-Popular (Tipo 1789), a crise fiscal da Coroa combinada com alto privilégio estamental e lealdade militar baixa zera Her, abole $Priv_{est}$ e $G_{guild}$, transfere o poder para GC/IE/SIN e abre uma janela de alta instabilidade com risco de guerra externa e deriva bonapartista caso o caos ultrapasse 36 meses[28]. Na Onda Contagiosa com Contrarrevolução (Tipo 1848), um pulso $Wave_{rev}>0,50$ em países com $O_{pol}<0,35$ deflagra levantes urbanos simultâneos; se FA permanece leal (≥ 0,55) ou potências conservadoras intervêm (como a Prússia na Saxônia, Baden e Württemberg e seu próprio autogolpe em dezembro de 1848[120]), ocorre contrarrevolução que preserva a monarquia com constituição censitária limitada (Lib +0,10, fim da servidão, contenção de Pol). Por fim, na Constitucionalização Gradual (Tipo Britânico/Nórdico), regimes que já operam com Leg >= 0,50 ampliam o sufrágio por reformas eleitorais sucessivas (+0,08 a +0,15 em Pol a cada 15–25 anos) impulsionadas por GC, SIN e $Lit$.

Atrasos em anos: Consolidação institucional pós-revolução: 5–15 anos; aprendizado contrarrevolucionário da IA após a primeira revolução numa onda regional: 0,25–1 ano (Weyland 2016[116]).

Gatilhos quantitativos de eventos: (1) Guerra de Sucessão: morte do monarca sorteia CriseSuc positivo → potências vizinhas com reivindicação dinástica ganham casus belli de 24 meses; (2) Revolução Tipo 1789: serviço da dívida > 45% da receita + $Priv_{est}>0,55$ + $\Psi>0,72$ + lealdade de FA < 0,45; (3) Onda Tipo 1848: $Wave_{rev}>0,50$ + $O_{pol}<0,35$ + $\Psi>0,45$ → dispara protestos sincronizados em 1–3 meses[119] (design).

Alavancas do jogador (1ª e 2ª ordem):

- Tributar Nobreza e Clero (Reduzir $Priv_{est}$) — 1ª ordem: eleva receita direta em +2% a +4% do PIB, mas derruba lealdade de EA e IR em -35 pontos (risco de rebelião aristocrática[28]); 2ª ordem: única via sustentável para evitar bancarrota fiscal sem ruptura revolucionária.

- Outorgar Constituição / Convocar Assembleia Nacional — 1ª ordem: alivia $\Psi$ em -0,20 e eleva $\Phi_{cred}$ no médio prazo; 2ª ordem: reduz o poder discricionário da Coroa (Pers cai) e transfere vetos ao Legislativo (Doc. 2).

- Abolir Servidão / Obrigações Feudais — 1ª ordem: reduz a renda de EA (ou exige títulos de indenização); 2ª ordem: libera mobilidade laboral campo–cidade, pré-condição para expandir $L_{ind}$ e modernizar o exército.

### B4. Colonialismo e Impérios

O subsistema colonial distingue quatro tipos de colônia, determinados pela mortalidade esperada de colonos (Acemoglu, Johnson e Robinson 2001, 2012[218]) e pelas dotações ecológicas de culturas de escala e mineração (Engerman e Sokoloff 1997, 2000[114]). Colônias de Povoamento (Settler) surgem em biomas de baixa mortalidade (≤ 25 óbitos/1.000/ano, clima temperado) com baixa densidade indígena sedentária, desenvolvendo assembleias representativas locais, alta igualdade entre colonos livres (em 1774, o poder de compra médio nas 13 Colônias igualava ou superava o da Inglaterra e País de Gales exceto no topo da distribuição[104]), carga tributária imperial mínima (estimativas secundárias apontam ~1 xelim/capita na Nova Inglaterra contra ~26 xelins na Grã-Bretanha[221], corroboradas por dados NBER mostrando que impostos coloniais mal cobriam uma fração da defesa imperial[222]) e grande demanda por manufaturas metropolitanas[191]. Colônias de Plantation (açúcar, algodão, tabaco, café) combinam extrema concentração fundiária (Gini da terra de 46–86 na América Latina e Caribe[114]), trabalho escravizado ou compulsório, $IER\to90\%$–100%[86] e forte fluxo de lucros e ghost acres[199]. Colônias Extrativas Territoriais (mortalidade de 70–250/1.000/ano[218] ou densa população nativa sedentária) operam por extração fiscal/mineral e trabalho forçado (mita, hut tax) com mínima provisão de bens públicos[26]. Entrepostos Comerciais controlam portos estratégicos e rotas de reexportação com baixo custo administrativo.

#### Trabalho Forçado, Escravidão e Abolição

A escravidão e o trabalho forçado são modelados factualmente como regime institucional de trabalho com retornos privados concentrados, custos políticos e morais crescentes e alternativas fiscais de abolição. Empiricamente, enquanto os lucros do tráfico negreiro equivaliam a cerca de 0,5% do PIB britânico, os lucros da posse de escravos em plantations foram estimados em cerca de 5% do PIB (~80% do investimento doméstico em seu auge, Solow 1993 citado em Heblich, Redding e Voth 2022[223]). Contudo, o sistema induz: (a) risco crônico de revoltas escravas em grande escala (âncora: Revolução Haitiana, 1791–1804[225]); (b) compressão de inovação mecânica e alfabetização local; (c) desgaste diplomático crescente após a difusão do abolicionismo (proibição britânica e americana do tráfico em 1807–1808[226]); e (d) dilema fiscal da emancipação. No Slavery Abolition Act britânico de 1833 (~800.000 libertados, excluindo a Índia da EIC até 1843), o Tesouro desembolsou £20 milhões em indenização aos proprietários — equivalente a ~40% da receita/despesa anual do orçamento ou ~5% do PIB, financiados por dívida perpétua quitada apenas em 2015 — somados a 4 anos de trabalho não remunerado ("aprendizado", 1834–1838)[223].

No motor, a abolição oferece três rotas (design): (1) Abolição Indenizada (Modelo Britânico 1833) — custo imediato de 4%–6% do PIB em dívida pública proporcional a $s_{forced}$, evitando secessão de EA, mas elevando $d_t$ por décadas; (2) Abolição Gradual / Ventre Livre (Modelo Hispano-Americano e Brasileiro, ex.: Peru 1821 e proibição do tráfico no Brasil em 1850[226]) — custo fiscal mínimo, reduz $s_{forced}$ em 6%–10%/ano, mas prolonga atritos morais e sanções por 15–30 anos; (3) Abolição Imediata Sem Indenização (Modelo Francês 1848 / Guerra Civil EUA 1865[227]) — custo fiscal zero e forte ganho de legitimidade, mas derruba lealdade de EA em -60 pontos e dispara alto risco de guerra civil se $s_{forced}>0,12$.

#### Tabela de Variáveis (Subsistema B4)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Mortalidade de Colonos | $Mort_{set}$ | Estoque (fixo) | 10–250 | óbitos/1.000/ano | Define o tipo colonial inicial (teto de 250/1.000 em AJR 2012[218]). |
| Fração de Trabalho Escravizado/Forçado | $s_{forced}$ | Estoque | 0–0,85 | fração da FT | Eleva margem primária de plantations/minas, deprime $Lit$ e $w_t$, eleva risco de revolta e penalidade moral. |
| Saldo Líquido Imperial (Metrópole) | $NetEmp_m$ | Fluxo | -5% a +5% | % PIB metrópole | Receita fiscal/comercial imperial menos gastos de defesa naval, guarnições e subsídios coloniais[29]. |
| Pressão Abolicionista | $P_{abol}$ | Estoque | 0–1 | índice | Sobe com Liberalismo, $Lit$, industrialização e abolição por potências hegemônicas; impõe bloqueio naval ao tráfico. |
| Desejo de Independência Colonial | $Indep_c$ | Estoque | 0–1 | índice | Acumula com choque fiscal pós-guerra, déficit representativo, nacionalismo crioulo e enfraquecimento metropolitano. |

#### Custo-Benefício do Império e Gatilhos das Independências (1776–1825)

A contabilidade imperial do motor incorpora o debate entre Patrick O'Brien (1988) / Davis e Huttenback (1986) e a revisão fiscal-comercial recente[29]. Do lado dos ganhos, bens comerciados ultramarinos geraram mais de 50% dos tributos indiretos britânicos por volta de 1800[29], forneceram ghost acres cruciais[199] e asseguraram altos retornos privados para investidores (GC)[232]. Do lado dos custos, defesa naval e guarnições recaíam desproporcionalmente sobre o contribuinte da metrópole (£0,71/capita em defesa e subsídios, ou £0,95/capita incluindo juros e agentes da Coroa na Grã-Bretanha pós-1860), transferindo renda dos contribuintes domésticos para investidores e colônias autônomas[232]. Consequentemente, $NetEmp_m$ é positivo em plantations e entrepostos prósperos em paz, mas torna-se negativo em impérios extensos de baixa renda ou durante guerras coloniais[233]:

$NetEmp_{m,t}=\sum_{c\in Col(m)}(Trib_{c\to m,t}+\tau_{alf,m}Com_{m,c,t}-Def_{m\to c,t}-Adm_{m\to c,t})$

Os gatilhos das independências das Américas (1776–1825) refletem dois mecanismos empíricos distintos: nas colônias de povoamento (1776), a tentativa metropolitana pós-Guerra dos Sete Anos de cobrar novos tributos (ainda que modestos, como ~1% da renda nos Townshend Acts) sem representação política[222]; nas colônias ibéricas (1808–1825), o acúmulo de ressentimento contra reformas fiscais centralizadoras (Reformas Borbônicas, revoltas de Túpac Amaru II em 1780 e Comuneros em 1781) detonado pela invasão/decapitação política da metrópole em guerra europeia[224]:

$\Delta Indep_{c,t}=0,06\max(0,\Delta\tau_{m\to c,t})(1-RepImp_c)+0,08\,ChoqueMet_{m,t}+0,05\,S_{c,Nac}+0,04\frac{Y_c}{Y_m}+0,05\,ContagioIndep\dots$

Atrasos em anos: Escalada tributária colonial até guerra de independência: 5–12 anos (âncora: 1763–1776); consolidação ou fragmentação pós-independência (caudilhismo e guerras fronteiriças): 10–25 anos[235].

Gatilhos quantitativos de eventos: (1) Revolta de Colônia de Povoamento: $Indep_c\ge0,70$ com $RepImp_c<0,30$ → declaração de independência e guerra; (2) Revolta Escrava em Massa: $s_{forced}\ge0,50$ + $Wave_{rev}>0,40$ + guarnição fraca → revolução de emancipação (modelo Haiti 1791); (3) Ruptura por Colapso Metropolitano: ocupação da capital ou queda dinástica na metrópole (ChoqueMet = 1) adiciona +0,35 instantâneo a $Indep_c$ em todas as colônias com $Indep_c\ge0,35$ (modelo 1808–1825[224]) (design).

Alavancas do jogador (1ª e 2ª ordem):

- Aumentar Tributos Coloniais / Centralizar Administração — 1ª ordem: alivia déficit pós-guerra da metrópole (+0,5%–1,5% do PIB); 2ª ordem: dispara $Indep_c$ e boicotes comerciais (âncora Townshend Acts[222]).

- Conceder Estatuto de Domínio / Autonomia Legislativa ($RepImp_c\uparrow$) — 1ª ordem: corta a extração fiscal direta pela metade; 2ª ordem: reduz $\Delta Indep_c$ em -70%, preservando aliança militar e comércio preferencial por décadas.

- Proibir Tráfico e Decretar Abolição (escolhendo via) — 1ª ordem: custo fiscal ou político conforme a via escolhida; 2ª ordem: destrava pressão diplomática antiescravista contra rivais, acelera formalização salarial e elimina risco de revolta escrava.

### B5. Estado Inicial de um Mundo Procedural em 1771

Para gerar um mundo fictício coerente de 30 a 40 países distribuídos sobre 3–4 continentes e zonas climáticas (Documento 4), o motor instancia 1771 a partir de 6 arquétipos, calibrados pelas faixas empíricas da Tabela A3.1.

#### Tabela B5.1 — Distribuição de Atributos dos 6 Arquétipos do Cenário 1771 (design, ancorado em A3.1, B1 e B3)

| Arquétipo (Qtd. em 36 países) | Províncias | Pop. (M) | PIB/cap (US$ 2021) | Cest​ / Kcad​ | Coal / Uknow​ | Regime (Tabela B3.1) | Gguild​ / Privest​ | Moeda / Dívida (% PIB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Império Marítimo (2–3 países) | 8–14 + 3–6 colônias | 8–18 | 2.400–3.650 | 0,45–0,65 / 0,30–0,60 | 0,40–0,90 / 0,40–0,65 | Mon. Limitada ou Absoluta Mercantil | 0,20–0,45 / 0,25–0,50 | MET/BIM (1 com BC) / 60%–160% |
| 2. Império Continental (4–5 países) | 14–28 | 20–120 | 1.150–2.200 | 0,25–0,50 / 0,20–0,55 | 0,15–0,60 / 0,15–0,45 | Mon. Absoluta ou Império Patrimonial | 0,55–0,85 / 0,55–0,85 | MET/BIM / 15%–70% |
| 3. Reino Agrário (8–10 países) | 5–12 | 4–20 | 1.150–1.900 | 0,20–0,40 / 0,15–0,45 | 0,10–0,50 / 0,10–0,35 | Mon. Absoluta ou Mon. Eletiva | 0,60–0,90 / 0,60–0,85 | MET / 5%–45% |
| 4. Cidade-Estado Comercial (3–4 países) | 1–3 | 0,5–3 | 3.800–5.350 | 0,55–0,75 / 0,55–0,85 | 0,10–0,35 / 0,50–0,70 | República Oligárquica | 0,40–0,75 / 0,20–0,40 | BIM + Banco Público / 80%–180% |
| 5. Colônia (4 subtipos) (10–12 entidades) | 3–8 | 0,8–12 | 1.050–3.150 | 0,18–0,40 / 0,10–0,35 | 0,05–0,50 / 0,05–0,45 | Dependente (Assembleia local se settler) | 0,15–0,50 / 0,30–0,75 | Moeda da metrópole / 0%–25% |
| 6. Fronteira sem Estado (3–4 zonas) | 4–8 | 0,5–4 | 730–1.050 | 0,05–0,15 / 0,00–0,05 | 0,05–0,40 / 0,02–0,08 | Descentralizado / Chefias | 0,00 / 0,10–0,25 | Escambo/MET / 0% |

Regras de geração e invariantes em 1771 (design): (1) Garantia de Candidatos Industriais: ao menos 1 Império Marítimo (ou Cidade-Estado com bacia carbonífera adjacente) nasce com $Coal_i\ge0,75$, $WR_{bb}\ge3,0$, $G_{guild}\le0,30$ e $U_{know}\ge0,50$, impedindo mundos "mortos" sem jamais pré-determinar qual país vencerá a industrialização (outros 2–3 países começam próximos do limiar, destraváveis pelo jogador via B2); (2) Distribuição Colonial Coerente: cada Império Marítimo recebe 3–6 colônias coerentes com $Mort_{set}$ do bioma (ao menos 1 settler, 1–2 plantations com $s_{forced}\in[0,35;\,0,75]$ e 1–2 extrativas/entrepostos); (3) Assimetria Fiscal-Militar: exatamente 1 Império Marítimo e 1–2 Cidades-Estado iniciam com Banco Central emissor e dívida consolidada ($\Phi_{cred}\ge0,65$), enquanto Impérios Continentais começam com crédito caro ($\Phi_{cred}\le0,35$) e elevado $Priv_{est}$; (4) Neutralidade Nominal: nenhum país carrega nome, mapa ou evento histórico fixo.

## Parte C — Cenário 1950

### C1. Sistema Internacional de 1950 (Guerra Fria, Blocos e Bretton Woods)

O cenário de 1950 começa sob uma ordem internacional estruturalmente oposta à de 1771: bipolaridade nuclear entre duas superpotências (uma capitalista, emissora da moeda de reserva, e uma socialista de planejamento central), acompanhada pela Norma de Integridade Territorial ($\nu_{terr}=0,85$, Carta da ONU[153]), pelo sistema Bretton Woods (FMI com cotas iniciais proporcionais a US$ 8,8 bi — sendo US$ 2,75 bi do hegemon — e Stand-By Arrangements[51], Banco Mundial e paridades ajustáveis em dólar/ouro) e por um Plano de Reconstrução modelado no Plano Marshall (US$ 12,3–13 bilhões destinados a 16 países da Europa Ocidental entre 1948 e 1952[50]).

Empiricamente, Eichengreen e Uzan (1992) demonstraram que o principal efeito do Plano Marshall não foi a mera injeção de capital, mas a condicionalidade que facilitou a estabilização financeira, o controle inflacionário e a liberalização de preços e produção, destravando o investimento privado e a integração comercial regional[147]. Na arena militar, a dissuasão nuclear (MAD) bloqueou o choque direto entre os polos, mas impulsionou guerras por procuração (proxy wars): conforme Kalyvas e Balcells (2010), entre 1944 e 1988, 65,2% das guerras civis foram irregulares (guerrilha revolucionária financiada e doutrinada externamente, contra 32,7% em 1989–2004), sustentadas por fluxos massivos de armas e instrutores (a URSS transferiu US$ 23 bilhões à África Subsaariana entre 1956 e 1988; em Angola, os EUA forneceram > US$ 50 milhões à UNITA — quase 10% do PIB angolano — enquanto a URSS injetou ~US$ 1 bilhão em 1986–1987 e US$ 4 bilhões na década anterior[131]). Como contrapeso diplomático, países recém-independentes e periféricos podem articular o Bloco Não Alinhado (âncoras: Conferência de Bandung em 1955 e fundação em Belgrado em 1961), barganhando financiamento bilateral dos dois polos e reivindicando reforma nos termos de troca[238].

#### Tabela de Variáveis (Subsistema C1)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Alinhamento de Bloco | $Bloc_i$ | Estoque (enum) | {OESTE, LESTE, NAM, NEUTRO} | categoria | Define guarda-chuva nuclear, acesso a FMI/Plano de Reconstrução ou COMECON e pactos militares (OTAN 1949 / Pacto de Varsóvia 1955[50]). |
| Tensão Bipolar Global | $T_{CW}$ | Estoque (global) | 0–1 | índice | Sobe com crises nucleares, proxy wars e corrida armamentista; ≥ 0,85 dispara crise de mísseis; cai com tratados (SALT/INF[241]). |
| Fluxo de Ajuda de Reconstrução | $Aid_{MP,i}$ | Fluxo | 0%–4% | % PIB/ano | Transferência de 4–5 anos condicionada a estabilização fiscal e liberalização de preços (modelo Marshall[147]). |
| Cota e Acesso ao FMI | $Q_{IMF,i}$ | Estoque | > 0 | % PIB | 1ª parcela (25% gold tranche) automática; parcelas de crédito (Stand-By) impõem metas fiscais/monetárias[51]. |
| Fluxo de Patrocínio Proxy | $Proxy_{p\to r}$ | Fluxo | 0%–10% | % PIB alvo | Financiamento de superpotência $p$ para rebeldes ou contrainsurgência no país periférico $r$[131]. |
| Carga de Corrida Armamentista | $ArmRace_p$ | Fluxo | 4%–18% | % PIB | Piso de gasto militar das superpotências para paridade estratégica (séries compiladas dos EUA: 4,5%–13,8% PIB, média ~7%[152]; fardo soviético sustentado de dois dígitos drenando o setor de máquinas[242], parametrizado em 10%–18%, design). |

#### Regras de Atualização (Tick Trimestral)

O impacto da ajuda de reconstrução sobre o crescimento potencial $g_{Y,i}$ e a probabilidade mensal de guerra por procuração num país periférico ($C_{est,r}<0,50$) seguem:

$\Delta g^{MP}_{Y,i}=0,25\,Aid_{MP,i}+0,018\,CompEstab_i\cdot\mathbb I(Aid_{MP,i}>0)$

$P(Proxy_{r,t})=P^{civil}_{base}(r)\cdot(1+1,4\,T_{CW,t}FracEtn_r+0,8\,\mathbb I(IdeoShift_r))$

onde $CompEstab_i\in[0,1]$ mede o cumprimento das metas de estabilização financeira e liberalização. Quando $Proxy_{p\to r}$ está ativo, o conflito assume a tecnologia de guerra irregular, reduzindo em 40% a vantagem convencional estatal e dobrando a duração média da guerra civil[131] (design).

Atrasos em anos: Efeito de estabilização do Plano de Reconstrução: 2–4 anos; exaustão fiscal de superpotência sob corrida armamentista excessiva ($ArmRace_p>14\%$ do PIB com crescimento < 2%): 10–20 anos; articulação diplomática do Bloco Não Alinhado: 5–10 anos (design).

Gatilhos quantitativos de eventos: (1) Crise Nuclear / Beira do Abismo: $T_{CW}\ge0,85$ + instalação de vetores nucleares na fronteira do rival → evento de barganha estratégica (recuo, tratado de distensão ou guerra termonuclear); (2) Fim Endógeno da Guerra Fria: se uma superpotência sofre estagnação ($g_y<0,5\%$ por 5 anos) somada a $ArmRace_p>14\%$ do PIB e perda de controle sobre ≥ 40% dos satélites → colapso do bloco, queda de $T_{CW}<0,25$, encerramento do patrocínio proxy (encurtando guerras civis irregulares[131]) e onda de difusão liberal/neoliberal (A4) (design).

Alavancas do jogador (1ª e 2ª ordem):

- Aderir ao Bloco Ocidental / Bloco Socialista / Não Alinhados — 1ª ordem: blocos oferecem guarda-chuva nuclear e crédito/tecnologia; NAM preserva soberania e permite barganha bilateral; 2ª ordem: alinhamento restringe guinadas ideológicas domésticas (risco de intervenção do líder de bloco) e corta comércio com o polo oposto.

- Assinar Acordo Stand-By com o FMI — 1ª ordem: injeta liquidez $R_{fx}$ e estanca ataques cambiais[51]; 2ª ordem: impõe condicionalidade fiscal/monetária (corte de subsídios e juros altos), desgastando apoio de SIN e $C_1/C_2$ e impulsionando $V_{Neolib}$ ou $V_{Pop}$ (A4).

- Financiar Guerrilhas / Contrainsurgência em Terceiros Países — 1ª ordem: custa 0,3%–1,0% do PIB da superpotência e desgasta o rival sem risco nuclear direto; 2ª ordem: eleva $T_{CW}$ e pode gerar atoleiro militar com alto $WW$ doméstico.

### C2. Descolonização (1945–1975)

Em 1945, apenas 4 países africanos eram independentes (Egito, Etiópia, Libéria e África do Sul), e David Strang (1990) contabiliza cerca de 130 dependências coloniais que alcançaram soberania ou integração plena entre 1870 e 1987[244]. Em apenas três décadas (1945–1975), praticamente todos os grandes impérios coloniais desapareceram do mapa[246]. No simulador, a descolonização emerge de quatro pressões simultâneas: (1) exaustão econômica e destruição de capital nas metrópoles pós-guerra total[247]; (2) fortalecimento de partidos nacionalistas anticoloniais e veteranos coloniais; (3) pressão normativa internacional (como a "tese da água azul" adotada na ONU em 1952 e o anticolonialismo competitivo das superpotências[245]); e (4) efeito dominó intraimperial, em que guerras prolongadas em uma ou duas colônias (Indonésia 4 anos, Indochina 8 anos, Argélia 8 anos, África Portuguesa ~13 anos) esgotam a metrópole e precipitam retiradas negociadas ou mudança de regime metropolitano (como a Revolução dos Cravos em Portugal em abril de 1974[249]).

A bifurcação entre via negociada e guerra de independência é governada sobretudo pela presença de minorias de colonos privilegiados (settlers) e pela autocracia metropolitana: onde colonos europeus concentravam poder econômico e terras (Argélia, Quênia, Angola, Moçambique, África Austral), bloquearam o sufrágio da maioria e arrastaram a metrópole para contrainsurgências de violência extrema[249].

Após a emancipação, o novo Estado herda três passivos empíricos bem documentados. Primeiro, fronteiras artificiais e partição étnica (Michalopoulos e Papaioannou 2016): na África, 229 grupos étnicos (27,7% da amostra, no corte de ≥ 10% do território histórico dividido) foram repartidos por fronteiras coloniais[252]. Comparados a grupos intactos, grupos particionados registram +7% a +8% de probabilidade de conflito civil, +40% de intensidade geral (+65% em conflitos com o Estado), +55% de duração (+75% estatal), +7 p.p. de discriminação política, +11% a +14% de chance de guerra civil étnica e +7% de intervenção militar estrangeira via santuários co-étnicos vizinhos[252]. Segundo, baixa capacidade territorial inicial (broadcasting power, Herbst 2000): o alcance estatal decai rapidamente fora da capital e dos portos[252], embora Estados africanos recém-independentes tenham conseguido dobrar sua receita fiscal real nas primeiras duas décadas (de 9 para 18 dias equivalentes de trabalho entre 1960 e meados dos anos 1970) antes da crise da dívida dos anos 1980[26]. Terceiro, especialização primária e laços neocoloniais, incluindo a opção de preservar zonas monetárias garantidas pela ex-metrópole (como o Franco CFA[244]).

#### Tabela de Variáveis (Subsistema C2)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Norma Global Anticolonial | $Norm_{dec}$ | Estoque (global) | 0–1 | índice | Sobe de ~0,40 em 1950 para > 0,90 após 1965 via resoluções internacionais e independências acumuladas[245]. |
| Parcela de Colonos Privilegiados | $s_{settler}$ | Estoque | 0–0,25 | fração pop. | Acima de 0,03 (3%) eleva acentuadamente a chance de guerra de independência[250]. |
| Índice de Partição Étnica | $Part_{etn}$ | Estoque (fixo) | 0–1 | fração | Proporção dos Grupos Étnico-Regionais (GER) divididos por fronteira artificial com vizinhos[252]. |
| Tipo de Transição Colonial | $Trans_c$ | Estoque (enum) | {NEGOC, GUERRA} | categoria | GUERRA destrói ~20% do capital inicial e fortalece FA/partido revolucionário; NEGOC preserva burocracia e vínculos comerciais (design). |
| Alcance Territorial do Estado | $Broad_i$ | Estoque | 0–1 | índice | Decaimento espacial de $C_{est}$ fora da capital (Herbst[252]); baixo em países extensos pouco povoados. |

#### Equações de Descolonização e Conflito Pós-Colonial

$P(Decol_{c,t})=\sigma\left(-3,2+2,5\,Norm_{dec,t}+2,2\,S_{c,Nac}+1,8\,DesgasteMet_{m,t}-1,5\frac{NetEmp_{m,c}}{PIB_m}\right)$

$P(GuerraIndep_c\mid Decol)=\mathrm{clip}_{[0,05;\,0,92]}(0,10+3,5\,s_{settler,c}+0,35(1-Pol_m)+0,25\,T_{CW,t}\mathbb I(S_{c,Com}>0,12))$

$RiscoCivil_i=RiscoBase_i(1+0,28\,Part_{etn,i}),\ IntensidadeCivil_i=IntBase(1+0,50\,Part_{etn,i}),\ DuracaoCivil_i=\dots$

Atrasos em anos: Duração típica de guerras de independência: 4–12 anos[249]; expansão inicial da capacidade tributária pós-colonial: 10–20 anos[26].

Gatilhos quantitativos de eventos: (1) Colapso Metropolitano por Guerra Colonial: se a metrópole sustenta ≥ 2 guerras coloniais simultâneas com gasto > 4% do PIB por > 5 anos e $WW>0,55$ → golpe militar reformista/democratizante na metrópole e retirada imediata de todas as colônias (modelo 1974[249]); (2) Crise Secessionista Pós-Independência: retirada apressada (NEGOC) com $C_{est}<0,20$ e $Part_{etn}>0,45$ → guerra civil/secessão nos primeiros 36 meses (modelo Congo 1960[251]) (design).

Alavancas do jogador (1ª e 2ª ordem):

- (Metrópole) Negociar Independência com Acordo Comercial/Monetário — 1ª ordem: encerra custos de guarnição imediatamente e evita $WW$; 2ª ordem: mantém acesso a commodities e influência diplomática sem o fardo fiscal[244].

- (Metrópole) Reprimir Insurgência Colonial — 1ª ordem: preserva posse formal e satisfaz colonos e facções nacionalistas conservadoras; 2ª ordem: drena o orçamento, isola a metrópole internacionalmente e empurra a insurgência para a hegemonia comunista[146].

- (País Pós-Colonial) Pacto de Partilha Étnica vs. Centralização Excludente — 1ª ordem: incluir GER no gabinete reduz o risco de guerra civil étnica em -45%[252], embora reduza a discricionariedade presidencial; 2ª ordem: excluir grupos particionados eleva a chance de intervenção vizinha e inviabiliza projetos de infraestrutura[252].

### C3. Modelos Econômicos de 1950

Em 1950, cada economia inicializa em um de cinco modelos macroeconômicos distintos — expressos por vetores específicos de alavancas do Documento 1, elasticidades de produção e gargalos endógenos de médio prazo.

#### Tabela de Variáveis (Subsistema C3)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| Modelo Econômico de Base | $EcoMod_i$ | Estoque (enum) | {GOLDEN, ISI, DEV_ASIA, PLAN, AGRO} | categoria | Seleciona a configuração inicial de alavancas, elasticidade CES e gargalos estruturais. |
| Disciplina Exportadora | $ExpDisc_i$ | Estoque | 0–1 | índice | Mede se subsídios e crédito industrial exigem metas de exportação (alto em DEV_ASIA, baixo em ISI)[136]. |
| Elasticidade de Substituição CES | $\sigma_{KL}$ | Estoque | 0,30–0,90 | elasticidade | Baixa em planificação soviética (0,30–0,40, retornos decrescentes agudos ao capital[242]); maior em mercados abertos/asiáticos. |
| Índice de Rigidez Salarial | $RigSal_i$ | Estoque | 0–1 | índice | Controla indexação salarial e histerese do desemprego pós-choque de oferta na Idade de Ouro[257]. |
| Concentração de Exportação Primária | $Conc_{prim}$ | Estoque | 0–1 | fração exp. | Exposição a choques de termos de troca e sudden stops em economias agroexportadoras[258]. |
| Razão Capital-Produto | $K/Y$ | Latente | 1,5–5,5 | razão | Sobe continuamente sob crescimento extensivo planificado (aumentou 2,5× na URSS de 1950 a 1987[259]), sinalizando exaustão. |

#### Tabela C3.1 — Parâmetros de Partida e Dinâmica dos 5 Modelos Econômicos de 1950

| Parâmetro de Partida / Dinâmica | 1. Bem-Estar Keynesiano (Idade de Ouro) | 2. Substituição de Importações (ISI) | 3. Estado Desenvolvimentista Asiático | 4. Planificação Soviética (Doc. 8) | 5. Oligarquia Agroexportadora |
| --- | --- | --- | --- | --- | --- |
| Âncora Empírica (1950–1973) | Europa Oc., EUA, Dominions[166] | Brasil, México, Argentina, Chile[138] | Japão, Coreia do Sul, Taiwan[136] | URSS, Polônia, Hungria, Tchecoslov.[242] | América Central, África, enclaves primários[258] |
| Crescimento PIB/cap (1950–73) | 2,5%–5,5%/ano (4%–6,6% reconstrução europeia; 1,95% UK)[166] | 2,5%–3,5%/ano (5,8% PIB total AL 1950–80)[261] | 5,5%–8,5%/ano (Japão dobrou PIB/cap em ~10 anos pós-1950)[267] | 3,0%–5,0%/ano (ocidental; NMP oficial 6,7%–10%)[242] | 0,8%–2,2%/ano (alta volatilidade)[258] |
| Investimento / PIB ($I/Y$) | 20%–26%[166] | 15%–21% (privado ~15%)[270] | 22% → 34% (privado + estatal)[270] | 25% → 38% (dobrou entre 1950 e 1975)[259] | 10%–16% (design) |
| Receita Tributária / PIB | 24% → 37% (OCDE 24,8% em 1965)[271] | 15%–22%[271] | 14%–22% (design) | 45%–60% (estatais/planificação, Doc. 8) | 8%–16%[271] |
| Gasto Social / PIB | 10% → 22% (até 50%–60% do orçamento)[127] | 4%–10% (urbano/corporativo, design) | 2%–6% (alta educação, baixas transferências progressivas)[274] | 15%–22% (saúde, educação, habitação, design) | 1%–4% (design) |
| Tarifa Média / Orientação Externa | 8%–15%, forte expansão do comércio intra-bloco[77] | 35%–70%, câmbio sobrevalorizado, viés anti-exportador[138] | Seletiva (15%–30%) + subsídios atrelados a exportação (Coreia < 5% → > 30% PIB; Taiwan 10% → > 40%)[255] | Monopólio estatal; comércio Leste–Oeste muito abaixo do pré-guerra[264] | 10%–25%, > 65% exportação primária[258] |
| Elasticidade CES ($\sigma_{KL}$) | 0,55–0,70[256] | 0,50–0,60 (design) | 0,60–0,90 (absorção técnica)[256] | 0,30–0,40 (retornos decrescentes agudos ao capital)[242] | 0,45–0,55 (design) |
| Inflação Anual Inicial | 2,0%–4,5%[77] | 12%–35% (barreira inflacionária)[275] | 4%–12% (disciplina fiscal, design) | 0%–2% oficial (inflação reprimida / filas, design) | 3%–15% (volátil com commodities, design) |
| Repressão Financeira ($FR$) | 0,50–0,75 (liquida 1%–5% PIB/ano da dívida)[66] | 0,45–0,70 (crédito direcionado, design) | 0,65–0,85 (crédito condicionado)[136] | 1,00 (alocação administrativa, Doc. 8) | 0,15–0,35 (design) |
| Gargalo Endógeno de Crise | Choque energético + rigidez salarial + fim de BW → Estagflação e histerese do desemprego[139] | Escassez de divisas + déficit fiscal + alta de juros externos → Crise da Dívida / Hiperinflação[261] | Saturação de catch-up + apreciação cambial + bolha de crédito (anos 1990, design) | Fim do excedente rural + $K/Y$ × 2,5 + PTF de +2,8% a -0,2% + defesa alta → Estagnação[259] | Queda de termos de troca + sudden stop + alta IER → Calote / Golpe[118] |

#### Equações Específicas dos Gargalos Estruturais (Tick Trimestral)

Dois acoplamentos governam a divergência de longo prazo entre ISI, Estado Desenvolvimentista Asiático e Planificação Soviética sobre a base do Documento 1 e do Documento 8. Primeiro, a disciplina exportadora separa o aprendizado tecnológico asiático da captura de renda fundiária na ISI protegida[138]:

$\Delta g^{ind}_{PTF,i}=0,012\,ExpDisc_i\cdot\frac{ExpManuf_i}{PIB_i}-0,008\max(0,Tarifa_i-0,25)(1-ExpDisc_i)$

Segundo, na planificação soviética, a função CES com baixa substituibilidade ($\sigma_{KL}=0,35$)[242] sustenta forte crescimento extensivo enquanto há reserva de trabalho rural ($L_{agr}>25\%$), mas entra em retornos decrescentes agudos quando o trabalho escasseia (na URSS, vagas não preenchidas no primeiro turno subiram de 1% em 1960 para 12,2% em 1985[279]) e a PTF desacelera de +2,8%/ano (1950–1959) para +0,8% (1960–1969), +0,1% (1970–1979) e -0,2% (1980–1987)[268]:

$Y_{plan,t}=A_t\left[\alpha_KK_t^{\frac{\sigma-1}\sigma}+(1-\alpha_K)L_{ind,t}^{\frac{\sigma-1}\sigma}\right]^{\frac\sigma{\sigma-1}},\ \sigma=0,35$

Na Idade de Ouro, cada 1% de expansão do capital por trabalhador eleva a produtividade horária em ~0,75%[77], mas quando a distância tecnológica à fronteira fecha ($y_i/y_{front}>0,75$) e um choque energético eleva custos sob alta $RigSal_i$, o desemprego sobe com histerese persistente[257].

Atrasos em anos: Virada da ISI para plataforma exportadora manufatureira (Coreia/Taiwan, meados dos anos 1960–1970[262]): 6–12 anos; exaustão do crescimento extensivo planificado após o pico de investimento: 15–25 anos[259]; transmissão de aperto monetário do hegemon sobre dívidas externas periféricas: 1–3 anos[118].

Gatilhos quantitativos de eventos: (1) Barreira Inflacionária da ISI: $Overval_i>25\%$, déficit em conta corrente > 5% do PIB e inflação > 25% por 4 trimestres → maxidesvalorização forçada e espiral inflacionária[261]; (2) Choque Energético Global: corte coordenado de oferta > 15% por exportadores de hidrocarbonetos → dobra o preço global de energia, desencadeando estagflação no centro e crise da dívida na periferia[118]; (3) Estagnação Planificada: $K/Y>2,2\times$ o valor de 1950 e $g_{PTF}\le0$ por 4 anos → evento de reforma de mercado ou crise do bloco (design).

Alavancas do jogador (1ª e 2ª ordem):

- Atrelar Crédito Subsidiado a Metas de Exportação ($ExpDisc\uparrow$) — 1ª ordem: desagrada empresários voltados ao mercado interno cativo (GC) e exige $C_{est}>\dots$; 2ª ordem: elimina gargalos cambiais e converte ISI em trajetória asiática de convergência[136].

- Desvalorizar Câmbio e Abrir Comércio em Bloco (Choque Neoliberal) — 1ª ordem: recessão de 2–4 anos e fechamento de plantas protegidas (alta hostilidade de SIN); 2ª ordem: elimina viés anti-exportador e contém inflação crônica se ancorado fiscalmente[118].

- Cortar Gasto de Defesa e Descentralizar Estatais (Reforma em Planificação) — 1ª ordem: resistência aguda de FA e BUR (risco de golpe da linha-dura); 2ª ordem: eleva $\sigma_{KL}$ efetivo e interrompe o declínio da PTF (conectado ao Documento 8).

### C4. Estado Inicial de um Mundo Procedural em 1950

O mundo procedural de 1950 instancia 32 a 40 entidades políticas (incluindo 4–6 colônias tardias prontas para entrar no ciclo de C2) distribuídas em 8 arquétipos calibrados pelas Tabelas A3.2 e C3.1.

#### Tabela C4.1 — Distribuição de Atributos dos 8 Arquétipos do Cenário 1950 (design, ancorado em A3.2, C1 e C3)

| Arquétipo (Qtd. em 36 entidades) | Modelo Econ. (C3) | Bloco (C1) | PIB/cap (US$ 2021) | Pop. (M) | Cest​ / Kcad​ | Pol / Lib / Pers / Part (Vetor 9 eixos) | Dívida/PIB / Regime Mon. |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. Superpotência Capitalista (1) | Idade de Ouro | OESTE (Líder) | 16.500–19.000 | 130–180 | 0,80–0,90 / 0,85–0,95 | 0,72 / 0,75 / 0,15 / 0,05 | 90%–115% / BW (emissor reserva, $N_{war}\ge100$) |
| 2. Superpotência Socialista (1) | Planificação | LESTE (Líder) | 3.800–4.800 | 160–220 | 0,70–0,82 / 0,75–0,85 | 0,06 / 0,08 / 0,75 / 0,95 | 15%–30% / Inconversível ($N_{war}\ge10$) |
| 3. Potência Industrial Ocidental (5–6) | Idade de Ouro | OESTE | 7.000–14.500 | 10–60 | 0,75–0,90 / 0,80–0,95 | 0,68–0,84 / 0,70–0,86 / 0,10 / 0,05 | 60%–180% / BW (+ ajuda de reconstrução) |
| 4. Satélite Planificado (4–5) | Planificação | LESTE | 2.300–4.800 | 8–35 | 0,55–0,72 / 0,65–0,80 | 0,08–0,14 / 0,10–0,18 / 0,35 / 0,90 | 10%–25% / Bloco Leste |
| 5. Semiperiferia ISI (5–6) | ISI | OESTE ou NEUTRO | 2.700–9.500 | 15–65 | 0,42–0,60 / 0,40–0,65 | 0,25–0,55 / 0,25–0,50 / 0,45 / 0,25 | 25%–60% / BW (câmbio múltiplo) |
| 6. Desenvolvimentista Emergente (3–4) | Desenv. Asiático | OESTE | 1.200–3.800 | 10–85 | 0,50–0,72 / 0,65–0,85 | 0,18–0,65 / 0,22–0,65 / 0,45 / 0,35 | 20%–50% / BW |
| 7. Oligarquia Agroexportadora / Petroleira (6–7) | Agroexportador | NEUTRO ou OESTE | 1.300–10.000 | 3–30 | 0,22–0,42 / 0,15–0,40 | 0,10–0,30 / 0,12–0,28 / 0,55 / 0,20 | 15%–45% / BW |
| 8. Colônia Tardia / Recém-Independente (6–8) | Agroexport. ou ISI inicial | NAM / Dependente | 600–2.200 | 5–400 | 0,15–0,35 / 0,10–0,35 | 0,08–0,45 / 0,10–0,40 / 0,40 / 0,30 | 10%–35% / Zona metrópole ou BW |

Regras de geração em 1950 (design): (1) Dívida Pós-Guerra e Repressão Financeira: a Superpotência Capitalista e as Potências Industriais Ocidentais nascem com dívida/PIB de 60%–180% e $FR\in[0,55;\,0,75]$ (âncora: EUA 122% em 1946 caindo para 66% em 1955[280]); (2) Ondas de Descolonização: das 6–8 entidades do Arquétipo 8, 2–3 nascem recém-independentes e 4–5 ainda sob metrópoles ocidentais, incluindo 1–2 com $s_{settler}\in[0,05;\,0,15]$ (candidatas naturais a guerras coloniais de C2); (3) Paridade Nuclear Inicial: a Superpotência Capitalista inicia com ≥ 100 ogivas e a Socialista recém-nuclearizada ($N_{war}\approx10$, âncora teste soviético de agosto de 1949[281]), com $T_{CW}=0,62$ e Era Perez 4 ativa nos polos; (4) Lastro de Bretton Woods: a Superpotência Capitalista inicia detendo ≥ 55% das reservas oficiais mundiais de ouro, ancorando BW[51].

## Parte D — Ponte entre os Cenários e Validação Automatizada

### D1. Validação Sem Roteiro: Marcos Esperados e Faixas de Controle (1771 → 1950 → 2025+)

Um mundo iniciado em 1771 nunca deve recorrer a eventos cronológicos pré-escritos ("em 1914 começa a 1ª Guerra", "em 1944 assina-se Bretton Woods"). A plausibilidade macro-histórica é garantida por uma suíte automatizada de Monte Carlo em modo headless (N = 100 execuções de 1771 até 2025 no pipeline CI em TypeScript) que verifica se as distribuições globais emergentes — divergência de renda, difusão de instituições, transição demográfica, ondas democráticas e descolonização — permanecem dentro dos corredores de controle empíricos abaixo, independentemente de qual país fictício lidera cada onda.

[Figura doc9/image314: Três curvas-âncora empíricas definem a validação sem roteiro de 1771 ao presente]

#### Tabela de Variáveis de Monitoramento e Validação (Subsistema D1)

| Nome | Símbolo | Natureza | Faixa | Unidade | Mecânica |
| --- | --- | --- | --- | --- | --- |
| PIB/cap Global Ponderado | $\bar y_{glob}$ | Latente | 700–35.000 | US$ 2021 PPC | Média ponderada por população dos 30–40 países; verifica decolagem pós-industrial. |
| Razão de Divergência Inter-Regional | $Div_{reg}$ | Latente | 1,5–25 | razão | Razão entre o PIB/cap médio do topo e da base regional (âncora Maddison: 2,9–3,0:1 em 1820 → 8,2:1 em 1913 → 14,6–21,3:1 em 1950[105]). |
| Difusão Institucional Global | $f_{BC},f_{IR},f_{IVA}$ | Latente | 0–1 | fração | Monitora curvas S de adoção de bancos centrais, imposto de renda e IVA (A1). |
| Fração de Democracias | $f_{dem}$ | Latente | 0–1 | fração países | Parcela de Estados soberanos com Pol >= 0,50 e Lib >= 0,40[8]. |
| Fração Territorial/Pop. Colonial | $f_{col}$ | Latente | 0–1 | fração | Monitora expansão imperial no séc. XIX e descolonização pós-guerras sistêmicas. |
| Taxa de Aprovação do CI | $Pass(\tau)$ | Fluxo (CI) | 0–1 | fração | Porcentagem de rodadas Monte Carlo dentro das bandas da Tabela D1.1; critério de aprovação ≥ 0,80 (design). |

#### Equação de Checagem Automatizada (Suite CI em TypeScript)

Em cada década-marco $\tau\in\{1800,1820,\dots,2025\}$, o validador headless testa cada indicador global $m$ contra a banda admissível $[L_{m,\tau},U_{m,\tau}]$:

$Pass(\tau)=\frac1{N_{runs}}\sum_{r=1}^{N_{runs}}\mathbb I\left(\sum_{m=1}^M\mathbb I(X^{(r)}_{m,\tau}\notin[L_{m,\tau},U_{m,\tau}])\le2\right)\ge0,80$

#### Tabela D1.1 — Marcos Esperados e Faixas de Controle por Década/Época (Validação 1771 → 1950 → 2025)

Convenção: Valores externos = âncoras empíricas (com médias mundiais de Maddison convertidas de 1990 GK$ para 2021 PPC via fator 1,94[83]); valores entre [colchetes] = faixas de tolerância automatizada para o motor procedural (design). Nota sobre alfabetização global em 1950: UNESCO (1957) estima 55,7% de adultos (15+) alfabetizados em 1950[283], enquanto compilações retrospectivas alternativas reportam ~42% em 1960 devido a diferenças de corte etário e definição[100]; a faixa de controle [40%–65%] acomoda ambas as referências.

| Marco Temporal | PIB/cap Mundial (US$ 2021 PPC) | Spread Inter-Regional (razão) | Urbanização Global (%) | Alfabetização Adulta Global (%) | TFR Global (filhos/mulher) | Expectativa de Vida Global (anos) | Democracias (% de Estados soberanos) | Área sob Império Colonial (%) | Países com Banco Central (%) | Receita Tributária Média (Avançados, % PIB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1771 (Partida) | ~1.250 [1.050–1.500] | ~2,5:1 [2,0–4,5] | ~9,5% [7–13%][92] | ~10% [7–15%][100] | ~5,4 [4,8–6,2][94] | ~29 [25–34][103] | 0% [0–5%][212] | ~30% [22–40%][284] | ~8% [5–15%][36] | ~8%–12% [6–15%][24] |
| 1800 | ~1.300 [1.100–1.650] | ~2,8:1 [2,2–5,0] | 9,0% [8–14%][92] | ~11% [8–17%] | ~5,3 [4,7–6,1] | ~30 [26–35][103] | ~3% [0–10%][212] | 35% [25–45%][284] | ~10% [5–18%] | ~10% [7–16%] |
| 1820 | ~1.295 [1.100–1.750][105] | 2,9–3,0:1 [2,5–5,5][105] | ~10% [8–16%] | 12% [9–20%][100] | ~5,2 [4,6–6,0] | ~30 [27–36] | ~5% [2–14%][212] | ~35% [20–45%] | ~12% [8–22%] | ~10% [8–16%] |
| 1850 | ~1.500 [1.250–2.100] | ~4,0:1 [3,0–7,0] | ~12% [9–19%] | ~15% [11–24%] | ~5,1 [4,5–5,9] | ~31 [28–38] | ~10% [5–22%][212] | ~45% [28–58%] | ~18% [10–30%] | ~11% [8–17%] |
| 1870 | ~1.700 [1.350–2.400][282] | 4,8:1 [3,8–8,5][282] | ~14% [11–22%] | ~18% [13–28%] | ~5,0 [4,4–5,8] | ~32 [29–40] | ~18% [8–30%][212] | ~60% [35–72%] | ~25% [15–40%] | ~12% [9–19%] |
| 1900 | ~2.450 [1.800–3.500] | ~7,0:1 [5,0–12,0] | 16,1% [13–25%][92] | ~20% [16–34%][100] | ~4,9 [4,2–5,7] | 32 [30–42][285] | ~28% [15–42%][212] | ~78% [45–88%] | ~32% (18 BCs) [20–48%][37] | ~13% [10–21%] |
| 1913–20 | ~2.960 [2.150–4.200][282] | 8,2:1 [6,0–14,0][282] | ~19% [15–29%] | ~28% [20–42%] | ~4,8 [4,0–5,6] | ~35 [31–45] | > 40% pico [22–52%][212] | 84% pico [45–90%][284] | ~40% (20–23 BCs) [25–55%][37] | ~16% [12–26%] (catraca) |
| 1937–40 | ~3.500 [2.500–5.000] | ~12:1 [7,5–18,0] | ~23% [18–34%] | ~38% [28–54%] | ~4,7 [3,8–5,5] | ~41 [35–50] | ~25% recuo [15–42%] | ~70% [35–80%] | ~55% (41 BCs) [35–70%][37] | ~21% [15–30%] |
| 1950 (Ponte) | ~4.100 [3.000–5.800][105] | 14,6–21,3:1 [9,0–24,0][105] | ~26%–30% [22–38%][92] | 55,7% [40–65%][283] | 4,85 [3,8–5,6][287] | ~46 [40–55][110] | ~35% [22–50%] | ~40% [18–55%] | ~70% (59 BCs) [50–85%][37] | ~24% [18–33%] |
| 1970–73 | ~7.940 [5.500–11.000][105] | 13,2–19,9:1 [8,0–22,0][105] | ~37% [30–48%] | ~62% [50–76%][100] | 4,42–4,83 [3,4–5,2][287] | ~58 [50–65] | ~32% [22–48%] | < 8% [0–18%][246] | ~85% (108 BCs) [68–95%][37] | ~30% [23–39%][272] |
| 1990 | ~10.500 [7.500–14.500] | ~16:1 [8,0–22,0] | ~43% [36–55%] | ~75% [62–86%][100] | 3,31 [2,5–4,2][287] | ~64 [57–70] | ~50% [35–68%][212] | < 2% [0–8%] | ~92% (161 BCs) [78–98%][37] | ~33% [25–42%] |
| 2000 | ~11.800 [8.500–16.000][282] | 18,1:1 [7,0–21,0][282] | ~47%–51% [40–60%][92] | ~81% [70–90%] | 2,75 [2,1–3,5][287] | ~67 [61–73] | ~60% [42–75%][212] | < 1% [0–5%] | ~95% (179 BCs) [85–100%][37] | ~34% [26–43%] |
| 2025 | 21.914 [15.000–28.000][1] | ~12–18:1 [6,0–20,0] | ~55%–58% (design) [48–68%] | 87,9% [78–95%][288] | 2,24 [1,7–2,9][287] | 73,2 [67–79][80] | 48,6% (87/179) [35–68%][9] | < 1% [0–4%] | ~95% (180+ BCs) [88–100%][37] | ~35% [27–44%][271] |

Três mecanismos anti-deriva mantêm a ponte 1771 → 1950 → 2025 dentro dessas faixas sem roteiro. Primeiro, cada transição de era tecnológica de Perez (Doc. 5) só ocorre quando ao menos dois países cruzam os limiares industriais e de conhecimento útil da onda anterior, mas a queda progressiva no preço das máquinas evita estagnação global eterna. Segundo, a endogeneidade do equilíbrio de poder (Doc. 4) aciona coalizões contra qualquer império que ultrapasse 35% do PIB mundial em expansão militar, e guerras sistêmicas envolvendo ≥ 4 potências em regime TOTAL elevam automaticamente $\nu_{terr}$ e convocam conferências multilaterais (equivalentes a ONU/FMI/Banco Mundial) quando a potência vencedora possui Lib >= 0,55 (design). Terceiro, o validador verifica a queda da pobreza extrema global (US$ 3,00/dia PPC 2021), que deve cair de > 75% em 1820 para [6%–16%] em 2025 (âncora Banco Mundial junho de 2025: 9,9%–10,5%, e 9,8% em 2026[1]).

Atrasos em anos: Primeira onda de descolonização após guerra sistêmica imperial: 5–50 anos; transição demográfica completa (queda de TFR abaixo de 2,5) após superar $y>\dots$ US$ 6.000 PPC 2021 e $Lit>70\%$: 25–45 anos (design).

Gatilhos de recalibração automática (alertas CI): Se em 1900 nenhum país atingir $\theta_{ind}>0,25$ (sub-industrialização), elevar $\psi_{ind}$ em +15%; se em 1950 $Div_{reg}<5,0$ (convergência prematura), reduzir $D^{ext}_{tech}$ para países com $Lit<30\%$ ou $G_{guild}>0,50$ (design).

Alavancas de diagnóstico (modo desenvolvedor): Seed Lock PRNG — 1ª ordem: reprodutibilidade determinística bit-a-bit em TypeScript; 2ª ordem: permite regressões A/B isolando a sensibilidade de cada coeficiente dos subsistemas B1–C3.

## Anexo 1 — Tabela Mestra: Alavanca × Era em que Fica Disponível

As eras correspondem às 6 eras tecnológicas de Carlota Perez (Documento 5), acrescidas da Era 0 (Antigo Regime / pré-industrial em 1771): Era 0 (1771, economia orgânica e capitalismo mercantil); Era 1 (~1771–1829, Revolução Industrial têxtil/canais); Era 2 (~1829–1875, vapor, ferrovias e telégrafo); Era 3 (~1875–1908, aço, eletricidade e engenharia pesada); Era 4 (~1908–1971, petróleo, produção em massa e nuclear); Era 5 (~1971–2010, informática e finanças globais); Era 6 (~2010+, IA, energia limpa e biotecnologia).

Legenda: ✓ = Disponível (cumpridos pré-requisitos); ◐ = Disponível em forma restrita/emergencial; ✗ = Indisponível; † = Obsoleta/abolível nas eras maduras.

| Alavanca do Jogador (Doc. 1 + Doc. 9) | Era 0 (1771) | Era 1 | Era 2 | Era 3 | Era 4 (1950) | Era 5 | Era 6 | Pré-Requisito Institucional Mínimo (design) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tributo Fundiário / Capitação | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$ (eficiente com $K_{cad}>\dots$) |
| Dízimo / Tributo Confessional | ✓ | ✓ | ◐ | † | † | † | † | Tutela Clerical (Cler) ≥ 0,25 |
| Alfândega / Tarifas Externas | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$ |
| Privilégios de Guildas / Abolição | ✓ | ✓ | ◐ | † | † | † | † | $G_{guild}>\dots$ |
| Atos de Navegação / Companhias Privilegiadas | ✓ | ✓ | ◐ | † | † | † | † | Império Marítimo ou acesso oceânico + $Merc>\dots$ |
| Tributação / Emancipação de Trabalho Forçado | ✓ | ✓ | ✓ | ◐ | † | † | † | $s_{forced}>\dots$ |
| Levantamento Cadastral ($I_{cad}$) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$ |
| Imposto Excise (Consumo Específico) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$, urbanização ≥ 10%[25] |
| Dívida Pública Consolidada (Títulos Longos) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $B_{fin}>\dots$, $C_{est}>\dots$[33] |
| Banco Central (Emissor / Desconto) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $B_{fin}>\dots$, $C_{est}>\dots$[36] |
| Padrão Metálico / Bimetálico (MET/BIM) | ✓ | ✓ | ✓ | ◐ | † | † | † | Reservas metálicas $R_{fx}>\dots$[71] |
| Reforma Agrária / Cercamentos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ◐ | $C_{est}>\dots$ |
| Outorga Constitucional / Extensão Sufrágio | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Pol < 0,90 |
| Autonomia Colonial / Descolonização Negociada | ✓ | ✓ | ✓ | ✓ | ✓ | ◐ | ◐ | Possuir colônia(s) |
| Lei de Patentes e Academias Técnicas | ◐ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | $Lit>\dots$, Lib >= 0,20 |
| Conscrição Universal (Levée en Masse) | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Nacionalismo ≥ 0,15 ou $C_{est}>\dots$[158] |
| Imposto de Renda (Cedular → Progressivo) | ✗ | ◐ | ✓ | ✓ | ✓ | ✓ | ✓ | Guerra/cedular: $C_{est}>0,45,\ Lit>\dots$; sintético: $F_{lab}>\dots$[19] |
| Papel-Moeda Fiduciário (Inconversível) | ✗ | ◐ | ◐ | ◐ | ✓ | ✓ | ✓ | BC ativo + $C_{est}>\dots$ (emergencial em Eras 1–3) |
| Emprestador de Última Instância (LOLR) | ✗ | ✗ | ◐ | ✓ | ✓ | ✓ | ✓ | BC ativo + $B_{fin}>\dots$ + câmara de compensação[38] |
| Padrão-Ouro Clássico (GOLD) | ✗ | ◐ | ✓ | ✓ | ◐ | ✗ | ✗ | BC ativo + $K_{open}>\dots$ + $R_{fx}>\dots$ da base[43] |
| Infraestrutura Ferroviária / Elétrica Estatal | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$, crédito ou orçamento |
| Seguro Social Contributivo / Previdência | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$, $F_{lab}>\dots$, $Lit>\dots$[18] |
| Salário Mínimo Estatutário e Leis Laborais | ✗ | ✗ | ✗ | ◐ | ✓ | ✓ | ✓ | $F_{lab}>\dots$, $C_{est}>\dots$[46] |
| Imposto Corporativo (Lucros de Empresas) | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$, registro societário formal[19] |
| Regulação Bancária Sistêmica / Repressão ($FR$) | ✗ | ✗ | ◐ | ◐ | ✓ | ✓ | ✓ | BC supervisor + $B_{fin}>\dots$[48] |
| Controles de Capital Administrativos ($K_{open}$) | ✗ | ✗ | ✗ | ◐ | ✓ | ✓ | ✓ | BC ativo + $C_{est}>\dots$[51] |
| Mobilização de Guerra Total / Racionamento | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | $L_{ind}>\dots$, $C_{est}>\dots$[151] |
| Planificação Central Quinquenal (Doc. 8) | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ◐ | Liderança Comunista Leninista + $C_{est}>\dots$ |
| Política Industrial / Crédito Exportador (C3) | ✗ | ✗ | ◐ | ✓ | ✓ | ✓ | ✓ | $C_{est}>\dots$, banco de desenvolvimento |
| IVA (Imposto sobre Valor Agregado) | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | $C_{est}>\dots$, $K_{cad}\ge0,65$, $Lit>\dots$[21] |
| Câmbio Bretton Woods (BW) e Acordo FMI/BM | ✗ | ✗ | ✗ | ✗ | ✓ | ◐ | ◐ | Conferência multilateral pós-guerra ativa + cota[51] |
| Programa Nuclear Estratégico ($N_{war}$) | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | $U_{know}>\dots$, PIB total acima do piso de escala[160] |
| Aliança de Bloco / Guerras por Procuração | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | Sistema bipolar ou multipolar nuclear ativo[131] |
| Câmbio Flutuante (FLOAT) + Metas de Inflação | ✗ | ✗ | ✗ | ✗ | ◐ | ✓ | ✓ | BC independente + $\Theta_{mon}>\dots$[41] |
| Taxa de Juros de Política (Regra de Taylor, Doc. 1) | ✗ | ✗ | ✗ | ◐ | ◐ | ✓ | ✓ | BC + moeda fiduciária + $M_{aut}>\dots$ |
| Privatização em Massa / Desregulamentação (Doc. 7) | ✗ | ✗ | ✗ | ✗ | ◐ | ✓ | ✓ | Setor estatal ≥ 15% do PIB + $B_{fin}>\dots$[139] |
| Precificação de Carbono / Transição Verde | ✗ | ✗ | ✗ | ✗ | ✗ | ◐ | ✓ | Ecologismo ativo + $C_{est}>\dots$[141] |

## Anexo 2 — Ordem de Execução do Gerador Procedural (TypeScript)

Ambas as rotinas operam com gerador pseudoaleatório determinístico com semente (Mulberry32(worldSeed)) e seguem estritamente a ordem abaixo para eliminar dependências circulares entre geografia, demografia, economia, regimes e diplomacia.

### Pipeline do Cenário 1771 (generateWorld1771(seed))

- Inicialização do Relógio e Estado Global: Define year = 1771, month = 1, perezEra = 0, yFrontier = 4300 (US$ 2021 PPC), normTerritorialIntegrity = 0.15, normDecolonization = 0.05, globalMetallicRatio = 15.5 e globalWaveRev = 0.

- Geração Geográfica e Provincial (Doc. 4): Gera 3–4 continentes, biomas (temperado/subtropical/tropical), bacias de carvão ($Coal$), reservas de prata/ouro, aptidão de plantation, portos e mortalidade de colonos ($Mort_{set}\in[12,250]$) por província.

- Alocação de Arquétipos Políticos (B5): Instancia 34–38 entidades conforme a Tabela B5.1 (2–3 Impérios Marítimos, 4–5 Impérios Continentais, 8–10 Reinos Agrários, 3–4 Cidades-Estado Comerciais, 10–12 Colônias e 3–4 Fronteiras sem Estado) e distribui províncias contíguas.

- Invariante de Decolagem Industrial (B2): Verifica se ao menos 1 Império Marítimo possui $Coal\ge0,75$ e salário alto; se não, promove a bacia carbonífera de uma província do maior Império Marítimo para assegurar viabilidade não roteirizada da Revolução Industrial.

- Classificação de Subtipos Coloniais (B4): Atribui subtipo (settler, plantation, extrativa ou entreposto) via $Mort_{set}$ e bioma, associa à metrópole e inicializa $s_{forced}$, $RepImp_c$ e $Indep_c$.

- Geração Demográfica e de Coortes (Doc. 3 + Tabela A3.1): Inicializa população total, pirâmide etária jovem (TFR 4,5–7,5, expectativa de vida 24–40 anos), urbanização (1%–45%) e alfabetização (0%–65%) condicionados ao arquétipo.

- Capacidade Estatal, Cadastro e Economia Pré-Industrial (A1 + B1): Inicializa $C_{est}$, $K_{cad}$, $B_{fin}$, $G_{guild}$, $Merc$, $Comp_{priv}$, $U_{know}$, $\theta_{ind}\in[0,01;\,0,06]$, $X_{dom}$, $GA$ e $y_{2021}$ segundo a Tabela B5.1.

- Regime Monetário e Finanças Públicas (A2 + B1): Define MET ou BIM, reservas $R_{fx}$, dívida/PIB e $\Phi_{cred}$; habilita Banco Central e dívida consolidada apenas nos 2–3 países com $B_{fin}\ge0,45$.

- Distribuição de Renda, IPF e 4 Classes (A3): Sorteia Gini sob a restrição $G\le0,96\,G^*$, computa limiares híbridos $(z_1,z_2,z_3)$ e inicializa o vetor $\boldsymbol\pi_0$ e a matriz de Markov $\mathbf M_0$.

- Vetor Contínuo de 9 Eixos e 8 Grupos de Interesse (B3 + Doc. 2): Mapeia o regime (Tabela B3.1) nos 9 eixos, gera título do governante, fixa $Priv_{est}$ e calibra força e lealdade dos 8 GI (com SIN em modo corporação/artesãos).

- Mapa Ideológico Inicial (A4): Define Conservadorismo dominante e Liberalismo como EMERGENTE/ATIVO onde $Lit\ge30\%$ e urbanização ≥ 12%; demais ideologias modernas iniciam LATENTE.

- Geração de Líderes e Dinastias (A6): Instancia governante (idade 22–65, $T_L$, saúde $H_L$), regra sucessória (primogenitura, eletiva ou senioridade) e herdeiro (Heir), vinculando a árvore de habilidades inicial.

- Comércio por Gravidade, Poder Militar e Rivalidades (Doc. 4 + A5): Calcula matriz bilateral de comércio, fluxos de ghost acres, forças profissionais iniciais ($W_{era}=PROF$), alianças dinásticas e rivalidades.

- Avaliação de Desbloqueios (PolicyUnlockGraph) e Invariantes: Executa checagem pré-tick ($\sum\pi_i=1$, IPF respeitada, orçamento sem bancarrota no mês 1) e entrega o estado ao loop de simulação.

### Pipeline do Cenário 1950 (generateWorld1950(seed))

- Inicialização do Relógio e Ordem Internacional (C1): Define year = 1950, month = 1, perezEra = 4, yFrontier = 18600 (US$ 2021 PPC), normTerritorialIntegrity = 0.85, normDecolonization = 0.42, coldWarTension = 0.62, instancia instituições multilaterais (IMF, WorldBank, UN) e os blocos OESTE, LESTE e semente NAM.

- Geração Geográfica, Recursos e Fronteiras Artificiais (Doc. 4 + C2): Gera continentes, petróleo/urânio/minérios e fronteiras; nas zonas coloniais e pós-coloniais gera o índice de partição étnica $Part_{etn}\in[0,15;\,0,65]$ (média ~0,28[252]).

- Alocação dos 8 Arquétipos de 1950 (C4): Instancia 34–38 entidades conforme a Tabela C4.1 (1 Superpotência Capitalista, 1 Superpotência Socialista, 5–6 Potências Industriais Ocidentais, 4–5 Satélites Planificados, 5–6 Semiperiferias ISI, 3–4 Desenvolvimentistas Emergentes, 6–7 Oligarquias Agroexportadoras/Petroleiras e 6–8 Colônias Tardias/Recém-Independentes).

- Vínculos Coloniais Remanescentes (C2): Vincula as 4–5 colônias tardias às Potências Industriais Ocidentais, sorteando $s_{settler}$ (1–2 casos com $s_{settler}\ge0,05$) e $Indep_c\in[0,35;\,0,70]$.

- Geração Demográfica Pós-Guerra (Doc. 3 + Tabela A3.2): Inicializa coortes etárias (com cicatriz de guerra nas potências), TFR (2,2–6,9), expectativa de vida (35–69 anos), urbanização (8%–68%) e alfabetização (10%–98%).

- Capacidade Estatal e Modelos Econômicos (A1 + C3): Atribui um dos 5 modelos da Tabela C3.1 a cada país, inicializando $C_{est}$, $K_{cad}$, $B_{fin}$, $F_{lab}$, $\sigma_{KL}$, $ExpDisc$, $\theta_{ind}$, $I/Y$, tarifas e dívida pública pós-guerra.

- Arquitetura Bretton Woods e Plano de Reconstrução (A2 + C1): Define $M_{reg}=BW$, cotas $Q_{IMF}$ (concentrando ≥ 55% do ouro oficial na Superpotência Capitalista), repressão financeira $FR\in[0,45;\,0,80]$ e ativa $Aid_{MP}$ (3–4 anos restantes) para Potências Industriais Ocidentais danificadas.

- Distribuição de Renda e 4 Classes Híbridas (A3): Computa $(z_1,z_2,z_3)$ para $y_{front}=18.600$, gera Gini por modelo (0,24–0,30 no bloco planificado; 0,30–0,39 na Idade de Ouro; 0,46–0,62 em ISI/agroexportadores) e inicializa $\boldsymbol\pi_0$ e $\mathbf M_0$.

- Vetor Contínuo de 9 Eixos e 8 Grupos de Interesse (Doc. 2 + C4): Inicializa os 9 eixos conforme a Tabela C4.1 e calibra poder e lealdade dos 8 GI (sindicatos fortes na Idade de Ouro e ISI; burocracia e partido dominantes no LESTE).

- Mapa Ideológico Inicial (A4): Ativa Social-Democracia, Democracia Cristã, Liberalismo, Conservadorismo, Comunismo Leninista, Nacionalismo e Desenvolvimentismo conforme o arquétipo; mantém Fascismo recuado e Neoliberalismo e Ecologismo como LATENTES.

- Geração de Líderes e Regras Sucessórias (A6): Instancia líderes modernos (idade 38–72, expectativa de vida moderna), traços $T_L$ (incluindo veteranos/rebeldes pós-guerra) e mecanismos sucessórios (eleição, comitê central, junta ou personalista).

- Poder Militar, Arsenais Nucleares e Pactos de Defesa (A5 + C1): Define $W_{era}=NUC$ nas superpotências ($N_{war}\ge100$ no OESTE, $N_{war}\ge10$ no LESTE) e TOTAL nas potências médias, inicializa gastos de defesa e pactos de segurança coletiva.

- Comércio de Bloco e Fluxos Primários (Doc. 4 + C1): Aplica embargo bipolar reduzindo comércio Leste–Oeste[264], potencializa comércio intra-bloco ocidental e define dependências de commodities.

- Avaliação de Desbloqueios (PolicyUnlockGraph) e Invariantes: Destrava automaticamente instrumentos de Era 0–4 conforme pré-requisitos de cada país (IVA permanece bloqueado até cumprimento de $K_{cad}\ge0,65$ e reforma fiscal), valida invariantes e inicia o loop.

## Anexo 3 — Referências

- Acemoglu, D., Johnson, S., & Robinson, J. A. (2001). The Colonial Origins of Comparative Development: An Empirical Investigation. American Economic Review, 91(5), 1369–1401[218].

- Acemoglu, D., Johnson, S., & Robinson, J. A. (2012). The Colonial Origins of Comparative Development: An Empirical Investigation: Reply. American Economic Review, 102(6), 3077–3110[219].

- Allen, R. C. (2001). The Great Divergence in European Wages and Prices from the Middle Ages to the First World War. Explorations in Economic History, 38(4), 411–447[291].

- Allen, R. C. (2003). Farm to Factory: A Reinterpretation of the Soviet Industrial Revolution. Princeton University Press[256].

- Allen, R. C. (2009). The British Industrial Revolution in Global Perspective. Cambridge University Press[202].

- Allen, R. C. (2011). Why the Industrial Revolution Was British: Commerce, Induced Invention, and the Scientific Revolution. Economic History Review, 64(2), 357–384[293].

- Allen, R. C. (2013/2015). Poverty Lines in History, Theory, and Current International Practice / The High Wage Economy and the Industrial Revolution. Oxford / Economic History Review[84].

- Altman, D. (2020). The Evolution of Territorial Conquest After 1945 and the Limits of the Territorial Integrity Norm. International Organization, 74(3), 490–522[154].

- Antràs, P., & Voth, H.-J. (2003). Factor Prices and Productivity Growth During the British Industrial Revolution. Explorations in Economic History, 40(1), 52–77[209].

- Ashraf, Q., & Galor, O. (2011). Dynamics and Stagnation in the Malthusian Epoch. American Economic Review, 101(5), 2003–2041[189].

- Bairoch, P. (1988). Cities and Economic Development: From the Dawn of History to the Present. University of Chicago Press[97].

- Barceló, J. (2017/2020). Are Western-Educated Leaders Less Prone to Initiate Militarized Disputes? British Journal of Political Science[173].

- Bartolini, S. (2000). The Political Mobilization of the European Left, 1860–1980: The Class Cleavage. Cambridge University Press[121].

- Bértola, L., & Ocampo, J. A. (2012). The Economic Development of Latin America since Independence. Oxford University Press[258].

- Besley, T., Montalvo, J. G., & Reynal-Querol, M. (2011) & Besley, T., Persson, T., & Reynal-Querol, M. (2011). Do Educated Leaders Matter? / Random Leader Exits and Institutional Reform[175].

- Besley, T., & Persson, T. (2008/2013). Wars and State Capacity / Taxation and Development. JEEA / Handbook of Public Economics[56].

- Bird, R., & Gendron, P.-P. (2007). The VAT in Developing and Transitional Countries. Cambridge University Press[21].

- Boix, C. (2011). Democracy, Development, and the International System. American Political Science Review, 105(4), 809–828[212].

- Bolt, J., & van Zanden, J. L. (2024/2025). Maddison-style estimates of the evolution of the world economy: A new 2023 update. Journal of Economic Surveys, 39(2)[1].

- Bordo, M. D. (1993). The Bretton Woods International Monetary System: A Historical Overview. In M. Bordo & B. Eichengreen (Eds.), A Retrospective on the Bretton Woods System. University of Chicago Press[298].

- Bordo, M. D., Eichengreen, B., Klingebiel, D., & Martinez-Peria, M. S. (2001). Is the Crisis Problem Growing More Severe? Economic Policy, 16(32), 51–82[63].

- Bordo, M. D., & Jonung, L. (1996). The History of Monetary Regimes: Some Lessons for Sweden and the EMU. Svenska Finansdepartementet / NBER[68].

- Bouscasse, P., Nakamura, E., & Steinsson, J. (2024). When Did Growth Begin? New Estimates of Productivity Growth in England from 1250 to 1870[210].

- Brewer, J. (1989). The Sinews of Power: War, Money and the English State, 1688–1783. Unwin Hyman / Knopf[25].

- Broadberry, S., & Harrison, M. (Eds.) (2005). The Economics of World War I. Cambridge University Press[148].

- Buringh, E., & van Zanden, J. L. (2009). Charting the "Rise of the West": Manuscripts and Printed Books in Europe. Journal of Economic History, 69(2), 409–445[93].

- Capie, F., Goodhart, C., Fischer, S., & Schnadt, N. (1994). The Future of Central Banking. Cambridge University Press[37].

- Chin, J., Song, W., & Wright, J. (2021/2022). Reshaping the Threat Environment: Personalism, Coups, and Assassinations. Comparative Political Studies[176].

- Chiozza, G., & Goemans, H. E. (2004/2011). International Conflict and the Tenure of Leaders / Leaders and International Conflict. AJPS / Cambridge University Press[164].

- Clark, G., & Hamilton, G. (2006). Survival of the Richest: The Malthusian Mechanism in Pre-Industrial England. Journal of Economic History, 66(3), 707–736[305].

- Clark, G., & Jacks, D. (2007). Coal and the Industrial Revolution, 1700–1869. European Review of Economic History, 11(1), 39–72[207].

- Coppedge, M., et al. / V-Dem Institute (2018–2026). Historical V-Dem Dataset (1789–1920) & V-Dem Democracy Reports 2022, 2025, 2026. University of Gothenburg[7].

- Crafts, N. F. R., & Harley, C. K. (1992). Output Growth and the Industrial Revolution: A Restatement of the Crafts–Harley View. Economic History Review, 45(4), 703–730[209].

- Crafts, N., & Mills, T. C. (2009). From Malthus to Solow: How Did the Malthusian Economy Really Work? Journal of Macroeconomics[187].

- Cummins, N. (2017). Lifespans of the European Elite, 800–1800. Journal of Economic History, 77(2), 406–439[170].

- D'Arcy, M., & Nistotskaya, M. (2016/2017/2018). State First, Then Democracy: Using Cadastral Records to Explain Governmental Performance. Governance / QoG Working Papers[13].

- Davis, L. E., & Huttenback, R. A. (1986). Mammon and the Pursuit of Empire: The Political Economy of British Imperialism, 1860–1912. Cambridge University Press[232].

- Debs, A., & Goemans, H. E. (2010). Regime Type, the Fate of Leaders, and War. American Political Science Review, 104(3), 430–445[164].

- Easterly, W., & Fischer, S. (1995). The Soviet Economic Decline. World Bank Economic Review, 9(3), 341–371[242].

- Easterly, W., & Pennings, S. (2014/2020). Leader Value Added: Assessing the Growth Contribution of Individual National Leaders. World Bank Policy Research Working Paper[168].

- Eichengreen, B. (2007). The European Economy since 1945: Coordinated Capitalism and Beyond. Princeton University Press[257].

- Eichengreen, B., & Uzan, M. (1992). The Marshall Plan: Economic Effects and Implications for Eastern Europe and the Former USSR. Economic Policy, 7(14), 13–75[147].

- Engerman, S. L., & Sokoloff, K. L. (1997/2000/2002). Factor Endowments, Institutions, and Differential Paths of Growth Among New World Economies[220].

- Fazal, T. M. (2007). State Death: The Politics and Geography of Conquest, Occupation, and Annexation. Princeton University Press[153].

- Federle, J., Meier, A., Müller, G., Mutschler, W., & Schularick, M. (2024). The Price of War. Kiel Working Paper 2262[161].

- Feenstra, R. C., Inklaar, R., & Timmer, M. P. (2015/2025). Penn World Table (PWT 11.0)[82].

- Flandreau, M. (1996) & Meissner, C. (2015). Bimetallism and the Emergence of the Classical Gold Standard. NBER Working Paper 20852[71].

- Funke, M., Schularick, M., & Trebesch, C. (2022/2023). Populist Leaders and the Economy. Kiel Working Paper 2169 / AER[144].

- Galor, O. (2011). Unified Growth Theory. Princeton University Press[101].

- Geddes, B., Wright, J., & Frantz, E. (2014/2018). Autocratic Breakdown and Regime Transitions: A New Data Set. Perspectives on Politics, 12(2), 313–331[180].

- Goemans, H. E., Gleditsch, K. S., & Chiozza, G. (2009). Introducing Archigos: A Dataset of Political Leaders. Journal of Peace Research, 46(2), 269–283[11].

- Harrison, M. (Ed.) (1998/2008). The Economics of World War II: Six Great Powers in International Comparison / Economics of the Two World Wars[149].

- Heblich, S., Redding, S. J., & Voth, H.-J. (2022). Slavery and the British Industrial Revolution. LSE CEP Discussion Paper 1884[223].

- Hoffman, P. T. (2015). Why Did Europe Conquer the World? Princeton University Press[284].

- Horowitz, M. C., Stam, A. C., & Ellis, C. M. (2015). Why Leaders Fight (LEAD Dataset). Cambridge University Press[173].

- Inglehart, R. (1977/1990). The Silent Revolution / Culture Shift in Advanced Industrial Society. Princeton University Press[141].

- Johnson, C. (1982). MITI and the Japanese Miracle: The Growth of Industrial Policy, 1925–1975. Stanford University Press[137].

- Jolliffe, D., & Prydz, E. B. (2021). Societal Poverty: A Relative and Relevant Measure. World Bank Economic Review[90].

- Jones, B. F., & Olken, B. A. (2005). Do Leaders Matter? National Leadership and Growth Since World War II. Quarterly Journal of Economics, 120(3), 835–864[319].

- Jones, B. F., & Olken, B. A. (2009). Hit or Miss? The Effect of Assassinations on Institutions and War. AEJ: Macroeconomics, 1(2), 55–87[184].

- Kalyvas, S. N. (1996). The Rise of Christian Democracy in Europe. Cornell University Press[128].

- Kalyvas, S. N., & Balcells, L. (2010). International System and Technologies of Rebellion: How the End of the Cold War Shaped Internal Conflict. APSR, 104(3), 415–429[131].

- Karaman, K. K., & Pamuk, Ş. (2010/2013). Ottoman State Finances in European Perspective, 1500–1914 / Different Paths to the Modern State in Europe. JEH / APSR[24].

- Keen, M., & Lockwood, B. (2010). The Value Added Tax: Its Causes and Consequences. Journal of Development Economics, 92(2), 138–151[22].

- Kokkonen, A., & Sundell, A. (2014). Delivering Stability — Primogeniture and Autocratic Survival in European Monarchies 1000–1800. APSR, 108(2), 438–453[172].

- Kristensen, H., Korda, M., & Norris, R. S. (2018–2024). Status of World Nuclear Forces. Federation of American Scientists[323].

- Lindert, P. H. (2004). Growing Public: Social Spending and Economic Growth since the Eighteenth Century. Cambridge University Press[45].

- Lindert, P. H., & Williamson, J. G. (2013/2016). American Incomes Before and After the Revolution. NBER Working Paper 17211 / Princeton University Press[104].

- Maddison, A. (2001/2007). The World Economy: A Millennial Perspective / Contours of the World Economy, 1–2030 AD. OECD / Oxford University Press[105].

- Mann, M. (2004). Fascists. Cambridge University Press[132].

- Mares, I., & Queralt, D. (2015/2020). The Non-Democratic Origins of Income Taxation / Fiscal Innovation in Nondemocratic Regimes. Comparative Political Studies / World Politics[19].

- Michalopoulos, S., & Papaioannou, E. (2016). The Long-Run Effects of the Scramble for Africa. American Economic Review, 106(7), 1802–1848[252].

- Milanovic, B., Lindert, P. H., & Williamson, J. G. (2011). Pre-Industrial Inequality. The Economic Journal, 121(551), 255–272[86].

- Mokyr, J. (2009). The Enlightened Economy: An Economic History of Britain, 1700–1850. Yale University Press[206].

- North, D. C., & Weingast, B. R. (1989). Constitutions and Commitment: The Evolution of Institutions Governing Public Choice in Seventeenth-Century England. JEH, 49(4), 803–832[32].

- Nye, J. V. C. (2007). War, Wine, and Taxes: The Political Economy of Anglo-French Trade, 1689–1900. Princeton University Press[200].

- O'Brien, P. K. (1988). The Costs and Benefits of British Imperialism, 1846–1914. Past & Present, 120, 163–200[232].

- Obstfeld, M., Shambaugh, J. C., & Taylor, A. M. (2004/2005). The Trilemma in History: Tradeoffs Among Exchange Rates, Monetary Policies, and Capital Mobility. Review of Economics and Statistics[42].

- OECD / van Zanden, J. L. et al. (2014/2021). How Was Life? Global Well-being since 1820 (Vols. I & II) & Clio Infra Project[332].

- Ofer, G. (1987). Soviet Economic Growth: 1928–1985. Journal of Economic Literature, 25(4), 1767–1833[242].

- Ogilvie, S. (2019). The European Guilds: An Economic Analysis. Princeton University Press[192].

- Palma, N., & Reis, J. / Karaman & Pamuk (2024). Measuring Leviathan: Historical State Capacity. European Review of Economic History, 28(4)[322].

- Peacock, A. T., & Wiseman, J. (1961). The Growth of Public Expenditure in the United Kingdom. Princeton University Press[55].

- Pomeranz, K. (2000). The Great Divergence: China, Europe, and the Making of the Modern World Economy. Princeton University Press[199].

- Prebisch, R. (1949/1950). The Economic Development of Latin America and Its Principal Problems. CEPAL / ONU[135].

- Reinhart, C. M., & Rogoff, K. S. (2009/2010). This Time Is Different / From Financial Crash to Debt Crisis. Princeton University Press / NBER Working Paper 16168[10].

- Reinhart, C. M., & Sbrancia, M. B. (2015). The Liquidation of Government Debt. Economic Policy / IMF Working Paper 15/7[66].

- Rodrik, D. (1995). Getting Interventions Right: How South Korea and Taiwan Grew Rich. Economic Policy, 10(20), 53–107[262].

- Sarkees, M. R., & Wayman, F. W. (2010). Resort to War: 1816–2007 (Correlates of War Project). CQ Press[12].

- Scheve, K., & Stasavage, D. (2016). Taxing the Rich: A History of Fiscal Fairness in the United States and Europe. Princeton University Press[56].

- Strang, D. (1990). From Dependency to Sovereignty: An Event History Analysis of Decolonization 1870–1987. American Sociological Review, 55(6), 846–860[245].

- Sussman, N., & Yafeh, Y. (2006). Institutional Reforms, Financial Development and Sovereign Debt: Britain 1690–1790. Journal of Economic History, 66(4), 906–935[32].

- Svolik, M. W. (2012). The Politics of Authoritarian Rule. Cambridge University Press[182].

- UNESCO (1957) & UNESCO Institute for Statistics (2026). World Illiteracy at Mid-Century & UIS Literacy Dataset[107].

- United Nations Population Division (2024). World Population Prospects: The 2024 Revision[5].

- Wade, R. (1990). Governing the Market: Economic Theory and the Role of Government in East Asian Industrialization. Princeton University Press[263].

- Weyland, K. (2009/2013/2016). The Diffusion of Revolution: '1848' in Europe and Latin America / Making Waves / Crafting Counterrevolution. IO / Cambridge University Press / APSR[115].

- Wimmer, A. (2012/2013). Waves of War: Nationalism, State Formation, and Ethnic Exclusion in the Modern World. Cambridge University Press[122].

- World Bank (2025). June 2025 Global Poverty Update from the World Bank: 2021 PPPs and New Country-Data (Global Poverty Monitoring Technical Note 44)[3].

- Wrigley, E. A. (2010). Energy and the English Industrial Revolution. Cambridge University Press[199].

#### Referências citadas

- GDP per capita, 2022 - Our World in Data, [https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database](https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database)

- Maddison‐style estimates of the evolution of the world economy, [https://research-portal.uu.nl/files/258313822/Journal_of_Economic_Surveys_-_2024_-_Bolt_-_Maddison_style_estimates_of_the_evolution_of_the_world_economy_A_new_2023.pdf](https://research-portal.uu.nl/files/258313822/Journal_of_Economic_Surveys_-_2024_-_Bolt_-_Maddison_style_estimates_of_the_evolution_of_the_world_economy_A_new_2023.pdf)

- June 2025 global poverty update from the World Bank: 2021 PPPs, [https://blogs.worldbank.org/en/opendata/june-2025-global-poverty-update-from-the-world-bank--2021-ppps-a](https://blogs.worldbank.org/en/opendata/june-2025-global-poverty-update-from-the-world-bank--2021-ppps-a)

- June 2025 Update to the Poverty and Inequality Platform (PIP), [https://documents1.worldbank.org/curated/en/099510306052516849/pdf/IDU-eb272b02-ecd1-4633-9e37-9297e20a711c.pdf](https://documents1.worldbank.org/curated/en/099510306052516849/pdf/IDU-eb272b02-ecd1-4633-9e37-9297e20a711c.pdf)

- United Nations - Data Portal - UN.org., [https://population.un.org/dataportal/data/indicators/49,51,19/locations/900/start/1950/end/2101/metadata](https://population.un.org/dataportal/data/indicators/49,51,19/locations/900/start/1950/end/2101/metadata)

- Population When You Were Born: World and 195 Countries, [https://www.populationpyramids.org/population-when-you-were-born](https://www.populationpyramids.org/population-when-you-were-born)

- (PDF) Introducing the Historical Varieties of Democracy Dataset, [https://www.researchgate.net/publication/324666317_Introducing_the_Historical_Varieties_of_Democracy_Dataset_Political_Institutions_in_the_Long_19th_Century](https://www.researchgate.net/publication/324666317_Introducing_the_Historical_Varieties_of_Democracy_Dataset_Political_Institutions_in_the_Long_19th_Century)

- V-DEM Democracy Report 2025 25 Years of Autocratization, [https://www.v-dem.net/documents/54/v-dem_dr_2025_lowres_v1.pdf](https://www.v-dem.net/documents/54/v-dem_dr_2025_lowres_v1.pdf)

- V-DEM Democracy Report 2026, [https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)

- From Financial Crash to Debt Crisis, [https://www.bde.es/f/webpi/SES/seminars/2010/files/sie1016.pdf](https://www.bde.es/f/webpi/SES/seminars/2010/files/sie1016.pdf)

- Introducing Archigos: A Dataset of Political Leaders - ResearchGate, [https://www.researchgate.net/publication/237748368_Introducing_Archigos_A_Dataset_of_Political_Leaders](https://www.researchgate.net/publication/237748368_Introducing_Archigos_A_Dataset_of_Political_Leaders)

- How major sources collect data on conflicts and conflict deaths, and, [https://ourworldindata.org/conflict-data-how-do-researchers-measure-armed-conflicts-and-their-deaths](https://ourworldindata.org/conflict-data-how-do-researchers-measure-armed-conflicts-and-their-deaths)

- (PDF) State First, Then Democracy: Using Cadastral Records to, [https://www.researchgate.net/publication/301933114_State_First_Then_Democracy_Using_Cadastral_Records_to_Explain_Governmental_Performance_in_Public_Goods_Provision](https://www.researchgate.net/publication/301933114_State_First_Then_Democracy_Using_Cadastral_Records_to_Explain_Governmental_Performance_in_Public_Goods_Provision)

- THE EARLY MODERN ORIGINS OF CONTEMPORARY, [https://www.gu.se/sites/default/files/2020-05/QoGWP_2016_6_DArcy_Nistotskaya.pdf](https://www.gu.se/sites/default/files/2020-05/QoGWP_2016_6_DArcy_Nistotskaya.pdf)

- Evidence from the French Napoleonic Cadaster, [https://www.tse-fr.eu/sites/default/files/TSE/documents/doc/wp/2024/wp_tse_1530.pdf](https://www.tse-fr.eu/sites/default/files/TSE/documents/doc/wp/2024/wp_tse_1530.pdf)

- (PDF) STATE CAPACITY, DEMOCRACY AND PUBLIC GOOD, [https://www.researchgate.net/publication/330440708_STATE_CAPACITY_DEMOCRACY_AND_PUBLIC_GOOD_PRODUCTION_The_Case_of_Child_Mortality](https://www.researchgate.net/publication/330440708_STATE_CAPACITY_DEMOCRACY_AND_PUBLIC_GOOD_PRODUCTION_The_Case_of_Child_Mortality)

- the Development of Income Tax from its beginnin - Routledge, [https://www.routledge.com/History-of-Income-Tax-the-Development-of-Income-Tax-from-its-beginning-in-1799-to-the-present-day-related-to-the-social-economic-and-politic/Sabine/p/book/9780415607759](https://www.routledge.com/History-of-Income-Tax-the-Development-of-Income-Tax-from-its-beginning-in-1799-to-the-present-day-related-to-the-social-economic-and-politic/Sabine/p/book/9780415607759)

- Tax Law in Context (Part II) - Tax and Government in the 21st Century, [https://www.cambridge.org/core/books/tax-and-government-in-the-21st-century/tax-law-in-context/AE7BB0562BBA43F0D1F36B3EC7181306](https://www.cambridge.org/core/books/tax-and-government-in-the-21st-century/tax-law-in-context/AE7BB0562BBA43F0D1F36B3EC7181306)

- Elites and the adoption of the Prussian Income Taxes of the 1890s, [https://www.researchgate.net/publication/341530695_Fiscal_Innovation_in_Nondemocratic_Regimes_Elites_and_the_adoption_of_the_Prussian_Income_Taxes_of_the_1890s](https://www.researchgate.net/publication/341530695_Fiscal_Innovation_in_Nondemocratic_Regimes_Elites_and_the_adoption_of_the_Prussian_Income_Taxes_of_the_1890s)

- The Non-Democratic Origins of Income Taxation - Isabela Mares, [https://isabelamares.com/wp-content/uploads/2021/01/IncomeTax.pdf](https://isabelamares.com/wp-content/uploads/2021/01/IncomeTax.pdf)

- VAT Design in Developing Countries | PDF | Taxes - Scribd, [https://www.scribd.com/document/751320241/Richard-Bird-Pierre-Pascal-Gendron-The-VAT-in-Developing-and-Transitional-Countries-2007](https://www.scribd.com/document/751320241/Richard-Bird-Pierre-Pascal-Gendron-The-VAT-in-Developing-and-Transitional-Countries-2007)

- Taxation and democratization - EconStor, [https://www.econstor.eu/bitstream/10419/76805/1/751540048.pdf](https://www.econstor.eu/bitstream/10419/76805/1/751540048.pdf)

- STATE CAPACITY, DEMOCRACY AND PUBLIC GOOD ... - GUP, [https://gup.ub.gu.se/file/207766](https://gup.ub.gu.se/file/207766)

- A Comparison with the Ottoman Empire - Brill, [https://brill.com/display/book/9789004341289/B9789004341289_011.pdf](https://brill.com/display/book/9789004341289/B9789004341289_011.pdf)

- 9 Refiguring the British Fiscal State, 1680– 1800, [https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/3ACB4365D6E13C684F11856140E09E69/9781139057875c9_p277-305_CBO.pdf/refiguring_the_british_fiscal_state_16801800.pdf](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/3ACB4365D6E13C684F11856140E09E69/9781139057875c9_p277-305_CBO.pdf/refiguring_the_british_fiscal_state_16801800.pdf)

- The Fiscal State in Africa: Evidence from a century of growth, [https://lup.lub.lu.se/search/files/87692814/AEHN_WP_55.pdf](https://lup.lub.lu.se/search/files/87692814/AEHN_WP_55.pdf)

- The Three Estates of Pre-Revolutionary France, [https://www.worldhistory.org/article/1960/the-three-estates-of-pre-revolutionary-france/](https://www.worldhistory.org/article/1960/the-three-estates-of-pre-revolutionary-france/)

- Ancien régime | Absolutism, Estates System, Revolution - Britannica, [https://www.britannica.com/event/ancien-regime](https://www.britannica.com/event/ancien-regime)

- Dissecting the Sinews of Power: International Trade and the Rise of, [https://www.cambridge.org/core/journals/journal-of-economic-history/article/dissecting-the-sinews-of-power-international-trade-and-the-rise-of-britains-fiscalmilitary-state-16891823/1CC13874CAFFCF289E9A79CD7AF43FF7](https://www.cambridge.org/core/journals/journal-of-economic-history/article/dissecting-the-sinews-of-power-international-trade-and-the-rise-of-britains-fiscalmilitary-state-16891823/1CC13874CAFFCF289E9A79CD7AF43FF7)

- International Trade and the Rise of Britain's Fiscal-Military State, [https://www.nber.org/system/files/working_papers/w30754/w30754.pdf](https://www.nber.org/system/files/working_papers/w30754/w30754.pdf)

- International Trade and the Rise of Britain's Fiscal-Military State, [https://www.researchgate.net/publication/390659280_Dissecting_the_Sinews_of_Power_International_Trade_and_the_Rise_of_Britain's_Fiscal-Military_State_1689-1823](https://www.researchgate.net/publication/390659280_Dissecting_the_Sinews_of_Power_International_Trade_and_the_Rise_of_Britain's_Fiscal-Military_State_1689-1823)

- Institutional Reforms, Financial Development and Sovereign Debt, [http://economichistory.pre.ss.ucla.edu/wp-content/uploads/sites/69/2017/07/sussman_and_yafeh_2006.pdf](http://economichistory.pre.ss.ucla.edu/wp-content/uploads/sites/69/2017/07/sussman_and_yafeh_2006.pdf)

- HOW SOVEREIGN DEBT ACCELERATED THE FIRST INDUSTRIAL, [https://economics.yale.edu/sites/default/files/joachim_voch_macrows_040516.pdf](https://economics.yale.edu/sites/default/files/joachim_voch_macrows_040516.pdf)

- Society and Science History TimeLine - Andrew Roberts, [http://studymore.org.uk/SSHTIM.HTM](http://studymore.org.uk/SSHTIM.HTM)

- (PDF) The Latin Monetary Union Experience (1865‒1926), [https://www.researchgate.net/publication/364574511_The_Latin_Monetary_Union_Experience_1865-1926_French_Views_on_Monetary_Union_and_Lending_of_Last_Resort_in_Retrospect](https://www.researchgate.net/publication/364574511_The_Latin_Monetary_Union_Experience_1865-1926_French_Views_on_Monetary_Union_and_Lending_of_Last_Resort_in_Retrospect)

- Central bank - Wikipedia, [https://en.wikipedia.org/wiki/Central_bank](https://en.wikipedia.org/wiki/Central_bank)

- [https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op248~28bebb193a.en.pdf](https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op248~28bebb193a.en.pdf)

- Fighting the Last War: Economists on the Lender of Last Resort, [https://www.nber.org/system/files/working_papers/w20832/w20832.pdf](https://www.nber.org/system/files/working_papers/w20832/w20832.pdf)

- Fighting the Last War: economists on the lender of last resort, [https://www.norges-bank.no/contentassets/3fba8b3a3432407d929ae9218db1ffc4/03_grossman_and_rockoff_2014.pdf?v=09032017123507](https://www.norges-bank.no/contentassets/3fba8b3a3432407d929ae9218db1ffc4/03_grossman_and_rockoff_2014.pdf?v=09032017123507)

- Fiscal Innovation in Non-Democratic Regimes, [https://as.nyu.edu/content/dam/nyu-as/politics/documents/germany_it_july_21_2016_pap.pdf](https://as.nyu.edu/content/dam/nyu-as/politics/documents/germany_it_july_21_2016_pap.pdf)

- (PDF) Historical Evidence on Business Cycles: The International, [https://www.researchgate.net/publication/5027116_Historical_Evidence_on_Business_Cycles_The_International_Experience](https://www.researchgate.net/publication/5027116_Historical_Evidence_on_Business_Cycles_The_International_Experience)

- Obstfeld Taylor WP Final Version May 28 2017 - NBER, [https://www.nber.org/system/files/working_papers/w23440/w23440.pdf](https://www.nber.org/system/files/working_papers/w23440/w23440.pdf)

- A return to the convertibility principle? Monetary and fiscal regimes, [https://www.econstor.eu/bitstream/10419/56281/1/333191439.pdf](https://www.econstor.eu/bitstream/10419/56281/1/333191439.pdf)

- (PDF) Welfare State and Labor Mobility: The Impact of Bismarck's, [https://www.researchgate.net/publication/4735252_Welfare_State_and_Labor_Mobility_The_Impact_of_Bismarck's_Social_Legislation_on_German_Emigration_before_World_War_I](https://www.researchgate.net/publication/4735252_Welfare_State_and_Labor_Mobility_The_Impact_of_Bismarck's_Social_Legislation_on_German_Emigration_before_World_War_I)

- European Welfare State in a Historical Perspective. A Critical Review, [https://www.researchgate.net/publication/329416200_European_Welfare_State_in_a_Historical_Perspective_A_Critical_Review](https://www.researchgate.net/publication/329416200_European_Welfare_State_in_a_Historical_Perspective_A_Critical_Review)

- More-A-History-of-the-World-Economy-from-the-Iron-Age-to-the, [https://iraniansss.com/wp-content/uploads/2021/09/More-A-History-of-the-World-Economy-from-the-Iron-Age-to-the-Information-Age_compressed-1.pdf](https://iraniansss.com/wp-content/uploads/2021/09/More-A-History-of-the-World-Economy-from-the-Iron-Age-to-the-Information-Age_compressed-1.pdf)

- PLUTOCRATS Chrystia Freeland - can be, [http://digamo.free.fr/pluto12.pdf](http://digamo.free.fr/pluto12.pdf)

- Labor in the Age of Finance: Pensions, Politics, and Corporations, [https://dokumen.pub/labor-in-the-age-of-finance-pensions-politics-and-corporations-from-deindustrialization-to-dodd-frank-9780691217215.html](https://dokumen.pub/labor-in-the-age-of-finance-pensions-politics-and-corporations-from-deindustrialization-to-dodd-frank-9780691217215.html)

- Financial repression in general equilibrium: The case of the United, [https://www.alexanderkriwoluzky.com/paper/Financial_Repression.pdf](https://www.alexanderkriwoluzky.com/paper/Financial_Repression.pdf)

- The Marshall Plan - dokumen.pub, [https://dokumen.pub/download/the-marshall-plan-a-new-deal-for-europe-113891570x-9781138915701.html](https://dokumen.pub/download/the-marshall-plan-a-new-deal-for-europe-113891570x-9781138915701.html)

- The Role of International Organizations in the Bretton Woods System, [https://www.nber.org/system/files/chapters/c6874/c6874.pdf](https://www.nber.org/system/files/chapters/c6874/c6874.pdf)

- What is IMF | International Monetary Fund | Balance Of Payments, [https://www.scribd.com/document/1095577028/What-is-IMF](https://www.scribd.com/document/1095577028/What-is-IMF)

- Evidence on the Relation Between Institutions and the Cost of Capital, [https://www.researchgate.net/publication/5009354_Constitutions_and_Commitment_Evidence_on_the_Relation_Between_Institutions_and_the_Cost_of_Capital](https://www.researchgate.net/publication/5009354_Constitutions_and_Commitment_Evidence_on_the_Relation_Between_Institutions_and_the_Cost_of_Capital)

- List of historical acts of tax resistance - Wikipedia, [https://en.wikipedia.org/wiki/List_of_historical_acts_of_tax_resistance](https://en.wikipedia.org/wiki/List_of_historical_acts_of_tax_resistance)

- Financing the state: Government tax revenue from 1800 to 2012, [https://www.cambridge.org/core/journals/european-journal-of-political-research/article/financing-the-state-government-tax-revenue-from-1800-to-2012/3ECB24E0026C258AC660B88673A9E63C](https://www.cambridge.org/core/journals/european-journal-of-political-research/article/financing-the-state-government-tax-revenue-from-1800-to-2012/3ECB24E0026C258AC660B88673A9E63C)

- Rallying Fiscal Patriotism: War Taxes in the Contemporary World, [https://www.researchgate.net/publication/381044563_Rallying_Fiscal_Patriotism_War_Taxes_in_the_Contemporary_World](https://www.researchgate.net/publication/381044563_Rallying_Fiscal_Patriotism_War_Taxes_in_the_Contemporary_World)

- Financing the state: Government tax revenue from 1800 to 2012, [https://www.researchgate.net/publication/403290596_Financing_the_state_Government_tax_revenue_from_1800_to_2012](https://www.researchgate.net/publication/403290596_Financing_the_state_Government_tax_revenue_from_1800_to_2012)

- nber working paper series, [https://www.nber.org/system/files/working_papers/w16168/w16168.pdf](https://www.nber.org/system/files/working_papers/w16168/w16168.pdf)

- The Value-Added Tax | Request PDF - ResearchGate, [https://www.researchgate.net/publication/5125201_The_Value-Added_Tax](https://www.researchgate.net/publication/5125201_The_Value-Added_Tax)

- The Value added Tax: Too Costly for the united States, [https://www.mercatus.org/system/files/VAT.Holcombe.pdf](https://www.mercatus.org/system/files/VAT.Holcombe.pdf)

- VAT Attacks!1 in - IMF e-Library, [https://www.elibrary.imf.org/view/IMF001/08433-9781451867060/08433-9781451867060/08433-9781451867060_A001.xml?lang=en&print](https://www.elibrary.imf.org/view/IMF001/08433-9781451867060/08433-9781451867060/08433-9781451867060_A001.xml?lang=en&print)

- Tradeoffs among Exchange Rates, Monetary Policies, and Capital, [https://eml.berkeley.edu/~obstfeld/ost12.pdf](https://eml.berkeley.edu/~obstfeld/ost12.pdf)

- (PDF) Is the crisis problem growing more severe (2001) - SciSpace, [https://scispace.com/papers/is-the-crisis-problem-growing-more-severe-52qyneo06w](https://scispace.com/papers/is-the-crisis-problem-growing-more-severe-52qyneo06w)

- [https://esr.ie/index.php/esr/article/download/3629/1044/10012](https://esr.ie/index.php/esr/article/download/3629/1044/10012)

- World Bank Document, [https://openknowledge.worldbank.org/bitstreams/0c5661d1-8ff1-57a0-a399-04cc218696ef/download](https://openknowledge.worldbank.org/bitstreams/0c5661d1-8ff1-57a0-a399-04cc218696ef/download)

- The Liquidation of Government Debt - International Monetary Fund, [https://www.imf.org/external/pubs/ft/wp/2015/wp1507.pdf](https://www.imf.org/external/pubs/ft/wp/2015/wp1507.pdf)

- Quantifying Financial Repression in Emerging Markets*, [https://mert-onen.com/quantifying_repression_onen.pdf?v=522a9c085676](https://mert-onen.com/quantifying_repression_onen.pdf?v=522a9c085676)

- The history of monetary regimes - some lessons for Sweden and the, [https://www.government.se/contentassets/04510354cfc64675bb7ac0557c26374f/michael-d.-bordo--lars-jonung-the-history-of-monetary-regimes---some-lessons-for-sweden-and-the-emu](https://www.government.se/contentassets/04510354cfc64675bb7ac0557c26374f/michael-d.-bordo--lars-jonung-the-history-of-monetary-regimes---some-lessons-for-sweden-and-the-emu)

- Opting out of the great inflation: German monetary policy after the, [https://www.bundesbank.de/resource/blob/703498/ec2175c2d17383a8eaac23de524622ce/mL/2009-05-19-dkp-12-data.pdf](https://www.bundesbank.de/resource/blob/703498/ec2175c2d17383a8eaac23de524622ce/mL/2009-05-19-dkp-12-data.pdf)

- Globalization and Capital Markets - UC Berkeley, [https://eml.berkeley.edu/~obstfeld/ftp/global_capital_markets.pdf](https://eml.berkeley.edu/~obstfeld/ftp/global_capital_markets.pdf)

- The Limits of Bimetallism - NBER, [https://www.nber.org/system/files/working_papers/w20852/w20852.pdf](https://www.nber.org/system/files/working_papers/w20852/w20852.pdf)

- the gold standard, bretton woods and other monetary regimes - NBER, [https://www.nber.org/system/files/working_papers/w4310/w4310.pdf](https://www.nber.org/system/files/working_papers/w4310/w4310.pdf)

- A tale of two perspectives: old or new challenges for monetary policy?, [https://www.bis.org/publications/working-paper-127-tale-two-perspectives-old-or-new-challenges-monetary-policy.pdf](https://www.bis.org/publications/working-paper-127-tale-two-perspectives-old-or-new-challenges-monetary-policy.pdf)

- Ottoman State Finances in European Perspective, 1500–1914, [http://piketty.pse.ens.fr/files/KaramanPamuk2010.pdf](http://piketty.pse.ens.fr/files/KaramanPamuk2010.pdf)

- Bordo-Bretton-Woods.pdf - Docenti DEPS Università di Siena, [https://docenti-deps.unisi.it/wp-content/uploads/sites/27/2016/02/Bordo-Bretton-Woods.pdf](https://docenti-deps.unisi.it/wp-content/uploads/sites/27/2016/02/Bordo-Bretton-Woods.pdf)

- The Great Inflation: The Rebirth of Modern Central Banking, [https://dokumen.pub/the-great-inflation-the-rebirth-of-modern-central-banking-9780226043555.html](https://dokumen.pub/the-great-inflation-the-rebirth-of-modern-central-banking-9780226043555.html)

- The Rise and Fall of the Goldgen Age - AgEcon Search, [https://ageconsearch.umn.edu/record/295573/files/WP43.pdf](https://ageconsearch.umn.edu/record/295573/files/WP43.pdf)

- German monetary policy after the break down of Bretton Woods, [https://www.ecb.europa.eu/pub/pdf/scpwps/ecbwp1020.pdf](https://www.ecb.europa.eu/pub/pdf/scpwps/ecbwp1020.pdf)

- Common Sequencing Patterns in Financial Crises - Carmen Reinhart, [https://carmenreinhart.com/wp-content/uploads/2020/02/XII-LEZ-COSTA-REINHART.pdf](https://carmenreinhart.com/wp-content/uploads/2020/02/XII-LEZ-COSTA-REINHART.pdf)

- GDP per capita, 2025 - Our World in Data, [https://ourworldindata.org/grapher/gdp-per-capita-worldbank](https://ourworldindata.org/grapher/gdp-per-capita-worldbank)

- List of regions by past GDP (PPP) per capita - Wikipedia, [https://en.wikipedia.org/wiki/List_of_regions_by_past_GDP_(PPP)_per_capita](https://en.wikipedia.org/wiki/List_of_regions_by_past_GDP_(PPP)_per_capita)

- Gross domestic product (GDP), 2023 - Our World in Data, [https://ourworldindata.org/grapher/gdp-penn-world-table](https://ourworldindata.org/grapher/gdp-penn-world-table)

- [unknown_url](http://docs.google.com/unknown_url)

- Robert Allen, [https://www.sss.tsinghua.edu.cn/__local/E/85/E8/B038464C45C0295E9395FB60EBC_DE226308_D794DF.pdf?e=.pdf](https://www.sss.tsinghua.edu.cn/__local/E/85/E8/B038464C45C0295E9395FB60EBC_DE226308_D794DF.pdf?e=.pdf)

- Inequality in Pre-industrial Europe (1260-1850) - NYU Abu Dhabi, [https://nyuad.nyu.edu/content/dam/nyuad/academics/divisions/social-science/working-papers/2020/0051.pdf](https://nyuad.nyu.edu/content/dam/nyuad/academics/divisions/social-science/working-papers/2020/0051.pdf)

- Policy Research Working Paper 6449 - Open Knowledge Repository, [https://openknowledge.worldbank.org/server/api/core/bitstreams/0418fc67-1873-5efc-9134-50bbc11626f5/content](https://openknowledge.worldbank.org/server/api/core/bitstreams/0418fc67-1873-5efc-9134-50bbc11626f5/content)

- Five centuries of Latin American income inequality* | Revista de, [https://www.cambridge.org/core/journals/revista-de-historia-economica-journal-of-iberian-and-latin-american-economic-history/article/five-centuries-of-latin-american-income-inequality/A16E9D469154139DFE04C18816DF4389](https://www.cambridge.org/core/journals/revista-de-historia-economica-journal-of-iberian-and-latin-american-economic-history/article/five-centuries-of-latin-american-income-inequality/A16E9D469154139DFE04C18816DF4389)

- PRE-INDUSTRIAL INEQUALITY, [http://piketty.pse.ens.fr/files/MilanovicLindertWilliamson2011.pdf](http://piketty.pse.ens.fr/files/MilanovicLindertWilliamson2011.pdf)

- (PDF) Preindustrial Inequality - ResearchGate, [https://www.researchgate.net/publication/313543381_Preindustrial_Inequality](https://www.researchgate.net/publication/313543381_Preindustrial_Inequality)

- Pathways Out of the Polycrisis - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/099101424092027337/pdf/P500855154ddde0b31827a1e9377c43d15e.pdf](https://documents1.worldbank.org/curated/en/099101424092027337/pdf/P500855154ddde0b31827a1e9377c43d15e.pdf)

- (PDF) The concept and measurement of poverty - ResearchGate, [https://www.researchgate.net/publication/390368381_The_concept_and_measurement_of_poverty](https://www.researchgate.net/publication/390368381_The_concept_and_measurement_of_poverty)

- World urbanization, 1750 to the present (Chapter 2), [https://www.cambridge.org/core/books/cambridge-world-history/world-urbanization-1750-to-the-present/9D18EBFBAD0769652BC0C25C3882B5E7](https://www.cambridge.org/core/books/cambridge-world-history/world-urbanization-1750-to-the-present/9D18EBFBAD0769652BC0C25C3882B5E7)

- The Growth of Literacy in Western Europe from 1500 to 1800, [https://brewminate.com/the-growth-of-literacy-in-western-europe-from-1500-to-1800/](https://brewminate.com/the-growth-of-literacy-in-western-europe-from-1500-to-1800/)

- The global decline of the fertility rate | Our World in Data, [https://ourworldindata.org/global-decline-fertility-rate](https://ourworldindata.org/global-decline-fertility-rate)

- (PDF) Urban Public Health: A Historical Perspective - ResearchGate, [https://www.researchgate.net/publication/338864834_Urban_Public_Health_A_Historical_Perspective](https://www.researchgate.net/publication/338864834_Urban_Public_Health_A_Historical_Perspective)

- Towards an explanation of inequality in pre-modern societies:the, [https://mpra.ub.uni-muenchen.de/74877/1/MPRA_paper_74877.pdf](https://mpra.ub.uni-muenchen.de/74877/1/MPRA_paper_74877.pdf)

- From Stagnation to Growth: Unified Growth Theory*, [https://economics.brown.edu/sites/default/files/papers/2004-15_paper.pdf](https://economics.brown.edu/sites/default/files/papers/2004-15_paper.pdf)

- Chapter 32 The Modern History of Literacy, [https://oro.open.ac.uk/69072/3/69072.pdf](https://oro.open.ac.uk/69072/3/69072.pdf)

- Health and Welfare during Industrialization 9780226771595, [https://dokumen.pub/health-and-welfare-during-industrialization-9780226771595.html](https://dokumen.pub/health-and-welfare-during-industrialization-9780226771595.html)

- This is how much the global literacy rate grew over 200 years, [https://www.weforum.org/stories/education-and-skills/reading-writing-global-literacy-rate-changed](https://www.weforum.org/stories/education-and-skills/reading-writing-global-literacy-rate-changed)

- The Malthusian Hypothesis - Oded Galor, [https://odedgalor.com/files/slides-malthusian.pdf](https://odedgalor.com/files/slides-malthusian.pdf)

- Giovanni Federico and Antonio Tena-Junguito, [https://www.sdu.dk/-/media/files/om_sdu/institutter/ivoe/hedg_filer/hedg-caros/hosts1-federico-tena-demographic-paper-(january-2023).pdf](https://www.sdu.dk/-/media/files/om_sdu/institutter/ivoe/hedg_filer/hedg-caros/hosts1-federico-tena-demographic-paper-(january-2023).pdf)

- An introduction to the history of infectious diseases, epidemics and, [https://www.researchgate.net/publication/342967254_An_introduction_to_the_history_of_infectious_diseases_epidemics_and_the_early_phases_of_the_long-run_decline_in_mortality](https://www.researchgate.net/publication/342967254_An_introduction_to_the_history_of_infectious_diseases_epidemics_and_the_early_phases_of_the_long-run_decline_in_mortality)

- [https://www.nber.org/system/files/working_papers/w17211/revisions/w17211.rev1.pdf](https://www.nber.org/system/files/working_papers/w17211/revisions/w17211.rev1.pdf)

- The West and the Rest in the World Economy: 1000–2030, [https://www.researchgate.net/profile/Angus_Maddison/publication/237678324_The_West_and_the_Rest_in_the_World_Economy_1000-2030_Maddisonian_and_Malthusian_interpretations/links/5516693d0cf2f7d80a3738c4/The-West-and-the-Rest-in-the-World-Economy-1000-2030-Maddisonian-and-Malthusian-interpretations.pdf](https://www.researchgate.net/profile/Angus_Maddison/publication/237678324_The_West_and_the_Rest_in_the_World_Economy_1000-2030_Maddisonian_and_Malthusian_interpretations/links/5516693d0cf2f7d80a3738c4/The-West-and-the-Rest-in-the-World-Economy-1000-2030-Maddisonian-and-Malthusian-interpretations.pdf)

- Historical GDP per Capita (Maddison), 1950 - Nations Inquiry, [https://nationsinquiry.com/datasets/historical-gdp-per-capita/1950](https://nationsinquiry.com/datasets/historical-gdp-per-capita/1950)

- Literacy rate, 1475 to 2024 - Our World in Data, [https://ourworldindata.org/grapher/cross-country-literacy-rates](https://ourworldindata.org/grapher/cross-country-literacy-rates)

- Global fertility in 204 countries and territories, 1950–2021 ... - PMC, [https://pmc.ncbi.nlm.nih.gov/articles/PMC11122687/](https://pmc.ncbi.nlm.nih.gov/articles/PMC11122687/)

- The Fertility Rate of Every Country in the World (2026), [https://worldpopulationclock.net/country-wise-fertility-rate-worldwide/](https://worldpopulationclock.net/country-wise-fertility-rate-worldwide/)

- Mapped: Life Expectancy by Region (1950-2050F) - Visual Capitalist, [https://www.visualcapitalist.com/life-expectancy-by-region-1950-2050f/](https://www.visualcapitalist.com/life-expectancy-by-region-1950-2050f/)

- Human population projections - Wikipedia, [https://en.wikipedia.org/wiki/Human_population_projections](https://en.wikipedia.org/wiki/Human_population_projections)

- Mata Sci 2016 | PDF | Unesco | Literacy - Scribd, [https://www.scribd.com/document/1077464317/Mata-Sci-2016](https://www.scribd.com/document/1077464317/Mata-Sci-2016)

- China GDP Per Capita By Decade From 1950 To 2020 - Brilliant Maps, [https://brilliantmaps.com/china-gdp-per-capita-by-decade/](https://brilliantmaps.com/china-gdp-per-capita-by-decade/)

- (PDF) The Colonial Origins of Inequality: Exploring the Causes and, [https://www.researchgate.net/publication/5081338_The_Colonial_Origins_of_Inequality_Exploring_the_Causes_and_Consequences_of_Land_Distribution](https://www.researchgate.net/publication/5081338_The_Colonial_Origins_of_Inequality_Exploring_the_Causes_and_Consequences_of_Land_Distribution)

- The Diffusion of Revolution: '1848' in Europe and Latin America, [https://www.cambridge.org/core/journals/international-organization/article/diffusion-of-revolution-1848-in-europe-and-latin-america/6E898D1CA79713F2D4C88B0CB14AA7C4](https://www.cambridge.org/core/journals/international-organization/article/diffusion-of-revolution-1848-in-europe-and-latin-america/6E898D1CA79713F2D4C88B0CB14AA7C4)

- Making Waves - Cambridge University Press & Assessment, [https://www.cambridge.org/core/books/making-waves/327C3853985EF574A11AF1295CA654FA](https://www.cambridge.org/core/books/making-waves/327C3853985EF574A11AF1295CA654FA)

- Democratic Waves in Historical Perspective - University of Toronto, [http://individual.utoronto.ca/seva/democratic_waves.pdf](http://individual.utoronto.ca/seva/democratic_waves.pdf)

- A Case Study Of The IMF And World Bank Structural Adjustment, [https://lauda.ulapland.fi/server/api/core/bitstreams/b7df125e-15b4-4b4b-a2ef-b5cc326c7055/content](https://lauda.ulapland.fi/server/api/core/bitstreams/b7df125e-15b4-4b4b-a2ef-b5cc326c7055/content)

- Weyland 2013 Making Waves Democratic Contention in Europe and, [https://www.scribd.com/document/834556527/Weyland-2013-Making-Waves-Democratic-Contention-in-Europe-and-Latin-America-since-the-Revolutions-of-1848](https://www.scribd.com/document/834556527/Weyland-2013-Making-Waves-Democratic-Contention-in-Europe-and-Latin-America-since-the-Revolutions-of-1848)

- The Revolutionary Waves of 1848 (Chapter 2), [https://www.cambridge.org/core/books/revolutionary-world/revolutionary-waves-of-1848/D546321D306C468341D789F8A614EC36](https://www.cambridge.org/core/books/revolutionary-world/revolutionary-waves-of-1848/D546321D306C468341D789F8A614EC36)

- Lost in Translation? Class Cleavage Roots and Left Electoral, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/lost-in-translation-class-cleavage-roots-and-left-electoral-mobilization-in-western-europe/257867171D6AB4C54671C4F57E8C13BC](https://www.cambridge.org/core/journals/perspectives-on-politics/article/lost-in-translation-class-cleavage-roots-and-left-electoral-mobilization-in-western-europe/257867171D6AB4C54671C4F57E8C13BC)

- Waves of War - Cambridge University Press & Assessment, [https://www.cambridge.org/core/books/waves-of-war/46DE8110E37E2BEBE2D0673E59235BDB](https://www.cambridge.org/core/books/waves-of-war/46DE8110E37E2BEBE2D0673E59235BDB)

- Nationalism and War - ResearchGate, [https://www.researchgate.net/profile/Sinisa_Malesevic/publication/272161674_Nationalism_and_War/links/5e8456414585150839b2dc18/Nationalism-and-War.pdf](https://www.researchgate.net/profile/Sinisa_Malesevic/publication/272161674_Nationalism_and_War/links/5e8456414585150839b2dc18/Nationalism-and-War.pdf)

- History of anarchism - Wikipedia, [https://en.wikipedia.org/wiki/History_of_anarchism](https://en.wikipedia.org/wiki/History_of_anarchism)

- Anarchism in Spain in the 19th Century., [https://www.spainthenandnow.com/spanish-history/anarchism-in-19th-century-spain](https://www.spainthenandnow.com/spanish-history/anarchism-in-19th-century-spain)

- From Political Mobilization to Electoral Participation: Turnout in, [https://www.ub.edu/iperg/wp-content/uploads/2017/02/political-mobilization-electoral_identified.pdf](https://www.ub.edu/iperg/wp-content/uploads/2017/02/political-mobilization-electoral_identified.pdf)

- Economic Boom: 1950-1973 Capitalism | PDF - Scribd, [https://www.scribd.com/document/948380977/THE-AGE-OF-THE-RISE-OF-CAPITALISM-FIFTH-GRADE](https://www.scribd.com/document/948380977/THE-AGE-OF-THE-RISE-OF-CAPITALISM-FIFTH-GRADE)

- A Comparative Study of European Christian Democracy and Hindu, [https://kb.gcsu.edu/cgi/viewcontent.cgi?article=1014&context=undergraduateresearch](https://kb.gcsu.edu/cgi/viewcontent.cgi?article=1014&context=undergraduateresearch)

- (PDF) Why No Religious Politics? The Secularization of Poor Relief, [https://www.researchgate.net/publication/248617913_Why_No_Religious_Politics_The_Secularization_of_Poor_Relief_and_Primary_Education_in_Denmark_and_Sweden](https://www.researchgate.net/publication/248617913_Why_No_Religious_Politics_The_Secularization_of_Poor_Relief_and_Primary_Education_in_Denmark_and_Sweden)

- History and Future Prospects of Christian Democracy as a Political, [https://www.cambridge.org/core/books/what-is-christian-democracy/history-and-future-prospects-of-christian-democracy-as-a-political-phenomenon/D4F43059FAAB994231D36DD5C57E4EF1](https://www.cambridge.org/core/books/what-is-christian-democracy/history-and-future-prospects-of-christian-democracy-as-a-political-phenomenon/D4F43059FAAB994231D36DD5C57E4EF1)

- How the End of the Cold War Shaped Internal Conflict, [https://www.cips-cepi.ca/wp-content/uploads/2011/01/Stathis_Kalyvas_Coldwar_January20101.pdf](https://www.cips-cepi.ca/wp-content/uploads/2011/01/Stathis_Kalyvas_Coldwar_January20101.pdf)

- Fascists - socioline.org, [https://socioline.org/files/5/283/mann_michael_-_fascists_-_2004.pdf](https://socioline.org/files/5/283/mann_michael_-_fascists_-_2004.pdf)

- Back to European Fascism, [https://www.ics.ulisboa.pt/file/4424/download?token=PcaE4goI](https://www.ics.ulisboa.pt/file/4424/download?token=PcaE4goI)

- (PDF) Back to European Fascism - ResearchGate, [https://www.researchgate.net/publication/231984482_Back_to_European_Fascism](https://www.researchgate.net/publication/231984482_Back_to_European_Fascism)

- Developmentalism at the periphery: addressing global financial, [https://www.researchgate.net/publication/358960332_Developmentalism_at_the_periphery_addressing_global_financial_asymmetries](https://www.researchgate.net/publication/358960332_Developmentalism_at_the_periphery_addressing_global_financial_asymmetries)

- Manufacturing Miracles: Paths of Industrialization in Latin America, [https://dokumen.pub/manufacturing-miracles-paths-of-industrialization-in-latin-america-and-east-asia-course-booknbsped-9781400862030.html](https://dokumen.pub/manufacturing-miracles-paths-of-industrialization-in-latin-america-and-east-asia-course-booknbsped-9781400862030.html)

- Tesis de Pedro José Alarcón Cevallos, [https://repositorio.flacsoandes.edu.ec/bitstreams/83c8085d-f8e9-44c7-92c2-c028bc6df0f4/download](https://repositorio.flacsoandes.edu.ec/bitstreams/83c8085d-f8e9-44c7-92c2-c028bc6df0f4/download)

- The Political Economy of Latin American Import-Substitution, [https://www.researchgate.net/publication/358301029_From_Populism_to_Neoliberalism_The_Political_Economy_of_Latin_American_Import-Substitution_Industrialization_Argentina_Brazil_Mexico_and_Colombia_in_Comparative_Perspective](https://www.researchgate.net/publication/358301029_From_Populism_to_Neoliberalism_The_Political_Economy_of_Latin_American_Import-Substitution_Industrialization_Argentina_Brazil_Mexico_and_Colombia_in_Comparative_Perspective)

- Law and Neoclassical Economic Development in Theory and Practice, [https://scholarship.law.cornell.edu/context/facpub/article/2032/viewcontent/x2011_01.pdf](https://scholarship.law.cornell.edu/context/facpub/article/2032/viewcontent/x2011_01.pdf)

- Neo-Liberalism, State Power and Global Governance, [https://mtusociology.github.io/assets/files/%5BSimon_Lee,_Stephen_McBride%5D_Neo-Liberalism,_State(BookFi.org).pdf](https://mtusociology.github.io/assets/files/%5BSimon_Lee,_Stephen_McBride%5D_Neo-Liberalism,_State(BookFi.org).pdf)

- A Comparative Test o f Inglehart 's Theory o f Postmaterialism., [https://doras.dcu.ie/18068/1/Kenneth_McKenzie.pdf](https://doras.dcu.ie/18068/1/Kenneth_McKenzie.pdf)

- Fertile soil: explaining variation in the success of Green parties, [https://www.tandfonline.com/doi/full/10.1080/01402382.2018.1521673](https://www.tandfonline.com/doi/full/10.1080/01402382.2018.1521673)

- Green parties: the rise of a new politics?, [https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/5181B64AA78EF14619071FB784005D9D/9780511819179c4_p87-114_CBO.pdf/green-parties-the-rise-of-a-new-politics.pdf](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/5181B64AA78EF14619071FB784005D9D/9780511819179c4_p87-114_CBO.pdf/green-parties-the-rise-of-a-new-politics.pdf)

- Populist Leaders and the Economy, [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/63738460-817f-4a88-837b-794a7c021251-KWP_2169_update_june_2022.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/63738460-817f-4a88-837b-794a7c021251-KWP_2169_update_june_2022.pdf)

- Autocratization Changing Nature ? - V-Dem, [https://www.v-dem.net/documents/19/dr_2022_ipyOpLP.pdf](https://www.v-dem.net/documents/19/dr_2022_ipyOpLP.pdf)

- Full article: Grand Narratives: Decolonisation and Its Wars, [https://www.tandfonline.com/doi/full/10.1080/07292473.2023.2150480](https://www.tandfonline.com/doi/full/10.1080/07292473.2023.2150480)

- table of contents, [https://ir.vanderbilt.edu/bitstreams/c80a370e-0f1a-4a73-9e08-b924c0cbb562/download](https://ir.vanderbilt.edu/bitstreams/c80a370e-0f1a-4a73-9e08-b924c0cbb562/download)

- THE ECONOMICS OF WORLD WAR I: AN OVERVIEW, [https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/ww1overview2005.pdf](https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/ww1overview2005.pdf)

- Economics of the World Wars* - University of Warwick, [https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/worldwars2008.pdf](https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/worldwars2008.pdf)

- (PDF) Economics of the two World Wars - ResearchGate, [https://www.researchgate.net/publication/48911536_Economics_of_the_two_World_Wars](https://www.researchgate.net/publication/48911536_Economics_of_the_two_World_Wars)

- [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/a85300f4-4201-4454-a8ec-bb70f456f84f-Kiel_Report_Nr.10_en.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/a85300f4-4201-4454-a8ec-bb70f456f84f-Kiel_Report_Nr.10_en.pdf)

- U.S. Defense Spending History: 100 Years of Military Budgets, [https://www.davemanuel.com/us-defense-spending-history-military-budget-data.php](https://www.davemanuel.com/us-defense-spending-history-military-budget-data.php)

- State death: The politics and geography of conquest, occupation, [https://www.researchgate.net/publication/287594066_State_death_The_politics_and_geography_of_conquest_occupation_and_annexation](https://www.researchgate.net/publication/287594066_State_death_The_politics_and_geography_of_conquest_occupation_and_annexation)

- The Evolution of Territorial Conquest After 1945 and the Limits of the, [https://www.cambridge.org/core/journals/international-organization/article/evolution-of-territorial-conquest-after-1945-and-the-limits-of-the-territorial-integrity-norm/E81D1E3F2C34CB00D8501BFDB363A1AD](https://www.cambridge.org/core/journals/international-organization/article/evolution-of-territorial-conquest-after-1945-and-the-limits-of-the-territorial-integrity-norm/E81D1E3F2C34CB00D8501BFDB363A1AD)

- Mule of International Relations: State Birth, State Death, and the, [https://academic.oup.com/isagsq/article/6/2/ksag073/8699719](https://academic.oup.com/isagsq/article/6/2/ksag073/8699719)

- Napoleonic Manpower Levels, [https://www.napoleonguide.com/armystat.htm](https://www.napoleonguide.com/armystat.htm)

- HOLLOW VICTORY? BRITAIN'S PUBLIC DEBT AND THE SEVEN, [https://www.ebhsoc.org/journal/index.php/ebhs/article/download/215/198/431](https://www.ebhsoc.org/journal/index.php/ebhs/article/download/215/198/431)

- Drafting the Great Army: The Political Economy of Conscription in, [https://www.cambridge.org/core/journals/journal-of-economic-history/article/drafting-the-great-army-the-political-economy-of-conscription-in-napoleonic-france/FDBA5D70BC85C24186EF7C9767D249BF](https://www.cambridge.org/core/journals/journal-of-economic-history/article/drafting-the-great-army-the-political-economy-of-conscription-in-napoleonic-france/FDBA5D70BC85C24186EF7C9767D249BF)

- Manhattan Project - Wikipedia, [https://en.wikipedia.org/wiki/Manhattan_Project](https://en.wikipedia.org/wiki/Manhattan_Project)

- (PDF) The Manhattan project, the Apollo program, and federal, [https://www.researchgate.net/publication/293116260_The_Manhattan_project_the_Apollo_program_and_federal_energy_technology_RD_programs_A_comparative_analysis](https://www.researchgate.net/publication/293116260_The_Manhattan_project_the_Apollo_program_and_federal_energy_technology_RD_programs_A_comparative_analysis)

- The Price of War - Kiel Institute for the World Economy, [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/d0eb758e-36d1-41d3-b642-317c195334d1-KWP2262_The_Price_of_War.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/d0eb758e-36d1-41d3-b642-317c195334d1-KWP2262_The_Price_of_War.pdf)

- Why Territorial Disputes Escalate: The Causes of Conquest Attempts, [https://dan-altman.weebly.com/uploads/3/2/3/1/32312379/isq_forthcoming.pdf](https://dan-altman.weebly.com/uploads/3/2/3/1/32312379/isq_forthcoming.pdf)

- [https://ageconsearch.umn.edu/record/273461/files/qed_wp_1025.pdf](https://ageconsearch.umn.edu/record/273461/files/qed_wp_1025.pdf)

- Regime Type, the Fate of Leaders, and War | American Political, [https://www.cambridge.org/core/journals/american-political-science-review/article/regime-type-the-fate-of-leaders-and-war/2E1922242069EB89B98FA7E0889810A6](https://www.cambridge.org/core/journals/american-political-science-review/article/regime-type-the-fate-of-leaders-and-war/2E1922242069EB89B98FA7E0889810A6)

- (PDF) The United Kingdom during World War I: Business as usual?, [https://www.researchgate.net/publication/30526298_The_United_Kingdom_during_World_War_I_Business_as_usual](https://www.researchgate.net/publication/30526298_The_United_Kingdom_during_World_War_I_Business_as_usual)

- A Quantitative Exploration of the Golden Age of European Growth, [https://www.mcgill.ca/files/economics/aquantitativeexploration.pdf](https://www.mcgill.ca/files/economics/aquantitativeexploration.pdf)

- WARFARE AND WELFARE? Understanding 19th and 20th Century, [https://www.researchgate.net/publication/23750507_WARFARE_AND_WELFARE_Understanding_19th_and_20th_Century_Central_Government_Spending](https://www.researchgate.net/publication/23750507_WARFARE_AND_WELFARE_Understanding_19th_and_20th_Century_Central_Government_Spending)

- How Much Do Leaders Explain Growth? An Exercise in Growth, [https://sites.bu.edu/neudc/files/2014/10/paper_369.pdf](https://sites.bu.edu/neudc/files/2014/10/paper_369.pdf)

- Leader Value Added Assessing the Growth Contribution of, [https://documents1.worldbank.org/curated/en/787101587041484119/pdf/Leader-Value-Added-Assessing-the-Growth-Contribution-of-Individual-National-Leaders.pdf](https://documents1.worldbank.org/curated/en/787101587041484119/pdf/Leader-Value-Added-Assessing-the-Growth-Contribution-of-Individual-National-Leaders.pdf)

- Lifespans of the European Elite, 800–1800, [https://www.cambridge.org/core/journals/journal-of-economic-history/article/lifespans-of-the-european-elite-8001800/BE252C4B25C4AAC29ED62D591A1675AC](https://www.cambridge.org/core/journals/journal-of-economic-history/article/lifespans-of-the-european-elite-8001800/BE252C4B25C4AAC29ED62D591A1675AC)

- (PDF) Longevity and the Rise of the West - ResearchGate, [https://www.researchgate.net/publication/265682906_Longevity_and_the_Rise_of_the_West_Lifespans_of_the_European_Elite_800-1800](https://www.researchgate.net/publication/265682906_Longevity_and_the_Rise_of_the_West_Lifespans_of_the_European_Elite_800-1800)

- Delivering Stability—Primogeniture and Autocratic Survival in, [https://www.cambridge.org/core/journals/american-political-science-review/article/delivering-stabilityprimogeniture-and-autocratic-survival-in-european-monarchies-10001800/2399079C174599A840E5230E8827609C](https://www.cambridge.org/core/journals/american-political-science-review/article/delivering-stabilityprimogeniture-and-autocratic-survival-in-european-monarchies-10001800/2399079C174599A840E5230E8827609C)

- Are Western-Educated Leaders Less Prone to Initiate Militarized, [https://www.cambridge.org/core/journals/british-journal-of-political-science/article/are-westerneducated-leaders-less-prone-to-initiate-militarized-disputes/91A836212AB8A633180ED2068E5C62D9](https://www.cambridge.org/core/journals/british-journal-of-political-science/article/are-westerneducated-leaders-less-prone-to-initiate-militarized-disputes/91A836212AB8A633180ED2068E5C62D9)

- Are Western-Educated Leaders Less Prone to Initiate Militarized, [https://www.researchgate.net/publication/317427274_Are_Western-Educated_Leaders_Less_Prone_to_Initiate_Militarized_Disputes](https://www.researchgate.net/publication/317427274_Are_Western-Educated_Leaders_Less_Prone_to_Initiate_Militarized_Disputes)

- THE EFFECT OF EUROPEAN MONARCHS ON STATE ... - NBER, [https://www.nber.org/system/files/working_papers/w28297/w28297.pdf](https://www.nber.org/system/files/working_papers/w28297/w28297.pdf)

- Personalism, Coups, and Assassinations - CDN, [https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/b/13577/files/2021/09/PersAssassinations_CPSreduced.pdf](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/b/13577/files/2021/09/PersAssassinations_CPSreduced.pdf)

- (PDF) Reshaping the Threat Environment: Personalism, Coups, and, [https://www.researchgate.net/publication/355203692_Reshaping_the_Threat_Environment_Personalism_Coups_and_Assassinations](https://www.researchgate.net/publication/355203692_Reshaping_the_Threat_Environment_Personalism_Coups_and_Assassinations)

- History's Masters - UCLA Anderson School of Management, [https://www.anderson.ucla.edu/faculty_pages/nico.v/Research/Historys_Masters_WP.pdf](https://www.anderson.ucla.edu/faculty_pages/nico.v/Research/Historys_Masters_WP.pdf)

- ARCHIGOS A Data Set on Leaders 1875–2004 Version 2.9, [https://www.rochester.edu/college/faculty/hgoemans/Archigos.2.9-August.pdf](https://www.rochester.edu/college/faculty/hgoemans/Archigos.2.9-August.pdf)

- (PDF) Autocracies: Their Duration and Motivation - ResearchGate, [https://www.researchgate.net/publication/275640285_Autocracies_Their_Duration_and_Motivation](https://www.researchgate.net/publication/275640285_Autocracies_Their_Duration_and_Motivation)

- Autocratic Breakdown and Regime Transitions: A New Data Set, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/autocratic-breakdown-and-regime-transitions-a-new-data-set/EBDB9E5E64CF899AD50B9ACC630B593F](https://www.cambridge.org/core/journals/perspectives-on-politics/article/autocratic-breakdown-and-regime-transitions-a-new-data-set/EBDB9E5E64CF899AD50B9ACC630B593F)

- The Politics of Authoritarian Rule - SciSpace, [https://scispace.com/pdf/the-politics-of-authoritarian-rule-2lgqt7kpsr.pdf](https://scispace.com/pdf/the-politics-of-authoritarian-rule-2lgqt7kpsr.pdf)

- Elite Management Before Autocratic Leader Succession, [https://minerva-access.unimelb.edu.au/bitstreams/205c723f-c56f-4181-bd67-540dd1f9cd18/download](https://minerva-access.unimelb.edu.au/bitstreams/205c723f-c56f-4181-bd67-540dd1f9cd18/download)

- Hit or Miss? The Effect of Assassinations on Institutions and War, [https://www.kellogg.northwestern.edu/faculty/jones-ben/htm/assassinations%20paper.pdf](https://www.kellogg.northwestern.edu/faculty/jones-ben/htm/assassinations%20paper.pdf)

- Dealing with Dictators: Negotiated Democratization and the Fate of, [https://www.researchgate.net/publication/251332662_Dealing_with_Dictators_Negotiated_Democratization_and_the_Fate_of_Outgoing_Autocrats](https://www.researchgate.net/publication/251332662_Dealing_with_Dictators_Negotiated_Democratization_and_the_Fate_of_Outgoing_Autocrats)

- Political Turnover and Institutional Reform: Theory and Evidence∗, [http://perseus.iies.su.se/~tpers/papers/BPR_111229.pdf](http://perseus.iies.su.se/~tpers/papers/BPR_111229.pdf)

- (PDF) Malthus Was Right: Explaining a Millennium of Stagnation, [https://www.researchgate.net/publication/333239648_Malthus_Was_Right_Explaining_a_Millennium_of_Stagnation](https://www.researchgate.net/publication/333239648_Malthus_Was_Right_Explaining_a_Millennium_of_Stagnation)

- CESifo Working Paper no. 4667 - ifo Institut, [https://www.ifo.de/DocDL/cesifo1_wp4667.pdf](https://www.ifo.de/DocDL/cesifo1_wp4667.pdf)

- Dynamics and Stagnation in the Malthusian Epoch, [https://devf21.classes.ryansafner.com/readings/Ashraf-Galor-2011.pdf](https://devf21.classes.ryansafner.com/readings/Ashraf-Galor-2011.pdf)

- Malthus and Pre-Industrial Stagnation, [https://eml.berkeley.edu/~jsteinsson/teaching/malthus.pdf](https://eml.berkeley.edu/~jsteinsson/teaching/malthus.pdf)

- Technical change, globalization, and the labour market: British and, [https://academic.oup.com/ooec/article/3/Supplement_1/i178/7708096](https://academic.oup.com/ooec/article/3/Supplement_1/i178/7708096)

- The Economics of European Guilds | PDF - Scribd, [https://www.scribd.com/document/630900616/Ogilvie-The-Economics-of-Guilds](https://www.scribd.com/document/630900616/Ogilvie-The-Economics-of-Guilds)

- Review of Sheilagh Ogilvie, The European Guilds: An Economic, [https://thedailyeconomy.org/article/review-of-sheilagh-ogilvie-the-european-guilds-an-economic-analysis/](https://thedailyeconomy.org/article/review-of-sheilagh-ogilvie-the-european-guilds-an-economic-analysis/)

- The European Guilds: An Economic Analysis - Chapter 1, [https://assets.press.princeton.edu/chapters/s13307.pdf](https://assets.press.princeton.edu/chapters/s13307.pdf)

- The decline of guilds and their monopoly in English provincial towns, [https://www.researchgate.net/publication/326608868_The_decline_of_guilds_and_their_monopoly_in_English_provincial_towns_with_particular_reference_to_Exeter](https://www.researchgate.net/publication/326608868_The_decline_of_guilds_and_their_monopoly_in_English_provincial_towns_with_particular_reference_to_Exeter)

- The East India Company: 1600-1858 History | PDF - Scribd, [https://www.scribd.com/document/653708755/The-East-India-Company-1600-1858-Ian-Barrow](https://www.scribd.com/document/653708755/The-East-India-Company-1600-1858-Ian-Barrow)

- 3 - Hybrid Sovereign Empire in the English East India Company, [https://www.cambridge.org/core/books/hybrid-sovereignty-in-world-politics/hybrid-sovereign-empire-in-the-english-east-india-company/E965645030E23953D8AE1471FC54D72A](https://www.cambridge.org/core/books/hybrid-sovereignty-in-world-politics/hybrid-sovereign-empire-in-the-english-east-india-company/E965645030E23953D8AE1471FC54D72A)

- The Corporation That Changed the World, [https://sahistory.org.za/sites/default/files/archive-files/nick_robins_the_corporation_that_changed_the_worbook4me.org_.pdf](https://sahistory.org.za/sites/default/files/archive-files/nick_robins_the_corporation_that_changed_the_worbook4me.org_.pdf)

- Romantic “Ghost Acres” and Environmental Modernity, [https://eprints.whiterose.ac.uk/id/eprint/184909/3/1%20-%20Davies.pdf](https://eprints.whiterose.ac.uk/id/eprint/184909/3/1%20-%20Davies.pdf)

- История Нового времени - Все для студента, [https://www.twirpx.com/files/science/historic/vsm/modern_period/](https://www.twirpx.com/files/science/historic/vsm/modern_period/)

- The Illusion of Free Markets - Punishment and the Myth of Natural, [https://dokumen.pub/download/the-illusion-of-free-markets-punishment-and-the-myth-of-natural-order-9780674059368-0674059360-9780674057265-0674057260.html](https://dokumen.pub/download/the-illusion-of-free-markets-punishment-and-the-myth-of-natural-order-9780674059368-0674059360-9780674057265-0674057260.html)

- Allen - The British Industrial Revolution in Global Perspective.pdf, [https://faculty.econ.ucdavis.edu/faculty/gclark/210a/readings/Allen%20-%20The%20British%20Industrial%20Revolution%20in%20Global%20Perspective.pdf](https://faculty.econ.ucdavis.edu/faculty/gclark/210a/readings/Allen%20-%20The%20British%20Industrial%20Revolution%20in%20Global%20Perspective.pdf)

- The British Industrial Revolution in Global Perspective, [https://www.nuffield.ox.ac.uk/media/2162/allen-industrev-global.pdf](https://www.nuffield.ox.ac.uk/media/2162/allen-industrev-global.pdf)

- (PDF) Explaining The British Industrial Revolution From the, [https://www.researchgate.net/publication/228776716_Explaining_The_British_Industrial_Revolution_From_the_Perspective_of_Global_Wage_and_Price_History](https://www.researchgate.net/publication/228776716_Explaining_The_British_Industrial_Revolution_From_the_Perspective_of_Global_Wage_and_Price_History)

- What if they gave an Industrial Revolution and nobody came?, [https://blog.rootsofprogress.org/robert-allen-british-industrial-revolution](https://blog.rootsofprogress.org/robert-allen-british-industrial-revolution)

- Explaining the first Industrial Revolution: two views, [https://www.cambridge.org/core/journals/european-review-of-economic-history/article/explaining-the-first-industrial-revolution-two-views/9B64D4C5BC42BF81FC8BB5FBE7DC66EB](https://www.cambridge.org/core/journals/european-review-of-economic-history/article/explaining-the-first-industrial-revolution-two-views/9B64D4C5BC42BF81FC8BB5FBE7DC66EB)

- Coal and the Industrial Revolution, 1700-1869 - GPIH, [https://gpih.ucdavis.edu/files/Clark_Jacks.pdf](https://gpih.ucdavis.edu/files/Clark_Jacks.pdf)

- Canals, transport and the Industrial Revolution in Manchester, [https://www.manchesterhive.com/display/9781526130471/9781526130471.00014.pdf](https://www.manchesterhive.com/display/9781526130471/9781526130471.00014.pdf)

- Factor prices and productivity growth during the British industrial, [https://www.jvoth.com/Factor_Prices.pdf](https://www.jvoth.com/Factor_Prices.pdf)

- When Did Growth Begin? New Estimates of Productivity Growth in, [https://www.janeway.econ.cam.ac.uk/working-paper-pdfs/jiwp2309.pdf](https://www.janeway.econ.cam.ac.uk/working-paper-pdfs/jiwp2309.pdf)

- When Did Growth Begin? New Estimates of Productivity ... - Gwern.net, [https://gwern.net/doc/economics/2024-bouscasse.pdf](https://gwern.net/doc/economics/2024-bouscasse.pdf)

- (PDF) Democracy, Development, and the International System, [https://www.researchgate.net/publication/235922799_Democracy_Development_and_the_International_System](https://www.researchgate.net/publication/235922799_Democracy_Development_and_the_International_System)

- The Fiscal-Military State in Eighteenth-Century Europe, [https://slantchev.ucsd.edu/courses/ps143a/readings/Scott%20-%20The%20Fiscal-Military%20State%20and%20International%20Rivalry%20during%20the%20Long%20Eighteenth%20Century.pdf](https://slantchev.ucsd.edu/courses/ps143a/readings/Scott%20-%20The%20Fiscal-Military%20State%20and%20International%20Rivalry%20during%20the%20Long%20Eighteenth%20Century.pdf)

- Political Stability in China and Europe Before the Great Divergence, [https://gwern.net/doc/history/2018-wang-2.pdf](https://gwern.net/doc/history/2018-wang-2.pdf)

- War of succession - Wikipedia, [https://en.wikipedia.org/wiki/War_of_succession](https://en.wikipedia.org/wiki/War_of_succession)

- Working Paper 69 - V-Dem, [https://v-dem.net/media/publications/v-dem_working_paper_2018_69.pdf](https://v-dem.net/media/publications/v-dem_working_paper_2018_69.pdf)

- The Colonial Origins of Comparative Development: An Empirical, [https://eml.berkeley.edu/~saez/course131/acemogluetalAER2001colonial.pdf](https://eml.berkeley.edu/~saez/course131/acemogluetalAER2001colonial.pdf)

- Institutions, Human Capital, and Development - Researcher.Life, [https://artefacts-discovery.researcher.life/full_text/DA-2/3e/3e598f41bb9f33738a4a41dbb71f8370/full_text/6cbf6d222af0d05afeb0f73c95fc6a75.pdf](https://artefacts-discovery.researcher.life/full_text/DA-2/3e/3e598f41bb9f33738a4a41dbb71f8370/full_text/6cbf6d222af0d05afeb0f73c95fc6a75.pdf)

- UNU-MERIT Working Paper Series, [https://unu-merit.nl/publications/wppdf/2012/wp2012-033.pdf](https://unu-merit.nl/publications/wppdf/2012/wp2012-033.pdf)

- Did the American Colonies Pay Too High a Cost for Revolution?, [https://oll-resources.s3.us-east-2.amazonaws.com/oll3/store/posts/579/LMAugustSeptember2023FINAL.pdf](https://oll-resources.s3.us-east-2.amazonaws.com/oll3/store/posts/579/LMAugustSeptember2023FINAL.pdf)

- Why Not Taxation and Representation? A Note on the American, [https://www.nber.org/system/files/working_papers/w22724/w22724.pdf](https://www.nber.org/system/files/working_papers/w22724/w22724.pdf)

- Slavery and the British Industrial Revolution, [https://cep.lse.ac.uk/pubs/download/dp1884.pdf](https://cep.lse.ac.uk/pubs/download/dp1884.pdf)

- Latin American Independence Timeline | Preceden, [https://www.preceden.com/timeline/latin-american-independence](https://www.preceden.com/timeline/latin-american-independence)

- Independence Movements in Latin America | Timeline & Effects, [https://study.com/academy/lesson/independence-movements-in-latin-america.html](https://study.com/academy/lesson/independence-movements-in-latin-america.html)

- Key dates in the chronology of abolitions - Nantes (France), [https://memorial.nantes.fr/en/key-dates-in-the-chronology-of-abolitions/](https://memorial.nantes.fr/en/key-dates-in-the-chronology-of-abolitions/)

- Chronology of abolitions | Société de plantation, histoire et, [https://www.portail-esclavage-reunion.fr/en/documentaires/abolition-slavery/chronology-of-abolitions/](https://www.portail-esclavage-reunion.fr/en/documentaires/abolition-slavery/chronology-of-abolitions/)

- Slavery Abolition Act 1833 - Wikipedia, [https://en.wikipedia.org/wiki/Slavery_Abolition_Act_1833](https://en.wikipedia.org/wiki/Slavery_Abolition_Act_1833)

- Britain paid slave owners for 180 years. It can pay the descendants, [https://uwitv.global/news/uwi-news/britain-paid-slave-owners-for-180-years-it-can-pay-the-descendants-of-the-enslaved-part-1/](https://uwitv.global/news/uwi-news/britain-paid-slave-owners-for-180-years-it-can-pay-the-descendants-of-the-enslaved-part-1/)

- Freedom of Information Act 2000: Slavery Abolition Act 1833 - GOV.UK, [https://assets.publishing.service.gov.uk/media/5a7d78a6e5274a676d53243f/FOI2018-00186_-_Slavery_Abolition_Act_1833_-_pdf_for_disclosure_log__003_.pdf](https://assets.publishing.service.gov.uk/media/5a7d78a6e5274a676d53243f/FOI2018-00186_-_Slavery_Abolition_Act_1833_-_pdf_for_disclosure_log__003_.pdf)

- The 1833 Abolition of Slavery Act and compensation claims, [https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/georgians/1833-abolition-of-slavery-act-and-compensation-claims/](https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/georgians/1833-abolition-of-slavery-act-and-compensation-claims/)

- Review Article - Imperialism: The auditor's report, [https://repository.graduateinstitute.ch/record/299955/files/balachandran1990_2.pdf](https://repository.graduateinstitute.ch/record/299955/files/balachandran1990_2.pdf)

- Imperial Measurement: A Cost–Benefit Analysis of Western, [https://iea.org.uk/publications/imperial-measurement-a-cost-benefit-analysis-of-western-colonialism/](https://iea.org.uk/publications/imperial-measurement-a-cost-benefit-analysis-of-western-colonialism/)

- Colonialism on the Cheap: The French Empire 1830–1962, [https://www.cambridge.org/core/journals/journal-of-economic-history/article/colonialism-on-the-cheap-the-french-empire-18301962/C366833D5DAD0117898DF5A084A34A74](https://www.cambridge.org/core/journals/journal-of-economic-history/article/colonialism-on-the-cheap-the-french-empire-18301962/C366833D5DAD0117898DF5A084A34A74)

- History of Latin America - Independence, Revolutions, Nations, [https://www.britannica.com/place/Latin-America/The-independence-of-Latin-America](https://www.britannica.com/place/Latin-America/The-independence-of-Latin-America)

- Germany and the Political Economy of the Marshall Plan, 1947-1952, [https://www.wiwiss.fu-berlin.de/en/fachbereich/vwl/engler/publikationen/edited_volumes/HB_Germany_Marshall_plan.pdf](https://www.wiwiss.fu-berlin.de/en/fachbereich/vwl/engler/publikationen/edited_volumes/HB_Germany_Marshall_plan.pdf)

- How the Cold War Shaped Internal Conflict - DIW Berlin, [https://www.diw.de/documents/dokumentenarchiv/17/diw_01.c.346920.de/balcells_conflict_gecc.pdf](https://www.diw.de/documents/dokumentenarchiv/17/diw_01.c.346920.de/balcells_conflict_gecc.pdf)

- The 60th Anniversary of the Non-Aligned Movement, [https://www.diplomacy.bg.ac.rs/wp-content/uploads/2021/08/The-60th-Anniversary.pdf](https://www.diplomacy.bg.ac.rs/wp-content/uploads/2021/08/The-60th-Anniversary.pdf)

- The Darker Nations A People's History of the Third World, [http://archive.eclass.uth.gr/eclass/modules/document/file.php/SEAD394/%CE%8E%CE%BB%CE%B7%20%CE%BC%CE%B1%CE%B8%CE%B7%CE%BC%CE%AC%CF%84%CF%89%CE%BD/%CE%9C%CE%AC%CE%B8%CE%B7%CE%BC%CE%B1%204%3A%20%CE%A8%CF%85%CF%87%CF%81%CF%8C%CF%82%20%CE%A0%CF%8C%CE%BB%CE%B5%CE%BC%CE%BF%CF%82%20%CE%BA%CE%B1%CE%B9%20%CE%A4%CF%81%CE%AF%CF%84%CE%BF%CF%82%20%CE%9A%CF%8C%CF%83%CE%BC%CE%BF%CF%82/The%20Darker%20Nations_A%20People%27s%20History%20of%20-%20Vijay%20Prashad.pdf](http://archive.eclass.uth.gr/eclass/modules/document/file.php/SEAD394/%CE%8E%CE%BB%CE%B7%20%CE%BC%CE%B1%CE%B8%CE%B7%CE%BC%CE%AC%CF%84%CF%89%CE%BD/%CE%9C%CE%AC%CE%B8%CE%B7%CE%BC%CE%B1%204%3A%20%CE%A8%CF%85%CF%87%CF%81%CF%8C%CF%82%20%CE%A0%CF%8C%CE%BB%CE%B5%CE%BC%CE%BF%CF%82%20%CE%BA%CE%B1%CE%B9%20%CE%A4%CF%81%CE%AF%CF%84%CE%BF%CF%82%20%CE%9A%CF%8C%CF%83%CE%BC%CE%BF%CF%82/The%20Darker%20Nations_A%20People%27s%20History%20of%20-%20Vijay%20Prashad.pdf)

- The Cold War Era - Samagra, [https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads/tbookscmq/Class_XII/PoliticalScience/PoliticalScience_world.pdf](https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads/tbookscmq/Class_XII/PoliticalScience/PoliticalScience_world.pdf)

- us Intelligence on the Soviet Union and Eastern Europe, 1989-1991, [https://www.cia.gov/resources/csi/static/At-Cold-Wars-End-US-Intelligence-on-the-Soviet-Union-and-Eastern-Europe-1989-1991.pdf](https://www.cia.gov/resources/csi/static/At-Cold-Wars-End-US-Intelligence-on-the-Soviet-Union-and-Eastern-Europe-1989-1991.pdf)

- World Bank Document, [https://documents1.worldbank.org/curated/en/843611468751543283/pdf/multi-page.pdf](https://documents1.worldbank.org/curated/en/843611468751543283/pdf/multi-page.pdf)

- ALLOCATION OF RESOURCES IN THE SOVIET UNION AND, [https://www.jec.senate.gov/wp-content/uploads/2026/10/reports-100th-congress-allocation-of-resources-in-the-soviet-union-and-china-1986-1449.pdf](https://www.jec.senate.gov/wp-content/uploads/2026/10/reports-100th-congress-allocation-of-resources-in-the-soviet-union-and-china-1986-1449.pdf)

- Decolonization - Wikipedia, [https://en.wikipedia.org/wiki/Decolonization](https://en.wikipedia.org/wiki/Decolonization)

- The Second-Generation Liberation Movement in Southern Sudan, [https://kar.kent.ac.uk/id/document/3146204](https://kar.kent.ac.uk/id/document/3146204)

- Decolonization and Revolution - Brewminate, [https://brewminate.com/decolonization-and-revolution/](https://brewminate.com/decolonization-and-revolution/)

- GRADE 12 HISTORY UNIT MODULE 1 DECOLONISATION AND, [https://www.education.gov.pg/FODE/courses/Social%20Science/Grade%2012/history/Unit%2012.1%20History%20BOS.pdf](https://www.education.gov.pg/FODE/courses/Social%20Science/Grade%2012/history/Unit%2012.1%20History%20BOS.pdf)

- Decolonization and the Cold War: Negotiating Independence, [https://dokumen.pub/decolonization-and-the-cold-war-negotiating-independence-9781472571205-9781472571199-9781474210591-9781472571229.html](https://dokumen.pub/decolonization-and-the-cold-war-negotiating-independence-9781472571205-9781472571199-9781474210591-9781472571229.html)

- How Wars of Independence Shaped Today's Sovereign States, [https://www.diplomacyandlaw.com/post/wars-of-independence](https://www.diplomacyandlaw.com/post/wars-of-independence)

- Colonial Institutions and Democracy: Resisted Transitions ... - V-Dem, [https://www.v-dem.net/media/publications/users_working_paper_14.pdf](https://www.v-dem.net/media/publications/users_working_paper_14.pdf)

- Empire's Violent End - OAPEN Library, [https://library.oapen.org/bitstream/handle/20.500.12657/62204/9781501764158.pdf?sequence=1&isAllowed=y](https://library.oapen.org/bitstream/handle/20.500.12657/62204/9781501764158.pdf?sequence=1&isAllowed=y)

- The Long-Run Effects of the Scramble for Africa Stelios ... - NBER, [https://www.nber.org/system/files/working_papers/w17620/w17620.pdf](https://www.nber.org/system/files/working_papers/w17620/w17620.pdf)

- Self-Enforcing Powersharing in Weak States. - Philip Roessler, [https://philiproessler.net/wp-content/uploads/2017/07/roessler_ohls_io_prepublication_final.pdf](https://philiproessler.net/wp-content/uploads/2017/07/roessler_ohls_io_prepublication_final.pdf)

- (PDF) Artificial states, ethnicity, and the survival of private, [https://www.researchgate.net/publication/390035904_Artificial_states_ethnicity_and_the_survival_of_private_participation_infrastructure_projects_in_Africa](https://www.researchgate.net/publication/390035904_Artificial_states_ethnicity_and_the_survival_of_private_participation_infrastructure_projects_in_Africa)

- East Asian Miracle: Growth Strategies | PDF | Exports | Industrial Policy, [https://www.scribd.com/document/269231612/The-East-Asian-Miracle](https://www.scribd.com/document/269231612/The-East-Asian-Miracle)

- a normalized constant elasticity of substitution production function, [https://www.researchgate.net/publication/281469285_Productivity_versus_elasticity_a_normalized_constant_elasticity_of_substitution_production_function_applied_to_historical_Soviet_data](https://www.researchgate.net/publication/281469285_Productivity_versus_elasticity_a_normalized_constant_elasticity_of_substitution_production_function_applied_to_historical_Soviet_data)

- Protecting fundamental rights during the economic crisis, [https://fra.europa.eu/sites/default/files/fra_uploads/1423-FRA-Working-paper-FR-during-crisis-Dec10_EN.pdf](https://fra.europa.eu/sites/default/files/fra_uploads/1423-FRA-Working-paper-FR-during-crisis-Dec10_EN.pdf)

- Latin America (Chapter 9) - The Cambridge Economic History of the, [https://www.cambridge.org/core/books/cambridge-economic-history-of-the-modern-world/latin-america/F7B61E5295C402CAEBDEE9C404D217EA](https://www.cambridge.org/core/books/cambridge-economic-history-of-the-modern-world/latin-america/F7B61E5295C402CAEBDEE9C404D217EA)

- The Soviet Economic Decline - World Bank Document, [https://datacatalogfiles.worldbank.org/ddh-published/0039308/1/DR0048769/sovieteconomicdecline_0_0.pdf](https://datacatalogfiles.worldbank.org/ddh-published/0039308/1/DR0048769/sovieteconomicdecline_0_0.pdf)

- The Golden Age of Global Economic Growth 1950–1970 - MDPI, [https://www.mdpi.com/2409-9252/5/4/56](https://www.mdpi.com/2409-9252/5/4/56)

- Latin American Economic Development: 1950–1980 - SciSpace, [https://scispace.com/pdf/latin-american-economic-development-1950-1980-zjlmkdgc4e.pdf](https://scispace.com/pdf/latin-american-economic-development-1950-1980-zjlmkdgc4e.pdf)

- Getting interventions right: how South Korea and Taiwan grew rich, [https://www.depfe.unam.mx/doctorado/teorias-crecimiento-desarrollo/rodrik_1995.pdf](https://www.depfe.unam.mx/doctorado/teorias-crecimiento-desarrollo/rodrik_1995.pdf)

- Governing the Market, [https://lburlamaqui.com.br/wp-content/uploads/2021/02/13_Wade-Governing-the-Market_-Economic-Theory-and-the-Role-of-Government-in-East-Asian-Industrialization-Princeton-University-Press-1990.pdf](https://lburlamaqui.com.br/wp-content/uploads/2021/02/13_Wade-Governing-the-Market_-Economic-Theory-and-the-Role-of-Government-in-East-Asian-Industrialization-Princeton-University-Press-1990.pdf)

- Post-war reconstruction and development in the Golden Age of, [https://www.un.org/development/desa/dpad/wp-content/uploads/sites/45/WESS_2017_ch2.pdf](https://www.un.org/development/desa/dpad/wp-content/uploads/sites/45/WESS_2017_ch2.pdf)

- Africa's Century? Demography and the Changing Economics of, [https://www.hbs.edu/ris/download.aspx?name=27-057_1.pdf](https://www.hbs.edu/ris/download.aspx?name=27-057_1.pdf)

- EUROPEAN GROWTH IN THE AGE OF REGIONAL ECONOMIC, [https://openknowledge.worldbank.org/server/api/core/bitstreams/f7cff7f7-42e0-5ebf-b784-2100d9661767/content](https://openknowledge.worldbank.org/server/api/core/bitstreams/f7cff7f7-42e0-5ebf-b784-2100d9661767/content)

- 1. Capitalism and democracy: Affluence, inequality, and the, [https://books.core-econ.org/espp/book/text/01.html](https://books.core-econ.org/espp/book/text/01.html)

- Assessing Soviet Economic Performance During the Cold War, [https://tnsr.org/2018/02/assessing-soviet-economic-performance-cold-war/](https://tnsr.org/2018/02/assessing-soviet-economic-performance-cold-war/)

- Capital Formation, Capital Stock, and Capital Output Ratios, [https://pure.iiasa.ac.at/id/eprint/927/7/RM-78-070.pdf](https://pure.iiasa.ac.at/id/eprint/927/7/RM-78-070.pdf)

- How the full opening of the capital account to highly liquid financial, [https://repositorio.fgv.br/bitstreams/98f03378-a32c-4f7a-a351-48f3400f8fa4/download](https://repositorio.fgv.br/bitstreams/98f03378-a32c-4f7a-a351-48f3400f8fa4/download)

- The Fiscal Origins of Comparative Inequality levels, [https://econ.uchile.cl/uploads/publicacion/8d015f438ce5af1b34b4c5fd3b9313c182810d11.pdf](https://econ.uchile.cl/uploads/publicacion/8d015f438ce5af1b34b4c5fd3b9313c182810d11.pdf)

- Ratios of total tax revenues to money GDP at market prices (%), [https://www.researchgate.net/figure/Ratios-of-total-tax-revenues-to-money-GDP-at-market-prices_tbl4_352161231](https://www.researchgate.net/figure/Ratios-of-total-tax-revenues-to-money-GDP-at-market-prices_tbl4_352161231)

- Social Insurance and Public Assistance in the Twentieth-Century, [https://www.cambridge.org/core/journals/journal-of-economic-history/article/social-insurance-and-public-assistance-in-the-twentiethcentury-united-states/73EFE8DC98EE84033F8750BC195529C0](https://www.cambridge.org/core/journals/journal-of-economic-history/article/social-insurance-and-public-assistance-in-the-twentiethcentury-united-states/73EFE8DC98EE84033F8750BC195529C0)

- The Rise and Future of Progressive Redistribution - Thomas Piketty, [http://www.piketty.pse.ens.fr/files/Lindert2017.pdf](http://www.piketty.pse.ens.fr/files/Lindert2017.pdf)

- From restrained golden age to creeping platinum age: A ... - SciELO, [https://www.scielo.br/j/rep/a/8BRXZGZ5mfJJZTdWnzNrJrF/?lang=en](https://www.scielo.br/j/rep/a/8BRXZGZ5mfJJZTdWnzNrJrF/?lang=en)

- (PDF) Economic Growth in Latin America - ResearchGate, [https://www.researchgate.net/publication/4827460_Economic_Growth_in_Latin_America](https://www.researchgate.net/publication/4827460_Economic_Growth_in_Latin_America)

- Historical Examination of the Golden Age of Full Employment in, [https://mpra.ub.uni-muenchen.de/24304/1/Historical_Examination_of_the_Golden_Age_pdf](https://mpra.ub.uni-muenchen.de/24304/1/Historical_Examination_of_the_Golden_Age_pdf)

- the recent commodity price boom and latin american growth, [https://iepecdg.com.br/wp-content/uploads/2016/03/110910Commodities.pdf](https://iepecdg.com.br/wp-content/uploads/2016/03/110910Commodities.pdf)

- The rise and decline of the Soviet economy - The University of Utah, [https://content.csbs.utah.edu/~mli/economics%207004/allen-103.pdf](https://content.csbs.utah.edu/~mli/economics%207004/allen-103.pdf)

- Beware of Financial Repression: Lessons from History, [https://www.intereconomics.eu/contents/year/2019/number/4/article/beware-of-financial-repression-lessons-from-history.html](https://www.intereconomics.eu/contents/year/2019/number/4/article/beware-of-financial-repression-lessons-from-history.html)

- the development of american nuclear strategy, [https://honors.libraries.psu.edu/files/final_submissions/1392](https://honors.libraries.psu.edu/files/final_submissions/1392)

- Growth and Interaction in the World Economy, [https://www.aei.org/wp-content/uploads/2017/02/Growth-and-Interaction-in-the-World-Economy.pdf?x68881](https://www.aei.org/wp-content/uploads/2017/02/Growth-and-Interaction-in-the-World-Economy.pdf?x68881)

- Literacy, 1967-1969: progress achieved in ... - UNESCO Digital Library, [https://unesdoc.unesco.org/ark:/48223/pf0000037284](https://unesdoc.unesco.org/ark:/48223/pf0000037284)

- (PDF) Towards Cultural Homogenisation - ResearchGate, [https://www.researchgate.net/publication/369115409_Towards_Cultural_Homogenisation](https://www.researchgate.net/publication/369115409_Towards_Cultural_Homogenisation)

- 7 Charts That Show the World Is Actually Becoming a Better Place, [https://www.globalcitizen.org/en/content/global-child-mortality-equality-improving/](https://www.globalcitizen.org/en/content/global-child-mortality-equality-improving/)

- Chen Luo (l.chen7@uw.edu.pl), [https://coin.wne.uw.edu.pl/lbyra/pliki/Demography_AL/Lecture2.pdf](https://coin.wne.uw.edu.pl/lbyra/pliki/Demography_AL/Lecture2.pdf)

- Global Fertility Rate 1950-2026 & Future Projections - database.earth, [https://database.earth/population/fertility-rate](https://database.earth/population/fertility-rate)

- Literacy Rates by Country (Global Education Data), [https://educationbycountry.org/literacy-rates-by-country/](https://educationbycountry.org/literacy-rates-by-country/)

- World Population Statistics & Demographics | 8.3 Billion People, [https://globechart.com/population/](https://globechart.com/population/)

- The Colonial Origins of Comparative Development: An Empirical, [https://devf21.classes.ryansafner.com/readings/Acemoglu-Johnson-Robinson-2001.pdf](https://devf21.classes.ryansafner.com/readings/Acemoglu-Johnson-Robinson-2001.pdf)

- The Great Divergence in European Wages and Prices from the, [http://piketty.pse.ens.fr/files/Allen2001.pdf](http://piketty.pse.ens.fr/files/Allen2001.pdf)

- Why did socialist economies fail? The role of factor inputs, [https://www.researchgate.net/publication/325016566_Why_did_socialist_economies_fail_The_role_of_factor_inputs_reconsidered](https://www.researchgate.net/publication/325016566_Why_did_socialist_economies_fail_The_role_of_factor_inputs_reconsidered)

- Why the industrial revolution was British: commerce, induced, [https://people.bu.edu/chamley/HSFref/Allen11.pdf](https://people.bu.edu/chamley/HSFref/Allen11.pdf)

- DOCUMENTOS DE TRABAJO ISSN 2174-4912 SPANISH REAL, [https://media.timtul.com/media/web_aehe/dt-aehe-1607_20240108094523.pdf](https://media.timtul.com/media/web_aehe/dt-aehe-1607_20240108094523.pdf)

- Sustainable Urbanization in Asia and Latin America, [https://www.adb.org/sites/default/files/publication/42808/sustainable-urbanization-asia-and-latin-america.pdf](https://www.adb.org/sites/default/files/publication/42808/sustainable-urbanization-asia-and-latin-america.pdf)

- The Political Mobilization of the European Left, 1860–1980, [https://www.researchgate.net/publication/344472063_The_Political_Mobilization_of_the_European_Left_1860-1980_The_Class_Cleavage](https://www.researchgate.net/publication/344472063_The_Political_Mobilization_of_the_European_Left_1860-1980_The_Class_Cleavage)

- The Economic Development of Latin America Since Independence, [https://www.researchgate.net/publication/227468287_The_Economic_Development_of_Latin_America_Since_Independence](https://www.researchgate.net/publication/227468287_The_Economic_Development_of_Latin_America_Since_Independence)

- the bretton woods international monetary system - NBER, [https://www.nber.org/system/files/working_papers/w4033/w4033.pdf](https://www.nber.org/system/files/working_papers/w4033/w4033.pdf)

- The Bretton Woods International Monetary System - NBER, [https://www.nber.org/system/files/chapters/c6867/c6867.pdf](https://www.nber.org/system/files/chapters/c6867/c6867.pdf)

- Chapter 1. From Great Depression to Great Recession: An Overview in, [https://www.elibrary.imf.org/display/book/9781513514277/ch001.xml](https://www.elibrary.imf.org/display/book/9781513514277/ch001.xml)

- Broadberry & Harrison - The Economics of World War I (2005) PDF, [https://www.scribd.com/document/485949544/Broadberry-Harrison-The-Economics-of-World-War-I-2005-pdf](https://www.scribd.com/document/485949544/Broadberry-Harrison-The-Economics-of-World-War-I-2005-pdf)

- Economic Mobilization and Economic Development in Two World, [https://www.researchgate.net/publication/228543756_Why_the_Rich_Won_Economic_Mobilization_and_Economic_Development_in_Two_World_Wars](https://www.researchgate.net/publication/228543756_Why_the_Rich_Won_Economic_Mobilization_and_Economic_Development_in_Two_World_Wars)

- International Conflict and the Tenure of Leaders: Is War Still Ex Post, [https://www.rochester.edu/college/faculty/hgoemans/Publications/AJPS_13.pdf](https://www.rochester.edu/college/faculty/hgoemans/Publications/AJPS_13.pdf)

- Leaders and International Conflict, [https://pages.ucsd.edu/~bslantchev/courses/ps240/08%20Leaders%20as%20Units%20of%20Analysis/Chiozza%20&%20Goemans%20-%20Leaders%20and%20International%20Conflict%20[Ch%201-4].pdf](https://pages.ucsd.edu/~bslantchev/courses/ps240/08%20Leaders%20as%20Units%20of%20Analysis/Chiozza%20&%20Goemans%20-%20Leaders%20and%20International%20Conflict%20%5BCh%201-4%5D.pdf)

- Survival of the Richest: The Malthusian Mechanism in Pre-Industrial, [https://faculty.econ.ucdavis.edu/faculty/gclark/papers/JEH2006.pdf](https://faculty.econ.ucdavis.edu/faculty/gclark/papers/JEH2006.pdf)

- Productivity Growth in the Industrial Revolution: A New Growth, [https://www.cambridge.org/core/journals/journal-of-economic-history/article/productivity-growth-in-the-industrial-revolution-a-new-growth-accounting-perspective/0B0A3BFA1CA912D5BDDAE7DEEA8ACD59](https://www.cambridge.org/core/journals/journal-of-economic-history/article/productivity-growth-in-the-industrial-revolution-a-new-growth-accounting-perspective/0B0A3BFA1CA912D5BDDAE7DEEA8ACD59)

- Life Expectancy of the Magnatery in the Polish-Lithuanian, [https://wnus.usz.edu.pl/pdp/file/article/download/17621.pdf](https://wnus.usz.edu.pl/pdp/file/article/download/17621.pdf)

- April - The Historical Society, Boston University, [https://www.bu.edu/historic/hs/april03.html](https://www.bu.edu/historic/hs/april03.html)

- The European Economy Since 1945: Coordinated Capitalism and, [https://www.researchgate.net/publication/24117961_The_European_Economy_Since_1945_Coordinated_Capitalism_and_Beyond](https://www.researchgate.net/publication/24117961_The_European_Economy_Since_1945_Coordinated_Capitalism_and_Beyond)

- the european economy since 1945, [https://api.pageplace.de/preview/DT0400.9781400829545_A25056740/preview-9781400829545_A25056740.pdf](https://api.pageplace.de/preview/DT0400.9781400829545_A25056740/preview-9781400829545_A25056740.pdf)

- The First Update of the Maddison Project Re-Estimating Growth, [https://www.rug.nl/ggdc/historicaldevelopment/maddison/publications/wp4.pdf](https://www.rug.nl/ggdc/historicaldevelopment/maddison/publications/wp4.pdf)

- State Death in the International System | Request PDF - ResearchGate, [https://www.researchgate.net/publication/4854191_State_Death_in_the_International_System](https://www.researchgate.net/publication/4854191_State_Death_in_the_International_System)

- The Human Condition and the Laws of War: An Interview with, [https://toynbeeprize.org/tanisha-fazal/](https://toynbeeprize.org/tanisha-fazal/)

- GDP per capita, 2023 - Our World in Data, [https://ourworldindata.org/grapher/gdp-per-capita-penn-world-table](https://ourworldindata.org/grapher/gdp-per-capita-penn-world-table)

- The economics of World War II: an overview* - University of Warwick, [https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/ww2overview1998.pdf](https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/ww2overview1998.pdf)

- Why Did Europe Conquer the World? | Request PDF - ResearchGate, [https://www.researchgate.net/publication/282268810_Why_Did_Europe_Conquer_the_World](https://www.researchgate.net/publication/282268810_Why_Did_Europe_Conquer_the_World)

- Postindustrialism and postmaterialism? A critical view of the "New, [https://www.ssoar.info/ssoar/bitstream/handle/document/11199/ssoar-2003-wilensky-postindustrialism_and_postmaterialism.pdf?sequence=1&isAllowed=y&lnkname=ssoar-2003-wilensky-postindustrialism_and_postmaterialism.pdf](https://www.ssoar.info/ssoar/bitstream/handle/document/11199/ssoar-2003-wilensky-postindustrialism_and_postmaterialism.pdf?sequence=1&isAllowed=y&lnkname=ssoar-2003-wilensky-postindustrialism_and_postmaterialism.pdf)

- The Battle for International Law: South-North Perspectives on the, [https://dokumen.pub/the-battle-for-international-law-south-north-perspectives-on-the-decolonization-era-2019941484-9780198849636.html](https://dokumen.pub/the-battle-for-international-law-south-north-perspectives-on-the-decolonization-era-2019941484-9780198849636.html)

- DO LEADERS MATTER? NATIONAL LEADERSHIP AND GROWTH, [https://economics.mit.edu/sites/default/files/publications/DO%20LEADERS%20MATTER.pdf](https://economics.mit.edu/sites/default/files/publications/DO%20LEADERS%20MATTER.pdf)

- National Leadership and Economic Growth, [http://kellogg.northwestern.edu/faculty/jones-ben/htm/Leadership.Palgrave.pdf](http://kellogg.northwestern.edu/faculty/jones-ben/htm/Leadership.Palgrave.pdf)

- How the End of the Cold War Shaped Internal Conflict, [https://stathiskalyvas.com/wp-content/uploads/2016/01/kalyvas_balcells_apsr.pdf](https://stathiskalyvas.com/wp-content/uploads/2016/01/kalyvas_balcells_apsr.pdf)

- Anatomy of a premodern state | European Review of Economic History, [https://academic.oup.com/ereh/article/28/4/453/7667247](https://academic.oup.com/ereh/article/28/4/453/7667247)

- Status of World Nuclear Forces - Federation of American Scientists, [https://fas.org/initiative/status-world-nuclear-forces/](https://fas.org/initiative/status-world-nuclear-forces/)

- Editor's Supplement -- 2010, 2018 - hypertextbook, [https://hypertextbook.com/facts/2000/warheads.html](https://hypertextbook.com/facts/2000/warheads.html)

- Hans Kristensen et al. Status of World Nuclear Forces, [https://peacefromharmony.org/?cat=en_c&key=1211](https://peacefromharmony.org/?cat=en_c&key=1211)

- Growing Public: Social Spending and Economic Growth Since the, [https://api.pageplace.de/preview/DT0400.9780511162725_A23689830/preview-9780511162725_A23689830.pdf](https://api.pageplace.de/preview/DT0400.9780511162725_A23689830/preview-9780511162725_A23689830.pdf)

- Elites and the adoption of the Prussian Income Taxes of the 1890s, [https://isabelamares.com/wp-content/uploads/2021/01/FiscalInnovation.pdf](https://isabelamares.com/wp-content/uploads/2021/01/FiscalInnovation.pdf)

- The Contributions of Warfare with Revolutionary and Napoleonic, [https://www.lse.ac.uk/asset-library/information/wp150.pdf](https://www.lse.ac.uk/asset-library/information/wp150.pdf)

- (PDF) The Industrial Revolution in the Anthropocene - ResearchGate, [https://www.researchgate.net/publication/259711323_The_Industrial_Revolution_in_the_Anthropocene](https://www.researchgate.net/publication/259711323_The_Industrial_Revolution_in_the_Anthropocene)

- Abstract After the Revolutionary War, the United States struggled to, [https://surface.syr.edu/record/7237/files/524008865_SHOOPMAN_DEVRIES_AMBER_ARM_ProQuestDocument_6_21_2023.pdf](https://surface.syr.edu/record/7237/files/524008865_SHOOPMAN_DEVRIES_AMBER_ARM_ProQuestDocument_6_21_2023.pdf)

- Tradeoffs Among Exchange Rates, Monetary Policies, and Capital, [https://www.researchgate.net/publication/24096001_The_Trilemma_in_History_Tradeoffs_Among_Exchange_Rates_Monetary_Policies_and_Capital_Mobility](https://www.researchgate.net/publication/24096001_The_Trilemma_in_History_Tradeoffs_Among_Exchange_Rates_Monetary_Policies_and_Capital_Mobility)

- Life Expectancy at Birth (Total) | Reconstructing Global Inequality, [https://clio-infra.eu/Indicators/LifeExpectancyatBirthTotal.html](https://clio-infra.eu/Indicators/LifeExpectancyatBirthTotal.html)

- How Was Life? Volume II - OECD, [https://www.oecd.org/en/publications/how-was-life-volume-ii_3d96efc5-en.html](https://www.oecd.org/en/publications/how-was-life-volume-ii_3d96efc5-en.html)

- Global extreme poverty: Present and past since 1820 - OECD, [https://www.oecd.org/en/publications/how-was-life-volume-ii_3d96efc5-en/full-report/component-14.html](https://www.oecd.org/en/publications/how-was-life-volume-ii_3d96efc5-en/full-report/component-14.html)

- Assessing Soviet Economic Performance During the Cold War, [https://repositories.lib.utexas.edu/server/api/core/bitstreams/f85d23c6-fdf8-4c85-be16-aa3586f2c8ef/content](https://repositories.lib.utexas.edu/server/api/core/bitstreams/f85d23c6-fdf8-4c85-be16-aa3586f2c8ef/content)

- The European Guilds: An Economic Analysis 9780691185101, [https://ebin.pub/the-european-guilds-an-economic-analysis-9780691185101.html](https://ebin.pub/the-european-guilds-an-economic-analysis-9780691185101.html)

- Latin American structuralism and production development strategies, [https://www.ilo.org/media/447421/download](https://www.ilo.org/media/447421/download)

- 2 - The Routledge Handbook To Global Political Economy - Scribd, [https://www.scribd.com/document/772831481/2-The-Routledge-handbook-to-global-political-economy-conversations-and-inquiries-Routledge-2020](https://www.scribd.com/document/772831481/2-The-Routledge-handbook-to-global-political-economy-conversations-and-inquiries-Routledge-2020)

- This Time Is Different: Eight Centuries of Financial Folly, [https://books.google.com.br/books?id=Iihe6s0XincC](https://books.google.com.br/books?id=Iihe6s0XincC)

- East Asian Growth Before and After the Crisis - WP/98/137, [https://www.imf.org/external/pubs/ft/wp/wp98137.pdf](https://www.imf.org/external/pubs/ft/wp/wp98137.pdf)

- measuring power - RAND, [https://www.rand.org/content/dam/rand/pubs/research_reports/RR2900/RR2989/RAND_RR2989.pdf](https://www.rand.org/content/dam/rand/pubs/research_reports/RR2900/RR2989/RAND_RR2989.pdf)

- Taxing the Rich: A History of Fiscal Fairness in the United States and, [https://dokumen.pub/taxing-the-rich-a-history-of-fiscal-fairness-in-the-united-states-and-europe-9781400880379.html](https://dokumen.pub/taxing-the-rich-a-history-of-fiscal-fairness-in-the-united-states-and-europe-9781400880379.html)

- Practices, Roles, Colonialism and Decolonisation (Chapter 1), [https://www.cambridge.org/core/books/secondgeneration-liberation-wars/practices-roles-colonialism-and-decolonisation/96B550AE5E12E8ADA86A4733270C8DBB](https://www.cambridge.org/core/books/secondgeneration-liberation-wars/practices-roles-colonialism-and-decolonisation/96B550AE5E12E8ADA86A4733270C8DBB)

- 7 - Financing and refinancing the War of the Spanish Succession, [https://www.cambridge.org/core/books/questioning-credible-commitment/financing-and-refinancing-the-war-of-the-spanish-succession-and-then-refinancing-the-south-sea-company/1161657806F1984D97573242D75A4A8A](https://www.cambridge.org/core/books/questioning-credible-commitment/financing-and-refinancing-the-war-of-the-spanish-succession-and-then-refinancing-the-south-sea-company/1161657806F1984D97573242D75A4A8A)

- The Politics of Authoritarian Rule - ResearchGate, [https://www.researchgate.net/publication/289162554_The_politics_of_authoritarian_rule](https://www.researchgate.net/publication/289162554_The_politics_of_authoritarian_rule)

- June 2025 Update to Global Poverty Lines - World Bank, [https://www.worldbank.org/en/news/factsheet/2025/06/05/june-2025-update-to-global-poverty-lines](https://www.worldbank.org/en/news/factsheet/2025/06/05/june-2025-update-to-global-poverty-lines)

- Energy and the English Industrial Revolution - eClass, [https://eclass.aueb.gr/modules/document/file.php/DEOS422/%CE%92%CE%B9%CE%B2%CE%BB%CE%B9%CE%BF%CE%B3%CF%81%CE%B1%CF%86%CE%AF%CE%B1/History/E.%20A.%20Wrigley%20-%20Energy%20and%20the%20English%20Industrial%20Revolution%20-Cambridge%20University%20Press%20%282010%29.pdf](https://eclass.aueb.gr/modules/document/file.php/DEOS422/%CE%92%CE%B9%CE%B2%CE%BB%CE%B9%CE%BF%CE%B3%CF%81%CE%B1%CF%86%CE%AF%CE%B1/History/E.%20A.%20Wrigley%20-%20Energy%20and%20the%20English%20Industrial%20Revolution%20-Cambridge%20University%20Press%20%282010%29.pdf)
