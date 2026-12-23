<!-- Gerado por tools/convert-docs.mjs a partir de "3- Modelagem Sociopolítica para Simulação.docx". Não editar à mão. -->
<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\dots" no fim: cortada no original. [123] é citação. -->

# Modelagem Sociopolítica e Demográfica para Simulação Procedural de Países

Para modelar de forma verossímil a sociedade de um país gerado proceduralmente em um jogo de simulação política baseado em texto, números e eventos, o motor subjacente deve abandonar relações lineares instantâneas e adotar uma arquitetura de Dinâmica de Sistemas (System Dynamics) acoplada a coortes etárias[1]. Nesse desenho, a sociedade é representada por estoques (população estratificada por idade, capital social, valores culturais cristalizados por geração, dívida pública e fração urbana), atualizados em passos anuais por fluxos (nascimentos, migração, crescimento do PIB e choques econômicos) e governados por defasagens temporais (delays) de 15 a 30 anos, histerese assimétrica (crises corroem a coesão muito mais rápido do que reformas a reconstroem) e limiares de transição de fase que convertem tensões latentes em crises políticas abruptas[3].

Este relatório traduz a literatura empírica de demografia, sociologia política, economia institucional e teoria da mudança cultural em cinco subsistemas simuláveis: (1) transição demográfica, (2) estratificação, polarização e populismo, (3) capital social e histerese institucional, (4) migração e urbanização, e (5) evolução geracional de valores. Cada subsistema é especificado com variáveis mensuráveis (padronizadas na escala 0 a 100, pareadas com unidades reais na interface do jogador), calibrações baseadas em séries globais recentes (ONU WPP 2024, OCDE 2024–2025, Banco Mundial WGI 2025–2026, V-Dem 2026, UNODC e World Values Survey), equações de transição, mapas de dependência e gatilhos de eventos. Onde a ciência social apresenta debates abertos — como a capacidade de a automação compensar o envelhecimento acelerado, o efeito causal das mídias digitais na polarização ou os limites da modernização cultural em autocracias —, o modelo incorpora os mecanismos concorrentes para gerar trajetórias emergentes plausíveis, sem determinismo mecânico[8].

## Arquitetura Sistêmica, Escalas e Mapa de Dependências

Simuladores políticos de longo prazo costumam falhar em dois extremos: ou convergem depressa demais para um equilíbrio estático sem tensão estratégica, ou reagem a pequenas mudanças de política com oscilações irreais. A solução da Dinâmica de Sistemas consiste em estratificar o estado do país em três velocidades de ajuste[3]. As variáveis rápidas (ciclo trimestral ou anual) abrangem desemprego, inflação, suporte específico ao governo atual, pressão imobiliária imediata, surtos migratórios e saliências midiáticas[12]. As variáveis intermediárias (5 a 15 anos) incluem taxa de urbanização, favelização, criminalidade violenta (marcada por elevada inércia), confiança institucional difusa, participação eleitoral populista e desigualdade vertical[14]. Por fim, as variáveis lentas e estruturais (15 a 40 anos) englobam a composição etária por coortes, a confiança social generalizada, os valores culturais dominantes, as desigualdades horizontais entre grupos e as transições de regime demográfico[1].

Para assegurar legibilidade numérica na interface textual e estatística do jogo, convém normalizar índices abstratos em uma escala absoluta de 0 a 100, ancorada em referências empíricas fixas de pior e melhor desempenho — metodologia análoga à revisão 2025–2026 dos Worldwide Governance Indicators (WGI) do Banco Mundial, que mapeia estimativas de governança linearmente entre âncoras fixas para manter comparabilidade ao longo do tempo[21]. Indicadores concretos (como Taxa de Fecundidade Total em filhos por mulher, expectativa de vida em anos, PIB per capita em dólares PPC e homicídios por 100 mil habitantes) devem ser exibidos em suas unidades naturais e convertidos internamente para a faixa 0–100 apenas nos cálculos de acoplamento entre módulos.

[Figura doc3/image18: Mapa de dependências entre os 5 subsistemas]

Essa arquitetura evidencia por que decisões aparentemente óbvias geram dilemas políticos autênticos ao longo das décadas. Expandir a educação feminina reduz a fecundidade relativamente depressa, mas o dividendo demográfico de força de trabalho só amadurece 15 a 20 anos depois — e, se o país falhar em criar empregos produtivos nesse intervalo, o mesmo processo resulta em um youth bulge politicamente volátil[23]. De modo análogo, massificar o ensino superior sem ampliar postos qualificados eleva valores emancipativos, mas alimenta a superprodução de elites e a instabilidade sistêmica[26]. A tabela seguinte sintetiza os seis ciclos de retroalimentação que estruturam a dinâmica emergente do simulador.

| Ciclo (Loop) | Tipo | Mecanismo Causal Acoplado | Defasagem (Delay) | Consequência Emergente no Jogo |
| --- | --- | --- | --- | --- |
| Dividendo Demográfico | Equilíbrio / Crescimento (B1) | Educação feminina ↑ → Fecundidade ↓ → Dependência jovem ↓ → Poupança e PIB/cap ↑ → Investimento humano ↑[28] | 15–25 anos | Janela única de crescimento acelerado que se fecha à medida que a coorte gigante envelhece[30]. |
| Armadilha da Baixa Fecundidade | Reforço (R1) | TFR < 1,5 → Menos mães em ~30 anos (LFT-1) + ideal familiar cai (LFT-2) + aperto fiscal/moradia sobre jovens (LFT-3) → TFR ↓[20] | 20–30 anos | Contração populacional persistente e bloqueio gerontocrático de reformas[33]. |
| Armadilha Social de Rothstein | Reforço (R2) | Desigualdade ↑ + Corrupção ↑ → Confiança social ↓ → Evasão fiscal e rejeição a políticas universais → Estado fraco → Desigualdade ↑[35] | 5–15 anos | Reformas incrementais são cooptadas; exige pacote coordenado (Big Bang)[37]. |
| Espiral Populista-Institucional | Reforço (R3) | Choque econômico / Backlash cultural → Confiança institucional ↓ → Governo populista → Erosão de freios + protecionismo → PIB/cap −10% em 15 anos → Mais crise[17] | 3–15 anos | Degradação cumulativa da qualidade de governo e polarização crônica[40]. |
| Paradoxo de Todaro e Favelização | Reforço (R4) | Diferencial salarial urbano ↑ → Êxodo rural supera empregos formais → Setor informal e favelas ↑ → Crime e desemprego urbano ↑[15] | 2–8 anos | Subsidiar apenas cidades sem elevar produtividade rural agrava o desemprego urbano[42]. |
| Reação Cultural (Backlash) | Oscilação / Reforço (R5) | Segurança existencial + educação → Coortes jovens emancipativas ↑ → Lacuna geracional de valores ↑ → Ameaça de status nos mais velhos → Voto populista-autoritário ↑[44] | 15–25 anos | O próprio sucesso da modernização econômica desencadeia contrarreações eleitorais[45]. |

## 1. Transição Demográfica: Dinâmica de Coortes, Dividendo e Envelhecimento

A estrutura etária fornece o horizonte de médio prazo mais previsível de uma simulação política — ainda que projeções demográficas de muitas décadas permaneçam sensíveis a migrações súbitas, epidemias, guerras e revisões sistemáticas nas trajetórias de fecundidade[46]. Em vez de rastrear apenas a população agregada, o motor deve implementar uma versão enxuta do Método de Componentes por Coorte (CCMPP) utilizado pela ONU[1], dividindo a população em cinco compartimentos etários: crianças de 0–14 anos (P₀), jovens adultos em anos formativos de 15–24 anos (P₁), adultos em pico reprodutivo e produtivo de 25–44 anos (P₂), adultos maduros de 45–64 anos (P₃) e idosos de 65+ anos (P₄). Com apenas cinco valores por país, essa estrutura captura o momento demográfico, o youth bulge, a razão de dependência de idosos e o envelhecimento do eleitorado mediano.

### Interação entre Mortalidade, Fecundidade, Educação Feminina e Urbanização

Na transição demográfica clássica, a mortalidade cai primeiro — impulsionada por saneamento, vacinação, nutrição e capacidade estatal —, seguida com defasagem pelo declínio da fecundidade, produzindo uma onda transitória de crescimento populacional acelerado[47]. De acordo com o World Population Prospects 2024 da ONU, a expectativa de vida global ao nascer (e₀) alcançou 73,3 anos em 2024 (+8,4 anos desde 1995), com projeção média de 77,4 anos em 2054[51]; na variante média projetada para meados de 2026 (73,8 anos globalmente), a dispersão nacional estende-se de 55,0 anos na Nigéria a 85,1 anos no Japão e 86,7 em Mônaco[52]. No mesmo período, a Taxa de Fecundidade Total (TFR) mundial caiu de cerca de 5 filhos por mulher nas décadas de 1950–1960 e 3,31 em 1990 para 2,25 em 2024; mais da metade dos países — abrigando 68% da população mundial — já registra fecundidade abaixo do nível de reposição de 2,1 filhos por mulher[51].

Para traduzir políticas públicas e mudanças socioeconômicas em fecundidade de forma auditável, o simulador pode apoiar-se na formulação multiplicativa dos determinantes próximos de John Bongaarts[54]:

$TFR_t=C_m\times C_c\times C_a\times C_i\times TF$

Nessa identidade, $TF\approx15,3$ representa a fecundidade biológica potencial, $C_m\in[0,1]$ é o índice de exposição sexual/nupcialidade (comprimido pelo adiamento do casamento), $C_c=1-1,18\cdot u\cdot e$ traduz a prevalência ($u$) e eficácia ($e$) contraceptiva, $C_a$ capta o aborto induzido e $C_i$ representa a infecundabilidade pós-parto (amamentação)[55]. Em testes empíricos com 36 países em desenvolvimento, o modelo revisado de determinantes próximos explica 81,5% da variância da fecundidade observada[57].

No motor do jogo, as variáveis de fundo atuam sobre esses determinantes por quatro mecanismos principais. O primeiro envolve a mortalidade infantil (hoarding e replacement): sob alta mortalidade infantil (IMR), famílias têm filhos extras preventivamente (hoarding) ou substituem filhos perdidos (replacement); estudos demográficos no Quênia estimam taxas de reposição de 0,27–0,30 até 0,75, equivalentes a elasticidades de 0,025 a 0,062[59]. Contudo, Doepke (2005) e os registros históricos da Inglaterra e da França indicam que a queda da mortalidade infantil reduz a fecundidade bruta, mas não reduz sozinha a fecundidade líquida (filhos que chegam à vida adulta)[61]. Como a elasticidade da sobrevivência até a idade reprodutiva frente a e₀ situa-se em ε ≈ 0,9 (R² > 98% para e₀ < 70 anos), dobrar a expectativa de vida exige uma queda de 47% na TFR apenas para evitar a aceleração do crescimento populacional[50].

O segundo mecanismo — e mais potente alavanca estrutural — é a educação feminina e o trade-off entre quantidade e qualidade dos filhos[62]. Mais anos de escola adiam o casamento (em análise recente na China, a mediação via idade ao primeiro casamento respondeu por 38,5% do efeito total sobre intenções reprodutivas, complementada por 23,1% via escolaridade do cônjuge[62]), elevam o custo de oportunidade salarial da maternidade, ampliam o uso de contracepção moderna e deslocam recursos familiares para a escolarização de menos filhos (uma queda de 10% na fecundidade eleva o investimento educacional por criança em cerca de 10%, elasticidade próxima de −1)[29]. Empiricamente, cada +10 pontos percentuais na parcela de mulheres com escolaridade primária ou secundária/superior associa-se a uma redução de 0,13 a 0,15 filho na amostra global e de cerca de 0,18 filho na África Subsaariana[67]; estimativas quase-experimentais com variáveis instrumentais em contextos de transição inicial chegam a −0,34 a −0,42 nascimento por ano adicional de escolaridade feminina[68] (ao passo que em sociedades já escolarizadas, como no Reino Unido de 1972, um ano extra aos 15–16 anos apresentou efeito causal nulo sobre a fecundidade conjugal, confirmando retornos marginais decrescentes[69]).

O terceiro mecanismo corrige uma simplificação frequente em simuladores: a Curva em U da Participação Feminina na Força de Trabalho (Claudia Goldin, 1994/1995)[70]. Em mais de 100 países e na história econômica norte-americana, a participação feminina é elevada em economias agrárias muito pobres (trabalho agrícola familiar não remunerado), declina nas fases iniciais da industrialização devido ao efeito-renda (salários fabris masculinos permitem a saída da esposa do trabalho braçal), ao estigma social sobre trabalho manual fabril e à incompatibilidade entre fábricas e cuidado infantil, e só volta a subir vigorosamente quando a escolaridade feminina secundária/superior expande o acesso a empregos administrativos e de serviços (white-collar), reforçando então a queda da fecundidade[70].

O quarto mecanismo é a urbanização acoplada à transformação estrutural. Viver em cidades encarece moradia e cuidados infantis e elimina o retorno econômico do trabalho infantil rural[74]; entre países com PIB per capita acima de US$ 10.000 em 2012, 93% eram majoritariamente urbanos (>50%) e 96% já tinham TFR abaixo de 3[75]. Porém, o caso da África Subsaariana — onde a TFR média segue acima de 4,6 mesmo com urbanização rápida — evidencia que a urbanização desacompanhada de industrialização formal e proteção social reduz menos a natalidade: simulações contrafactuais sugerem que, sob transformação estrutural comparável à de outros países em desenvolvimento de baixa fecundidade, os níveis subsaarianos poderiam ser até 50% menores[67]. No outro extremo, na Europa contemporânea, o diferencial urbano–rural praticamente desapareceu, com a natalidade rural equivalendo a cerca de 98% da urbana[75].

### Segunda Transição Demográfica e Armadilha da Baixa Fecundidade

Superada a transição clássica, o país não estaciona automaticamente em 2,1 filhos por mulher. A Segunda Transição Demográfica (SDT), formulada por Ron Lesthaeghe e Dirk van de Kaa (1986), documenta como a ascensão da autorrealização individual, da emancipação feminina e da contracepção eficaz dissocia casamento e procriação, expande a coabitação, adia a maternidade — em 2024, dois terços dos países abaixo da reposição já apresentavam idade média ao ter filhos acima de 30 anos[53] — e consolida uma fecundidade estrutural abaixo da reposição[78].

Para o estágio avançado do jogo (late game), a dinâmica crítica é a Hipótese da Armadilha da Baixa Fecundidade (Low-Fertility Trap, Lutz, Skirbekk & Testa, 2006)[20]. Abaixo de TFR = 1,5 — e criticamente abaixo de 1,3, patamar em que uma população estável sem imigração cai pela metade em cerca de 45 anos, contra quase 90 anos com TFR 1,6[32] — três mecanismos autoalimentados travam a recuperação[20]:

- LFT-1 (Momento Demográfico Negativo): menos nascimentos hoje reduzem o número absoluto de potenciais mães cerca de três décadas depois, gerando ainda menos nascimentos mesmo se a taxa por mulher parar de cair[20].

- LFT-2 (Socialização Sociológica): jovens criados em ambientes com poucas crianças internalizam um tamanho ideal de família cada vez menor via aprendizado social[20].

- LFT-3 (Compressão Econômica de Easterlin): filhos de famílias pequenas herdam altas aspirações de consumo, mas enfrentam custos crescentes de moradia e impostos previdenciários agravados pelo envelhecimento, alargando o fosso entre aspirações e renda relativa esperada[20].

Os dados de 2024 da ONU ilustram o peso real desse atrator: mais de 10% dos países já têm TFR abaixo de 1,4, quatro economias caíram abaixo de 1,0 (Coreia do Sul ~0,75, China ~1,0, Singapura e Ucrânia), e a probabilidade projetada de retorno a 2,1 em 30 anos para os 24 países com fecundidade ultrabaixa que já atingiram o pico populacional é de apenas 0,1%[33]. Como contraponto para evitar que políticas pró-natalistas no jogo pareçam totalmente inúteis, a demografia europeia observa que parte das quedas abaixo de 1,3 decorre de efeitos de tempo (tempo effects) ligados ao adiamento do primeiro filho; medidas de reconciliação entre trabalho feminino e família e de acesso à habitação conseguiram recuperações parciais (de ~0,3 a 0,4 filho em regiões da Espanha e no leste alemão nos anos 2000), embora raramente restaurem o patamar de reposição[32].

### Bônus Demográfico, Youth Bulge e o Paradoxo do Envelhecimento

A passagem de uma pirâmide jovem para uma população envelhecida inaugura três fases macroeconômicas e políticas distintas. Na fase intermediária de queda da fecundidade, abre-se o 1º Dividendo Demográfico: o aumento de +1 ponto percentual na participação (ou no crescimento relativo) da população em idade ativa associa-se em média a +1,0 a +1,5 pp no crescimento do PIB per capita (chegando a +1,4 a +2,0 pp na relação com o crescimento da população ativa em Bloom & Williamson, 1998), explicando entre um quarto e um terço do crescimento do Leste Asiático (1970–1995) e uma média global de 9,5% do crescimento total durante janelas de dividendo[28]. Em seguida, surge o 2º Dividendo Demográfico, quando coortes maduras acumulam poupança e aprofundam o estoque de capital — movimento que se inverte na velhice, quando cada +1 ponto na razão de dependência de idosos reduz a poupança privada bruta sobre a renda disponível em cerca de 0,66 pp[28].

Esse bônus, porém, não é automático[23]. Se o mercado de trabalho e as instituições não absorverem as grandes coortes nascentes, emerge um Youth Bulge (proporção de jovens de 15–24 anos na população adulta 15+)[24]. Henrik Urdal (2006) estimou que cada +1 ponto percentual nesse indicador eleva em mais de 4% o risco de conflito armado interno, além de impulsionar motins e terrorismo[24]; em definições ampliadas (15–29 anos), proporções acima de 40% da população adulta associam-se a elevado risco de instabilidade política, sobretudo violência de baixa intensidade[90]. Mais relevante para a modelagem de governança, Farzanegan & Witthuhn identificaram um limiar crítico de 19,3% no youth bulge, acima do qual o aumento da corrupção passa a corroer severamente a estabilidade política (redução de −0,96 no índice de estabilidade por unidade de corrupção no pico do youth bulge, frente a −0,33 na média)[91]. Além disso, a expansão educacional em meio a um youth bulge sem vagas qualificadas eleva a violência política mesmo com baixo desemprego juvenil agregado, por congestionamento institucional e frustração de expectativas[24].

Na etapa tardia da transição, a OMS classifica sociedades como "envelhecendo" (7% com 65+ anos), "envelhecidas" (14%) e "super-envelhecidas" (20%)[94]. A literatura econômica contemporânea apresenta um debate central entre forças de frenagem e forças compensatórias que o simulador deve acoplar explicitamente. Do lado da frenagem, Liang, Wang & Lazear (2014/2018) mostraram em 83 países que o envelhecimento reduz o empreendedorismo em todas as faixas etárias por um efeito de congestionamento hierárquico (rank effect), no qual trabalhadores seniores bloqueiam o acesso de jovens criativos a cargos gerenciais (reduzir a idade mediana em 1 desvio-padrão, ~3,5 anos, eleva a criação de novas empresas em +2,5 pp, ou ~40% da média)[95]. Na dimensão fiscal, a OCDE (2025) projeta retração de 13% da população em idade ativa (20–64 anos) nos próximos 40 anos (>30% na Coreia do Sul, Japão, Itália, Espanha e Polônia), com salto da razão de idosos de 22 (2000) e 33 (2025) para 52 idosos por 100 ativos em 2050 e risco de queda de −14% no PIB per capita até 2060[48]. Paralelamente, despesas públicas com saúde e pensões escalam com intensidade não-linear — a Comissão Europeia projeta +1,1 pp do PIB em saúde pública na UE até 2060 (de 6,8% para 7,9%), estudos suíços projetam +3,2 pp no gasto total em saúde até 2045 (de 10,8% para 14,0%), e projeções para o Brasil indicam gastos agregados em previdência, saúde e educação saltando de 18% para 27% do PIB até 2050 (com previdência pública indo de menos de 9% para 16% segundo o FMI)[98].

[Figura doc3/image28: Da explosão demográfica à armadilha ultrabaixa e à pressão fiscal das pensões]

Do lado compensatório, contudo, um estudo recente de Acemoglu, Autor, Beirne & Scott (NBER w35401) analisou o período 1970–2020 e verificou que uma taxa bruta de natalidade 1 ponto percentual menor em 1950 associou-se a um PIB por trabalhador 26,8% maior (β = −0,268; entre −0,17 e −0,22 com controles e diferenças de 25 anos) e a impacto estatisticamente nulo sobre o PIB agregado (β = −0,006)[9]. O mecanismo dominante foi a escassez de trabalhadores jovens (20–45 anos) estimulando patentes poupadoras de mão de obra, robótica, aprofundamento de capital e migração setorial para indústrias de alta tecnologia[9]. Para o simulador, esse resultado oferece uma condição estratégica precisa: o envelhecimento só é compensado pela produtividade quando o país dispõe de forte base tecnológica e educacional (EDU_TERT e IMPART elevados), mantendo-se a advertência dos próprios autores de que contrações inéditas de 20–30% até 2050 no Leste Asiático podem ultrapassar o teto compensatório da automação[9].

No plano político, o envelhecimento produz o ponto de virada gerontocrático modelado por Sinn & Uebelmesser (2002) e pelo FMI (2004): quando eleitores com 50+ anos alcançam ≥50,1% dos votos efetivos (ajustados pelo comparecimento eleitoral mais alto dos mais velhos) e a idade do eleitor mediano supera a "idade de indiferença" da reforma previdenciária, reformas que elevem a idade mínima ou reduzam benefícios sofrem bloqueio majoritário[34]. Embora estudos empíricos em democracias da OCDE indiquem que o "poder cinza" nem sempre consegue expandir a generosidade individual dos benefícios devido a restrições orçamentárias e path dependence[103], ele eleva drasticamente o custo eleitoral de reformas — explicando por que países como a Dinamarca só contiveram o gasto projetado para 2060 ao aprovar indexações automáticas da idade de aposentadoria antes do bloqueio pleno[97].

### Variáveis Simuláveis e Equações do Subsistema 1 (Demografia)

| Variável (ID) | Escala / Unidade | Benchmarks Empíricos | Regra de Transição Sugerida | Gatilhos de Eventos |
| --- | --- | --- | --- | --- |
| POP_COHORT[0..4] | Absoluto (milhões) | 5 faixas: 0–14, 15–24, 25–44, 45–64, 65+[1] | Envelhecimento anual proporcional à largura da faixa (1/15, 1/10, 1/20, 1/20) + nascimentos em P₀ − óbitos por faixa + saldo migratório[1] | Pico Populacional (ΔPop < 0) |
| TFR | 0,75–6,80 filhos/mulher | Coreia ~0,75, China ~1,0, Brasil ~1,6, Global 2,25, Nigéria ~5,1, Níger ~6,7[51] | TFR(t) = 0,88·TFR(t−1) + 0,12·TFR*, onde TFR* cai com EDU_F, URB, EVI e HOUS_PRESS, sobe com IMR e sofre arrasto LFT se TFR < 1,65[20] | TFR < 1,5: Início da Armadilha; TFR < 1,3: Alerta Demográfico Severo[20] |
| E0 (Expectativa de Vida) | 48–87 anos (norm. 0–100) | Nigéria 55,0, Global 73,8 (proj. 2026), EUA 79,8, Japão 85,1[52] | e₀ = 49 + 0,38·SaúdeIdx − 0,06·CRIME, onde SaúdeIdx combina log da renda, IMPART, TRUST_GEN e EDU_F[50] | Δe₀ < −1,5/ano: Crise Sanitária / Epidemia[33] |
| EDU_F (Educação Feminina) | 0–100 (0–16 anos) | Baixa renda 15–35, Emergentes 55–75, OCDE 85–96[62] | Ajuste lento (+3%/ano rumo ao alvo de gasto educacional + renda); reduz TFR e ativa a perna ascendente da Curva em U de Goldin[67] | EDU_F > 60: Expansão massiva em serviços qualificados |
| YOUTH_BULGE | 5%–40% (P₁ / P₁..₄) | Envelhecidos 10–13%, Limiar corrupção 19,3%, Frágeis >30%[91] | Razão direta de coortes; acima de 19,3%, multiplica o efeito desestabilizador da corrupção e do desemprego[88] | >25% + Desemprego >15%: Revolta Juvenil Urbana[24] |
| OADR (Dependência Idosa) | 5%–65% (P₄ / P₁..₃) | OCDE (65+/20–64): 22 (2000), 33 (2025), 52 (2050)[48] | Eleva gasto público (+0,34% PIB por ponto), reduz poupança (−0,66 pp/pt), ativa automação se EDU_TERT e IMPART forem altos[9] | P₄/Pop > 14%: Envelhecida; >20%: Super-Envelhecida[94] |
| MED_VOTER_AGE | 25–60 anos | Países jovens ~32–38, OCDE envelhecida >50[103] | Média etária de P₁..₄ ponderada por comparecimento crescente com a idade (0,55; 0,70; 0,82; 0,88)[103] | >50 anos: Bloqueio Gerontocrático (custo político dobrado em reformas)[34] |

## 2. Estratificação, Identidade, Polarização e Populismo

Conflitos políticos de larga escala não emergem mecanicamente da mera diversidade demográfica ou da pobreza absoluta; eles eclodem quando clivagens estruturais se alinham com identidades coletivas, travam a mobilidade social e encontram contra-elites dispostas a mobilizar o ressentimento[27].

### Clivagens Sociais, Realinhamento Educacional e Desigualdade Vertical

Na formulação clássica de Seymour Lipset e Stein Rokkan (1967), sistemas partidários estruturam-se historicamente sobre quatro clivagens: proprietários vs. trabalhadores (classe), Igreja vs. Estado, centro vs. periferia e urbano vs. rural[112]. Nas economias pós-industriais do século XXI, entretanto, Gethin, Martínez-Toledano & Piketty (2022) documentaram em 21 democracias ocidentais (1948–2020) uma profunda desconexão entre renda e escolaridade: os eleitores com diplomas universitários migraram gradualmente para partidos de esquerda ("Esquerda Brâmane"), enquanto o topo de renda manteve apoio à direita ("Direita Mercantil"), abrindo espaço para a captura populista de trabalhadores menos escolarizados[112]. A clivagem urbano–rural manteve notável persistência, com eleitores rurais votando 5 a 15 pontos percentuais mais em partidos conservadores na maioria das democracias ocidentais[114]. Um cuidado indispensável para a geração procedural é condicionar esse realinhamento ao estágio pós-industrial: em democracias não-ocidentais e em desenvolvimento, o decil mais escolarizado ainda tende a votar menos em partidos pró-pobres do que os 90% restantes[115].

Para quantificar a desigualdade vertical, o Banco Mundial passou a utilizar em 2024 o limiar operacional de Gini > 40 (escala 0–100) como marcador de "alta desigualdade" — aproximadamente o percentil 67 da distribuição mundial, com consenso de especialistas em 40 para consumo e 45 para renda[116]. Contudo, como os decis intermediários (5 a 9) retêm de forma notavelmente estável cerca de 50% a 52,5% da renda nacional em quase todo o mundo, o Gini mascara a disputa entre os extremos[117]. Acoplar a Razão de Palma (renda dos 10% mais ricos dividida pela dos 40% mais pobres) dá maior nitidez política ao simulador: o índice parte de 0,90–0,93 na Noruega e Dinamarca (dados de 2009), passa por 1,79 nos Estados Unidos (renda disponível, OCDE 2014) e salta para 7,1 a 8,5 na África do Sul, enquanto economias latino-americanas como o Brasil combinam Gini de 50 (Banco Mundial, 2024) com extrema concentração no topo (25,8% da renda pré-imposto apropriada pelo 1% mais rico em 2022)[117].

A desigualdade vertical traduz-se em pressão política por duas vias verificadas empiricamente. Pela Curva do Grande Gatsby (Miles Corak, 2013), maior desigualdade comprime a mobilidade intergeracional: a Elasticidade Intergeracional de Renda (IGE — fração da vantagem econômica dos pais transmitida aos filhos) fica abaixo de 0,20 na Finlândia, Noruega e Dinamarca (0,15–0,19), sobe para cerca de 0,47–0,50 nos Estados Unidos, Reino Unido e Itália, e é ainda mais rígida no Brasil[122]. Países com baixa mobilidade apresentam probabilidade significativamente maior de sofrer motins, greves gerais e revoluções[125]. Pela via da responsividade democrática desigual (Gilens, 2005/2012; Bartels, 2017), estudos nos EUA e replicações na Alemanha, Países Baixos, Suécia e Noruega indicam que as decisões legislativas acompanham com muito mais força as preferências do percentil 90 de renda (P90) do que as de P10 ou P50 quando divergem — comprimindo a demanda efetiva por gasto social em 10% a 15% e corroendo a legitimidade representativa[126].

### Da Diversidade ao Conflito: Polarização Étnica, Desigualdades Horizontais e Clivagens Cruzadas

Um erro recorrente em jogos de estratégia é ligar alta diversidade étnica ou religiosa diretamente à eclosão de guerras civis. Estudos empíricos influentes (Fearon & Laitin, 2003; Collier & Hoeffler, 2004; Montalvo & Reynal-Querol, 2005) mostram que o índice tradicional de Fracionalização Étnica ($FRAC=1-\sum\pi_i^2$) prejudica o crescimento econômico e a provisão de bens públicos, mas não possui efeito estatístico robusto sobre a incidência de guerras civis[128]. A transformação de identidade em violência organizada depende de três propriedades geométricas da sociedade.

A primeira é o Índice de Polarização Étnica de Reynal-Querol (RQ), que mede o quão próxima a composição de grupos está de uma cisão bipolar simétrica (50/50), na qual uma grande minoria coesa confronta uma maioria[131]:

$RQ=4\sum_{i=1}^N\pi_i^2(1-\pi_i)=1-\sum_{i=1}^N\left(\frac{0,5-\pi_i}{0,5}\right)^2\pi_i$

O índice alcança 1,00 em uma divisão 50/50 (0,99 em 45/55 e 0,51 em 15/85) e declina quando a sociedade se fragmenta em muitos grupos pequenos[111]. Empiricamente, RQ prevê tanto a incidência quanto a duração das guerras civis: uma variação teórica de 0 a 1 amplia a duração média do conflito em 7,9 anos[128]. Como formalizam Esteban & Ray, sociedades altamente fracionalizadas enfrentam atritos mais frequentes de baixa intensidade, ao passo que sociedades altamente polarizadas experimentam conflitos menos frequentes, mas de severidade extrema[133].

A segunda propriedade corresponde às Desigualdades Horizontais (HI) de Frances Stewart (CRISE): disparidades econômicas, sociais, políticas e de reconhecimento cultural entre grupos identitários (diferenças superiores a 2x nos resultados médios entre grupos configuram HI severa)[109]. Análises de Gudrun Østby (2008) indicam uma forte interação multiplicativa: exclusão política isolada tem baixo poder preditivo, mas quando sobreposta à desigualdade regional de ativos entre grupos, dispara a probabilidade de conflito violento — inclusive deflagrado por grupos relativamente mais ricos que temem expropriação ou perda de autonomia, como no caso de Biafra[134].

A terceira propriedade é o índice de Clivagens Cruzadas (Cross-Cuttingness, CC) de Joel Selway (2011), que quantifica a independência estatística entre duas dimensões identitárias (como etnia e classe social, ou etnia e religião) por meio de um qui-quadrado normalizado[111]:

$CC=1-\sqrt{\frac{\sum(O-E)^2/E}{n\cdot m}}$

Quando CC aproxima-se de 1, membros de todas as etnias distribuem-se de forma parecida entre estratos de renda e regiões; quando CC cai para 0, as clivagens se sobrepõem e se reforçam mutuamente. Gubler & Selway (2012) observaram que a guerra civil é 12 vezes menos provável em sociedades onde a etnia é entrecruzada por classe socioeconômica e geografia[111].

### Superprodução de Elites, Estresse Político e Polarização Afetiva

Para gerar crises estruturais mesmo em países etnicamente homogêneos, o motor deve incorporar a Teoria Estrutural-Demográfica de Peter Turchin, resumida no Indicador de Estresse Político (PSI ou Ψ)[135]:

$\Psi=MMP^{\alpha}\times EMP^{\beta}\times SFD^{\gamma}$

O Potencial de Mobilização de Massas (MMP) combina o inverso do salário relativo (salário real dividido pela média móvel de 3 anos do PIB per capita), a taxa de urbanização e a proporção de jovens adultos de 20–29 anos[135]. Ele operacionaliza a Privação Relativa Fraternalista de Ted Gurr (1970): a rebelião nasce não da miséria estática, mas do alargamento percebido entre o que um grupo acredita merecer (expectativas) e o que consegue alcançar (capacidades)[137]. O Potencial de Mobilização de Elites (EMP) capta a superprodução de elites — quando o crescimento do número relativo de aspirantes à elite ($e$), frequentemente alimentado pela massificação universitária e concentração de riqueza no topo, ultrapassa a oferta relativamente rígida de cargos públicos, políticos e executivos ($e/s$), comprimindo o retorno médio por membro da elite ($\varepsilon^{-1}$)[26]. Aspirantes diplomados excluídos convertem-se em contra-elites radicais que organizam e financiam a insatisfação popular; uma elite coesa quase sempre contém motins populares, mas uma elite fraturada e superproduzida desarticula o Estado por dentro[27]. O terceiro multiplicador, o Estresse Fiscal do Estado (SFD), multiplica a relação dívida pública/PIB pela desconfiança institucional[135]. Esse modelo ajustou historicamente tanto os ciclos dos EUA e do Reino Unido quanto as crises e o Estallido Social de 2019 no Chile (1938–2019)[135].

Em paralelo ao estresse estrutural, a dinâmica eleitoral é modulada pela Polarização Afetiva — a hostilidade emocional contra concidadãos de identidade política oposta, conceitualmente distinta da distância programática sobre temas específicos (eleitores podem concordar em políticas públicas e ainda assim nutrir repulsa mútua, fenômeno descrito por Lilliana Mason como "disrespectfully agree")[143]. Medida como a diferença no termômetro de sentimentos (0–100) entre o próprio partido e rivais, a polarização afetiva nos EUA subiu de 27,4 pontos em 1978 para 56,3 em 2020 (+6,4 pontos por década, ou +1,08 desvio-padrão), acompanhada por mais de 80% de alinhamento partidário entre cônjuges e 75% entre pais e filhos[11].

Quatro vetores determinam a velocidade da polarização afetiva no simulador. O principal é o Ordenamento Social (Social Sorting = 100 − CC): quando classe, religião, região, raça e ideologia se alinham atrás de dois megablocos partidários, desaparecem identidades cruzadas moderadoras e ameaças simbólicas ao status do partido disparam reações de raiva equivalentes às de extremistas ideológicos[110]. O segundo é o sistema eleitoral: regimes majoritários/bipartidários tendem a gerar polarização afetiva mais intensa que democracias proporcionais consensuais[143]. O terceiro é a polarização das elites e o calendário eleitoral: em estudo comparado de 12 países da OCDE ao longo de quatro décadas, Boxell, Gentzkow & Shapiro (2024) identificaram a polarização das elites como o correlato mais consistente da polarização afetiva de massa[147], enquanto campanhas eleitorais (sobretudo propaganda negativa) ampliam a polarização em 50% a 150% no curto prazo[145]. O quarto vetor — mídias digitais — exige calibração cuidadosa para evitar determinismo tecnológico: Boxell et al. constataram que a polarização afetiva caiu em 6 de 12 países da OCDE (entre eles Suécia, Noruega, Austrália, Japão e Reino Unido; estudos posteriores com séries mais longas apontaram alta na Alemanha, mas mantiveram queda marcada na Suécia[148]) apesar da expansão da internet, e um estudo quase-experimental de banda larga no Brasil não encontrou evidência causal de que o acesso à internet explique a polarização afetiva brasileira[8]. Em contrapartida, modelos baseados em agentes (Törnberg, 2022) e experimentos de campo em redes sociais (Levy, 2021) indicam que plataformas digitais atuam como catalisadores de sorting não-local — substituindo interações locais heterogêneas por guerras culturais nacionais — e que a exposição algorítmica altera a polarização afetiva em 0,58 a 0,96 ponto em apenas dois meses[146]. No jogo, portanto, o acesso digital deve multiplicar o sorting, a baixa confiança e o sistema majoritário, jamais operar como causa isolada.

### Populismo, Custos de Governo e Transições de Fase em Protestos

O populismo — definido de modo minimalista pela retórica anti-elite e anti-pluralista que opõe um "povo puro" a uma "elite corrupta"[45] — cresce no simulador a partir de três vetores interativos. Pela via da insegurança econômica, uma meta-análise de 36 estudos causais concluiu que choques econômicos (comércio, automação, crises financeiras e desemprego) explicam cerca de um terço dos surtos populistas recentes[153]; na Europa, estimativas 2SLS de Algan, Guriev, Papaioannou & Passari (2017) indicam que cada +1 ponto percentual no desemprego regional eleva o voto populista/anti-establishment em 2 a 4 pontos percentuais, efeito amortecido por políticas de redistribuição e garantias de crédito[39]. Pela via do Cultural Backlash (Norris & Inglehart, 2019), gerações mais velhas, tradicionais e menos escolarizadas reagem à perda de hegemonia cultural diante de coortes jovens pós-materialistas apoiando lideranças populistas-autoritárias[44]; a síntese empírica mais robusta (Guriev & Papaioannou, 2020; Gidron & Hall, 2017) aponta uma interação multiplicativa (Cultural × Econômico), na qual choques materiais ativam ressentimentos identitários latentes[39]. Por fim, pela via informacional, Guriev, Melnikov & Zhuravskaya (2021, QJE) estimaram que a transição de 0% a 100% de cobertura de internet móvel 3G expõe corrupção real (especialmente onde a mídia tradicional é censurada), reduz a aprovação governamental e aumenta o voto em populistas de direita em +8,6 pp e em populistas de esquerda em +6,7 pp — sem ganho para a oposição não-populista — reduzindo o comparecimento em −3,8 pp[156]. Crucialmente, nos países mais íntegros (Dinamarca, Alemanha, Suécia, Japão, Nova Zelândia), o efeito da cobertura 3G sobre a confiança governamental inverte-se e torna-se positivo[158].

Quando populistas chegam ao Executivo, dispara-se um loop institucional negativo. Usando controle sintético em 60 países entre 1900 e 2020, Funke, Schularick & Trebesch (2023, AER) estimaram que, após 15 anos sob governança populista, o PIB per capita fica 10% abaixo do contrafactual não-populista — resultado verificado tanto em governos populistas de esquerda quanto de direita — via nacionalismo econômico protecionista, déficits e inflação mais altos e erosão de controles judiciais, eleições limpas e liberdade de imprensa[17].

Para evitar que revoltas e rupturas ocorram de modo gradual e previsível, o motor de eventos deve empregar transições de fase baseadas no Modelo de Limiares de Mark Granovetter (1978) e na Falsificação de Preferências de Timur Kuran (1989/1995)[4]. Cada agente ou segmento social adere a um protesto apenas quando a proporção já mobilizada ultrapassa seu limiar individual; sob uma distribuição normal de limiares (média μ = 25), cruzar um desvio-padrão crítico (σ ≈ 12,2) provoca uma bifurcação sela-nó que faz a participação saltar abruptamente de ~6% para quase 100%[4]. Em regimes repressivos, a falsificação de preferências oculta a insatisfação privada (PRIV_DISCONTENT) por trás de conformismo público, criando aparência de estabilidade absoluta até que um gatilho visível reduza o custo percebido de dissenso e dispare uma cascata revolucionária súbita, nos moldes de 1989 no Leste Europeu[7].

### Variáveis Simuláveis e Equações do Subsistema 2 (Estratificação, Conflito e Política)

| Variável (ID) | Escala / Unidade | Benchmarks Empíricos | Regra de Transição Sugerida | Gatilhos de Eventos |
| --- | --- | --- | --- | --- |
| GINI / PALMA | Gini 22–65 / Palma 0,8–8,5 | Nórdicos: Gini ~28–29 / Palma ~0,9; EUA: 39 / 1,79; Brasil: Gini 50 (1% retém 25,8% pré-imposto); África do Sul: 62 / 7,1–8,5[118] | Sobe com renda extrativa (RES_RENT) e favelização; cai com imparcialidade estatal, educação universal e tributação progressiva[116] | GINI > 40: Zona de Alta Desigualdade (Banco Mundial)[116] |
| MOBILITY_IDX | 0–100 (100 × (1 − IGE)) | Nórdicos >80, EUA/Reino Unido/Itália ~50, Brasil <50[122] | Função inversa de GINI (Curva do Grande Gatsby) + qualidade da educação pública universal[122] | <45 + EDU_TERT alta: Frustração de Classe Média |
| ETHNIC_POL (RQ) | 0–100 (100 × RQ) | Homogêneos <15, Divisão 15/85 = 51, Divisão 45/55 = 99, Bipolar 50/50 = 100[111] | 100 × 4·Σ πᵢ²(1 − πᵢ); varia lentamente com diferenciais de fecundidade e ondas migratórias[111] | >70 + HI > 55 + CC < 35: Risco de Insurgência Étnica[111] |
| HORIZ_INEQ (HI) | 0–100 | Baixa <20, Severa >60 (razão de conquistas médias entre grupos >2x)[109] | Disparidade econômica e exclusão política entre grupos culturais; mitigada por políticas universais ou ações afirmativas[134] | HI > 60 + Exclusão Política: Mobilização Separatista/Identitária[134] |
| CROSS_CUT (CC) | 0–100 (100 × CC) | Sobreposição total = 0, Independência plena = 100[111] | Mede entrecruzamento entre clivagens; SORTING = 100 − CC; reduz risco de guerra civil em até 12x[111] | CC < 30: Formação de Megablocos Inconciliáveis[146] |
| PSI (Estresse Político) | 0–100 | Estáveis <20, Tensão 40–60, Pré-ruptura >70[106] | Produto escalonado de MMP (salário relativo⁻¹, urbanização, jovens), EMP (superprodução de graduados/elites) e SFD (dívida × desconfiança)[135] | PSI > 65: Greves, Violência de Rua e Ruptura de Elites[140] |
| AFF_POL (Polarização Afetiva) | 0–100 (gap termômetro) | EUA: 27,4 (1978) → 56,3 (2020)[11] | `0,35·(100 − CC) + 0,25·EMP + 0,22·(Net·Maj·(100 − TI)/100) + 0,18· | ΔVal |
| POP_VOTE (Voto Populista) | 0%–75% | Margem 5–15%, Pressão 25–40%, Poder >44%[17] | Impulsionado por Insegurança Econômica (+2–4 pp por +1 pp desemprego), Cultural Backlash e 3G × (1 − IMPART/68)[39] | >44%: Governo Populista (−0,65%/ano PIB/cap e erosão de IMPART)[17] |
| INSTAB_RISK | 0–100 (% risco anual) | Curva sigmoide (Granovetter/Kuran) com inflexão na carga crítica[4] | 100 / (1 + exp(−0,11·(CargaGrievance − 48))), amplificado por falsificação de preferências em autocracias[7] | Sorteio estocástico dispara Motim, Golpe ou Revolução em Cascata |

## 3. Capital Social, Coesão, Criminalidade e Histerese de Choques

Enquanto indicadores fiscais e produtivos medem riqueza material, o capital social — redes, normas de reciprocidade e confiança — funciona como a infraestrutura relacional que barateia transações, sustenta a conformidade tributária e protege a saúde pública[167]. Para evitar uma modelagem simplista em que "mais laços sociais" seja sempre benéfico, o simulador deve distinguir três formas de capital social[171]. O capital bonding (laços densos intragrupo, como família, clã ou comunidade homogênea) serve "para sobreviver" (getting by), amortecendo a miséria imediata, mas em excesso e sem contrapeso promove exclusão de estranhos, nepotismo, clientelismo e organizações criminosas[168]. O capital bridging (laços fracos horizontais que atravessam fronteiras de classe, etnia ou religião) serve "para progredir" (getting ahead), alimentando a confiança generalizada, a difusão de inovações e a tolerância[168]. Já o capital linking conecta cidadãos verticalmente a instituições formais de autoridade e serviços públicos[171].

Um refinamento empírico fundamental descoberto por Delhey, Newton & Welzel (2011) é o problema do Raio de Confiança (Radius of Trust)[175]. Na pergunta padrão do World Values Survey ("a maioria das pessoas é confiável?"), a China figura em 4º lugar mundial com 63,5% — acima da Suécia (62,8%) e dos EUA (37,0%), e próxima da Dinamarca (73,9%) e da Noruega (72,1%), segundo tabulações da onda de 2022 em 91 países[177]. Entretanto, medições separadas revelam que na China a confiança é fortemente concentrada no in-group (escore médio 3,20 para família/conhecidos contra apenas 1,83 para estranhos, d = 2,39), enquanto nos países nórdicos e na Suíça o raio de confiança abrange amplamente desconhecidos (out-group)[176]. Assim, o simulador deve manter TRUST_GEN (Confiança Generalizada Out-Group, que viabiliza grandes empresas e instituições impessoais) separada de COHESION_INGROUP (Solidariedade Bonding, que amortece pobreza mas não inibe corrupção).

### Imparcialidade Estatal, Hierarquia de Confiança e Retornos Socioeconômicos

As origens institucionais da confiança foram esclarecidas por Bo Rothstein e Jan Teorell (2008): o fator decisivo não é apenas o desenho eleitoral (input), mas a Qualidade de Governo (QoG) entendida como imparcialidade na implementação do poder público (output) — quando policiais, juízes e servidores aplicam regras sem considerar filiação partidária, etnia ou suborno[179]. Empiricamente, a imparcialidade estatal correlaciona-se fortemente com a confiança na polícia (r = 0,47), com o bem-estar subjetivo (r = 0,37–0,41) e com o crescimento econômico de longo prazo[179]. Em modelos de equações simultâneas, Rothstein & Uslaner (2005) encontraram evidência estatística de que a direção causal predominante parte da desigualdade e da corrupção para a desconfiança (e não o inverso): acreditar que quase todos os políticos são corruptos reduz em 23% a probabilidade de confiar nos demais cidadãos[35].

Na arquitetura interna do Estado, a Pesquisa sobre Determinantes da Confiança em Instituições Públicas da OCDE (2024, com coleta no fim de 2023 em 30 países) estabelece uma hierarquia de confiança que deve ser refletida na interface do jogo: instituições de ordem e administração técnica mantêm escores mais elevados do que instituições político-partidárias — polícia (63%), confiança em outras pessoas (62%), tribunais e sistema judicial (54%), serviço civil nacional (45%) e governos locais (45%) superam a confiança no governo nacional (39%, ante 43% em 2021 nos 18 países comparáveis)[183], enquanto partidos políticos ocupam a base da escala (na Bélgica, mesmo acima da média da OCDE, apenas 29% confiam nos partidos[186]). Seguindo David Easton (1965/1975), o motor deve ainda diferenciar Suporte Específico (avaliação imediata de desempenho econômico e serviços) de Suporte Difuso (um "reservatório de boa vontade" simbólico que protege a legitimidade do regime durante crises temporárias e só se esvazia após déficits persistentes de responsividade)[14].

[Figura doc3/image16: Benchmarks globais de confiança social, hierarquia institucional e violência letal]

Os retornos econômicos, fiscais, criminais e sanitários do capital social fornecem canais quantitativos diretos para o simulador. Em produtividade e investimento, Knack & Keefer (1997, QJE) estimaram que um aumento de +10 pontos percentuais na confiança generalizada associa-se a +0,82 pp no crescimento anual do PIB per capita (faixa de robustez de 0,29 a 0,83 pp conforme controles e horizontes temporais) e +1,46 pp na taxa de investimento sobre o PIB (cerca de +1 pp a cada +7 pp de confiança), além de elevar a probabilidade de comparecimento eleitoral em +8,6 pp[188]. Evidências complementares associam confiança a ganhos de Produtividade Total dos Fatores (TFP) na Europa[189], à formação de grandes corporações — positivamente associada à confiança em estranhos e negativamente à confiança restrita à família (La Porta et al., 1997)[168] — e a maior investimento público em educação (+1 desvio-padrão em capital social eleva o gasto educacional em +0,30 a +0,35 DP, pois redes cívicas informam eleitores para premiar políticos focados em capital humano)[190]. Contudo, estudos críticos (Beugelsdijk et al., 2001; Ahlerup et al., 2009; reanálises de defasagem de Algan & Cahuc, 2010) advertem para sensibilidade a outliers e indicam que o retorno marginal da confiança informal sobre o crescimento é mais elevado quando instituições formais são fracas (atuando como substituto contratual), atenuando-se em economias com Estado de Direito consolidado[188].

Na dimensão fiscal, Torgler & Schneider (2007/2009) documentam forte correlação negativa entre moral tributária e economia informal (r = −0,46 a −0,55)[170]. Quando a imparcialidade estatal e a entrega de serviços públicos se deterioram, a informalidade avança — alcançando média de 38% a 39% do PIB em países em desenvolvimento e em transição[195] —, encolhendo a base arrecadatória e forçando aumentos de alíquotas sobre o setor formal que retroalimentam a evasão[36].

Na segurança pública, Fajnzylber, Lederman & Loayza (2002) mostraram que a desigualdade de renda (Gini) — e não o nível de renda per capita isolado — é o principal determinante estrutural da criminalidade violenta[198]. Cada +1 ponto no Gini associa-se a aumentos de +2,3% a +8,1% nas taxas de homicídio em painéis globais (e +3,9% a +9,4% em estimativas recentes na América Latina)[200]. O crime é contracíclico em recessões e exibe forte persistência autorregressiva (coeficientes defasados chegando a ~0,93 em painéis de criminalidade), drenando recursos estimados pelo Banco Mundial em 14,2% do PIB regional na América Latina (incluindo 1,9% do PIB anual em perda de capital humano)[16]. Por fim, na saúde pública, Kawachi et al. (1997, 1999) observaram forte correlação entre desigualdade e desconfiança (r = 0,76) e menor associativismo (r = −0,46), encontrando razão de chances (odds ratio) de 1,41 para saúde precária em áreas de baixa confiança, além de maior mortalidade cardiovascular e infantil via estresse psicossocial e subinvestimento coletivo[107].

### Assimetria e Histerese: Por Que Crises Corroem Mais Rápido do Que Reformas Reconstroem

A dinâmica temporal mais importante do capital social é sua assimetria: choques econômicos e escândalos corroem a confiança em poucos trimestres, mas políticas públicas exigem décadas para restaurá-la[6]. Três mecanismos empíricos ancoram essa mecânica no simulador.

Em primeiro lugar, há histerese pós-crise na confiança social e institucional. Explorando a crise russa de 2009 com variáveis instrumentais, Ananyev & Guriev (2019, Economic Journal) estimaram que uma queda de 10% na renda regional derrubou a confiança social em −5 pontos percentuais — e, cinco anos depois (2014), mesmo com a economia recuperada, regiões duramente atingidas permaneciam 10 pp abaixo do nível pré-crise[6]. Na Europa Ocidental, Algan et al. (2017) mostraram que +5 pp no desemprego reduzem a confiança política em −1,5 pp (β ≈ −0,15, atingindo β = −0,325 no parlamento e β = −0,448 na satisfação democrática), enquanto o impacto sobre a confiança interpessoal generalizada mostrou-se bem mais fraco ou estatisticamente nulo no curto prazo[39]. Isso sugere calibrar a confiança institucional para cair mais rapidamente sob choques cíclicos, enquanto colapsos profundos de renda deixam cicatrizes duradouras na confiança generalizada.

Em segundo lugar, choques severos imprimem cicatrizes geracionais durante os anos formativos da juventude. Em síntese recente (JEL, 2025) — publicada após a retratação de seu artigo de 2014 na sequência da replicação de Bietenbeck & Thiemann (2022)[206] —, Giuliano & Spilimbergo concluem que recessões vividas na juventude tendem a deslocar preferências políticas à direita, reduzir o apoio à redistribuição, diminuir a abertura a imigrantes (Cotofan et al., 2024) e corroer de modo persistente a confiança social, o altruísmo e a reciprocidade (Bietenbeck, Sunde & Thiemann, 2023)[205]. Em traumas históricos extremos (como a exposição ao tráfico de escravos investigada por Nunn & Wantchekon, 2011, AER, ainda que replicações em ondas posteriores do Afrobarometer por Zanella, 2025, apontem atenuação em parte dos indicadores), normas de desconfiança se perpetuam por transmissão familiar e complementaridade com instituições frágeis[19].

Em terceiro lugar, sociedades presas em corrupção sistêmica enfrentam a Armadilha Social de Rothstein (2007/2011): um equilíbrio dependente de frequência no qual ninguém ganha agindo honestamente de modo unilateral[37]. Reformas isoladas e incrementais (como criar uma agência anticorrupção pontual sem alterar o sistema mais amplo) tendem a ser cooptadas pelas redes clientelistas existentes, ampliando o cinismo público[37]. A experiência histórica — como a superação da corrupção sistêmica na Suécia do século XIX — aponta que a saída da armadilha requer uma abordagem indireta de "Big Bang": um pacote coordenado combinando mérito burocrático, educação pública universal de alta qualidade, transparência fiscal e imparcialidade judicial capaz de redefinir simultaneamente as expectativas coletivas[37].

Matematicamente, o motor representa essa assimetria com taxas de ajuste desiguais ($\lambda_{queda}\gg\lambda_{rec}$) moduladas por um fator de armadilha ($\phi_{trap}<1$ quando TRUST_GEN < 22 e IMPART < 48 sem pacote Big Bang):

$T_{t+1}=T_t+\lambda(T^*-T_t)-Choque_t,\ \lambda=\lambda_{queda}\in[0,18;\,0,30]\text{ se }T^*<T_t,\ \lambda_{rec}\phi_{trap}\in[0,01;\,0,08]\text{ se }T^*\ge T_t$

Para validar numericamente essa formulação, executamos dois testes de estresse sobre um modelo acoplado de referência (os valores a seguir representam saídas sintéticas da simulação calibrada, não séries históricas reais)[106].

[Figura doc3/image17: Simulação de histerese pós-choque e superação da armadilha social via Big Bang]

Os dois testes confirmam o valor dramático dessas mecânicas para um jogo político: crises de um único turno cobram juros institucionais e econômicos por um quarto de século, e medidas tímidas contra corrupção sistêmica desperdiçam capital político sem mudar a bacia de atração do país.

### Variáveis Simuláveis e Equações do Subsistema 3 (Capital Social e Estado)

| Variável (ID) | Escala / Unidade | Benchmarks Empíricos | Regra de Transição Sugerida | Gatilhos de Eventos |
| --- | --- | --- | --- | --- |
| IMPART (Imparcialidade / QoG) | 0–100 (WGI / CPI) | CPI 2025: Dinamarca 89, mediana global 39, Brasil 35, Nigéria 26; WGI Efetividade 2025: Dinamarca 92,4[209] | Elevada por reformas de serviço civil/judiciário; corroída por corrupção, populismo no poder (−0,35 a −0,65/ano) e rendas extrativas[40] | <35: Captura Estatal; >75: Serviço Público Meritocrático |
| TRUST_GEN (Confiança Out-Group) | 0–100 (% adultos) | Dinamarca 73,9, EUA 37,0, Mediana global 20,6, Brasil 6,5[177] | Alvo T* = 0,45·IMPART + 0,35·(100 − GINI) + 0,20·CC − 0,20·RQ; queda rápida (0,18/ano) vs. recuperação lenta (0,035/ano × φ_trap); choque de renda (−5 pts por −10% PIB)[6] | <20 + IMPART < 45: Estado de Armadilha Social (anula reformas incrementais)[35] |
| TRUST_INST (Confiança Institucional) | 0–100 (Difusa + Específica) | OCDE (2023): Polícia 63, Tribunais 54, Serviço Civil 45, Gov. Nacional 39[183] | Decomposta em Específica (sensível a desemprego, inflação e escândalos) e Difusa (média móvel lenta da Específica + IMPART)[14] | <25: Crise de Legitimidade (acelera SFD e evasão fiscal)[135] |
| SHADOW_ECON (Economia Informal) | 5%–70% do PIB | Economias avançadas 8–15%, Em desenvolvimento/transição ~38–39%[195] | 56 − 0,36·IMPART − 0,24·TRUST_INST − 0,14·RendaScore + β·CargaTrib; corrói a base fiscal efetiva[36] | >45%: Crise de Arrecadação e Previdência Desfinanciada |
| CRIME_IDX (Violência Letal) | 0–100 (mapeia 0,5–65 hom./100k) | Europa 2,2, África 12,7, Américas 15,0, ALC ~20, Equador 38,9[212] | C(t) = 0,86·C(t−1) + 0,14·C* (alta inércia); C* cresce com GINI, YOUTH_BULGE e SLUMS, cai com IMPART e TRUST_GEN[16] | >60: Domínio de Facções / Fuga de Capitais / Demanda por "Mão de Ferro"[199] |

## 4. Migração e Urbanização: Êxodo Rural, Fluxos Globais e Reação Política

A redistribuição espacial da população remodela simultaneamente produtividade, aluguéis urbanos e clivagens eleitorais. O simulador deve separar a migração interna — movida por diferenciais rurais–urbanos e transformação produtiva — da migração internacional, governada por gravidade econômica, redes de diáspora, restrições de crédito e políticas de fronteira.

### Migração Interna, Paradoxo de Todaro e Cidades de Consumo vs. Produção

Pelo modelo canônico de Harris–Todaro (1970), trabalhadores rurais migram para as cidades sempre que o salário agrícola $w_A$ permanece abaixo do salário urbano esperado, ponderado pela chance de acesso ao emprego formal ($L_F$) versus subemprego no setor informal ("setor turvo" / murky sector, $L_I$) ou desemprego ($U$)[41]:

$w_A<\frac{L_F}{L_F+L_I+U}w_F+\frac{L_I}{L_F+L_I+U}w_I$

Dessa condição decorre o Paradoxo de Todaro, um dilema estratégico valioso no jogo: criar empregos ou subsidiar indústrias exclusivamente nas metrópoles enquanto o campo permanece estagnado atrai $w_F/w_A>1$ migrantes rurais para cada nova vaga urbana, elevando o desemprego urbano e a favelização em vez de mitigá-los[42]. Além do diferencial salarial (pull), a mecanização agrícola atua como fator de expulsão (push): evidências com variáveis instrumentais mostram que cada +1 ponto logarítmico na potência de máquinas agrícolas reduz a parcela da agricultura no PIB em cerca de 4 pp e realoca trabalhadores para a indústria (respondendo por ~20% da transformação estrutural observada)[216]. Em sentido inverso, quando o êxodo rural drena mão de obra do campo, produtores remanescentes mecanizam ou a produção agrícola se reorganiza espacialmente para áreas mais remotas (na Índia, esses efeitos de equilíbrio geral mitigaram 61% da queda potencial na oferta de alimentos)[217].

Nem toda urbanização, porém, produz ganhos equivalentes de bem-estar. Gollin, Jedwab & Vollrath (2016) documentaram em 116 países em desenvolvimento (1960–2010) duas vias divergentes[219]. As Cidades de Produção (Production Cities), típicas de economias industrializadas e exportadoras de manufaturas ou serviços transacionáveis (como na China e no Leste Asiático), acumulam ganhos de aglomeração e reduzem pobreza rapidamente[219]. Já as Cidades de Consumo (Consumption Cities), características de exportadores de petróleo, minérios ou safras rentistas, alcançam até 80% de urbanização com apenas ~20% do PIB em manufatura e serviços modernos, concentrando emprego em serviços não-transacionáveis de baixa produtividade e exibindo taxas mais altas de favelização e pobreza urbana para o mesmo patamar de renda[219].

A expansão de favelas (slums) depende menos do nível absoluto de urbanização e mais da velocidade de crescimento urbano (êxodo rural somado ao crescimento vegetativo nas cidades) frente à capacidade estatal de prover solo urbanizado e serviços[15]. Segundo a ONU-Habitat (2024/2026), 24,9% da população urbana mundial (1,16 bilhão de pessoas em 2024) vive em assentamentos informais — proporção que atinge 53,6% na África Subsaariana, cerca de 25% na América Latina e 24,8% no Leste e Sudeste Asiático —, enquanto 43% da força de trabalho urbana global atua na informalidade (72% na África, 49% na Ásia e 47% na América Latina)[222].

### Migração Internacional: Gravidade, Corcova Migratória, Diásporas e Brain Drain

Os fluxos transfronteiriços no simulador resultam da composição de quatro regularidades empíricas. No Modelo Gravitacional (Ortega & Peri, 2013), derivado de maximização de utilidade aleatória (RUM), a imigração cresce elasticamente com a renda do destino — um aumento de +10% no PIB per capita do destino eleva os fluxos em +7,6%, elasticidade que dobra em blocos de livre circulação como a União Europeia — e declina rapidamente diante de distância geográfica, barreiras culturais e endurecimento das leis de entrada[225].

A esse núcleo gravitacional somam-se as externalidades de rede das diásporas (Beine, Docquier & Özden, 2011): comunidades já instaladas no destino reduzem custos de informação e adaptação (~75% do efeito) e ampliam vistos de reunificação familiar (~25%)[228]. A elasticidade de fluxos decenais frente ao estoque da diáspora é de 0,4 globalmente, 0,7 para a OCDE e 0,9 para os EUA (0,6 para qualificados contra 0,8 para não-qualificados), explicando mais de 70% da variância dos fluxos bilaterais e criando forte inércia migratória[229].

Pelo lado da origem, a Corcova Migratória (Migration Hump) de Michael Clemens (2020) descreve uma relação em U invertido entre desenvolvimento e emigração: em economias muito pobres (~US$ 1.000 PPC), restrições de crédito mantêm a prevalência média de emigração em torno de 4% (apenas 0,8% para países ricos); conforme a renda avança rumo a US$ 7.000–10.000 PPC, a capacidade de financiar a viagem eleva a emigração até um pico médio de ~11% (8,2% para destinos ricos; cada +100% no PIB per capita abaixo de US$ 10 mil associa-se a +35% na emigração total e +74% para países ricos), revertendo apenas acima desse limiar[231]. Em contrapartida, Benček & Schneiderheinze (2020/2024), usando painéis de efeitos fixos de curto prazo, questionam o automatismo causal da corcova e encontram associação negativa entre crescimento econômico contemporâneo e fluxos para a OCDE[234]. A síntese mais realista para o jogo separa uma curva estrutural de capacidade (pico em US$ 8–10 mil PPC) de um termo cíclico de push (recessões e conflitos disparam emigração imediata em qualquer faixa de renda)[236].

Por fim, o balanço de fuga de cérebros (Brain Drain) versus ganho de cérebros (Brain Gain) requer um limiar explícito. Profissionais com ensino superior apresentam propensão a emigrar 5 a 10 vezes maior que trabalhadores sem diploma[237]. Beine, Docquier & Rapoport (2008) estimaram que dobrar a taxa de emigração qualificada incentiva +5% na formação bruta (ex-ante) de capital humano doméstico; contudo, o efeito líquido (ex-post) torna-se negativo (Brain Drain) quando a taxa de emigração qualificada ultrapassa 20% e/ou a fração doméstica com ensino superior excede 5%, afetando países pequenos (<2,5 milhões de habitantes) com intensidade cerca de 7 vezes maior que países grandes (>25 milhões)[238]. As remessas — que somaram US$ 685 bilhões para países de renda baixa e média em 2024, superando IED e ajuda externa combinados e excedendo 3% do PIB em mais de 60 países (chegando a 26–45% em economias como Tajiquistão, Tonga, Nicarágua e Líbano)[239] — amortecem a saída de trabalhadores, mas com uma nuance crucial identificada por Faini (2007): emigrantes mais qualificados tendem a remeter proporcionalmente menos, pois permanecem mais tempo no exterior e trazem a família consigo[241].

### Impacto das Ondas Migratórias em Trabalho, Moradia e Discurso Político

No país receptor, as evidências empíricas desmontam premissas intuitivas e criam assimetrias muito ricas para o simulador. No mercado de trabalho, uma meta-análise de 2.146 estimativas (64 estudos, 1972–2019) confirma que o efeito agregado médio da imigração sobre os salários nativos é próximo de zero (estimativa-base de −0,044; em estudos log-log, elasticidade média de +0,025, coerente com uma elasticidade de substituição nativos/imigrantes em torno de 20)[242]. O verdadeiro impacto é distributivo: +1 ponto percentual na parcela de trabalhadores estrangeiros reduz em −0,38% o salário relativo dos menos qualificados frente aos qualificados, mas eleva o salário médio em +0,14% por complementaridade produtiva[245]. Sob forte rigidez salarial, o ajuste recai mais sobre o emprego nativo[247], e influxos súbitos de refugiados exibem taxas iniciais de emprego mais baixas, gerando pressão fiscal concentrada nos primeiros anos[236].

No mercado imobiliário, o efeito é uma ordem de grandeza maior que no mercado de trabalho: Albert Saiz (2007, 2010) estimou que um influxo migratório equivalente a +1% da população metropolitana eleva aluguéis e valores de imóveis em cerca de +1%[13]. Essa pressão multiplica-se pela inelasticidade da oferta habitacional, determinada conjuntamente por barreiras geográficas (relevo íngreme, água) e rigidez regulatória de zoneamento — variando de elasticidades abaixo de 1 (0,66 em São Francisco) até acima de 3 em metrópoles interiores expansíveis[250].

No discurso político, David Card, Christian Dustmann & Ian Preston (2012) observaram que a rejeição à imigração é explicada muito mais por preocupações com amenidades composicionais e identidade cultural do que por perdas salariais ou tributárias individuais[251]. A dinâmica temporal dessa reação combina dois resultados centrais: pela hipótese de Politicized Places (Daniel Hopkins, 2010), a oposição local não nasce do estoque estável de estrangeiros, mas da velocidade de mudança local amplificada pela saliência midiática nacional[12]; e a comparação entre exposição transitória (ilhas gregas, Hangartner et al., 2019, que disparou votos na extrema-direita) e contato cotidiano sustentado (municípios austríacos que integraram refugiados, Steinmayr, 2021) demonstra que o contato prolongado e bem gerido reduziu o voto na extrema-direita em −3,45 a −4,0 pontos percentuais[254].

### Variáveis Simuláveis e Equações do Subsistema 4 (Migração e Urbanização)

| Variável (ID) | Escala / Unidade | Benchmarks Empíricos | Regra de Transição Sugerida | Gatilhos de Eventos |
| --- | --- | --- | --- | --- |
| URB_RATE | 10%–95% | Mundo 57,8% (2025), África 43%, Ásia 55%, Economias avançadas 80–90% (Am. Norte proj. 89% em 2050)[74] | Converge via diferencial Harris–Todaro + MECH_AGRI + RES_RENT (cidades de consumo) + IND_CAP (cidades de produção)[41] | ΔUrb > 1,5%/ano sem IND_CAP: Colapso de Transporte/Saneamento |
| SLUM_SHARE | 0%–80% (% pop. urbana) | Global 24,9% (2024), África Subsaariana 53,6% (2022), ALC ~25%, Suíça 0%[222] | Sobe com ΔUrb + Cresc. Vegetativo Urbano + RES_RENT; cai com IND_CAP, IMPART e política habitacional urbana[15] | >35%: Explosão de Informalidade e Controle Territorial Paralelo[224] |
| NET_MIG_RATE | −3% a +3% da pop./ano | Receptores OCDE +0,2% a +1,0%; crises até ±2% | Emigração = CurvaClemens(PIBpc) × GapRenda × (1 + Diáspora^0,7); Imigração = (PIBpc/Ref)^0,76 × (1 − RestriçãoVisto)[227] | ImmRate > +1,0%/ano + Mídia Saliente: Crise Migratória Política[12] |
| BRAIN_DRAIN | 0–100 (perda líquida) | Perda líquida quando emigração qualificada >20% e EDU_TERT > 5%[238] | Líquido = perda de EDU_TERT emigrada menos efeito incentivo (+5% por duplicação de emigração qualificada)[238] | >50: Êxodo de Médicos e Engenheiros (reduz TFP e Saúde) |
| HOUS_PRESS (Pressão Imobiliária) | 0–100 | +1% pop. via imigração → ~+1% aluguéis (Saiz)[13] | ΔH = Inelast · (1,6·ΔUrb⁺ + 2,2·ImmRate⁺) − ReformaZoneamento; deprime TFR (LFT-3) e eleva insegurança[106] | >75: Crise Habitacional Jovem (queda de TFR + protestos urbanos)[261] |
| NATIVISM (Sentimento Anti-Imigrante) | 0–100 | Contato integrado reduz voto radical em 3,45–4,0 pp[255] | 18 + 30·ImmRate⁺·(1 + Net/100) − 0,45·ImmStock·(Integração) + 0,30·max(0, 65 − EVI) + 0,40·Desemp[12] | >65: Pressão por Fechamento de Fronteiras e Contágio Partidário[44] |

## 5. Mudança de Valores entre Gerações: Cultura, Coortes e Informação

A cultura política de um país não é imutável nem instantaneamente moldável por decretos. Com base em mais de quatro décadas do World Values Survey (WVS, Ondas 1–7, abrangendo mais de 90% da população mundial), Ronald Inglehart e Christian Welzel mostraram que cerca de 70% da variação cultural entre países condensa-se em dois eixos ortogonais (44% no primeiro eixo e 26% no segundo)[263]. O eixo Tradicional vs. Secular-Racional (SEC_VAL, 0–100) contrapõe religiosidade, deferência à autoridade, laços familiares rígidos, orgulho nacionalista e rejeição ao divórcio e aborto frente à racionalidade burocrática e secularização; o maior deslocamento nesse eixo acompanha a passagem de sociedades agrárias para industriais (correlação r = 0,65 com a participação industrial na economia), impulsionado pela ampliação da segurança existencial[263]. O eixo Sobrevivência vs. Autoexpressão / Emancipativos (EVI, 0–100) contrapõe prioridade à segurança física/econômica, etnocentrismo e baixa confiança frente à tolerância a minorias, igualdade de gênero, proteção ambiental e demanda por participação política (o Emancipative Values Index de Welzel varia originalmente de 0 a 1, indo de 0,22 no Iraque a 0,75 na Suécia[267]); seu maior salto ocorre na transição de sociedades industriais para economias de serviços e do conhecimento (forte correlação empírica de 0,73 na síntese do mapa cultural), impulsionado pela expansão da agência individual[263].

### Socialização por Coortes, Path Dependence e o Limite Autocrático

Para simular a cultura sem saltos irrealistas de um turno para o outro, o motor deve armazenar vetores de valores por coorte etária (SEC_C[0..4] e EVI_C[0..4]), governados por duas hipóteses centrais de Inglehart (1971/1977)[18]. Pela Hipótese da Escassez, as prioridades de cada geração refletem o que é escasso em seu ambiente: ordem e subsistência sob insegurança material ou crime; autonomia e autoexpressão sob prosperidade estável[269]. Pela Hipótese da Socialização (Anos Impressionáveis, 15–25 anos), os valores básicos cristalizam-se na adolescência tardia e início da vida adulta e alteram-se muito pouco depois[269]. Contrariando o senso comum, o envelhecimento em si não torna as coortes mais materialistas[269]: a cultura nacional muda predominantemente por substituição demográfica de gerações — ritmo estimado por Abramson & Inglehart em pouco mais de +1 ponto por ano no índice pós-materialista da Europa Ocidental[18].

Três forças moderadoras evitam que o modelo cultural produza uma marcha linear inevitável rumo à democracia liberal. A primeira são os efeitos de período e a transmissão familiar: crises existenciais profundas (colapsos econômicos, guerras ou desintegração estatal) empurram todas as coortes de volta a valores de sobrevivência e tradicionais — como documentado no retorno da Rússia pós-soviética a maior religiosidade e tradicionalismo[272] —, enquanto o aprendizado parental desacelera a divergência entre pais e filhos[275]. A segunda são as Âncoras Culturais Históricas (Path Dependence, Inglehart & Baker, 2000): zonas culturais (Protestante, Católica, Ortodoxa/Ex-Comunista, Confuciana, Islâmica, Latino-Americana, Anglófona) deixam marcas persistentes mesmo sob rendas semelhantes — explicando por que os EUA são mais tradicionais que a Europa Ocidental, por que países ex-comunistas combinam alto secularismo com baixos valores de autoexpressão e por que petroestados rentistas retêm valores tradicionais apesar do alto PIB per capita[263]. A terceira força emerge do debate entre Welzel (2013/2021) e Foa, Mounk & Klassen (2022): embora valores emancipativos se correlacionem fortemente com democracias consolidadas e mobilização pacífica[278], a reanálise longitudinal de Foa et al. em dados do WVS (1995–2020) mostrou que o crescimento real do EVI ocorreu quase inteiramente em países já democráticos, permanecendo estagnado (0,35 para 0,36) em regimes não-livres, com poder preditivo próximo de zero (R² = 0,01) para transições democráticas entre 2013 e 2020[10]. No jogo, isso traduz-se em uma regra limpa: censura estatal e controle educacional em autocracias atenuam ou congelam a conversão de renda em valores emancipativos.

[Figura doc3/image26: Coortes de valores: entrada, inércia por idade e choques de período]

### Acesso à Informação: Mídia de Massa vs. Paradoxo Digital

O acesso à informação acelera transformações culturais que, pela renda isolada, levariam décadas a mais. Em experimento natural no Brasil, La Ferrara, Chong & Duryea (2012, AEJ: Applied Economics) estimaram que a expansão da Rede Globo — cujas telenovelas retratavam famílias urbanas pequenas (62,2% das protagonistas femininas sem filhos e 20,7% com apenas um) — respondeu por cerca de 7% da redução na probabilidade de ter filhos entre 1980 e 1991, com impacto mais acentuado entre mulheres de menor status socioeconômico e de 25 a 44 anos, além de elevar taxas de divórcio[280].

Já a banda larga móvel e as redes sociais — cuja penetração global saltou de 4 para 75 assinaturas por 100 habitantes entre 2007 e 2020 segundo a UIT[283] — exercem papel ambivalente no simulador[283]. De um lado, a conectividade informacional correlaciona-se positivamente com valores emancipativos (r = 0,13 a 0,30[285]), acelera a adoção de normas de abertura entre grupos moderados e reduz custos de coordenação para expor corrupção e organizar protestos[158]. De outro, plataformas digitais estruturalmente abertas tendem a concentrar enquadramentos emocionais polarizados, disseminar desinformação e canalizar o descontentamento contra governos corruptos quase exclusivamente para lideranças populistas[157].

### Variáveis Simuláveis e Equações do Subsistema 5 (Cultura e Informação)

| Variável (ID) | Escala / Unidade | Benchmarks Empíricos | Regra de Transição Sugerida | Gatilhos de Eventos |
| --- | --- | --- | --- | --- |
| SEC_C[0..4] (Tradicional → Secular) | 0–100 por coorte | Agrários/Islâmicos 10–30, Am. Latina/EUA 35–55, Europa Prot./Confuc. 70–90[263] | Alvo jovem: 0,45·SegExist + 0,25·EDU_F + 0,30·AnchorSec; coorte 15–24 absorve 15%/ano; coortes 25+ absorvem 1,5%/ano de período + fluxo etário[18] | SEC_MEAN > 60: Debate de Secularização (divórcio, aborto, ensino laico)[263] |
| EVI_C[0..4] (Sobrevivência → Autoexpressão) | 0–100 (100 × EVI) | Baixo 0–33 (Iraque 22), Médio 34–66, Alto 67–100 (Suécia 75)[267] | Alvo jovem: (0,40·SegExist + 0,25·EDU_TERT + 0,15·Net) × (1 − 0,5·Censura) + 0,20·AnchorEVI[106] | EVI > 55 em Autocracia: Movimentos Pró-Democracia e Direitos Civis[278] |
| VAL_GAP (Fosso Geracional) | −30 a +40 (EVI₁ − EVI₄) | Estáveis <10, Transição rápida 15–30[45] | Diferença entre coorte 15–24 e 65+; alimenta CULT_BACKLASH multiplicado por MED_VOTER_AGE[45] | >20 + MED_VOTER_AGE > 45: Guerra Cultural e Backlash Eleitoral[44] |
| MEDIA_DIG (Banda Larga / Redes) | 0–100 (% cobertura) | Assinaturas móveis globais: 4% (2007) → 75% (2020); OCDE >90%[283] | Cresce logisticamente com PIB/cap e infraestrutura; interage com (100 − IMPART) para corroer aprovação e ampliar voto populista[156] | >50 + IMPART < 45 + Censura Tradicional: Escândalo Viral / Primavera Digital[158] |
| CENSURA (Controle Informacional) | 0–100 | Democracias liberais <15, Autocracias fechadas 75–95[287] | Variável de política do jogador; neutraliza efeito de 3G sobre exposição de corrupção e freia alta de EVI, mas amplia falsificação de preferências[7] | >70 + PSI > 60: Risco de Colapso em Cascata Imprevisível[7] |

## 6. Geração Procedural de Países, Matriz de Acoplamento e Motor de Eventos

Para gerar nações procedurais coerentes sem combinações inverossímeis (como PIB per capita de US$ 50 mil acompanhado de TFR 6,0 e 80% de favelas), o gerador deve sortear inicialmente um Arquétipo Estrutural (ou interpolar pesos entre os quatro perfis abaixo) e aplicar variações aleatórias limitadas que preservem as correlações empíricas de renda, estrutura etária, âncoras culturais e clivagens.

### Validação de 50 Anos dos Quatro Arquétipos Procedurais

Os parâmetros de partida e os resultados de 50 anos da tabela abaixo provêm de uma simulação de validação do motor acoplado completo (equações dos Subsistemas 1 a 5 executadas simultaneamente sem intervenções do jogador)[106]. Esses dados sintéticos servem como linha de base para calibrar o equilíbrio do jogo.

| Arquétipo Procedural | Semente Inicial (T=0) | Trajetória T=0 → T=50 (Sem Intervenção) | Desafio Central para o Jogador |
| --- | --- | --- | --- |
| 1. Industrialização Tardia (emergente em transição) | Pop 60,0M, TFR 2,4, e₀ 67,6, PIB/cap $9.500, Urb 58%, Favelas 24%, Gini 42, Impart 55, TrustGen 26, EVI 36,2, Dívida 50% | Pop 68,3M, TFR 1,9, e₀ 74,2, PIB/cap $22.950, Favelas 13,4%, Crime 32→3, TrustGen 47,6, EVI 58,3, Dívida 155,8%, Risco Instab. 2,6% | Colher o dividendo demográfico para enriquecer antes de envelhecer e reformar a previdência antes que a dívida escale após o Ano 35. |
| 2. Pós-Industrial Envelhecida (madura super-envelhecida) | Pop 50,0M, TFR 1,3, e₀ 81,2, OADR 35,9%, MedVoter 52,3, PIB/cap $52.000, Impart 82, TrustGen 58, EVI 64,7, Dívida 95% | Pop 38,7M (−22,6%), TFR 0,8 (LFT), OADR 58,7%, MedVoter 56,5, PIB/cap $75.206 (automação), TrustGen 68,9, Dívida 210% (teto), Risco Instab. 1,0% | Equilibrar bloqueio gerontocrático, escassez de mão de obra, imigração (com risco de nativismo e aluguéis) e insolvência fiscal. |
| 3. Estado Rentista Desigual (commodities e cidades de consumo) | Pop 35,0M, TFR 2,8, PIB/cap $16.000, Renda Extrat. 28%, Urb 76%, Favelas 36%, Gini 53, HI 62, Impart 32, TrustGen 12, Crime 62, PopVote 47,5% | Pop 41,5M, e₀ 60,1 (queda de 63,9), PIB/cap $9.795, Favelas 57,9%, TrustGen 5,0, TrustInst 6,0, Crime 66, PSI 82,0, Risco Instab. 81,0% | Quebrar a Armadilha Social de Rothstein e a espiral populista via pacote Big Bang antes que a deterioração fiscal dispare ruptura do regime. |
| 4. Agrária Multiétnica Frágil (transição inicial e alta clivagem) | Pop 45,0M, TFR 4,9, e₀ 56,4, YB 33,9%, PIB/cap $2.200, EduF 28, Urb 34%, Favelas 55%, RQ 82, HI 74, CC 22, Impart 24, TrustGen 15 | Pop 117,3M (2,6x), TFR 3,9, YB 30,3%, PIB/cap $2.235 (estagnação), TrustInst 8,4, PSI 54,8, Risco Instab. 76,6% | Acelerar educação feminina e saúde infantil para abrir o dividendo demográfico enquanto negocia inclusão horizontal entre grupos (HI↓, CC↑). |

[Figura doc3/image25: Trajetórias emergentes de 50 anos para quatro arquétipos procedurais]

Observa-se que o mesmo conjunto de equações gera quatro arcos narrativos distintos sem roteiros artificiais. Enquanto o país Pós-Industrial mantém paz civil e prosperidade por trabalhador via automação — mas afunda na armadilha de baixa fecundidade e no endividamento previdenciário —, o Estado Rentista e a nação Agrária Multiétnica cruzam o limiar de instabilidade sistêmica (77–81%) por rotas estruturais opostas: o primeiro pela erosão institucional sob populismo e cidades de consumo, o segundo pela combinação de explosão demográfica sem emprego, polarização étnica bipolar e desigualdades horizontais.

### Matriz de Acoplamento Inter-Sistemas (Mapa de Dependências Operacional)

A matriz a seguir consolida a direção, a magnitude qualitativa e as defasagens de cada dependência cruzada para implementação direta no código de atualização anual:

| Variável de Origem (↑) | Demografia (TFR / OADR) | Migração e Moradia (URB / HOUS) | Capital Social (TRUST / CRIME) | Estratificação (GINI / EMP) | Cultura (SEC / EVI) | Política (POP_VOTE / INSTAB) |
| --- | --- | --- | --- | --- | --- | --- |
| EDU_F (Educação Feminina) | TFR −−− (forte, 5–15a); e₀ ++[67] | FLFP em U; URB +[70] | CRIME − (violência doméstica/juvenil)[199] | MOBILITY ++[122] | SEC ++ (10–20a)[289] | Modera extremismo no longo prazo |
| EDU_TERT (Ensino Superior) | TFR −−; mitiga OADR via automação[9] | BRAIN_DRAIN ++ se PIB baixo[237] | TRUST_GEN + (se absorvido)[188] | EMP +++ se indústria/serviços estagnados[26] | EVI +++ (15–25a)[271] | Amplia clivagem educacional; PSI ↑ sem emprego[25] |
| GINI / HI (Desigualdade) | Retarda queda de TFR em pobres[290] | Segregação urbana e SLUMS +[291] | TRUST_GEN −−−; CRIME +++ (+2–8%/pt); Saúde −−[35] | MOBILITY −−− (Grande Gatsby)[122] | EVI − (menor seg. existencial)[263] | MMP ++; INSTAB +++ se HI × Exclusão[134] |
| IMPART (Imparcialidade / QoG) | e₀ ++ (saúde eficaz) | Reduz SLUMS e informalidade[15] | TRUST_INST +++; TRUST_GEN ++; SHADOW −−−[179] | GINI −− (políticas universais)[35] | Consolida confiança cívica | POP_VOTE −−; inverte efeito do 3G para positivo[158] |
| RES_RENT (Renda Extrativa) | Sustenta TFR moderada/alta | URB ++ (Cidades de Consumo); SLUMS ++[219] | IMPART −− (rentismo); SHADOW + | GINI ++; captura de elites[181] | Freia EVI (riqueza sem agência)[263] | Risco de volatilidade fiscal e populismo |
| IMM_RATE (Influxo Migratório) | Rejuvenesce força de trabalho (OADR −)[51] | HOUS_PRESS +++ (+1% aluguel/+1% pop.)[13] | Efeito neutro/misto; contato integrado +[255] | Salário médio +0,14%; relativo baixo-skill −0,38%[246] | Diversifica normas urbanas | NATIVISM +++ se súbito × mídia; − se integrado[12] |
| MEDIA_DIG (3G/4G/Redes) | Acelera difusão de família menor[280] | Facilita "rotas digitais" migratórias[293] | Expõe corrupção real → TRUST_INST −− (se IMPART baixa)[158] | Amplifica percepção de privação relativa[125] | EVI + (em sociedades abertas)[285] | POP_VOTE +6,7 a +8,6 pp (se sem censura e corrupção alta); AFF_POL + via sorting[146] |
| Choque Recessivo (ΔPIB < 0) | Adiamento de nascimentos (TFR − curto prazo) | Freia êxodo; eleva emigração de push | Histerese: TRUST_GEN −5 pts/−10% PIB; CRIME +[6] | Desemprego e MMP +++[135] | Desloca jovens à direita / menor altruísmo (persistente)[205] | POP_VOTE +2 a +4 pp por +1 pp desemprego[39] |

### Catálogo de Eventos Procedurais Orientados por Limiares

Para conectar os números à narrativa baseada em eventos, as crises não devem surgir por sorteio cego, mas disparar com probabilidade crescente quando combinações estruturais ultrapassam limiares empiricamente motivados:

| Evento Narrativo | Condição de Disparo (Limiar) | Efeito Imediato (Sem Ação) | Dilema Estratégico para o Jogador |
| --- | --- | --- | --- |
| Inverno Demográfico e Alerta de Reposição | TFR < 1,35 por ≥5 anos e OADR > 32%[20] | IDEAL_FAM cai (LFT-2); déficit previdenciário acelera; MED_VOTER_AGE aproxima-se de 50[20] | Subsidiar creches e liberar zoneamento habitacional (caro hoje, retorno em 10 anos) vs. abrir imigração qualificada (alívio rápido, risco de NATIVISM) vs. fomentar automação[9]. |
| Motim dos Diplomados (Superprodução de Elites) | EMP > 65 e YOUTH_BULGE > 20% (graduados em subemprego)[25] | AFF_POL +8; movimento radical liderado por contra-elites; salto no PSI[27] | Expandir empregos públicos (alivia EMP, mas infla DEBT_GDP e corrói IMPART) vs. reformas pró-inovação (lento) vs. repressão (eleva falsificação de preferências)[7]. |
| Escândalo Viral na Era 3G/4G | MEDIA_DIG > 55, IMPART < 45 e CENSURA < 50[157] | TRUST_INST −12 a −18; POP_VOTE +7 pp; erosão abrupta da base governista[39] | Abrir investigação independente e pacote Big Bang anticorrupção (risco de rachar a coalizão) vs. censurar redes (estanca queda imediata, mas acumula risco de cascata oculta)[7]. |
| Crise das Metrópoles de Consumo | SLUM_SHARE > 40%, HOUS_PRESS > 70 e ΔUrb > 1,2%/ano[15] | CRIME_IDX +10 (com forte inércia); SHADOW_ECON +6 pp; queda de e₀ urbano[16] | Investir em infraestrutura e produtividade rural (quebra o Paradoxo de Todaro) + ampliar oferta fundiária urbana vs. remoções forçadas (explode MMP e violência)[43]. |
| Choque de Lugares Politizados (Politicized Places) | IMM_RATE > +0,9%/ano (ou onda de refugiados) + HOUS_PRESS > 65[12] | Aluguéis urbanos sobem; NATIVISM +15; avanço populista de direita[13] | Financiar dispersão municipal estruturada com integração laboral (contato sustentado reduz voto radical em 3,45–4,0 pp) vs. fechar fronteiras (acalma NATIVISM, agrava OADR)[254]. |
| Bloqueio Gerontocrático da Previdência | MED_VOTER_AGE > 50 e DEBT_GDP > 110%[34] | Reforma paramétrica sofre veto eleitoral/parlamentar; corte forçado em educação e P&D[34] | Pactuar indexação gradual da idade mínima à expectativa de vida (modelo dinamarquês/holandês) vs. elevar tributos sobre jovens (agrava LFT-3 e Brain Drain)[20]. |
| Cascata Revolucionária (Granovetter–Kuran) | INSTAB_RISK > 60% ou (CENSURA > 70 e PSI > 65) + gatilho de preço/violência[4] | Ruptura súbita do conformismo público; adesão em massa; risco de queda do regime ou guerra civil (duração proporcional a RQ)[7] | Conceder abertura política e partilha horizontal (HI↓) vs. repressão militar severa (contém se a elite permanecer unida, ou fratura as forças de segurança sob EMP extremo)[27]. |

### Diretrizes Finais de Implementação

Para manter o motor numericamente estável e estrategicamente legível em partidas de 50 a 100 turnos anuais, recomenda-se seguir três práticas de engenharia:

- Separar "Estado Verdadeiro" de "Estado Observado": Sob alta CENSURA ou baixa IMPART, aplique ruído de falsificação de preferências nos relatórios exibidos ao jogador (por exemplo, aprovação oficial artificialmente alta enquanto PSI e insatisfação privada crescem nos bastidores), reproduzindo surpresas revolucionárias fundamentadas na teoria de Timur Kuran[7].

- Garantir Amortecimento Assintótico e Clamping Suave: Empregue curvas sigmoides nos pontos de inflexão (INSTAB_RISK, efeito de 3G, transição LFT) e um fator de convergência tecnológica que modere o crescimento da produtividade conforme GDP_PC se aproxima da fronteira das economias avançadas, impedindo crescimentos exponenciais irreais em cinco décadas[106].

- Sinalizar Defasagens na Narrativa Textual: Como reformas em educação feminina, imparcialidade judicial ou habitação levam de 10 a 25 anos para atravessar as coortes e vencer a histerese, o jogo deve emitir sinais precoces de progresso ou sabotagem (por exemplo, recordes de matrícula secundária feminina antecipando o bônus da próxima década, ou captura de agências anticorrupção isoladas por redes clientelistas), recompensando o pensamento sistêmico de longo prazo.

#### Referências citadas

- World Population Prospects 2024: Methodology of the United, [https://population.un.org/wpp/assets/Files/WPP2024_Methodology-Report_Final.pdf](https://population.un.org/wpp/assets/Files/WPP2024_Methodology-Report_Final.pdf)

- System Dynamics: Systemic Feedback Modeling for Policy Analysis, [https://www.eolss.net/sample-chapters/c15/e6-63.pdf](https://www.eolss.net/sample-chapters/c15/e6-63.pdf)

- System Dynamics Feedback-Loop Models - Umbrex, [https://umbrex.com/resources/frameworks/organization-frameworks/system-dynamics-feedback-loop-models/](https://umbrex.com/resources/frameworks/organization-frameworks/system-dynamics-feedback-loop-models/)

- Threshold Models of Collective Behavior - Mark Granovetter, [http://snap.stanford.edu/class/cs224w-readings/granovetter78threshold.pdf](http://snap.stanford.edu/class/cs224w-readings/granovetter78threshold.pdf)

- Nonlinear dynamics of delay systems: an overview - PMC, [https://pmc.ncbi.nlm.nih.gov/articles/PMC6661329/](https://pmc.ncbi.nlm.nih.gov/articles/PMC6661329/)

- Effect of Income on Trust: Evidence from the 2009 Economic Crisis, [https://ideas.repec.org/a/oup/econjl/v129y2019i619p1082-1118..html](https://ideas.repec.org/a/oup/econjl/v129y2019i619p1082-1118..html)

- Preference Falsification | Primer - Creative Foresight, [https://www.creativeforesight.io/primer/concepts/preference-falsification](https://www.creativeforesight.io/primer/concepts/preference-falsification)

- Political polarization and the impact of internet and social media use, [https://www.econstor.eu/bitstream/10419/326791/1/wp2021-032.pdf](https://www.econstor.eu/bitstream/10419/326791/1/wp2021-032.pdf)

- NBER WORKING PAPER SERIES BABY BUSTS AND GROWTH, [https://www.nber.org/system/files/working_papers/w35401/w35401.pdf](https://www.nber.org/system/files/working_papers/w35401/w35401.pdf)

- (PDF) Why the Future Cannot Be Predicted - ResearchGate, [https://www.researchgate.net/publication/357872283_Why_the_Future_Cannot_Be_Predicted](https://www.researchgate.net/publication/357872283_Why_the_Future_Cannot_Be_Predicted)

- CROSS-COUNTRY TRENDS IN AFFECTIVE POLARIZATION, [https://polpsy.ca/wp-content/uploads/2024/05/X-country-polariz-trends-3.pdf](https://polpsy.ca/wp-content/uploads/2024/05/X-country-polariz-trends-3.pdf)

- Politicized Places: Explaining Where and When Immigrants Provoke, [https://www.cambridge.org/core/journals/american-political-science-review/article/politicized-places-explaining-where-and-when-immigrants-provoke-local-opposition/2E1DEBDEA57191252E61B41084AFA348](https://www.cambridge.org/core/journals/american-political-science-review/article/politicized-places-explaining-where-and-when-immigrants-provoke-local-opposition/2E1DEBDEA57191252E61B41084AFA348)

- Immigration and Housing Rents in American Cities, [https://docs.iza.org/dp2189.pdf](https://docs.iza.org/dp2189.pdf)

- How democratic responsiveness facilitates responsible government, [https://www.researchgate.net/publication/324089832_Responsiveness_support_and_responsibility_How_democratic_responsiveness_facilitates_responsible_government](https://www.researchgate.net/publication/324089832_Responsiveness_support_and_responsibility_How_democratic_responsiveness_facilitates_responsible_government)

- World Bank Document, [https://openknowledge.worldbank.org/bitstreams/ca61d47f-6de3-54a1-b10d-731de58c2558/download](https://openknowledge.worldbank.org/bitstreams/ca61d47f-6de3-54a1-b10d-731de58c2558/download)

- Various theories predict different determinants of cross-national, [https://econwpa.ub.uni-muenchen.de/econ-wp/le/papers/0312/0312002.pdf](https://econwpa.ub.uni-muenchen.de/econ-wp/le/papers/0312/0312002.pdf)

- Populist Leaders and the Economy - American Economic Association, [https://www.aeaweb.org/articles?id=10.1257/aer.20202045](https://www.aeaweb.org/articles?id=10.1257/aer.20202045)

- The Shift toward Postmaterialist Values, 1970-1994, [http://www.harryganzeboom.nl/Teaching/SocPart/Readings/Inglehart%20-%201997%20-%20Chapter%205.pdf](http://www.harryganzeboom.nl/Teaching/SocPart/Readings/Inglehart%20-%201997%20-%20Chapter%205.pdf)

- The Slave Trade and the Origins of Mistrust in Africa, [https://www.aeaweb.org/articles?id=10.1257/aer.101.7.3221](https://www.aeaweb.org/articles?id=10.1257/aer.101.7.3221)

- The Low Fertility Trap Hypothesis - IIASA PURE, [https://pure.iiasa.ac.at/id/eprint/7910/1/The%20low%20fertility%20trap%20hypothesis%20Forces%20that%20may%20lead%20to%20further%20postponement%20and%20fewer%20births%20in%20Europe.pdf](https://pure.iiasa.ac.at/id/eprint/7910/1/The%20low%20fertility%20trap%20hypothesis%20Forces%20that%20may%20lead%20to%20further%20postponement%20and%20fewer%20births%20in%20Europe.pdf)

- The Worldwide Governance Indicators: - World Bank, [https://www.worldbank.org/content/dam/sites/govindicators/doc/The%20Worldwide%20Governance%20Indicators%202026%20Methodology.pdf](https://www.worldbank.org/content/dam/sites/govindicators/doc/The%20Worldwide%20Governance%20Indicators%202026%20Methodology.pdf)

- The Worldwide Governance Indicators 2025 Methodology Revision, [https://www.worldbank.org/content/dam/sites/govindicators/doc/The%20Worldwide%20Governance%20Indicators%202025%20Methodology%20Revision.pdf](https://www.worldbank.org/content/dam/sites/govindicators/doc/The%20Worldwide%20Governance%20Indicators%202025%20Methodology%20Revision.pdf)

- The Demographic Dividend - RAND, [https://www.rand.org/content/dam/rand/pubs/monograph_reports/2007/MR1274.pdf](https://www.rand.org/content/dam/rand/pubs/monograph_reports/2007/MR1274.pdf)

- Youth Bulges and Political Violence | PDF | Rebellions - Scribd, [https://www.scribd.com/document/806029057/4-Urdal-Henrik-2006-A-Clash-of-Generations-Youth-Bulges-and-Political](https://www.scribd.com/document/806029057/4-Urdal-Henrik-2006-A-Clash-of-Generations-Youth-Bulges-and-Political)

- Age structure and political violence: a re-assessment of the “youth, [https://www.researchgate.net/publication/328012045_Age_structure_and_political_violence_a_re-assessment_of_the_youth_bulge_hypothesis](https://www.researchgate.net/publication/328012045_Age_structure_and_political_violence_a_re-assessment_of_the_youth_bulge_hypothesis)

- Dynamics of political instability in the United States, 1780-2010, [https://cooperative-individualism.org/turchin-peter_dynamics-of-political-instability-in-the-u-s-2012-jul.pdf](https://cooperative-individualism.org/turchin-peter_dynamics-of-political-instability-in-the-u-s-2012-jul.pdf)

- Peter Turchin: Cliodynamics and the Search for the Mathematical, [https://medium.com/@hfwnbq/peter-turchin-cliodynamics-and-the-search-for-the-mathematical-laws-of-history-f3ba4a086d59](https://medium.com/@hfwnbq/peter-turchin-cliodynamics-and-the-search-for-the-mathematical-laws-of-history-f3ba4a086d59)

- On the Impact of Demographic Change on Growth, Savings, and, [https://openknowledge.worldbank.org/bitstreams/68623d1a-e740-53e0-8808-997adf13850d/download](https://openknowledge.worldbank.org/bitstreams/68623d1a-e740-53e0-8808-997adf13850d/download)

- The Effect of Fertility Reduction on Economic Growth - http, [https://catalogue.safaids.net/sites/default/files/publications/Effect%20of%20fertility%20Reduction.pdf](https://catalogue.safaids.net/sites/default/files/publications/Effect%20of%20fertility%20Reduction.pdf)

- Global Demographic Change: Dimensions and Economic Significance, [https://www.kansascityfed.org/documents/3386/PDF-BloomCanning2004.pdf](https://www.kansascityfed.org/documents/3386/PDF-BloomCanning2004.pdf)

- An economic shock is coming. Boosting women's ... - Atlantic Council, [https://www.atlanticcouncil.org/in-depth-research-reports/report/an-economic-shock-is-coming-boosting-womens-economic-opportunity-may-be-the-key-to-overcoming-it/](https://www.atlanticcouncil.org/in-depth-research-reports/report/an-economic-shock-is-coming-boosting-womens-economic-opportunity-may-be-the-key-to-overcoming-it/)

- The End of 'Lowest-Low' Fertility?, [https://www.demogr.mpg.de/papers/working/wp-2009-029.pdf](https://www.demogr.mpg.de/papers/working/wp-2009-029.pdf)

- World Population Prospects 2024 - the United Nations, [https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/undesa_pd_2024_wpp_2024_advance_unedited_0.pdf](https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/undesa_pd_2024_wpp_2024_advance_unedited_0.pdf)

- Pensions and the Path to Gerontocracy in Germany, [https://www.hanswernersinn.de/sites/default/files/2002_EJPE19_Pensions_Gerontocracy_Germany.pdf](https://www.hanswernersinn.de/sites/default/files/2002_EJPE19_Pensions_Gerontocracy_Germany.pdf)

- for All: Equality, Corruption and Social Trust, [https://www.gu.se/sites/default/files/2020-05/2006_4_Rothstein_Uslaner.pdf](https://www.gu.se/sites/default/files/2020-05/2006_4_Rothstein_Uslaner.pdf)

- The Shadow Economy and Work in the Shadow: What Do We (Not, [https://docs.iza.org/dp6423.pdf](https://docs.iza.org/dp6423.pdf)

- [https://www.gu.se/sites/default/files/2020-05/2007_3_Rothstein.pdf](https://www.gu.se/sites/default/files/2020-05/2007_3_Rothstein.pdf)

- (PDF) Anti-corruption: The indirect 'big bang' approach, [https://www.researchgate.net/publication/233058668_Anti-corruption_The_indirect_'big_bang'_approach](https://www.researchgate.net/publication/233058668_Anti-corruption_The_indirect_'big_bang'_approach)

- The European Trust Crisis and the Rise of Populism, [https://www.brookings.edu/wp-content/uploads/2018/02/algantextfa17bpea.pdf](https://www.brookings.edu/wp-content/uploads/2018/02/algantextfa17bpea.pdf)

- Populists in Power: Economic and Political Consequences - ifo Institut, [https://www.ifo.de/DocDL/econpol-forum-2024-2-funke-schularick-trebesch-populism.pdf](https://www.ifo.de/DocDL/econpol-forum-2024-2-funke-schularick-trebesch-populism.pdf)

- Harris–Todaro model - Wikipedia, [https://en.wikipedia.org/wiki/Harris%E2%80%93Todaro_model](https://en.wikipedia.org/wiki/Harris%E2%80%93Todaro_model)

- Harris Todaro model of rural migration - Bolpur College, [https://bolpurcollege.edu.in/uploads/1706092556_ECONOMICSSemIVCC-10Harris-Todaromodelofruralmigration.pdf](https://bolpurcollege.edu.in/uploads/1706092556_ECONOMICSSemIVCC-10Harris-Todaromodelofruralmigration.pdf)

- (PDF) The Harris–Todaro Migration Model and Introduction of the, [https://www.researchgate.net/publication/302507355_The_Harris-Todaro_Migration_Model_and_Introduction_of_the_Informal_Sector](https://www.researchgate.net/publication/302507355_The_Harris-Todaro_Migration_Model_and_Introduction_of_the_Informal_Sector)

- Cultural Backlash - the United Nations, [https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2018/09/Norris_Inglehart_Cultural_Backlash_Overview_Chapter-1.pdf](https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2018/09/Norris_Inglehart_Cultural_Backlash_Overview_Chapter-1.pdf)

- (PDF) Cultural Backlash? How (Not) to Explain the Rise of, [https://www.researchgate.net/publication/354819705_Cultural_Backlash_How_Not_to_Explain_the_Rise_of_Authoritarian_Populism](https://www.researchgate.net/publication/354819705_Cultural_Backlash_How_Not_to_Explain_the_Rise_of_Authoritarian_Populism)

- The Demographic Dividend: A New Perspective on the Economic, [https://www.researchgate.net/publication/274214590_The_Demographic_Dividend_A_New_Perspective_on_the_Economic_Consequences_of_Population_Change](https://www.researchgate.net/publication/274214590_The_Demographic_Dividend_A_New_Perspective_on_the_Economic_Consequences_of_Population_Change)

- The macroeconomic and fiscal impact of population ageing, [https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op296~aaf209ffe5.en.pdf](https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op296~aaf209ffe5.en.pdf)

- Pensions at a Glance 2025 - OECD, [https://www.oecd.org/en/publications/pensions-at-a-glance-2025_e40274c1-en.html](https://www.oecd.org/en/publications/pensions-at-a-glance-2025_e40274c1-en.html)

- The Uncertain Lifetime and the Timing of Human Capital Investment, [https://uh.edu/econpapers/RePEc/hou/wpaper/2006-04.pdf](https://uh.edu/econpapers/RePEc/hou/wpaper/2006-04.pdf)

- Controversy and Consensus on the Demographic Transition, [https://tomvogl.github.io/vogl_consensus.pdf](https://tomvogl.github.io/vogl_consensus.pdf)

- World Population Prospects 2024: Summary of Results, [https://population.un.org/wpp/assets/Files/WPP2024_Summary-of-Results.pdf?utm_source=substack&utm_medium=email](https://population.un.org/wpp/assets/Files/WPP2024_Summary-of-Results.pdf?utm_source=substack&utm_medium=email)

- Life Expectancy by Country 2026: All 194 Ranked, [https://www.populationpyramids.org/life-expectancy-by-country](https://www.populationpyramids.org/life-expectancy-by-country)

- World Fertility 2024 - the United Nations, [https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/undesa_pd_2025_wfr_2024_final.pdf](https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/undesa_pd_2025_wfr_2024_final.pdf)

- bongaarts proximate determinants of fertility model - IJESSR, [https://ijessr.com/uploads2019/ijessr_02_115.pdf](https://ijessr.com/uploads2019/ijessr_02_115.pdf)

- The Proximate Determinants of Fertility, [https://wfs.dhsprogram.com/WFS-CS/ISI-WFS_CS-39_Casterline%20et%20al_1984_The%20Proximate%20Determinants%20of%20Fertility.pdf](https://wfs.dhsprogram.com/WFS-CS/ISI-WFS_CS-39_Casterline%20et%20al_1984_The%20Proximate%20Determinants%20of%20Fertility.pdf)

- Modeling the fertility impact of the proximate determinants, [https://www.demographic-research.org/volumes/vol33/19/33-19.pdf](https://www.demographic-research.org/volumes/vol33/19/33-19.pdf)

- Proximate Determinants, [https://grodri.github.io/demography/ProximateDeterminants.pdf](https://grodri.github.io/demography/ProximateDeterminants.pdf)

- Bongaarts framework for analyzing the proximate determinants of, [https://www.researchgate.net/figure/Bongaarts-framework-for-analyzing-the-proximate-determinants-of-fertility-Bongaarts_fig1_273575038](https://www.researchgate.net/figure/Bongaarts-framework-for-analyzing-the-proximate-determinants-of-fertility-Bongaarts_fig1_273575038)

- Mortality Reduction, Fertility Decline, and Population Growth, [https://documents1.worldbank.org/curated/en/861721468764975256/pdf/multi0page.pdf](https://documents1.worldbank.org/curated/en/861721468764975256/pdf/multi0page.pdf)

- Impact Of Infant And Child Mortality On Fertility In Kenya, [https://erepository.uonbi.ac.ke/bitstreams/06f76e8b-219a-4384-b01d-c8c1f965f657/download](https://erepository.uonbi.ac.ke/bitstreams/06f76e8b-219a-4384-b01d-c8c1f965f657/download)

- Child Mortality and Fertility Decline: Does the Barro-Becker Model, [https://faculty.wcas.northwestern.edu/mdo738/research/mortality.pdf](https://faculty.wcas.northwestern.edu/mdo738/research/mortality.pdf)

- How years of schooling affect fertility intentions by delaying age at, [https://www.tandfonline.com/doi/full/10.1080/14647273.2026.2741543](https://www.tandfonline.com/doi/full/10.1080/14647273.2026.2741543)

- Female education and its impact on fertility Updated - World of Labour, [https://wol.iza.org/articles/female-education-and-its-impact-on-fertility/long](https://wol.iza.org/articles/female-education-and-its-impact-on-fertility/long)

- the role of mortality in the demographic transition - INESAD, [https://www.inesad.edu.bo/bcde2011/Dc2011/56.pdf](https://www.inesad.edu.bo/bcde2011/Dc2011/56.pdf)

- (PDF) The effect of women's schooling on fertility - ResearchGate, [https://www.researchgate.net/publication/11133225_The_effect_of_women's_schooling_on_fertility](https://www.researchgate.net/publication/11133225_The_effect_of_women's_schooling_on_fertility)

- The Effect of Fertility Reduction on Economic Growth, [https://web.williams.edu/Economics/wp/AshrafWeilWilde_Fertility.pdf](https://web.williams.edu/Economics/wp/AshrafWeilWilde_Fertility.pdf)

- The Fertility Transition in Sub-Saharan Africa: The Role of Structural, [https://www.econstor.eu/bitstream/10419/272593/1/dp15966.pdf](https://www.econstor.eu/bitstream/10419/272593/1/dp15966.pdf)

- Women's access to school, educational attainment, and fertility - PMC, [https://pmc.ncbi.nlm.nih.gov/articles/PMC12734755/](https://pmc.ncbi.nlm.nih.gov/articles/PMC12734755/)

- The Causal Effects of Education on Age at Marriage and Marital, [https://neilcummins.com/ed_f.pdf](https://neilcummins.com/ed_f.pdf)

- The U-Shaped Female Labor Force Function in Economic Develop, [https://ideas.repec.org/p/nbr/nberwo/4707.html](https://ideas.repec.org/p/nbr/nberwo/4707.html)

- the-u-shaped-female-labor-force-function-in-economic ... - SciSpace, [https://scispace.com/pdf/the-u-shaped-female-labor-force-function-in-economic-2yzskeh29y.pdf](https://scispace.com/pdf/the-u-shaped-female-labor-force-function-in-economic-2yzskeh29y.pdf)

- What is the U-shaped curve in the labor force? - UBS, [https://www.ubs.com/global/en/our-firm/what-we-do/our-brand/nobel-perspectives/laureates/labor-economics/u-shaped-curve-women-workforce.html](https://www.ubs.com/global/en/our-firm/what-we-do/our-brand/nobel-perspectives/laureates/labor-economics/u-shaped-curve-women-workforce.html)

- View of Testing the U-shaped female labor participation rate, [https://revistas.usp.br/ecoa/en/article/view/202784/229242](https://revistas.usp.br/ecoa/en/article/view/202784/229242)

- marriage transition, fertility decline, and the changing economics of, [https://www.researchgate.net/publication/408519207_MARRIAGE_TRANSITION_FERTILITY_DECLINE_AND_THE_CHANGING_ECONOMICS_OF_FAMILY_FORMATION_AN_ADVANCED_ANALYSIS_OF_DEMOGRAPHIC_CHANGE_LABOUR_MARKETS_HUMAN_CAPITAL_POPULATION_SUSTAINABILITY_INTERGENERATIONAL](https://www.researchgate.net/publication/408519207_MARRIAGE_TRANSITION_FERTILITY_DECLINE_AND_THE_CHANGING_ECONOMICS_OF_FAMILY_FORMATION_AN_ADVANCED_ANALYSIS_OF_DEMOGRAPHIC_CHANGE_LABOUR_MARKETS_HUMAN_CAPITAL_POPULATION_SUSTAINABILITY_INTERGENERATIONAL)

- Urbanization, long-run growth, and the demographic transition, [https://www.researchgate.net/publication/349794532_Urbanization_long-run_growth_and_the_demographic_transition](https://www.researchgate.net/publication/349794532_Urbanization_long-run_growth_and_the_demographic_transition)

- The fertility transition in Sub-Saharan Africa: The role of structural, [https://www.econstor.eu/bitstream/10419/251969/1/1799522083.pdf](https://www.econstor.eu/bitstream/10419/251969/1/1799522083.pdf)

- Urbanization, long-run growth, and the demographic transition, [https://www.cambridge.org/core/journals/journal-of-demographic-economics/article/urbanization-longrun-growth-and-the-demographic-transition/927968BC7A659FE24D3D888A0C0B9F12](https://www.cambridge.org/core/journals/journal-of-demographic-economics/article/urbanization-longrun-growth-and-the-demographic-transition/927968BC7A659FE24D3D888A0C0B9F12)

- (PDF) The "Second Demographic Transition": A Conceptual Map for, [https://www.researchgate.net/publication/261939949_The_Second_Demographic_Transition_A_Conceptual_Map_for_the_Understanding_of_Late_Modern_Demographic_Developments_in_Fertility_and_Family_Formation](https://www.researchgate.net/publication/261939949_The_Second_Demographic_Transition_A_Conceptual_Map_for_the_Understanding_of_Late_Modern_Demographic_Developments_in_Fertility_and_Family_Formation)

- The diverse faces of the Second Demographic Transition in Europe, [https://www.demographic-research.org/volumes/vol19/8/19-8.pdf](https://www.demographic-research.org/volumes/vol19/8/19-8.pdf)

- The Low Fertility Trap Hypothesis. Forces that May Lead to Further, [https://www.researchgate.net/publication/227639306_The_Low_Fertility_Trap_Hypothesis_Forces_that_May_Lead_to_Further_Postponement_and_Fewer_Births_in_Europe](https://www.researchgate.net/publication/227639306_The_Low_Fertility_Trap_Hypothesis_Forces_that_May_Lead_to_Further_Postponement_and_Fewer_Births_in_Europe)

- Will Birth Rates Recover or Continue to Fall?, [https://www.ageing.ox.ac.uk/download/42](https://www.ageing.ox.ac.uk/download/42)

- Demographic Trends, Socio-Economic Impacts and Policy, [https://ec.europa.eu/employment_social/social_situation/docs/2006_mon_rep_demo.pdf](https://ec.europa.eu/employment_social/social_situation/docs/2006_mon_rep_demo.pdf)

- The Demographic Dividend and Economic Growth, [https://csu.gov.cz/docs/107508/49c37c2b-9ea0-3cd0-2761-b1afb45e3a1a/13005320q4_240-252.pdf?version=1.0](https://csu.gov.cz/docs/107508/49c37c2b-9ea0-3cd0-2761-b1afb45e3a1a/13005320q4_240-252.pdf?version=1.0)

- Estimating the growth effect of the demographic dividend, [https://www.cambridge.org/core/journals/macroeconomic-dynamics/article/estimating-the-growth-effect-of-the-demographic-dividend/87EDAC61182F396417D5138A16798696](https://www.cambridge.org/core/journals/macroeconomic-dynamics/article/estimating-the-growth-effect-of-the-demographic-dividend/87EDAC61182F396417D5138A16798696)

- Demographic Dividends in Historical Perspective, [https://ntaccounts.org/doc/repository/M2005a.pdf](https://ntaccounts.org/doc/repository/M2005a.pdf)

- Economic Growth and the Demographic Transition - NBER, [https://www.nber.org/system/files/working_papers/w8685/w8685.pdf](https://www.nber.org/system/files/working_papers/w8685/w8685.pdf)

- Migrant-based youth bulges and social conflict in urban sub, [https://www.demographic-research.org/volumes/vol42/3/42-3.pdf](https://www.demographic-research.org/volumes/vol42/3/42-3.pdf)

- Youth Bulges and Violence, [http://www.sneps.net/wp-content/uploads/2015/10/Pages-from-Goldstone-CMP3-2-urdal.pdf](http://www.sneps.net/wp-content/uploads/2015/10/Pages-from-Goldstone-CMP3-2-urdal.pdf)

- Youth Bulge: Constraining and Reshaping Transition to Liberal, [https://www.researchgate.net/publication/276831033_Youth_Bulge_Constraining_and_Reshaping_Transition_to_Liberal_Democracy_in_Afghanistan](https://www.researchgate.net/publication/276831033_Youth_Bulge_Constraining_and_Reshaping_Transition_to_Liberal_Democracy_in_Afghanistan)

- Structural pressures and political instability, [https://www.politicalsettlements.org/wp-content/uploads/2018/10/2018_ISS_Bello-Schuenemann-Moyer_structural-pressures-and-political-instability.pdf](https://www.politicalsettlements.org/wp-content/uploads/2018/10/2018_ISS_Bello-Schuenemann-Moyer_structural-pressures-and-political-instability.pdf)

- Political stability, corruption and an alternative youth bulge (15-24, [https://www.researchgate.net/figure/Political-stability-corruption-and-an-alternative-youth-bulge-15-24-years-of-age-total_tbl2_302967805](https://www.researchgate.net/figure/Political-stability-corruption-and-an-alternative-youth-bulge-15-24-years-of-age-total_tbl2_302967805)

- Corruption and Political Stability: Does the Youth Bulge Matter?, [https://www.ifo.de/DocDL/cesifo1_wp5890_0.pdf](https://www.ifo.de/DocDL/cesifo1_wp5890_0.pdf)

- Private Military Companies, Great-Power Competition, and the, [https://media.defense.gov/2025/Sep/25/2003808527/-1/-1/1/AFRICA%20-%20SLOBODCHIKOFF%20%26%20DAVIS%20-%20DISCLAIMER.PDF?utm_source=chatgpt.com](https://media.defense.gov/2025/Sep/25/2003808527/-1/-1/1/AFRICA%20-%20SLOBODCHIKOFF%20%26%20DAVIS%20-%20DISCLAIMER.PDF?utm_source=chatgpt.com)

- Demography Is Destiny: 5 Key Findings from 2024 UN World, [https://en.macromicro.me/blog/demography-is-destiny-5-key-findings-from-2024-un-world-population-prospects](https://en.macromicro.me/blog/demography-is-destiny-5-key-findings-from-2024-un-world-population-prospects)

- Demographics and Entrepreneurship - ResearchGate, [https://www.researchgate.net/publication/328001933_Demographics_and_Entrepreneurship](https://www.researchgate.net/publication/328001933_Demographics_and_Entrepreneurship)

- DEMOGRAPHICS AND ENTREPRENEURSHIP James Liang Hui, [https://www.nber.org/system/files/working_papers/w20506/revisions/w20506.rev0.pdf](https://www.nber.org/system/files/working_papers/w20506/revisions/w20506.rev0.pdf)

- [https://www.oecd.org/en/about/news/press-releases/2025/11/rapidly-ageing-populations-will-continue-to-put-pressure-on-pension-systems.html](https://www.oecd.org/en/about/news/press-releases/2025/11/rapidly-ageing-populations-will-continue-to-put-pressure-on-pension-systems.html)

- The fiscal impact of population aging in Brazil: 2005-2050 - SciELO, [http://www.scielo.br/j/rbepop/a/sjPKwFDrLhQhfBdcvJRG7kK/?format=html&lang=en&ilang=pt_BR](http://www.scielo.br/j/rbepop/a/sjPKwFDrLhQhfBdcvJRG7kK/?format=html&lang=en&ilang=pt_BR)

- Population Ageing, Public Health Expenditure and the Primary, [https://www.mdpi.com/2227-7099/14/9/372](https://www.mdpi.com/2227-7099/14/9/372)

- Social Security Reforms, Retirement and Sectoral Decisions, [https://www.elibrary.imf.org/downloadpdf/view/journals/001/2025/032/001.2025.issue-032-en.pdf](https://www.elibrary.imf.org/downloadpdf/view/journals/001/2025/032/001.2025.issue-032-en.pdf)

- Population ageing and health financing: A method for forecasting, [https://www.researchgate.net/publication/364441156_Population_ageing_and_health_financing_A_method_for_forecasting_two_sides_of_the_same_coin](https://www.researchgate.net/publication/364441156_Population_ageing_and_health_financing_A_method_for_forecasting_two_sides_of_the_same_coin)

- Healthcare expenditure projections up to 2045, [https://www.efv.admin.ch/dam/en/sd-web/1mvsvR2we3R5/Working-Paper-21-e.pdf](https://www.efv.admin.ch/dam/en/sd-web/1mvsvR2we3R5/Working-Paper-21-e.pdf)

- (PDF) Are Aging OECD Welfare States on the Path to the Politics of, [https://www.researchgate.net/publication/228277326_Are_Aging_OECD_Welfare_States_on_the_Path_to_the_Politics_of_Gerontocracy_Evidence_from_18_Democracies_1980-2002](https://www.researchgate.net/publication/228277326_Are_Aging_OECD_Welfare_States_on_the_Path_to_the_Politics_of_Gerontocracy_Evidence_from_18_Democracies_1980-2002)

- DNB Working Paper - What drives public acceptance of reforms, [https://artefacts-discovery.researcher.life/full_text/DA-2/1f/1f2efe0b5794305781db209079d136e9/full_text/9507ab44d7c8e2bc4f997743f322c423.pdf](https://artefacts-discovery.researcher.life/full_text/DA-2/1f/1f2efe0b5794305781db209079d136e9/full_text/9507ab44d7c8e2bc4f997743f322c423.pdf)

- Long-term projections of public pension expenditure - OECD, [https://www.oecd.org/en/publications/pensions-at-a-glance-2025_e40274c1-en/full-report/long-term-projections-of-public-pension-expenditure_af4ed734.html](https://www.oecd.org/en/publications/pensions-at-a-glance-2025_e40274c1-en/full-report/long-term-projections-of-public-pension-expenditure_af4ed734.html)

- [unknown_url](http://docs.google.com/unknown_url)

- Social capital, income inequality, and mortality - PubMed, [https://pubmed.ncbi.nlm.nih.gov/9314802/](https://pubmed.ncbi.nlm.nih.gov/9314802/)

- Who Votes for Authoritarian-Populist Parties? (Chapter 8), [https://www.cambridge.org/core/books/cultural-backlash/who-votes-for-authoritarianpopulist-parties/7D22487EFD4DB121CA5E53379A3D6779](https://www.cambridge.org/core/books/cultural-backlash/who-votes-for-authoritarianpopulist-parties/7D22487EFD4DB121CA5E53379A3D6779)

- Crisis Prevention: Tackling Horizontal Inequalities by Frances Stewart, [http://www.rrojasdatabank.info/wpover/Frances_Stewart_Paper.pdf](http://www.rrojasdatabank.info/wpover/Frances_Stewart_Paper.pdf)

- A Cross-Cutting Calm: How Social Sorting Drives Affective Polarization, [https://academic.oup.com/poq/article/80/S1/351/2223236](https://academic.oup.com/poq/article/80/S1/351/2223236)

- How ethnic structure affects civil conflict - Alexander Kustov, [https://alexanderkustov.org/files/Kustov_CMPS2017_final.pdf](https://alexanderkustov.org/files/Kustov_CMPS2017_final.pdf)

- Political Ideologies & Voter Behavior | Model Diplomat, [https://modeldiplomat.com/learn/elections/resources/voter-behavior/complete-voter-behavior-guide](https://modeldiplomat.com/learn/elections/resources/voter-behavior/complete-voter-behavior-guide)

- New Conflicts' Mapping in the age of Globalization - USiena air, [https://usiena-air.unisi.it/bitstream/11365/1301678/2/IPS_19_02_5_Emanuele.pdf](https://usiena-air.unisi.it/bitstream/11365/1301678/2/IPS_19_02_5_Emanuele.pdf)

- Political cleavages in contemporary democracies - Amory Gethin, [https://amory-gethin.fr/files/pdf/GethinMartinez2026Handbook.pdf](https://amory-gethin.fr/files/pdf/GethinMartinez2026Handbook.pdf)

- Sociodemographic Inequalities and Political Cleavages, [https://wid.world/document/sociodemographic-inequalities-and-political-cleavages-an-investigation-of-recent-elections-nativist-movements-and-individual-level-voting-shifts-wid-world-working-paper-2024-07/](https://wid.world/document/sociodemographic-inequalities-and-political-cleavages-an-investigation-of-recent-elections-nativist-movements-and-individual-level-voting-shifts-wid-world-working-paper-2024-07/)

- The World Bank's New Inequality Indicator, [https://documents1.worldbank.org/curated/en/099549506102441825/pdf/IDU-bd155bac-6d78-43af-8833-f87564a9d6c8.pdf](https://documents1.worldbank.org/curated/en/099549506102441825/pdf/IDU-bd155bac-6d78-43af-8833-f87564a9d6c8.pdf)

- (PDF) “Has the income share of the middle and upper middle been, [https://www.researchgate.net/publication/336717035_Has_the_income_share_of_the_middle_and_upper_middle_been_stable_over_time_or_is_its_current_homogeneity_across_the_world_the_outcome_of_a_process_of_convergence_The_Palma_Ratio_revisited](https://www.researchgate.net/publication/336717035_Has_the_income_share_of_the_middle_and_upper_middle_been_stable_over_time_or_is_its_current_homogeneity_across_the_world_the_outcome_of_a_process_of_convergence_The_Palma_Ratio_revisited)

- Economic Inequality | Our World in Data, [https://ourworldindata.org/economic-inequality](https://ourworldindata.org/economic-inequality)

- Palma ratio for the total population in OECD countries - Figure.NZ, [https://figure.nz/chart/NoDmnA4puwxYnUa1-w1aUslBp3Xr72fU3](https://figure.nz/chart/NoDmnA4puwxYnUa1-w1aUslBp3Xr72fU3)

- Palma Ratio, 2009 compilation: full table for 83 countries, [https://nationsinquiry.com/datasets/palma-ratio/2009](https://nationsinquiry.com/datasets/palma-ratio/2009)

- (PDF) Structural Transformation in South Africa: Moving Towards a, [https://www.researchgate.net/publication/329137193_Structural_Transformation_in_South_Africa_Moving_Towards_a_Smart_Open_Economy_for_All](https://www.researchgate.net/publication/329137193_Structural_Transformation_in_South_Africa_Moving_Towards_a_Smart_Open_Economy_for_All)

- Income Inequality, Equality of Opportunity, and Intergenerational, [https://atlasoportunidades.fundacionfelipegonzalez.cotec.es/wp-content/uploads/2020/07/Inequality_Socialmobility_Corak.pdf](https://atlasoportunidades.fundacionfelipegonzalez.cotec.es/wp-content/uploads/2020/07/Inequality_Socialmobility_Corak.pdf)

- ECONOMIC MOBILITY IN AMERICA - Archbridge Institute, [https://www.archbridgeinstitute.org/wp-content/uploads/2018/12/Archbridge-Economic-Mobility-primer-part2-US-in-perspective.pdf](https://www.archbridgeinstitute.org/wp-content/uploads/2018/12/Archbridge-Economic-Mobility-primer-part2-US-in-perspective.pdf)

- (PDF) Using Survey Data to Estimate Intergenerational Mobility in, [https://www.researchgate.net/publication/384893237_Using_Survey_Data_to_Estimate_Intergenerational_Mobility_in_Income_and_Education_in_Portugal](https://www.researchgate.net/publication/384893237_Using_Survey_Data_to_Estimate_Intergenerational_Mobility_in_Income_and_Education_in_Portugal)

- Social Mobility and Political Instability | Request PDF - ResearchGate, [https://www.researchgate.net/publication/318993307_Social_Mobility_and_Political_Instability](https://www.researchgate.net/publication/318993307_Social_Mobility_and_Political_Instability)

- Political Inequality in Affluent Democracies 1, [https://faculty.wcas.northwestern.edu/jnd260/cab/CAB2017%20-%20Bartels.pdf](https://faculty.wcas.northwestern.edu/jnd260/cab/CAB2017%20-%20Bartels.pdf)

- UNEQUAL DEMOCRACIES, [https://unequaldemocracies.unige.ch/download_file/view/107/273](https://unequaldemocracies.unige.ch/download_file/view/107/273)

- Ethnic Polarization and the Duration of Civil Wars, [https://documents1.worldbank.org/curated/en/359741468339900383/pdf/wps4192.pdf](https://documents1.worldbank.org/curated/en/359741468339900383/pdf/wps4192.pdf)

- Ethnic Polarization, Potential Conflict, and Civil Wars, [https://repositori.upf.edu/server/api/core/bitstreams/7b03faae-6553-47a9-969c-a1175b3e5d76/content](https://repositori.upf.edu/server/api/core/bitstreams/7b03faae-6553-47a9-969c-a1175b3e5d76/content)

- Diversity and Conflict, [https://d-nb.info/1388407841/34](https://d-nb.info/1388407841/34)

- (PDF) Ethnic Polarization, Potential Conflict and Civil War, [https://www.researchgate.net/publication/4728463_Ethnic_Polarization_Potential_Conflict_and_Civil_War](https://www.researchgate.net/publication/4728463_Ethnic_Polarization_Potential_Conflict_and_Civil_War)

- Discrete Polarization with an Application to the ... - SciSpace, [https://scispace.com/pdf/discrete-polarisation-with-an-application-to-the-a6ap6j45mj.pdf](https://scispace.com/pdf/discrete-polarisation-with-an-application-to-the-a6ap6j45mj.pdf)

- Polarization, Fractionalization and Conflict∗, [http://pareto.uab.es/wp/2007/70307.pdf](http://pareto.uab.es/wp/2007/70307.pdf)

- (PDF) Horizontal Inequalities as a Cause of Conflict - ResearchGate, [https://www.researchgate.net/publication/268042848_Horizontal_Inequalities_as_a_Cause_of_Conflict_A_Review_of_CRISE_Findings](https://www.researchgate.net/publication/268042848_Horizontal_Inequalities_as_a_Cause_of_Conflict_A_Review_of_CRISE_Findings)

- Modeling Social Pressures Toward Political Instability in the United, [https://escholarship.org/content/qt72g2v469/qt72g2v469_noSplash_2f49fef4c4c76f194b0ffa61f0fbc4cf.pdf](https://escholarship.org/content/qt72g2v469/qt72g2v469_noSplash_2f49fef4c4c76f194b0ffa61f0fbc4cf.pdf)

- Modeling Social Pressures Toward Political Instability - eScholarship, [https://escholarship.org/content/qt6qp8x28p/qt6qp8x28p.pdf?v=lg](https://escholarship.org/content/qt6qp8x28p/qt6qp8x28p.pdf?v=lg)

- Ted Gurr: Relative Deprivation – Revolutions: Theorists, Theory and, [https://colorado.pressbooks.pub/revolution/chapter/ted-gurr-relative-deprivation/](https://colorado.pressbooks.pub/revolution/chapter/ted-gurr-relative-deprivation/)

- Relative Deprivation - PSYCHOLOGICAL SCALES, [https://scales.arabpsychology.com/trm/relative-deprivation/?wpa_download_pdf=1](https://scales.arabpsychology.com/trm/relative-deprivation/?wpa_download_pdf=1)

- Turchin on the Consequences of “Elite Overproduction”, [https://www.businesslawprofessors.com/2013/11/turchin-on-the-consequences-of-elite-overproduction/](https://www.businesslawprofessors.com/2013/11/turchin-on-the-consequences-of-elite-overproduction/)

- Ages of Discord: A Structural-Demographic Analysis of American, [https://sackett.net/turchin_ages-of-discord.pdf](https://sackett.net/turchin_ages-of-discord.pdf)

- “Social Outburst” (2019) and elite overproduction. A study of the, [https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0299063](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0299063)

- Squeezed from the top: “Social Outburst” (2019) and elite ... - PMC, [https://pmc.ncbi.nlm.nih.gov/articles/PMC11175532/](https://pmc.ncbi.nlm.nih.gov/articles/PMC11175532/)

- Affective polarization and social sorting: a comparative study, [http://www.eelcoharteveld.nl/wp-content/uploads/2019/11/Harteveld-Affective-polarization-and-social-sorting.pdf](http://www.eelcoharteveld.nl/wp-content/uploads/2019/11/Harteveld-Affective-polarization-and-social-sorting.pdf)

- The Differential Effects of Partisan Sorting on Social and Issue, [https://calgara.github.io/PolS5310_Spring2021/Mason%20-%202015%20-%20I%20Disrespectfully%20Agree%20The%20Differential%20Effects%20of%20Partisan%20Sorting%20on%20Social%20and%20Issue%20Polarization.pdf](https://calgara.github.io/PolS5310_Spring2021/Mason%20-%202015%20-%20I%20Disrespectfully%20Agree%20The%20Differential%20Effects%20of%20Partisan%20Sorting%20on%20Social%20and%20Issue%20Polarization.pdf)

- The Origins and Consequences of Affective Polarization in the, [https://pcl.sites.stanford.edu/sites/g/files/sbiybj22066/files/media/file/iyengar-ar-origins.pdf](https://pcl.sites.stanford.edu/sites/g/files/sbiybj22066/files/media/file/iyengar-ar-origins.pdf)

- How digital media drive affective polarization through partisan sorting, [https://www.researchgate.net/publication/364310131_How_digital_media_drive_affective_polarization_through_partisan_sorting](https://www.researchgate.net/publication/364310131_How_digital_media_drive_affective_polarization_through_partisan_sorting)

- Cross-Country Trends in Affective Polarization - Stanford University, [https://web.stanford.edu/~gentzkow/research/cross-polar.pdf](https://web.stanford.edu/~gentzkow/research/cross-polar.pdf)

- Affective Polarization in Comparative and Longitudinal Perspective, [https://www.researchgate.net/publication/368811964_Affective_Polarization_in_Comparative_and_Longitudinal_Perspective](https://www.researchgate.net/publication/368811964_Affective_Polarization_in_Comparative_and_Longitudinal_Perspective)

- Cross-Country Trends in Affective Polarization Levi Boxell, Matthew, [https://www.nber.org/system/files/working_papers/w26669/revisions/w26669.rev0.pdf](https://www.nber.org/system/files/working_papers/w26669/revisions/w26669.rev0.pdf)

- Social Media, News Consumption, and Polarization - Poder360, [https://static.poder360.com.br/2021/09/estudo.pdf](https://static.poder360.com.br/2021/09/estudo.pdf)

- EconPol Forum 02/2024: Rise of Populism - ifo Institut, [https://www.ifo.de/DocDL/econpol-forum-2024-2-populism.pdf](https://www.ifo.de/DocDL/econpol-forum-2024-2-populism.pdf)

- How polarization, populist attitudes, and cultural backlash affect, [https://revintsociologia.revistas.csic.es/index.php/revintsociologia/article/download/1304/1777?inline=1](https://revintsociologia.revistas.csic.es/index.php/revintsociologia/article/download/1304/1777?inline=1)

- The Populist Backlash Against Globalization: A Meta-Analysis of the, [https://www.cambridge.org/core/journals/british-journal-of-political-science/article/populist-backlash-against-globalization-a-metaanalysis-of-the-causal-evidence/A672BE773701512F9F4E0B171049E4DF](https://www.cambridge.org/core/journals/british-journal-of-political-science/article/populist-backlash-against-globalization-a-metaanalysis-of-the-causal-evidence/A672BE773701512F9F4E0B171049E4DF)

- Government-guaranteed credit and populism - European Central Bank, [https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2993~62d3923703.en.pdf](https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2993~62d3923703.en.pdf)

- Economic Insecurity, Racial Anxiety and Right-Wing Populism, [https://iariw.org/wp-content/uploads/2022/07/Rebechi-Rohde-IARIW-2022.pdf](https://iariw.org/wp-content/uploads/2022/07/Rebechi-Rohde-IARIW-2022.pdf)

- 3g internet and confidence in government - Public Documents, [https://thedocs.worldbank.org/en/doc/3ff0cd3bf0d813bec233f3583aaa4691-0050022021/original/3G-Internet.pdf](https://thedocs.worldbank.org/en/doc/3ff0cd3bf0d813bec233f3583aaa4691-0050022021/original/3G-Internet.pdf)

- (PDF) 3G Internet and Confidence in Government - ResearchGate, [https://www.researchgate.net/publication/336606906_3G_Internet_and_Confidence_in_Government](https://www.researchgate.net/publication/336606906_3G_Internet_and_Confidence_in_Government)

- 3G Internet and Confidence in Government - Public Documents, [https://thedocs.worldbank.org/en/doc/418961611164158363-0080022021/original/3GinternetandconfindenceingovernmentJan2021SG.pdf](https://thedocs.worldbank.org/en/doc/418961611164158363-0080022021/original/3GinternetandconfindenceingovernmentJan2021SG.pdf)

- Populist Leaders and the Economy - Ungated Research, [https://ungated.research.bowdoin.edu/article/1657](https://ungated.research.bowdoin.edu/article/1657)

- Threshold Models of Collective Behavior II: The Predictability, [https://sociologicalscience.com/download/vol-7/december/SocSci_v7_628to648.pdf](https://sociologicalscience.com/download/vol-7/december/SocSci_v7_628to648.pdf)

- Preference falsification - Wikipedia, [https://en.wikipedia.org/wiki/Preference_falsification](https://en.wikipedia.org/wiki/Preference_falsification)

- CHANGES+, [https://www.mi.fu-berlin.de/changesplus/abstract-marc.html](https://www.mi.fu-berlin.de/changesplus/abstract-marc.html)

- LIS in Our World In Data: Inequality - Luxembourg Income Study, [https://www.lisdatacenter.org/data-access/lis-in-our-world-in-data-owid/lis-in-our-world-in-data-inequality/](https://www.lisdatacenter.org/data-access/lis-in-our-world-in-data-owid/lis-in-our-world-in-data-inequality/)

- All for All: Equality, Corruption, and Social Trust | World Politics, [https://www.cambridge.org/core/journals/world-politics/article/all-for-all-equality-corruption-and-social-trust/09B64F404EB0F753E78680B70A9ABEDB](https://www.cambridge.org/core/journals/world-politics/article/all-for-all-equality-corruption-and-social-trust/09B64F404EB0F753E78680B70A9ABEDB)

- The Dynamics of Horizontal Inequalities, [https://hdr.undp.org/system/files/documents/stewartlayout.pdf](https://hdr.undp.org/system/files/documents/stewartlayout.pdf)

- Why Horizontal Inequalities Matter: Some implications for, [https://www.measureevaluation.org/resources/training/capacity-building-resources/basic-me-concepts-portuguese/workingpaper19.pdf](https://www.measureevaluation.org/resources/training/capacity-building-resources/basic-me-concepts-portuguese/workingpaper19.pdf)

- “Social Capital and Economic Growth”, [https://lup.lub.lu.se/luur/download?func=downloadFile&recordOId=8618986&fileOId=8618987](https://lup.lub.lu.se/luur/download?func=downloadFile&recordOId=8618986&fileOId=8618987)

- The empirics of social capital and economic development - EconWPA, [https://econwpa.ub.uni-muenchen.de/econ-wp/dev/papers/0512/0512008.pdf](https://econwpa.ub.uni-muenchen.de/econ-wp/dev/papers/0512/0512008.pdf)

- Social Capital and Health: A Review of Prospective Multilevel Studies, [https://dash.harvard.edu/server/api/core/bitstreams/7312037d-07ba-6bd4-e053-0100007fdf3b/content](https://dash.harvard.edu/server/api/core/bitstreams/7312037d-07ba-6bd4-e053-0100007fdf3b/content)

- (PDF) Shadow Economy, Tax Morale, Governance and Institutional, [https://www.researchgate.net/publication/5141536_Shadow_Economy_Tax_Morale_Governance_and_Institutional_Quality_A_Panel_Analysis](https://www.researchgate.net/publication/5141536_Shadow_Economy_Tax_Morale_Governance_and_Institutional_Quality_A_Panel_Analysis)

- Functions of social capital–bonding, bridging, linking - ResearchGate, [https://www.researchgate.net/publication/397472219_Functions_of_social_capital-bonding_bridging_linking](https://www.researchgate.net/publication/397472219_Functions_of_social_capital-bonding_bridging_linking)

- Social Capital Theory - TheoryHub, [https://open.ncl.ac.uk/theories/16/pdf/social-capital-theory/](https://open.ncl.ac.uk/theories/16/pdf/social-capital-theory/)

- Bonding, Bridging and Linking Social Capital in Neighbourhood, [https://verhalenvanbotu.nl/wp-content/uploads/2021/09/Bonding_bridging_linking-social-capital-in-neighborhood-initiatives-in-BoTu-during-COVID-19-crisis_Prins.pdf](https://verhalenvanbotu.nl/wp-content/uploads/2021/09/Bonding_bridging_linking-social-capital-in-neighborhood-initiatives-in-BoTu-during-COVID-19-crisis_Prins.pdf)

- Bonding, Bridging and Linking Social Capital andEmpowerment, [https://www.researchgate.net/publication/229088265_Bonding_Bridging_and_Linking_Social_Capital_andEmpowerment_Among_Squatter_Settlements_in_Tehran_Iran](https://www.researchgate.net/publication/229088265_Bonding_Bridging_and_Linking_Social_Capital_andEmpowerment_Among_Squatter_Settlements_in_Tehran_Iran)

- The Radius of Generalized Trust in Contemporary China, [https://www.researchgate.net/publication/269485848_The_Radius_of_Generalized_Trust_in_Contemporary_China](https://www.researchgate.net/publication/269485848_The_Radius_of_Generalized_Trust_in_Contemporary_China)

- How General Is Trust in “Most People”? Solving the Radius of Trust, [https://www.econstor.eu/bitstream/10419/343672/1/Full-text-article-Delhey-et-al-How-General-Is.pdf](https://www.econstor.eu/bitstream/10419/343672/1/Full-text-article-Delhey-et-al-How-General-Is.pdf)

- High trust societies: trust in others in 91 countries - Ujeebu, [https://ujeebu.com/data/high-trust-societies-trust-in-others-by-country](https://ujeebu.com/data/high-trust-societies-trust-in-others-by-country)

- Trust game, survey trust, are they correlated? Evidence from China, [https://pmc.ncbi.nlm.nih.gov/articles/PMC9995730/](https://pmc.ncbi.nlm.nih.gov/articles/PMC9995730/)

- The Impact of Quality of Government as Impartiality: Theory and, [http://indicatorsinfo.pbworks.com/f/Teorell+QoG.pdf](http://indicatorsinfo.pbworks.com/f/Teorell+QoG.pdf)

- Chapter 2: Conceptualizing Quality of Government Bo Rothstein, [https://congreso.rendiciondecuentas.org.mx/wp-content/uploads/2013/08/Conceptualizing-QoG-for-EE-Europe.pdf](https://congreso.rendiciondecuentas.org.mx/wp-content/uploads/2013/08/Conceptualizing-QoG-for-EE-Europe.pdf)

- Making Development Work: The Quality of Government Approach, [https://eba.se/app/uploads/2015/12/2015-07_Making-development-work_webb_Tillganp.pdf](https://eba.se/app/uploads/2015/12/2015-07_Making-development-work_webb_Tillganp.pdf)

- The Inequality Trap, [http://www.rrojasdatabank.info/widerconf/Uslaner.pdf](http://www.rrojasdatabank.info/widerconf/Uslaner.pdf)

- OECD Survey on the Drivers of Trust in Public Institutions: 2024, [https://www.slideshare.net/slideshow/oecd-survey-on-the-drivers-of-trust-in-public-institutions-2024-results/270185229](https://www.slideshare.net/slideshow/oecd-survey-on-the-drivers-of-trust-in-public-institutions-2024-results/270185229)

- Levels of trust in public institutions: Government at a Glance 2025, [https://www.oecd.org/en/publications/government-at-a-glance-2025_0efd0bcd-en/full-report/levels-of-trust-in-public-institutions_62a3b94e.html](https://www.oecd.org/en/publications/government-at-a-glance-2025_0efd0bcd-en/full-report/levels-of-trust-in-public-institutions_62a3b94e.html)

- [https://www.oecd.org/en/publications/oecd-survey-on-drivers-of-trust-in-public-institutions-2024-results_9a20554b-en/full-report/overview-new-trends-persistent-patterns-and-necessary-changes_f3abe0c7.html](https://www.oecd.org/en/publications/oecd-survey-on-drivers-of-trust-in-public-institutions-2024-results_9a20554b-en/full-report/overview-new-trends-persistent-patterns-and-necessary-changes_f3abe0c7.html)

- OECD 2024 Trust in Public Institutions | PDF | Belgium - Scribd, [https://www.scribd.com/document/756996095/OECD-Survey-on-Drivers-of-Trust-in-Public-Institutions-2024-Results-Country-Notes-Belgium](https://www.scribd.com/document/756996095/OECD-Survey-on-Drivers-of-Trust-in-Public-Institutions-2024-Results-Country-Notes-Belgium)

- Macrodiscontent across countries | European Political Science Review, [https://www.cambridge.org/core/journals/european-political-science-review/article/macrodiscontent-across-countries/652A1840F9AB9E5AF5A50529AA05047B](https://www.cambridge.org/core/journals/european-political-science-review/article/macrodiscontent-across-countries/652A1840F9AB9E5AF5A50529AA05047B)

- does social capital have an economic payoff? a cross-country, [https://legacy.econ.tuwien.ac.at/hanappi/AgeSo/rp/Knack_1997.pdf](https://legacy.econ.tuwien.ac.at/hanappi/AgeSo/rp/Knack_1997.pdf)

- Trust and Productivity Growth -An Empirical Analysis - ResearchGate, [https://www.researchgate.net/publication/342202403_Trust_and_Productivity_Growth_-An_Empirical_Analysis](https://www.researchgate.net/publication/342202403_Trust_and_Productivity_Growth_-An_Empirical_Analysis)

- Social Capital, Government Expenditures and Growth - NBER, [https://www.nber.org/system/files/working_papers/w24533/w24533.pdf](https://www.nber.org/system/files/working_papers/w24533/w24533.pdf)

- Social Capital, Government Expenditures and Growth, [https://crei.cat/wp-content/uploads/2018/04/Ponzetto_Social_capital_042018.pdf](https://crei.cat/wp-content/uploads/2018/04/Ponzetto_Social_capital_042018.pdf)

- Social Capital and Regional Economic Growth, [https://repository.tilburguniversity.edu/bitstreams/d6babecc-6529-4eac-b653-6312421756ab/download](https://repository.tilburguniversity.edu/bitstreams/d6babecc-6529-4eac-b653-6312421756ab/download)

- Causations or payoffs? The interaction between countries' economic, [https://www.ssoar.info/ssoar/bitstream/handle/document/97773/ssoar-ecosoc-2022-2-isayan_et_al-Causations_or_payoffs_The_interaction.pdf?sequence=1](https://www.ssoar.info/ssoar/bitstream/handle/document/97773/ssoar-ecosoc-2022-2-isayan_et_al-Causations_or_payoffs_The_interaction.pdf?sequence=1)

- A replication of "Inherited Trust and Growth" - IDEAS/RePEc, [https://ideas.repec.org/a/ebl/ecbull/eb-17-00431.html](https://ideas.repec.org/a/ebl/ecbull/eb-17-00431.html)

- Empirical Essays on Tax Compliance - Universität zu Köln, [https://kups.ub.uni-koeln.de/5862/1/Dissertation_Doerrenberg_final_post_defense.pdf](https://kups.ub.uni-koeln.de/5862/1/Dissertation_Doerrenberg_final_post_defense.pdf)

- Handbook On The Shadow Economy | PDF | Taxes | Economics, [https://www.scribd.com/document/635376495/Untitled](https://www.scribd.com/document/635376495/Untitled)

- The Shadow Economy - Institute of Economic Affairs, [https://iea.org.uk/wp-content/uploads/2016/07/IEA%20Shadow%20Economy%20web%20rev%207.6.13.pdf](https://iea.org.uk/wp-content/uploads/2016/07/IEA%20Shadow%20Economy%20web%20rev%207.6.13.pdf)

- (PDF) Inequality and Violent Crime - ResearchGate, [https://www.researchgate.net/publication/2523129_Inequality_and_Violent_Crime](https://www.researchgate.net/publication/2523129_Inequality_and_Violent_Crime)

- Crime and Violence in Development - Open Knowledge Repository, [https://openknowledge.worldbank.org/bitstreams/71ce8d28-d3d2-54e6-906e-12edad186ccf/download](https://openknowledge.worldbank.org/bitstreams/71ce8d28-d3d2-54e6-906e-12edad186ccf/download)

- Inequality and Crime in Latin America and the Caribbean: New Data, [https://cafscioteca-test.azurewebsites.net/bitstream/handle/123456789/1786/Inequality%20and%20Crime%20in%20Latin%20America%20and%20the%20Caribbean_New%20Data%20for%20and%20Old%20Question.pdf?sequence=1&isAllowed=y](https://cafscioteca-test.azurewebsites.net/bitstream/handle/123456789/1786/Inequality%20and%20Crime%20in%20Latin%20America%20and%20the%20Caribbean_New%20Data%20for%20and%20Old%20Question.pdf?sequence=1&isAllowed=y)

- World Bank Document, [https://documents1.worldbank.org/curated/en/198251468752978462/pdf/multi-page.pdf](https://documents1.worldbank.org/curated/en/198251468752978462/pdf/multi-page.pdf)

- Social capital and self-rated health: a contextual analysis - PubMed, [https://pubmed.ncbi.nlm.nih.gov/10432904/](https://pubmed.ncbi.nlm.nih.gov/10432904/)

- A Theory of Political Institutions and Generalized Trust - SciSpace, [https://scispace.com/pdf/the-quality-of-government-and-social-capital-a-theory-of-4or84v43lp.pdf](https://scispace.com/pdf/the-quality-of-government-and-social-capital-a-theory-of-4or84v43lp.pdf)

- Effect of Income on Trust: Evidence from the 2009 Crisis in Russia, [https://ideas.repec.org/p/hal/wpspec/hal-03470210.html](https://ideas.repec.org/p/hal/wpspec/hal-03470210.html)

- Aggregate Shocks and the Formation of Preferences and Beliefs, [https://www.anderson.ucla.edu/sites/default/files/document/2025-06/giuliano-spilimbergo-2025-aggregate-shocks-and-the-formation-of-preferences-and-beliefs.pdf](https://www.anderson.ucla.edu/sites/default/files/document/2025-06/giuliano-spilimbergo-2025-aggregate-shocks-and-the-formation-of-preferences-and-beliefs.pdf)

- Revisiting the Effect of Growing Up in a Recession on Attitudes, [http://www.janbietenbeck.com/BT_GS2014_replication_pre_submission.pdf](http://www.janbietenbeck.com/BT_GS2014_replication_pre_submission.pdf)

- Retraction of: Growing up in a Recession, [https://www.restud.com/retraction-of-growing-up-in-a-recession/](https://www.restud.com/retraction-of-growing-up-in-a-recession/)

- The Slave Trade and the Origins of Mistrust in Africa. A Replication, [https://jcr-econ.org/the-slave-trade-and-the-origins-of-mistrust-in-africa-replication/](https://jcr-econ.org/the-slave-trade-and-the-origins-of-mistrust-in-africa-replication/)

- Governance Effectiveness Rating by Country 2025 - Geo Factbook, [https://geofactbook.com/fact/governance-effectiveness-rating/2025](https://geofactbook.com/fact/governance-effectiveness-rating/2025)

- Corruption Perceptions Index by country 2025 - Nations Inquiry, [https://nationsinquiry.com/statistics/corruption-perceptions-index](https://nationsinquiry.com/statistics/corruption-perceptions-index)

- The Impact of Tax Morale and Institutional Quality on the Shadow, [https://www.crema-research.ch/wp-content/uploads/2022/01/the-impact-of-tax-morale-and-institutional-quality-on-theshadow-economy.pdf](https://www.crema-research.ch/wp-content/uploads/2022/01/the-impact-of-tax-morale-and-institutional-quality-on-theshadow-economy.pdf)

- GLOBAL STUDY ON HOMICIDE 2023 - Poder360, [https://static.poder360.com.br/2023/12/Global_study_on_homicide_2023_web.pdf](https://static.poder360.com.br/2023/12/Global_study_on_homicide_2023_web.pdf)

- intentional homicide - UN iLabCC, [https://unlabcc.rocol.org/THomicides/8](https://unlabcc.rocol.org/THomicides/8)

- List of countries by intentional homicide rate - Wikipedia, [https://en.wikipedia.org/wiki/List_of_countries_by_intentional_homicide_rate](https://en.wikipedia.org/wiki/List_of_countries_by_intentional_homicide_rate)

- Rural-Urban Migration, Urban Employment and Underemployment, [https://www.econstor.eu/bitstream/10419/160097/1/cdp168.pdf](https://www.econstor.eu/bitstream/10419/160097/1/cdp168.pdf)

- Agricultural Mechanization and Structural Change, [https://hundanolkebede.com/wp-content/uploads/2026/05/manuscript.pdf](https://hundanolkebede.com/wp-content/uploads/2026/05/manuscript.pdf)

- Rural-Urban Migration and the Re-organization of Agriculture, [https://cowles.yale.edu/sites/default/files/2022-12/d2349.pdf](https://cowles.yale.edu/sites/default/files/2022-12/d2349.pdf)

- Rural migration and agricultural transformation - VoxDev, [https://voxdev.org/voxdevlit/agricultural-policies-growth/rural-migration-and-agricultural-transformation](https://voxdev.org/voxdevlit/agricultural-policies-growth/rural-migration-and-agricultural-transformation)

- Urbanization with and without industrialization - Dietrich Vollrath, [https://growthecon.com/assets/JOEG_GJV_2015.pdf](https://growthecon.com/assets/JOEG_GJV_2015.pdf)

- Urbanisation with and without Industrialisation, [https://www.theigc.org/blogs/urbanisation-and-without-industrialisation](https://www.theigc.org/blogs/urbanisation-and-without-industrialisation)

- Consumption Cities vs. Production Cities: New Considerations and, [https://www2.gwu.edu/~iiep/assets/docs/papers/2022WP/JedwabIIEP2022-05.pdf](https://www2.gwu.edu/~iiep/assets/docs/papers/2022WP/JedwabIIEP2022-05.pdf)

- SDG Goals - UN Statistics Division, [https://unstats.un.org/sdgs/report/2024/Goal-11/](https://unstats.un.org/sdgs/report/2024/Goal-11/)

- 7 Billion - UN-Habitat, [https://unhabitat.org/sites/default/files/2014/02/At-a-glance-facts.pdf](https://unhabitat.org/sites/default/files/2014/02/At-a-glance-facts.pdf)

- WORLD CITIES REPORT 2026 - UN-Habitat, [https://unhabitat.org/sites/default/files/2026/05/wcr_2026_chapter_5.pdf](https://unhabitat.org/sites/default/files/2026/05/wcr_2026_chapter_5.pdf)

- effect of income and immigration policies on international migration, [https://academic.oup.com/migration/article/1/1/47/941391](https://academic.oup.com/migration/article/1/1/47/941391)

- Gravity models: A tool for migration analysis - World of Labour, [https://wol.iza.org/articles/gravity-models-tool-for-migration-analysis/long](https://wol.iza.org/articles/gravity-models-tool-for-migration-analysis/long)

- (PDF) The Role of Income and Immigration Policies in Attracting, [https://www.researchgate.net/publication/254071435_The_Role_of_Income_and_Immigration_Policies_in_Attracting_International_Migrants](https://www.researchgate.net/publication/254071435_The_Role_of_Income_and_Immigration_Policies_in_Attracting_International_Migrants)

- Diaspora Effects in International Migration - World Bank Document, [https://openknowledge.worldbank.org/bitstreams/d0e776f2-ed37-5ea5-958b-28fa72447d0e/download](https://openknowledge.worldbank.org/bitstreams/d0e776f2-ed37-5ea5-958b-28fa72447d0e/download)

- Dissecting Network Externalities in International Migration, [https://www.researchgate.net/publication/228284702_DISSECTING_NETWORK_EXTERNALITIES_IN_INTERNATIONAL_MIGRATION](https://www.researchgate.net/publication/228284702_DISSECTING_NETWORK_EXTERNALITIES_IN_INTERNATIONAL_MIGRATION)

- THE NETWORK EFFECT IN INTERNATIONAL MIGRATION - ORBilu, [https://orbilu.uni.lu/bitstream/10993/18059/1/CESifo%20DICE_Spring%202013_BEINE_FINAL.pdf](https://orbilu.uni.lu/bitstream/10993/18059/1/CESifo%20DICE_Spring%202013_BEINE_FINAL.pdf)

- How Development Shapes Emigration from Poor Countries, [https://www.cgdev.org/sites/default/files/emigration-life-cycle-how-development-shapes-emigration-poor-countries.pdf](https://www.cgdev.org/sites/default/files/emigration-life-cycle-how-development-shapes-emigration-poor-countries.pdf)

- Economic Progress and Emigration: Micro, Macro, and ... - MACAU, [https://macau.uni-kiel.de/servlets/MCRFileNodeServlet/macau_derivate_00004863/Dissertation_Schneiderheinze_22_final.pdf](https://macau.uni-kiel.de/servlets/MCRFileNodeServlet/macau_derivate_00004863/Dissertation_Schneiderheinze_22_final.pdf)

- MARIE MCAULIFFE GUY ABEL LINDA OUCHO ADAM SAWYER, [https://publications.iom.int/system/files/pdf/WMR-2022-EN-CH-7_0.pdf](https://publications.iom.int/system/files/pdf/WMR-2022-EN-CH-7_0.pdf)

- Higher economic growth in poor countries, lower migration flows to, [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/36a21c49-c71f-468c-b63a-d49ee5418581-KWP_2145-revised-Higher_economic_growth_in_poor_countries_lower_migration_flows_to_the_OECD.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/36a21c49-c71f-468c-b63a-d49ee5418581-KWP_2145-revised-Higher_economic_growth_in_poor_countries_lower_migration_flows_to_the_OECD.pdf)

- Higher economic growth in poor countries, lower migration flows to, [https://www.researchgate.net/publication/384506676_Higher_economic_growth_in_poor_countries_lower_migration_flows_to_the_OECD_-_Revisiting_the_migration_hump_with_panel_data](https://www.researchgate.net/publication/384506676_Higher_economic_growth_in_poor_countries_lower_migration_flows_to_the_OECD_-_Revisiting_the_migration_hump_with_panel_data)

- THE MACROECONOMIC EFFECTS OF GLOBAL MIGRATION, [https://www.elibrary.imf.org/downloadpdf/display/book/9781513539744/ch04.pdf](https://www.elibrary.imf.org/downloadpdf/display/book/9781513539744/ch04.pdf)

- On the robustness of brain gain estimates M. Beine, F. Docquier and, [https://sites.uclouvain.be/econ/DP/IRES/2009018.pdf](https://sites.uclouvain.be/econ/DP/IRES/2009018.pdf)

- Brain drain and human capital formation in developing countries, [https://sites.uclouvain.be/econ/DP/IRES/2006-23.pdf](https://sites.uclouvain.be/econ/DP/IRES/2006-23.pdf)

- Remittances & Migration - World Bank, [https://www.worldbank.org/en/brief/2024/09/18/remittances-knomad](https://www.worldbank.org/en/brief/2024/09/18/remittances-knomad)

- In 2024, remittance flows to low- and middle-income countries are, [https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar](https://blogs.worldbank.org/en/peoplemove/in-2024--remittance-flows-to-low--and-middle-income-countries-ar)

- Remittances and the Brain Drain: Do More Skilled Migrants Remit, [https://documents1.worldbank.org/curated/en/674781468341330836/pdf/775460JRN0200700PUBLIC00Remittances.pdf](https://documents1.worldbank.org/curated/en/674781468341330836/pdf/775460JRN0200700PUBLIC00Remittances.pdf)

- Does Immigration Affect Wages? A Meta-Analysis, [https://lem.univ-lille.fr/fileadmin/user_upload/laboratoires/lem/DocTravail2021/DT2021-04.pdf](https://lem.univ-lille.fr/fileadmin/user_upload/laboratoires/lem/DocTravail2021/DT2021-04.pdf)

- Does Immigration Affect Wages? A Meta-Analysis - Cepremap, [https://www.cepremap.fr/depot/docweb/docweb2202.pdf](https://www.cepremap.fr/depot/docweb/docweb2202.pdf)

- The Welfare Impact of Global Migration in the OECD Countries - Ferdi, [https://ferdi.fr/dl/df-eZDz3FYFjN8Qsa5gVknSbXyv/presentation-the-welfare-impact-of-global-migration-in-the-oecd.pdf](https://ferdi.fr/dl/df-eZDz3FYFjN8Qsa5gVknSbXyv/presentation-the-welfare-impact-of-global-migration-in-the-oecd.pdf)

- “Can a framework for the economic cost-benefit analysis of various, [https://www.christiandustmann.com/content/4-research/56-can-a-framework-for-the-economic-cost-benefit-analysis-of-various-immigration-policies-be-developed-to-inform-decision-making-and-if-so-what-data-are-required/dustmann_frattini_2010_mac.pdf](https://www.christiandustmann.com/content/4-research/56-can-a-framework-for-the-economic-cost-benefit-analysis-of-various-immigration-policies-be-developed-to-inform-decision-making-and-if-so-what-data-are-required/dustmann_frattini_2010_mac.pdf)

- The Role of Labor Market Institutions in the Impact, [https://www.cream-migration.org/publ_uploads/CDP_07_21.pdf](https://www.cream-migration.org/publ_uploads/CDP_07_21.pdf)

- The labour market impact of immigration - ResearchGate, [https://www.researchgate.net/publication/24008488_The_labour_market_impact_of_immigration](https://www.researchgate.net/publication/24008488_The_labour_market_impact_of_immigration)

- Managing Refugee Protection Crises: Policy Lessons from, [https://d-nb.info/1389949354/34](https://d-nb.info/1389949354/34)

- Immigration and Housing Rents in American Cities - ResearchGate, [https://www.researchgate.net/publication/222418901_Immigration_and_Housing_Rents_in_American_Cities](https://www.researchgate.net/publication/222418901_Immigration_and_Housing_Rents_in_American_Cities)

- The Geographic Determinants of Housing Supply - Progress.org, [https://www.progress.org/wiki/saiz-housing-supply-elasticity/](https://www.progress.org/wiki/saiz-housing-supply-elasticity/)

- Immigration, Wages, and Compositional Amenities - David Card, [https://davidcard.berkeley.edu/papers/wimmig%20wages.pdf](https://davidcard.berkeley.edu/papers/wimmig%20wages.pdf)

- Immigration without mediation: Brazilians' reactions to an influx of, [https://raduanmeira.github.io/files/immigration_without_mediation.pdf](https://raduanmeira.github.io/files/immigration_without_mediation.pdf)

- Intensity of Local Immigration Conflict: Variations across Space and, [https://academic.oup.com/socpro/article/73/1/90/7801216](https://academic.oup.com/socpro/article/73/1/90/7801216)

- Political Backlash to Refugee Settlement: Cultural and Economic, [https://www.econstor.eu/bitstream/10419/278943/1/dp16245.pdf](https://www.econstor.eu/bitstream/10419/278943/1/dp16245.pdf)

- Contact versus Exposure: Refugee Presence and Voting for the Far, [https://www.andreassteinmayr.net/research/contact-versus-exposure/](https://www.andreassteinmayr.net/research/contact-versus-exposure/)

- Did the Refugee Crisis Contribute to the Recent Rise of Far-Right, [https://www.ifo.de/DocDL/dice-report-2017-4-steinmayr-december.pdf](https://www.ifo.de/DocDL/dice-report-2017-4-steinmayr-december.pdf)

- Share of urban population living in slums, 2025 - Our World in Data, [https://ourworldindata.org/grapher/share-of-urban-population-living-in-slums](https://ourworldindata.org/grapher/share-of-urban-population-living-in-slums)

- The chart compares urbanization percentages in 2024 and UN, [https://www.researchgate.net/figure/The-chart-compares-urbanization-percentages-in-2024-and-UN-projections-for-2050-across_fig2_400945587](https://www.researchgate.net/figure/The-chart-compares-urbanization-percentages-in-2024-and-UN-projections-for-2050-across_fig2_400945587)

- united nations - UN-Habitat, [https://unhabitat.org/sites/default/files/2025/04/2503673e.pdf](https://unhabitat.org/sites/default/files/2025/04/2503673e.pdf)

- Population living in slums by Country 2024 - World Rankings & Map, [https://geofactbook.com/fact/population-living-in-slums/2024](https://geofactbook.com/fact/population-living-in-slums/2024)

- Determinants of low fertility in China: does housing affordability, [https://brics-econ.arphahub.com/article/153485/](https://brics-econ.arphahub.com/article/153485/)

- Demographic crisis in Poland: causes, effects and hope, [https://dobrepanstwo.org/szkatulka-kosztownosci/kryzys-demograficzny-w-polsce-przyczyny-skutki-nadzieja?lang=en](https://dobrepanstwo.org/szkatulka-kosztownosci/kryzys-demograficzny-w-polsce-przyczyny-skutki-nadzieja?lang=en)

- Inglehart–Welzel Cultural Map - WVS Database, [https://www.worldvaluessurvey.org/WVSContents.jsp?CMSID=findings](https://www.worldvaluessurvey.org/WVSContents.jsp?CMSID=findings)

- World Values Survey: Inglehart–Welzel Cultural Map | ViDA, [https://www.valuesdrivenachievement.com/blog/understanding-cultural-shifts-through-the-world-values-survey](https://www.valuesdrivenachievement.com/blog/understanding-cultural-shifts-through-the-world-values-survey)

- AND THE PERSISTENCE OF TRADITIONAL VALUES, [http://www.ernestoamaral.com/docs/dcp854b-102/inglehart_baker%282000%29.pdf](http://www.ernestoamaral.com/docs/dcp854b-102/inglehart_baker%282000%29.pdf)

- Inglehart–Welzel cultural map of the world - Wikipedia, [https://en.wikipedia.org/wiki/Inglehart%E2%80%93Welzel_cultural_map_of_the_world](https://en.wikipedia.org/wiki/Inglehart%E2%80%93Welzel_cultural_map_of_the_world)

- (PDF) Emancipative values and nonviolent protest - ResearchGate, [https://www.researchgate.net/publication/281549310_Emancipative_values_and_nonviolent_protest](https://www.researchgate.net/publication/281549310_Emancipative_values_and_nonviolent_protest)

- (PDF) Freedom Rising Human Empowerment and the Quest for, [https://www.researchgate.net/publication/259241027_Freedom_Rising_Human_Empowerment_and_the_Quest_for_Emancipation](https://www.researchgate.net/publication/259241027_Freedom_Rising_Human_Empowerment_and_the_Quest_for_Emancipation)

- Rise of Postmaterialist Values - 67, [https://www.sneps.net/t/images/Articles/Inglehart,%20ch2.pdf](https://www.sneps.net/t/images/Articles/Inglehart,%20ch2.pdf)

- Evolutionary Modernization and Cultural Change (Chapter 1), [https://www.cambridge.org/core/books/cultural-evolution/evolutionary-modernization-and-cultural-change/E42F600C42DF35E3FD63C46B39A3970D](https://www.cambridge.org/core/books/cultural-evolution/evolutionary-modernization-and-cultural-change/E42F600C42DF35E3FD63C46B39A3970D)

- (PDF) Aging and Susceptibility to Attitude Change - ResearchGate, [https://www.researchgate.net/publication/20376877_Aging_and_Susceptibility_to_Attitude_Change](https://www.researchgate.net/publication/20376877_Aging_and_Susceptibility_to_Attitude_Change)

- (PDF) Postmaterialist Values and Adult Political Learning, [https://www.researchgate.net/publication/276185501_Postmaterialist_Values_and_Adult_Political_Learning_Intracohort_Value_Change_in_Western_Europe](https://www.researchgate.net/publication/276185501_Postmaterialist_Values_and_Adult_Political_Learning_Intracohort_Value_Change_in_Western_Europe)

- Modernization, Existential Security and Cultural Change: Reshaping, [http://prod.lsa.umich.edu/content/dam/polisci-assets/Docs/Inglehart%20Articles/Modernization%20&%20Cultural%20Change.pdf](http://prod.lsa.umich.edu/content/dam/polisci-assets/Docs/Inglehart%20Articles/Modernization%20&%20Cultural%20Change.pdf)

- A Revaluation of Values - BRICS Business Magazine - EN, [https://bricsmagazine.com/en/soft-power/society/a-revaluation-of-values/](https://bricsmagazine.com/en/soft-power/society/a-revaluation-of-values/)

- The preadult origins of postmaterialism: A longitudinal sibling study, [https://www.cambridge.org/core/journals/european-journal-of-political-research/article/preadult-origins-of-postmaterialism-a-longitudinal-sibling-study/35AA9043F1B274A2E65220D7B89EE083](https://www.cambridge.org/core/journals/european-journal-of-political-research/article/preadult-origins-of-postmaterialism-a-longitudinal-sibling-study/35AA9043F1B274A2E65220D7B89EE083)

- Female labor force participation and economic growth - ResearchGate, [https://www.researchgate.net/publication/261250707_Female_labor_force_participation_and_economic_growth_-_re-examination_of_U-shaped_curve_New_evidence_for_162_countries_over_the_period_1990-2012](https://www.researchgate.net/publication/261250707_Female_labor_force_participation_and_economic_growth_-_re-examination_of_U-shaped_curve_New_evidence_for_162_countries_over_the_period_1990-2012)

- Inglehart Baker 2000 Modernization Cultural Change and The, [https://www.scribd.com/document/1014767670/Inglehart-Baker-2000-Modernization-Cultural-Change-and-the-Persistence-of-Traditional-Values](https://www.scribd.com/document/1014767670/Inglehart-Baker-2000-Modernization-Cultural-Change-and-the-Persistence-of-Traditional-Values)

- (PDF) Why the Future Is (Still) Democratic - ResearchGate, [https://www.researchgate.net/publication/357872294_Why_the_Future_Is_Still_Democratic](https://www.researchgate.net/publication/357872294_Why_the_Future_Is_Still_Democratic)

- Online Appendix – Why the Future Cannot Be Predicted 1. Time, [https://www.journalofdemocracy.org/wp-content/uploads/2022/01/Appendix-Why-the-Future-Cannot-Be-Predicted.pdf](https://www.journalofdemocracy.org/wp-content/uploads/2022/01/Appendix-Why-the-Future-Cannot-Be-Predicted.pdf)

- Soap Operas and Fertility: Evidence from Brazil, [https://didattica.unibocconi.it/mypage/upload/49273_20120316_124441_SOAPMAR2012.PDF](https://didattica.unibocconi.it/mypage/upload/49273_20120316_124441_SOAPMAR2012.PDF)

- Television and divorce: Evidence from Brazilian Novelas - EconStor, [https://www.econstor.eu/bitstream/10419/51502/1/591278979.pdf](https://www.econstor.eu/bitstream/10419/51502/1/591278979.pdf)

- Soap Operas and Fertility: Evidence from Brazil - IADB Publications, [https://publications.iadb.org/en/soap-operas-and-fertility-evidence-brazil](https://publications.iadb.org/en/soap-operas-and-fertility-evidence-brazil)

- Political Implications of the Rise of Mobile Broadband Internet, [https://freepolicybriefs.org/wp-content/uploads/2021/02/freepolicybriefs_2_20210208.pdf](https://freepolicybriefs.org/wp-content/uploads/2021/02/freepolicybriefs_2_20210208.pdf)

- Are Social Media Emancipatory or Hegemonic? Societal Effects of, [https://www.researchgate.net/publication/283420549_Are_Social_Media_Emancipatory_or_Hegemonic_Societal_Effects_of_Mass_Media_Digitization_in_the_Case_of_the_SOPA_Discourse1](https://www.researchgate.net/publication/283420549_Are_Social_Media_Emancipatory_or_Hegemonic_Societal_Effects_of_Mass_Media_Digitization_in_the_Case_of_the_SOPA_Discourse1)

- The Innovation of Values: Exploring the Role of News Media, [https://www.tandfonline.com/doi/full/10.1080/15205436.2022.2070501](https://www.tandfonline.com/doi/full/10.1080/15205436.2022.2070501)

- (PDF) The Asian Values Thesis Revisited: Evidence from the World, [https://www.researchgate.net/publication/231927258_The_Asian_Values_Thesis_Revisited_Evidence_from_the_World_Values_Surveys](https://www.researchgate.net/publication/231927258_The_Asian_Values_Thesis_Revisited_Evidence_from_the_World_Values_Surveys)

- V-DEM Democracy Report 2026, [https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)

- Liberal Democracy Index, 2025 - Our World in Data, [https://ourworldindata.org/grapher/liberal-democracy-index](https://ourworldindata.org/grapher/liberal-democracy-index)

- Higher education and the importance of values: evidence from the, [https://www.researchgate.net/publication/362428108_Higher_education_and_the_importance_of_values_evidence_from_the_World_Values_Survey](https://www.researchgate.net/publication/362428108_Higher_education_and_the_importance_of_values_evidence_from_the_World_Values_Survey)

- Microeconomic Foundations of the Demographic Dividend, [https://ideas.repec.org/p/gdm/wpaper/9312.html](https://ideas.repec.org/p/gdm/wpaper/9312.html)

- Immigration and the Neighborhood, [https://www.philadelphiafed.org/-/media/frbp/assets/working-papers/2006/wp06-22.pdf](https://www.philadelphiafed.org/-/media/frbp/assets/working-papers/2006/wp06-22.pdf)

- Effects of Early Economic Experiences on Support for Populist Parties, [https://www.researchgate.net/publication/407713560_Inflation_of_Populism_Effects_of_Early_Economic_Experiences_on_Support_for_Populist_Parties](https://www.researchgate.net/publication/407713560_Inflation_of_Populism_Effects_of_Early_Economic_Experiences_on_Support_for_Populist_Parties)

- 3G Internet and Confidence in Government - ResearchGate, [https://www.researchgate.net/publication/347842464_3G_Internet_and_Confidence_in_Government](https://www.researchgate.net/publication/347842464_3G_Internet_and_Confidence_in_Government)

- Repression, Grievances, Mobilization, and Rebellion: A New Test of, [https://www.researchgate.net/publication/228213602_Repression_Grievances_Mobilization_and_Rebellion_A_New_Test_of_Gurr's_Model_of_Ethnopolitical_Rebellion](https://www.researchgate.net/publication/228213602_Repression_Grievances_Mobilization_and_Rebellion_A_New_Test_of_Gurr's_Model_of_Ethnopolitical_Rebellion)
