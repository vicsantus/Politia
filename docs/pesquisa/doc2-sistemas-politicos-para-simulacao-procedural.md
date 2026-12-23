<!-- Gerado por tools/convert-docs.mjs a partir de "2- Sistemas Políticos para Simulação Procedural.docx". Não editar à mão. -->
<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\dots" no fim: cortada no original. [123] é citação. -->

# Arquitetura Sistémica para um Simulador Político Procedural: Modelos Mecânicos, Taxonomias Contínuas e Gatilhos de Instabilidade

A construção de um simulador político procedural sem camada gráfica urbana exige tratar o Estado não como um ator unitário que alterna entre rótulos fixos num menu, mas como um sistema adaptativo complexo composto por cinco motores interdependentes[1]. Primeiro, um espaço institucional contínuo no qual os sete sistemas de governo emergem de vetores numéricos e permitem transições graduais ou híbridas[4]. Segundo, uma ecologia de grupos de poder governada por dilemas de ação coletiva, poder estrutural e repertórios de contestação[7]. Terceiro, um mercado eleitoral multidimensional onde regras matemáticas filtram preferências em maiorias e polarização[10]. Quarto, uma cadeia de capacidade estatal e integridade que separa o ato legislativo da sua execução efetiva no território[13]. Quinto, um motor de sobrevivência e rutura calibrado por limiares não lineares de defeção de elites e mobilização popular[16].

Este relatório traduz a ciência política comparada e a economia política institucional em fórmulas operacionais, matrizes de atores e cadeias de gatilhos (Precondições -> Crise -> Possíveis Desfechos) diretamente programáveis. A arquitetura integra modelos formais — como a Teoria do Seletorado, a Teoria dos Veto Players e o Modelo do Produto de Lugares — com as suas principais ressalvas empíricas: os incentivos financeiros nunca operam isoladamente da heterogeneidade coerciva das elites[19], as clivagens ideológicas das democracias ocidentais não se replicam de forma idêntica em países em desenvolvimento[21], e a instabilidade grave responde frequentemente a limiares descontínuos e choques rápidos mais do que a médias estáticas de descontentamento[17].

## 1. Taxonomia Contínua de Regimes e Mecânicas de Transição

Na política comparada contemporânea, substituir etiquetas rígidas por variáveis contínuas significa representar cada país através de um vetor de atributos normalizados em [0, 1], a partir do qual o simulador deriva simultaneamente o rótulo exibido ao jogador e as regras mecânicas em vigor (como a necessidade de formar coligações ou a vulnerabilidade a golpes). A fundação mais operacional para este desenho combina a estrutura hierárquica do projeto Varieties of Democracy (V-Dem) com seis eixos ortogonais que captam a natureza da coligação governante: confiança legislativa, personalismo latente, tutela militar, monopólio partidário, tutela clerical e defesa oligárquica da riqueza[23].

### O Núcleo Contínuo de Poliarquia e Controlo Liberal

A cada turno, o motor deve recalcular dois meta-índices a partir de subvariáveis diretamente afetadas pelas decisões do jogador e por eventos procedurais[6]:

- Índice de Poliarquia / Democracia Eleitoral (P) (v2x_polyarchy): Combina cinco pilares em [0, 1] — Oficiais Eleitos (E_off), Eleições Limpas (F_elec, agregando autonomia da comissão eleitoral e ausência de fraude ou intimidação), Liberdade de Associação (F_assoc), Sufrágio (S_uffr) e Liberdade de Expressão e Imprensa (F_exp)[6]. Para impedir que uma ditadura de partido único alcance pontuações democráticas mantendo sufrágio universal sem competição real, o V-Dem utiliza uma média igualitária entre uma componente multiplicativa (penalização do elo mais fraco) e uma componente aditiva ponderada[6]:$P=0,5\,(E_{off}F_{elec}F_{assoc}S_{uffr}F_{exp})+0,5\,(\frac18E_{off}+\frac14F_{elec}+\frac14F_{assoc}+\frac18S_{uffr}+\frac14F_{exp})$

- Componente Liberal (L) (v2x_liberal): Agrega três travões institucionais ao poder executivo — Restrições Judiciais ao Executivo (v2x_jucon), Restrições Legislativas ao Executivo (v2xlg_legcon) e Igualdade perante a Lei, Liberdades Civis e Direitos de Propriedade (v2xcl_rol)[4]. A fusão final no Índice de Democracia Liberal (LDI) penaliza de forma convexa regimes sem base eleitoral competitiva[6]:$LDI=0,25\,P^{1,585}+0,25\,L+0,5\,P^{1,585}L$

Na classificação Regimes of the World (RoW), as fronteiras qualitativas emergem destes valores contínuos: um país qualifica-se como Democracia Eleitoral apenas quando cumpre simultaneamente eleições multipartidárias de facto (pontuação superior a 2 em v2elmulpar_osp), eleições livres e justas sem irregularidades decisivas (pontuação superior a 2 em v2elfrfair_osp) e P > 0,50; ascende a Democracia Liberal apenas quando cumpre adicionalmente L > 0,80[4]. Abaixo desses limiares situam-se a Autocracia Eleitoral (eleições multipartidárias para o Legislativo e o Chefe do Executivo, mas com campo de jogo inclinado ou P ≤ 0,50) e a Autocracia Fechada (ausência de competição multipartidária real para o Executivo ou o Legislativo)[29]. Como referência de calibração para um mapa-mundo procedural contemporâneo, o relatório V-Dem de 2026 (dados referentes ao final de 2025) contabiliza 92 autocracias contra 87 democracias, com 74% da população mundial sob regimes autocráticos e apenas 7% em democracias liberais[33].

[Figura doc2/image9: Os regimes políticos emergem de limiares contínuos entre poliarquia e controlo liberal]

### Variáveis Ortogonais para Diferenciar os Sete Sistemas no Motor do Jogo

O par Poliarquia–Componente Liberal mede o grau de democracia, mas não diferencia um parlamentarismo de um presidencialismo de coligação, nem distingue uma ditadura militar de uma teocracia ou de um Estado de partido único — todos podem exibir pontuações baixas idênticas no LDI enquanto funcionam sob regras de poder completamente distintas[25]. Para gerar proceduralmente os sete regimes pedidos sem depender de classes estáticas, o motor deve acrescentar seis variáveis contínuas ortogonais (baseadas nos subíndices de dimensão executiva do V-Dem, em Geddes–Wright–Frantz, em Jeffrey Winters e no projeto Religion and State de Jonathan Fox)[23]:

- Dependência de Confiança Legislativa (C_leg ∈ [0, 1]) (inspirada em v2x_ex_confidence vs. v2x_ex_direlect): Mede se o Chefe de Governo precisa de confiança parlamentar contínua (1,0 = parlamentarismo puro) ou dispõe de mandato fixo por eleição separada (0,0 = presidencialismo puro), com valores intermédios gerando semipresidencialismos[25].

- Personalismo Latente (I_pers ∈ [0, 1]): Agregação dos oito indicadores anuais de Geddes, Wright e Frantz (2018) — acesso a altos cargos por lealdade pessoal, criação de partido de apoio pessoal, controlo do comité executivo do partido, partido decorativo (rubber stamp), controlo pessoal do aparelho de segurança, promoções militares por lealdade/etnia, criação de forças paramilitares pessoais e purgas sem julgamento justo de oficiais rivais[26].

- Poder Militar no Governo (M_gov ∈ [0, 1]) (v2x_ex_military): Grau em que as Forças Armadas nomeiam, vetam ou podem destituir na prática o Chefe de Estado ou de Governo[25].

- Monopólio de Partido Hegemónico (P_heg ∈ [0, 1]) (v2x_ex_party): Capacidade organizacional de um partido dominante de controlar nomeações estatais, carreiras políticas e cooptação social[41].

- Tutela Clerical / Fusão Religião–Estado (T_cler ∈ [0, 1]): Como o trio de dimensões executivas do V-Dem cobre os eixos militar, partidário e hereditário mas não inclui um índice autónomo de teocracia, este eixo deve operacionalizar as políticas de religião oficial do Religion and State Dataset (RAS) combinadas com o poder de veto clerical sobre legislação e filtragem de candidaturas observado na República Islâmica do Irão (Velayat-e Faqih)[24].

- Concentração Oligárquica e Defesa da Riqueza (O_riq ∈ [0, 1]): Segundo Jeffrey Winters, a oligarquia coexiste com democracias e autocracias; varia consoante os oligarcas estejam armados ou desarmados e atuem individual ou coletivamente, gerando quatro variantes — Oligarquia Guerreira, Governante (domínio coletivo direto), Sultanista (protegida por um autocrata) e Civil (oligarcas desarmados dentro de democracias eleitorais operando uma «indústria de defesa de rendimentos»)[23].

Na matriz seguinte, os limiares de Poliarquia (> 0,50) e Componente Liberal (> 0,80) correspondem aos critérios empíricos oficiais do V-Dem RoW[4], enquanto as faixas das seis dimensões ortogonais representam intervalos indicativos de parametrização para o motor do jogo, permitindo que cada arquétipo emerja naturalmente da combinação das variáveis.

| Arquétipo de Regime Emergente | Poliarquia (P) | Comp. Liberal (L) | Confiança Leg. (C_leg) | Personalismo (I_pers) | Poder Militar (M_gov) | Partido Heg. (P_heg) | Tutela Clerical (T_cler) | Oligarquia (O_riq) | Mecânica Central no Simulador |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Democracia Parlamentarista | > 0,50 | > 0,80 (Lib.) | 0,85–1,00 | < 0,20 | < 0,10 | < 0,20 | < 0,15 | Variável (Civil) | Sobrevivência via voto de confiança; impasse gera queda de gabinete, não de regime[35]. |
| Presidencialismo de Coligação | > 0,50 | 0,55–0,85 | 0,00–0,15 | 0,15–0,40 | < 0,20 | < 0,25 | < 0,20 | Média–Alta | Mandato fixo com parlamento fragmentado; governança depende da «caixa de ferramentas» presidencial[47]. |
| Autocracia Eleitoral | 0,20–0,50 | 0,15–0,45 | Variável | 0,45–0,75 | 0,20–0,45 | 0,40–0,75 | Variável | Alta (Sultanista) | Eleições reais com campo de jogo inclinado e manipulação informacional (spin)[32]. |
| Oligarquia (Governante / Civil) | 0,15–0,75 | 0,20–0,70 | Variável | < 0,35 | 0,10–0,40 | 0,10–0,50 | < 0,25 | > 0,80 | Defesa da riqueza e rendimentos; captura fiscal/regulatória e proteção de propriedade[23]. |
| Teocracia / Tutela Clerical | 0,05–0,30 | 0,10–0,30 | 0,00–0,30 | 0,30–0,65 | 0,30–0,60 | 0,20–0,50 | > 0,75 | Média | Órgãos republicanos envolvidos por veto clerical sobre leis e desqualificação de candidatos[24]. |
| Ditadura Militar (Colegiada) | < 0,15 | < 0,20 | 0,00 | < 0,40 | > 0,80 | < 0,20 | < 0,20 | Variável | Junta colegiada; duração curta (mediana de 8 anos) e alta taxa de saída negociada para democracia[50]. |
| Estado de Partido Único | < 0,15 | < 0,25 | 0,10–0,40 | 0,20–0,80 | 0,20–0,45 | > 0,80 | < 0,15 | Média | Alta durabilidade (>2x personalistas, quase 3x militares); gere partilha de poder e cooptação[42]. |

### Governabilidade Interna: Veto Players, Caixa de Ferramentas e Autocracia Informacional

Dentro das democracias, a teoria dos Veto Players de George Tsebelis unifica o modelo Westminster vs. Consenso de Arend Lijphart (dimensões executivo-partidária e federal-unitária) num único motor decisório[35]. A capacidade de alterar o status quo (o tamanho do winset) encolhe à medida que aumentam o número de veto players institucionais (Presidência, Senado, Tribunal Constitucional, Banco Central independente) e partidários (partidos necessários à maioria), a distância ideológica entre eles e a coesão interna de cada partido[35]. Pela regra da absorção, qualquer veto player posicionado ideologicamente entre outros dois é absorvido e não reduz adicionalmente o winset[55].

No presidencialismo de coligação, o motor deve calcular a dificuldade estrutural de governar através do Índice de Necessidade de Coligação (ICN) de Chaisty, Cheeseman e Power[47]:

$ICN=\frac{ENPP\times(100-\%\text{ de lugares do partido do presidente})}{10}$

Para superar um ICN elevado, o jogador aciona cinco ferramentas da «caixa de ferramentas presidencial»: alocação de ministérios (eleita a ferramenta mais eficaz por 49% de 338 deputados inquiridos em nove países, e colocada entre as duas principais por mais de 70%), poderes legislativos/decretos, autoridade orçamental (emendas), poder partidário e troca informal de favores[47]. O trade-off sistémico é central à jogabilidade: construir supermaiorias clientelistas destrava votações, mas degrada a fiscalização legislativa (v2xlg_legcon) e eleva o risco de escândalos — sobretudo se o presidente violar a proporcionalidade ministerial (Lei de Gamson) e tentar substituir pastas por pagamentos ilícitos[47].

Nas autocracias, o motor deve incorporar o plano Repressão vs. Lealdade de Ronald Wintrobe (gerando regimes Tinpot de baixa repressão e baixa lealdade, Tiranos de alta repressão e baixa lealdade, e Totalitários de alta repressão e alta lealdade) bem como o mecanismo dos Autocratas Informacionais (Spin Dictators) de Guriev e Treisman[48]. Enquanto ditaduras abertas enfrentam o Dilema do Ditador — quanto maior a repressão, menor a fiabilidade da informação sobre o apoio real[61] —, autocracias eleitorais contemporâneas preferem cooptar elites informadas, censurar de forma dissimulada e projetar competência económica para manter popularidade genuína, regressando à repressão aberta apenas quando choques económicos destroem a sua credibilidade[48].

### Mecânicas de Transição: Episódios, Sequência de Erosão e Pactos

As mudanças de regime devem ser simuladas como Episódios de Transformação de Regime (ERT) conforme a operacionalização do V-Dem[5]: um episódio inicia-se quando a variação anual na Poliarquia atinge |ΔP| ≥ 0,01 e mantém-se ativo enquanto houver avanços dentro de uma janela de tolerância de cinco anos, terminando apenas se ocorrer uma reversão anual ≥ 0,03 ou acumulada de cinco anos ≥ 0,10[5]. Entre 1900 e 2019, dos 680 episódios registados, 63% foram de democratização e 37% de autocratização[5]; porém, segundo o relatório V-Dem de 2025 (dados de 2024), na vaga contemporânea de autocratização, 27 dos 45 países em regressão eram democracias no início do episódio e apenas 9 permaneciam democracias em 2024 — uma taxa de colapso democrático de 67%[66].

O engrandecimento executivo (executive aggrandizement, Nancy Bermeo) — desmantelamento gradual de contrapesos por vias formalmente legais[68] — segue uma sequência empírica altamente consistente no conjunto de dados ERT (correlação r = 0,88, R² ajustado = 0,79 entre casos de colapso e de sobrevivência)[71]. Em regra, a erosão atinge primeiro a accountability horizontal (fiscalização legislativa, independência judicial e autonomia da comissão eleitoral), avança depois para a accountability diagonal (censura mediática e repressão da sociedade civil) e só no final corrói a accountability vertical (fraude eleitoral aberta e restrição do sufrágio, consistentemente o último indicador a cair)[71]. Em democracias com elevado «stock democrático» histórico, porém, os indicadores de accountability diagonal tendem a ser atacados mais cedo, enquanto os casos que terminam efetivamente em colapso democrático distinguem-se por quedas rápidas e precoces na fiscalização legislativa do Executivo, na capacidade investigativa do parlamento e na autonomia do órgão eleitoral[71].

Em sentido contrário, a transição pacífica de autocracias modela-se pelo jogo sequencial de quatro fações (O'Donnell & Schmitter; Przeworski 1991): uma cisão entre Linha-Dura (Hardliners) e Linha-Branda (Softliners) abre uma janela de liberalização controlada; a transição pactuada ocorre quando Softliners e Moderados da oposição celebram um pacto que protege interesses vitais (propriedade, integridade territorial, imunidades) e isola Radicais e Hardliners, ou quando os Softliners subestimam a força da sociedade civil e perdem capacidade repressiva (r)[72].

## 2. Coalizões, Facções e Arquétipos Universais de Grupos de Interesse

Para que a dinâmica faccional responda organicamente à estrutura socioeconómica de cada país procedural, o peso de cada grupo de interesse não deve ser arbitrário, mas calculado a partir de três fundamentos teóricos: a Lógica da Ação Coletiva de Mancur Olson, a distinção entre poder estrutural e poder instrumental (Charles Lindblom; Beverly Silver) e os repertórios de contestação de Charles Tilly[7].

No modelo de Olson, a capacidade de coordenação política varia inversamente com o tamanho do grupo: pequenos grupos com benefícios concentrados (grupos privilegiados, como o comando militar ou grandes banqueiros) organizam-se espontaneamente porque o ganho individual supera o custo da ação, ao passo que grandes grupos com interesses difusos (grupos latentes, como consumidores ou contribuintes) sofrem do problema do parasitismo (free-riding) e só atuam mediante incentivos seletivos, coerção organizacional ou estruturas federadas[8]. A literatura posterior acrescenta dois moduladores indispensáveis ao motor do jogo: a assimetria de informação (eleitores monitorizam com atenção políticas que afetam diretamente o seu nicho produtivo, mas ignoram custos difusos — Susanne Lohmann) e o prémio de legitimidade (quando grupos difusos ultrapassam a massa crítica de Marwell e Oliver, conquistam maior aceitação pública do que lobbies concentrados — Gunnar Trumbull)[8].

[Figura doc2/image11: Grupos de poder estrutural e instrumental, núcleo do Estado, escalada e ruptura]

### Matriz Universal de Grupos de Poder, Exigências e Repertórios de Contestação

Cada grupo no simulador deve ser gerido por quatro variáveis de estado: Peso Estrutural (controlo sobre coerção, investimento, produção ou população), Coesão Organizacional (inverso da fricção de Olson), Satisfação (-100 a +100) e Limiar de Radicalização. Além dos sete arquétipos clássicos, é essencial incluir um oitavo grupo — Grupos Étnico-Regionais Politizados —, uma vez que os dados do projeto Ethnic Power Relations (EPR) demonstram que a exclusão política do Executivo (e não a diversidade demográfica em si) constitui o motor central de rebeliões e secessões[80].

| Arquétipo de Grupo | Natureza do Poder (Olson / Estrutural) | Exigências Primárias | Armas em Insatisfação Moderada (Tilly) | Armas em Crise / Rutura (Limiar Crítico) | Mecanismos de Cooptação e Limites |
| --- | --- | --- | --- | --- | --- |
| Forças Armadas e Segurança | Privilegiado (comando hierárquico, monopólio coercivo); relação principal–agente[51]. | Orçamento de defesa, autonomia em promoções, imunidade legal, ordem interna e proteção de empresas militares[83]. | Shirking (obediência lenta), fugas de informação, fricção civil–militar e recusa de missões domésticas[83]. | Recusa em reprimir protestos (defeção multiplica em 46x o êxito revolucionário) ou Golpe de Estado[87]. | Mais orçamento e regalias reduzem o apetite golpista imediato, mas empresas próprias nas Forças Armadas aumentam o risco de golpes de generais[84]. |
| Grande Capital e Finanças | Privilegiado; combina poder estrutural (decisões de investimento e crédito) com poder instrumental (lobby)[7]. | Baixa tributação sobre capital, segurança jurídica, desregulação, proteção de propriedade e previsibilidade cambial[45]. | Lobbying legislativo, financiamento de campanhas, pressão mediática e restrição seletiva de crédito[89]. | Greve de investimentos (capital strike), fuga de capitais e desvalorização cambial («recuo automático punitivo»)[7]. | Poder estrutural diminui sob isolamento burocrático estatal, baixa mobilidade do capital ou divisões entre banca e indústria[93]. |
| Sindicatos e Trabalho Organizado | Intermédio/Latente mobilizado por incentivos seletivos; poder de mercado e poder no local de trabalho (nós logísticos)[76]. | Salários reais, direitos laborais, proteção social, pleno emprego e negociação coletiva[76]. | Negociação coletiva dura, operações-tartaruga, manifestações setoriais e mobilização eleitoral[76]. | Greves em setores estratégicos (transportes, portos, energia) e greve geral paralisando a circulação económica[76]. | Relocalização industrial enfraquece sindicatos localmente, mas transfere poder estrutural para novos polos operários e gera crises de legitimidade[76]. |
| Elite Agrária (Latifundiária vs. Comercial) | Privilegiado (latifúndios) ou federado; terra é ativo imóvel fortemente exposto a tributação e expropriação[99]. | Latifundiários: mão de obra barata, bloqueio de reforma agrária e controlo local. Comercial: crédito, tarifas e escoamento[99]. | Controlo de votos rurais (vote herding / clientelismo), bancadas regionais de veto e bloqueio de vias[21]. | Boicote ao abastecimento e exportações, repressão rural local ou apoio a golpes autoritários reacionários[99]. | A mecanização agrícola reduz a dependência de mão de obra barata e atenua a oposição histórica das elites agrárias à democracia[99]. |
| Burocracia Estatal e Classe Média Pública | Intermédio; detém monopólio informacional e de execução; forte aversão à incerteza institucional[103]. | Estabilidade de carreira, salários competitivos, orçamento ministerial, autonomia técnica e preservação de redes[103]. | Shirking (lentidão administrativa), interpretação restritiva de normas e fugas de pareceres internos[103]. | Sabotagem ativa de diretivas hostis, paralisação administrativa ou saída em massa (exit) esvaziando o Estado[103]. | A classe média dependente do Estado tende a defender autocracias funcionais por receio de perder empregos numa transição[104]. |
| Líderes e Instituições Religiosas | Hierárquico/federado; poder deriva de autoridade moral fundida com a identidade nacional, não da mera religiosidade[111]. | Controlo sobre educação, moral pública, estatuto legal/fiscal favorável, veto constitucional e influência em nomeações[112]. | Acesso institucional encoberto (acima da política partidária), acordos sobre educação/estatuto legal e pressão normativa[113]. | Deslegitimação pública do regime em sermões, mobilização moral de massas ou ativação de veto clerical formal[44]. | Partidarização aberta gera reação negativa do público (backlash); escândalos morais internos erodem rapidamente a autoridade moral[112]. |
| Intelectuais, Estudantes e Juventude Urbana | Baixo poder económico estrutural; altíssimo poder catalítico, mediático e de accountability diagonal[48]. | Liberdade académica e de expressão, acesso meritocrático a posições de elite, mobilidade social e valores cívicos/pós-materialistas[116]. | Imprensa crítica, denúncia de corrupção, petições, greves estudantis e desmontagem de propaganda[48]. | Atuação como instigadores (limiar zero) de cascatas urbanas de protesto e campanhas não violentas[17]. | A superprodução de elites (diplomados sem cargos de prestígio correspondentes) converte este grupo em contra-elite revolucionária[118]. |
| Grupos Étnico-Regionais Politizados | Base identitária territorializada; poder depende do acesso ao Executivo central e coesão geográfica[80]. | Partilha de poder executivo, autonomia regional/federal, direitos linguístico-culturais e equidade fiscal[40]. | Partidos regionalistas, obstrução em câmaras altas e protestos identitários localizados[121]. | Rebelião armada (se excluídos e reprimidos), luta interna (elites segmentadas) ou secessão (Estado incoeso)[81]. | Federalismo incongruente e inclusão executiva reduzem o conflito; perda recente de poder no Executivo dispara o risco de rebelião[40]. |

Duas descobertas empíricas refinam significativamente o equilíbrio do simulador. Primeiro, no eixo empresarial, a análise de Hanegraaff et al. demonstra que grandes empresas que não fazem lobbying obtêm níveis de influência política semelhantes aos de pequenas empresas; o poder estrutural converte-se em domínio efetivo sobretudo quando é amplificado por ação instrumental ativa (lobby e acesso direto)[7]. Além disso, em economias avançadas onde empresas não financeiras se autofinanciam amplamente com lucros retidos, o poder de «saída» da banca perde força face às economias emergentes, que permanecem altamente vulneráveis à fuga de capitais externos[93]. Segundo, o simulador deve bipartir a classe média seguindo Bryn Rosenfeld: a classe média dependente do Estado (funcionários públicos e empresas estatais) atua frequentemente como pilar conservador de regimes autoritários estáveis, pois teme perder emprego e redes em privatizações ou transições caóticas, ao passo que a classe média privada independente constitui o motor genuíno da procura democrática[104].

## 3. Espectro Político Multidimensional e Engenharia Eleitoral

Modelar a competição eleitoral num eixo único esquerda–direita torna o simulador incapaz de gerar realinhamentos realistas — como coligações de direita culturalmente conservadora e economicamente protecionista, ou partidos liberais tanto no mercado como nos costumes[124]. A investigação comparada fornece uma geometria espacial compacta e leis matemáticas exatas para transformar votos em poder parlamentar.

### Arquitetura do Espaço Ideológico e Variação entre Contextos

Análises fatoriais e de componentes principais sobre os dados do Chapel Hill Expert Survey (CHES — 279 partidos avaliados por 609 especialistas em 31 países na vaga de 2024) cruzados com inquéritos a eleitores confirmam que dois eixos amplamente ortogonais explicam mais de 80% da variância das posições programáticas dos partidos[10]. Para incorporar todos os conflitos relevantes num simulador universal, o espaço ideológico deve operar em três dimensões que absorvem os quatro debates clássicos (económico, autoritário–libertário, tradicionalista–progressista e nacionalista–globalista):

- Eixo Económico (LRECON): Intervenção estatal, redistribuição fiscal e Estado social versus desregulação, privatização e disciplina de mercado[10].

- Eixo Sociocultural (GAL–TAN) (Hooghe, Marks & Wilson): Agrega simultaneamente as tensões progressista–tradicionalista e libertário–autoritário — num extremo, valores Green / Alternative / Libertarian (ecologia, liberdades civis, direitos das minorias, autonomia individual); no outro, valores Traditional / Authoritarian / Nationalist (moral tradicional, ordem, segurança coletiva da comunidade acima da autonomia individual)[10]. É neste eixo que os eleitores se encontram mais fragmentados e onde eclodem os contragolpes culturais (cultural backlash, Norris & Inglehart) quando gerações mais velhas e conservadoras reagem à difusão rápida de valores pós-materialistas[10].

- Eixo Transnacional e Centro–Periferia: Combina a clivagem histórica Centro–Periferia de Lipset e Rokkan com a nova clivagem transnacional de Hooghe e Marks (2018) e Hanspeter Kriesi (globalistas/vencedores vs. nacionalistas/perdedores da globalização em torno de imigração, integração supranacional e comércio livre)[122]. A oposição ao comércio livre apresenta uma simetria reveladora: partidos da extrema-esquerda rejeitam-no por razões distributivas (LRECON), enquanto partidos da direita radical o contestam por defesa identitária e soberanista (TAN)[131].

Uma ressalva comparativa crucial impede um viés eurocêntrico no simulador: estudos comparados de longa duração sobre clivagens eleitorais mostram que a geometria política difere estruturalmente entre democracias ocidentais e não ocidentais[21]. No Ocidente, ocorreu uma desconexão histórica entre escolaridade e rendimento (eleitores com ensino superior deslocaram-se para a esquerda cultural GAL, enquanto eleitores de alto rendimento permaneceram na direita económica), tornando ambiente e imigração centrais[21]. Já na maioria das democracias em desenvolvimento e não ocidentais, rendimento e educação mantêm-se alinhados, a escolaridade pouco prevê posições ambientais ou migratórias, e o voto estrutura-se principalmente por clivagens etnolinguísticas ou religiosas, desigualdade de classe pura e uma divisão urbano–rural alimentada pelo clientelismo — em que partidos dominantes retêm «redutos cativos» rurais via transferências enquanto jovens urbanos escolarizados lideram a oposição[21]. No jogo, cada país procedural deve ponderar os três eixos por um vetor dinâmico de saliência (função do PIB per capita, urbanização, desigualdade e fragmentação étnica) e por uma taxa de vínculo clientelista vs. programático[21].

Para animar os partidos controlados pela IA neste espaço (com voto por proximidade em polígonos de Voronoi e abstenção crescente com a distância ideológica ao partido mais próximo)[132], o motor pode implementar as quatro regras adaptativas de Michael Laver e Ernest Sergenti (2005, 2012)[133]:

- Sticker (Ideológico): Mantém coordenadas fixas independentemente das sondagens; captura a «rigidez programática» que abre espaço ao surgimento de novos partidos desafiadores após choques externos[130].

- Aggregator (Democrático Interno): Desloca a plataforma do partido em cada ciclo para a posição média exata dos seus apoiantes atuais[133].

- Hunter (Caçador de Votos): Move-se um passo incremental (γ) numa direção; se o apoio subir, repete o vetor; se descer, sorteia nova direção[135].

- Predator (Predador): Move-se em direção ao maior partido para lhe capturar eleitores (limitando o comprimento do passo para evitar a oscilação patológica por ultrapassagem corrigida em Laver e Sergenti, 2012)[133].

### Engenharia Eleitoral: O Modelo do Produto de Lugares e Polarização

As regras eleitorais filtram o voto popular através de efeitos mecânicos e psicológicos (Duverger)[136]. A base matemática mais parcimoniosa e robusta para o simulador é o Modelo do Produto de Lugares (Seat Product Model, SPM) de Rein Taagepera e Matthew Shugart, que prevê o formato do sistema partidário apenas a partir da Magnitude Média de Distrito (M) e do Tamanho da Assembleia (S), usando o produto MS[11]:

$N_S=(MS)^{1/6},\ s_1=(MS)^{-1/8},\ N_V=((MS)^{1/4}+1)^{2/3},\ C\approx\frac{42\text{ anos}}{(MS)^{1/3}}$

Onde N_S é o Número Efetivo de Partidos Parlamentares (ENPP, fórmula de Laakso–Taagepera 1 / Σ pᵢ²), s_1 é a quota de lugares do maior partido, N_V é o Número Efetivo de Partidos Eleitorais (ENEP) e C é a duração média esperada de um gabinete parlamentar (empíricamente válida dentro de um fator de dois na maioria dos países)[11]. Complementarmente, o Limiar Eleitoral Efetivo (Lijphart / Taagepera) estima a percentagem de votos necessária para eleger um representante a nível distrital (T' = 75% / (M + 1)) e nacional (T = 75% / [(M + 1) · √(S/M)]), permitindo que o jogo modele tanto barreiras legais explícitas como barreiras naturais criadas por círculos pequenos[140].

A distorção resultante entre a quota de votos (v_i) e a quota de lugares (s_i) mede-se pelo Índice de Desproporcionalidade de Gallagher:

$G=\sqrt{\frac12\sum_{i=1}^n(v_i-s_i)^2}$

Em eleições reais, sistemas altamente proporcionais como a Suécia em 2022 (Sainte-Laguë modificado) e a Irlanda em 2020 (Voto Único Transferível) registaram G = 0,64 e G = 1,96, respetivamente; no extremo oposto, o sistema uninominal britânico (FPTP) produziu G = 23,73 em 2024, dando 63,2% dos lugares ao Partido Trabalhista com 33,7% dos votos[142]. Nas eleições de lista proporcional, a simples escolha da fórmula aritmética desloca o equilíbrio: o método D'Hondt (divisores 1, 2, 3, 4…) favorece sistematicamente os maiores partidos (reduzindo o ENPP em cerca de 0,3 pontos face a Sainte-Laguë ou quotas), enquanto Sainte-Laguë (divisores 1, 3, 5…) e a Quota Hare são mais benignos para partidos médios e pequenos[144].

[Figura doc2/image15: A engenharia eleitoral determina a fragmentação, a duração dos governos e o viés de representação]

Para além da matemática de M e S, os detalhes da cédula e da agregação territorial alteram profundamente a disciplina partidária, a polarização afetiva (hostilidade emocional face a eleitores adversários) e a vulnerabilidade do regime a manipulações informacionais:

| Sistema / Regra Eleitoral | Formação de Maiorias e Disciplina Interna | Efeito na Polarização Ideológica e Afetiva | Vulnerabilidades Sistémicas (Eventos do Jogo) |
| --- | --- | --- | --- |
| Proporcional — Lista Fechada (ex.: Espanha, Portugal) | Coligações frequentes; controlo partidário da lista gera alta disciplina. Segundo Carey e Shugart, aumentar M reduz o incentivo ao voto pessoal[146]. | Menor polarização afetiva: o histórico de coligações cria um «bónus afetivo» interpartidário e absorve novos eixos sem os fundir num choque binário[12]. | Baixo vínculo local do eleito; limiares muito baixos facilitam a entrada de partidos radicais intensamente rejeitados, reativando hostilidade afetiva[12]. |
| Proporcional — Lista Aberta (ex.: Brasil, Finlândia) | Competição intrapartidária enfraquece a disciplina e amplifica a fragmentação (ex.: Brasil 2022 com ENPP real de 9,91 face aos 4,62 do SPM puro). Aumentar M aumenta o voto pessoal[139]. | Polarização ideológica dispersa; campanhas personalistas e paroquiais exigem distribuição constante de emendas locais (pork)[148]. | Alto custo de coordenação de coligações e incentivo estrutural ao clientelismo individualizado[47]. |
| Distrital Uninominal / FPTP (ex.: Reino Unido, EUA Câmara) | Fabrica maiorias absolutas unipartidárias a partir de pluralidades (Lei de Duverger); numa amostra comparada (10 eleições não-PR), o partido mais votado governou 100% das vezes contra 85% em 74 eleições PR[136]. | Alta polarização afetiva e campanhas negativas: o viés de grandes partidos (winner-take-all) empacota múltiplos conflitos num embate existencial de soma zero[142]. | Alta vulnerabilidade a propaganda e fanáticos: em simulações de opinião, um viés mediático de 0,2 rende ~57% dos lugares sob pluralidade vs. 40%–43% sob PR; risco elevado de gerrymandering[153]. |
| Maioritário a Dois Turnos (Runoff) (ex.: Presidenciais França/Brasil) | Permite multipartidarismo na 1.ª volta e exige coligação maioritária na 2.ª volta; reduz o risco de extremistas ao dispensar fusões prévias com radicais na 1.ª volta[136]. | Polarização aguda na 2.ª volta, compensada por maior legitimidade maioritária do eleito face à pluralidade simples[155]. | Reviravoltas frequentes: em 181 eleições presidenciais a dois turnos comparadas, o 2.º classificado da 1.ª volta venceu cerca de 30% das 2.ªs voltas (53 casos)[155]. |
| Colégio Eleitoral Indireto (WTA por Estado) (ex.: EUA Presidenciais) | Desencoraja terceiros partidos; concentra a atenção eleitoral numa minoria de estados competitivos (um levantamento de 2016 da organização National Popular Vote apontou apenas 24 de 399 eventos de campanha fora de 12 estados decisivos)[156]. | Reduz incentivos de participação nos ~80% de eleitores fora de swing states e amplifica conflitos regionais/federais[157]. | Inversões eleitorais (wrong-winner): ocorreram em ~8% das presidenciais dos EUA em 200 anos e têm 39%–43% de probabilidade quando a margem popular é ≤ 1 p.p., minando a legitimidade democrática[159]. |

Um contrapeso importante para o equilíbrio das reformas eleitorais no jogo vem da satisfação de representação: em média, 50% dos cidadãos veem o seu partido preferido no gabinete sob representação proporcional (contra 43% em sistemas maioritários), mas em 15% das eleições proporcionais (11 em 74) o partido mais votado acaba remetido para a oposição por coligações rivais — um gatilho narrativo e mecânico eficaz para ondas de ressentimento antissistema[151].

## 4. Capacidade Estatal, Burocracia e Equilíbrios de Corrupção

Para modelar a distância real entre aprovar uma lei e conseguir executá-la, o motor deve separar duas grandezas introduzidas por Michael Mann: o Poder Despótico (amplitude das ordens que o Executivo pode emitir sem negociação) e o Poder Infraestrutural (capacidade logística, fiscal e administrativa de penetrar o território e aplicar decisões na prática)[13]. Um autocrata num Estado fraco possui elevadíssimo poder despótico e poder infraestrutural ínfimo — pode decretar qualquer imposto no papel, mas falha em arrecadá-lo fora da capital[13].

### O Pipeline Mecânico de Implementação

Toda a política aprovada pelo jogador deve atravessar quatro filtros mecânicos antes de produzir o efeito esperado na sociedade[163]:

- Stocks de Capacidade Fiscal (τ) e Legal (π) (Besley & Persson): A capacidade fiscal (fisco, auditoria, cadastro que define o teto real de arrecadação) e a capacidade legal (tribunais, execução de contratos e registo de propriedade que sustentam o crédito e o crescimento económico) comportam-se como investimentos de longo prazo complementares[164]. Quando a instabilidade política é alta ou as instituições são excludentes, o governo cai numa armadilha de subinvestimento, evitando expandir a capacidade fiscal (que beneficiaria adversários futuros) e recorrendo a regulações distorcivas para distribuir rendas[165].

- Decaimento Multiplicativo de Cumprimento (Pressman–Wildavsky): Como políticas complexas exigem n pontos sequenciais de autorização e coordenação (ministérios, agências, governos regionais), a probabilidade de execução integral cai exponencialmente com o produto das probabilidades individuais de cumprimento p_i[15]:$P(\text{execução integral})=\prod_{i=1}^n p_i$Com uma burocracia fiável a 95% por etapa, uma reforma que dependa de 15 pontos de aprovação concretiza-se plenamente em apenas 46,3% dos casos (e 21,5% com 30 pontos)[15]. O jogador pode mitigar este decaimento no jogo através de Integração Vertical do Processo Político (VPI) — envolvendo os órgãos executores no desenho das leis e financiando mandatos subnacionais para fechar o fosso carga–capacidade (confirmado empiricamente em 21 países da OCDE) — ou encurtando cadeias de aprovação e empacotando autorizações (fatores mitigadores de Alexander, 1989)[169].

- Escala Weberiana (Evans–Rauch) e Curva em U Invertido de Autonomia (Fukuyama): A competência técnica base da administração depende de dois pilares da Escala de Weberianidade: recrutamento meritocrático por exame competitivo e carreiras estáveis com promoção interna[105]. Empiricamente, o recrutamento meritocrático é o fator mais determinante: um aumento de um desvio-padrão na meritocracia melhora o controlo da corrupção em cerca de um terço de desvio-padrão e a qualidade e rapidez burocráticas em cerca de metade de um desvio-padrão (enquanto o efeito isolado de salários competitivos apresenta evidência mista entre estudos, sendo mais claro quando os salários caem abaixo da subsistência)[105]. Sobre essa capacidade, Francis Fukuyama (2013) demonstra que a eficácia governativa segue um U invertido em função da autonomia burocrática, cujo ponto ótimo se desloca conforme a capacidade: burocracias fracas requerem regras estritas e baixa discricionariedade, ao passo que burocracias weberianas de alta capacidade perdem eficácia sob microgestão política e atingem o rendimento máximo sob autonomia enraizada (embedded autonomy)[177].

- Fricção Principal–Agente (Working, Shirking, Sabotage): A aplicação de leis depende da motivação dos funcionários (Brehm & Gates; Gailmard & Patty)[103]. Se o jogador impuser políticas muito distantes das normas profissionais do corpo técnico — especialmente medidas de retrocesso democrático («ordens sem princípios») —, burocratas orientados por missão pública (zealots) respondem inicialmente com shirking (atrasos) e sabotage (bloqueios técnicos), funcionando como travão de curto prazo; contudo, sob pressão política persistente ou marginalização (sidelining), tendem a abandonar o serviço público, esvaziando a capacidade técnica do Estado[103].

### Corrupção Sistémica, Captura do Estado e Armadilhas de Equilíbrio

Para que o combate à corrupção apresente dilemas estratégicos reais, o motor deve tratá-la como um equilíbrio dinâmico governado pela equação do Index of Public Integrity (IPI) de Alina Mungiu-Pippidi, cujas seis alavancas explicam mais de 75% da variação internacional no controlo da corrupção em 105 países[14]:

$\text{Controlo da Corrupção}=\text{Restrições (Legais + Normativas)}-\text{Oportunidades (Discricionariedade + Recursos Materiais)}$

As Oportunidades crescem com o excesso de burocracia regulatória discricionária (red tape), barreiras comerciais que geram rendas monopolistas e opacidade orçamental combinada com receitas não tributárias[14]. É aqui que opera a Maldição dos Recursos (Estado Rentista) de Michael Ross: receitas diretas de petróleo, minerais ou ajuda externa permitem ao Estado dispensar impostos domésticos (efeito tributário, reduzindo exigências de representação), comprar silêncio por patronagem (efeito de despesa), impedir a organização autónoma (efeito de formação de grupos) e financiar aparelhos de segurança (efeito repressivo)[182]. Desde as nacionalizações petrolíferas da década de 1970, países ricos em petróleo são cerca de 50% mais propensos a ser autocráticos, exibindo uma relação aproximadamente linear entre riqueza petrolífera e corrupção (e uma curva em U invertido com guerras civis)[184]. Em contrapartida, as Restrições operam através da interação positiva entre independência judicial, liberdade de imprensa e capacitação digital cívica (e-citizenship)[180].

O simulador deve ainda distinguir dois fenómenos estruturalmente distintos[187]:

- Corrupção administrativa difusa: Violação dispersa de regras existentes na fase de execução (subornos, desvios locais), que drena receitas e degrada serviços[187].

- Captura do Estado (state capture) (Hellman, Jones & Kaufmann; Fazekas & Tóth): Concentração em rede de elites privadas e públicas em torno de órgãos estratégicos (contratação pública, regulação, parlamento) para distorcer a própria elaboração das leis e concursos, assumindo forma descentralizada (feudos oligárquicos) ou centralizada (hierarquia autocrática)[187].

[Figura doc2/image13: A execução estatal colapsa com a fragmentação administrativa, mas auditorias de topo reduzem desvios]

A saída de um regime de corrupção sistémica obedece à lógica da armadilha de ação coletiva de Bo Rothstein e dos equilíbrios múltiplos[190]. Num equilíbrio de alta corrupção (E_H), cada ator racionalmente colabora com o sistema corrupto porque espera que todos os outros façam o mesmo; purgas pontuais ou agências anticorrupção isoladas sem reforma da curva de incentivos são rapidamente reabsorvidas pelo equilíbrio particularista[190]. Além disso, sob uma Ordem de Acesso Limitado (LAO) de North, Wallis e Weingast, a atribuição de rendas e monopólios é o mecanismo que persuade elites com capacidade de violência a cooperar pacificamente; desmantelar essas rendas abruptamente sem instituições impessoais de uma Ordem de Acesso Aberto (OAO) pode quebrar o pacto de segurança e precipitar golpes ou conflito armado[195].

A evidência empírica sobre reformas que realmente deslocam o equilíbrio oferece três mecânicas comprovadas para o simulador:

- Auditorias Centrais de Topo vs. Controlo Comunitário: Na experiência aleatorizada de Benjamin Olken em mais de 600 obras viárias na Indonésia, a auditoria estatal central baixou as despesas desaparecidas de 30,3% para 19,2% (-11,1 p.p.), enquanto a monitorização comunitária teve impacto médio reduzido devido à captura por elites locais (e foi parcialmente desencorajada em ~19% quando combinada com auditorias centrais)[194]. Ainda assim, a auditoria produziu um efeito de substituição, elevando a contratação nepotista de familiares — um contragolpe sistémico excelente para simular no jogo[198].

- Dissuasão Judicial e Reeleição: Nas auditorias municipais aleatórias da CGU no Brasil (onde 79% dos municípios apresentavam ao menos uma violação, com desvio médio de ~8% dos fundos auditados), ser auditado reduziu a corrupção futura em ~8% de modo persistente; 72% dessa redução resultou do aumento do custo judicial percebido (+20% na probabilidade de ação legal), reforçado pela imprensa local e por incentivos eleitorais (autarcas elegíveis para reeleição desviaram 27% menos recursos do que os impedidos por limites de mandato)[194].

- Choque («Big Bang») vs. Formalização Incremental: Reformas rápidas apoiadas do topo após escândalos graves — como a criação do CPIB em Singapura, do ICAC em Hong Kong ou a demissão súbita de 16 000 agentes da polícia de trânsito na Geórgia em 2004 — conseguem empurrar o sistema para o equilíbrio limpo quando acompanhadas de vontade política firme[176]. Contudo, a investigação histórica sobre a Suécia do século XIX contesta a tese do choque único: a erradicação da corrupção sueca foi gradual, formalizando primeiro pagamentos informais (sportler) para depois os abolir mediante aumentos salariais maciços financiados por impostos sobre o rendimento[204]. O jogo deve oferecer ambas as estratégias com perfis de risco distintos: o choque exige capital político extremo e provoca retaliação imediata das elites captoras; o gradualismo exige continuidade ao longo de décadas.

## 5. Queda de Regimes: Leis Estruturais e Catálogo de Gatilhos

A queda de governos e regimes no simulador deve resultar da acoplagem entre quatro modelos estruturais de vulnerabilidade de base e mecanismos não lineares de ignição que definem o instante exato e a forma da rutura.

### Leis Estruturais de Risco de Base

- Teoria do Seletorado e Problema Autoritário (Bueno de Mesquita et al.; Svolik): Cada regime define o tamanho do Seletorado (S) (conjunto com voz formal na seleção do líder) e da Coligação Vencedora (W) (subconjunto indispensável à permanência no poder), dispondo de receita fiscal R e horizonte intertemporal δ[16]. O rácio W/S determina a Norma de Lealdade (1 - W/S): quanto menor W/S (como em partidos dominantes e ditaduras personalistas), maior o risco de um desertor perder permanentemente o acesso a bens privados ao trocar de líder, permitindo ao incumbente reter maior excedente (Excedente = R - W × Pagamento)[16]. Quanto maior W, mais caro se torna pagar privadamente a cada membro e mais racional se torna investir em bens públicos (g)[207]. Numa formalização operacional estilizada para o motor do jogo sob bens privados puros, a fração mínima da receita disponível que o incumbente precisa de pagar a W para igualar a oferta máxima de um desafiador aproxima-se de $\frac{1-\delta}{1-\delta(W/S)}$[171]. Dois choques rompem este equilíbrio: uma queda de receitas (R) abaixo do pagamento mínimo a W ou o encolhimento do horizonte futuro (δ → 0) (doença, crise sucessória ou limite de mandato), que destrói a norma de lealdade e dispara defeções em cadeia[16]. Contudo, críticas empíricas rigorosas (Clarke & Stone, 2008; Gallagher & Hanson, 2015) demonstram que a Teoria do Seletorado isolada sofre de limitações de mensuração e assume incorretamente que todos os membros de W têm poder igual e preferências idênticas, ignorando os excluídos sem direito de voto[20]. Por isso, no simulador, o modelo W/S deve ser acoplado aos dois conflitos de Milan Svolik — partilha de poder com elites dotadas de força coerciva (onde regras institucionalizadas de sucessão reduzem golpes preventivos ao oferecer uma via segura ao topo) e controlo das massas[42].

- Curva em U Invertido de Instabilidade (Modelo PITF — Goldstone et al., 2010): O modelo global da Political Instability Task Force (precisão superior a 80% a dois anos e captura de 85% dos episódios — 18 de 21 — no quintil superior em testes fora da amostra 1995–2004, com cerca de 25% dos países nos três decis de maior risco a sofrerem colapso em 5 anos) mostra que autocracias plenas e democracias consolidadas são relativamente estáveis, enquanto regimes intermédios são altamente voláteis[214]. Especificamente, democracias parciais com faccionalismo (eleições competitivas EXREC > 6 combinadas com fações paroquiais hostis e intransigentes PARCOMP = 3) emergem como o mais poderoso preditor de instabilidade grave, em interação com baixa prosperidade (mortalidade infantil relativa), discriminação estatal e vizinhança conflituosa (4 ou mais vizinhos em guerra)[215]. Deve-se calibrar este indicador com cautela: reavaliações posteriores mostram que o seu poder preditivo varia no tempo, gera falsos positivos elevados em amostras anuais amplas e sofre crítica metodológica por a categoria de «faccionalismo» incorporar parcialmente episódios prévios de violência[215].

- Limiar de Rendimento de Przeworski e Curva de Desigualdade de Acemoglu–Robinson: Na amostra de 1950–1990 de Przeworski et al., a probabilidade anual de morte de uma democracia caía monotonicamente com o PIB per capita: 12,5% abaixo de 1 000 USD (vida esperada de 8 anos), 1,64% entre 3 001 e 6 055 USD (61 anos) e zero colapsos acima de 6 055 USD (patamar da Argentina em 1975, ao longo de 736 anos-democracia)[219]. No entanto, os episódios contemporâneos documentados pelo V-Dem em 2025–2026 indicam que a riqueza blinda sobretudo contra golpes militares clássicos, não contra a erosão legal por engrandecimento executivo[33]. Em paralelo, Acemoglu e Robinson (2006) demonstram que a democratização segue um U invertido com a desigualdade (sociedades muito iguais não geram ameaça revolucionária; sociedades extremamente desiguais levam elites a reprimir violentamente), enquanto o risco de golpe contra democracias cresce com a desigualdade e com a concentração de riqueza imóvel (terra)[100].

- Indicador de Stress Político (PSI) da Teoria Estrutural-Demográfica (Goldstone & Turchin): O potencial revolucionário de longo prazo modela-se como produto multiplicativo das pressões das massas (MMP), das elites (EMP) e das finanças estatais (SFD)[119]:$\Psi=MMP\times EMP\times SFD=[w^{-1}(N_{urb}/N)A_{20-29}]\times[(E/sN)\varepsilon^{-1}]\times[D\cdot(Dívida/PIB)]$Onde w⁻¹ é o inverso do salário relativo (salário médio dividido pelo PIB per capita), N_urb/N a taxa de urbanização, A_20–29 a proporção de jovens entre os 20 e os 29 anos (youth bulge), E/(sN) a superprodução de aspirantes a elite face aos cargos estatais disponíveis, ε⁻¹ o inverso do rendimento relativo das elites, D a desconfiança institucional e Dívida/PIB o rácio da dívida nacional (notado como dívida escalada pelo PIB na formulação de Turchin)[118].

### Dinâmicas Não Lineares de Ignição

Mesmo sob risco estrutural elevado, a rutura eclode apenas quando variáveis rápidas cruzam limiares críticos:

- Limiar de Austeridade (Ponticelli & Voth, 2020): Numa base de 24–25 países europeus (1919–2008), aumentos de despesa ou cortes ligeiros mantêm baixa agitação (< 1,4 incidentes/ano no índice CHAOS de greves gerais, motins, protestos, assassinatos e tentativas de revolução); acima de 3% do PIB em cortes, os distúrbios aumentam acentuadamente, e com cortes ≥ 5% do PIB, a agitação explode para cerca de 4 incidentes por ano — efeito amplificado por recessões e mais intenso em regimes com poucas restrições ao Executivo[22].

- Velocidade da Queda de Legitimidade e Deterrence Local (Epstein, 2002): Num modelo baseado em agentes, cada cidadão torna-se rebelde ativo se G - N > T, onde o agravo é $G=H(1-L)$ (privação × ilegitimidade) e o risco líquido é $N=R\cdot P$, com probabilidade percebida de detenção $P=1-e^{-k(C/A)_v}$ (k = 2,3, função do rácio local entre forças policiais C e manifestantes ativos A)[18]. Quando C/A cai de 1,0 para 0,10, o risco percebido desce de 90,0% para 20,5%[171]. Crucialmente, o modelo revela que uma erosão lenta e profunda de legitimidade (0,90 -> 0,20 em pequenos passos) é absorvida sem revolta porque os dissidentes são detidos isoladamente, ao passo que uma queda menor mas abrupta (0,90 -> 0,70 num único turno) desencadeia uma explosão simultânea[18].

- Falsificação de Preferências (Kuran) e Transição de Fase (Granovetter, 1978): Sob pressão repressiva, cidadãos escondem a sua hostilidade real, gerando estabilidade ilusória seguida de «surpresas revolucionárias»[228]. Na recursão de limiares de Granovetter (r(t+1) = F[r(t)]), para uma população com limiar médio fixo μ = 25%, aumentar ligeiramente a dispersão dos limiares de σ = 12,2 para σ = 12,3 provoca um salto descontínuo de 5,5% para 100% de mobilização[17].

[Figura doc2/image17: Limiares não lineares e tipo de regime definem se uma crise gera impeachment, golpe ou revolução]

### Catálogo de Condições de Gatilho (Precondições -> Crise -> Possíveis Desfechos)

As especificações abaixo estruturam a máquina de estados para os cinco modos centrais de rutura institucional, combinando precondições de vulnerabilidade, choques de disparo, mecânica interna de resolução e ramificações de desfecho.

#### Golpe de Estado Militar ou de Elite (Insider Ouster)

Na análise histórica de Milan Svolik (1945–2008), mais de dois terços (205 casos) dos líderes autoritários depostos por meios não constitucionais caíram às mãos de insiders do próprio aparelho estatal ou militar (contra apenas 16 por intervenção estrangeira), com taxas globais de sucesso golpista situadas entre 47% e 51%[230].

Precondições estruturais: Elevada influência militar prévia na governação (num estudo comparativo de 150 países ao longo de quatro décadas de um projeto MPA da LSE, emergiu como o preditor mais forte, mais de seis vezes superior à variável seguinte)[235]; histórico recente de golpes («armadilha do golpe», com um golpe nos últimos 5 anos a reduzir custos de coordenação e acrescentar ~10 p.p. ao risco previsto no referido estudo)[235]; regime na zona anocrática ou democracia recente com legado de ditadura militar (José António Cheibub demonstra que o legado militar explica grande parte da maior mortalidade histórica de democracias presidencialistas)[235]; envolvimento militar em empresas económicas próprias (que eleva significativamente golpes de oficiais superiores)[85]; baixa mecanização das forças armadas[238]; baixo personalismo (predispõe a golpes de remodelação) ou personalismo intermédio (predispõe a golpes de mudança de regime)[231]; e tribunais instrumentalizados em regimes de poder concentrado[235].

Crise / Gatilho imediato: Corte abrupto no orçamento, nos soldos ou na autonomia corporativa militar[84]; criação de uma nova força paramilitar de contrapeso (counterbalancing — Erica De Bruin demonstra que criar uma nova força aumenta as probabilidades de tentativa de golpe no ano seguinte, ainda que contrapesos já consolidados reduzam a taxa de sucesso)[239]; choque de receitas (R) ou queda de δ rompendo o pagamento à coligação W[16]; recessão aguda (-8% do PIB eleva o risco anual de golpe para ~6%) ou protestos intensos (5 grandes protestos/ano elevam-no para ~10%)[241]; ou derrota em guerra externa[243].

Resolução mecânica (Jogo de Coordenação de Naunihal Singh): O sucesso decide-se pela capacidade dos conspiradores de construir um fait accompli informativo (controlo de transmissões e nós críticos da capital) que convença o restante oficialato a aderir em vez de resistir[88]. Golpes liderados pelo topo (generais, ~50% das tentativas) dispõem de elevado capital coordenador e vencem cerca de dois terços das vezes; golpes de oficiais intermédios ou de baixa patente falham mais e produzem maior violência[88].

Possíveis desfechos:

- Golpe de Remodelação: Substitui o líder mantendo intacto o regime autocrático (~55% das saídas de ditadores no pós-guerra não provocaram colapso do regime)[52].

- Golpe Promissório ou Junta Militar: Os golpistas prometem restaurar a democracia (85% dos golpes bem-sucedidos pós-1990 contra 35% antes de 1990), frequentemente governando sob ditadura militar colegiada (mediana de 8 anos) antes de uma saída negociada[50].

- Golpe Falhado e Personalização: O líder sobrevive, purga rivais e acelera a concentração personalista com polícias políticas dedicadas[26].

- Cisão Coerciva e Guerra Civil: Quando existem forças de contrapeso leais a fações rivais, um golpe falhado pode escalar para guerra civil (cerca de 25% das guerras civis começam com cisões nas forças de segurança após golpes falhados)[248].

#### Impeachment Presidencial ou Destituição Constitucional

Em presidencialismos democráticos onde normas internacionais e controlo civil tornaram os golpes militares proibitivos, o impeachment opera como mecanismo civil de resolução de crises: 60% das crises presidenciais ocorridas na América Latina entre 1950 e 2004 não produziram colapso ao nível do regime[250].

Precondições estruturais: Presidencialismo com legislatura fragmentada e partidos pouco institucionalizados[252]; erosão do escudo legislativo (legislative shield, Aníbal Pérez-Liñán), quando a base leal ao presidente deixa de garantir a minoria de bloqueio parlamentar necessária para travar a abertura ou condenação[253]; elevada polarização afetiva e ideológica das elites (que reduz o custo político de destituir o rival)[256]; e imprensa investigativa independente com tribunais autónomos[250].

Crise / Gatilho imediato: Convergência de três fatores que oferecem pretexto e cobertura eleitoral aos desertores da coligação — escândalos mediáticos de corrupção ou abuso de poder, contração económica ou austeridade impopular (-8% do PIB eleva o risco anual de impeachment para ~4%) e mobilizações populares policlassistas (5 grandes protestos/ano elevam o risco anual de ~1% para ~7%) — operando por três percursos distintos: impeachment polarizado, escandalizado ou mobilizado[241].

Possíveis desfechos:

- Sobrevivência por Escudo Legislativo: Mesmo sob escândalo grave, o presidente reconstrói a minoria de bloqueio usando a caixa de ferramentas (pastas ministeriais e emendas) e trava o processo num dos obstáculos parlamentares[254].

- Destituição Constitucional ou Renúncia: O chefe do Executivo é afastado ou renuncia perante derrota iminente, assumindo o sucessor constitucional sem rutura democrática[251].

- Crise de Legitimidade por Estiramento Institucional: Se o Congresso manipular fundamentos jurídicos frágeis sob alta polarização afetiva, uma parcela substancial do eleitorado interpreta o processo como «golpe parlamentar», corroendo a confiança institucional[241].

- Autogolpe Preventivo: Se o presidente controlar forças de segurança ou tribunais e tentar dissolver o Congresso para evitar a remoção, a crise transforma-se em colapso de regime[69].

#### Revolução Social ou Levante Popular de Massas

Ao contrário dos golpes, as revoluções exigem o colapso simultâneo da capacidade estatal e uma coligação interclassista de massas e contra-elites[259]. Ditaduras personalistas e Estados rentistas dependentes de um único recurso são estruturalmente os regimes mais quebradiços quando perdem capacidade financeira[51].

Precondições estruturais: PSI (Ψ) elevado — sobreposição multiplicativa de compressão salarial urbana com youth bulge (A_20–29), superprodução de elites alienadas (EMP) e fragilidade fiscal acompanhada de desconfiança institucional (SFD)[119]; perceção simultânea de um Estado ineficaz e injusto (Jack Goldstone)[260]; base de apoio estreita (pequeno W e classe média privada não cooptada pelo Estado)[104]; e falsificação generalizada de preferências (Kuran) ocultando um elevado reservatório latente de agravo (G)[18].

Crise / Gatilho imediato: Choque súbito de legitimidade (derivada negativa abrupta dL/dt, como fraude eleitoral ostensiva, repressão letal de dissidentes emblemáticos ou escândalo de luxo em plena crise)[18]; choque fiscal ou pacote de austeridade ≥ 3%–5% do PIB[22]; disparada do preço de alimentos básicos[59]; ou derrota militar e perda de patrocínio internacional[259].

Resolução mecânica (Cascata + Tendência dos 3,5% + Defeção de Segurança): Ultrapassado o limiar crítico de Granovetter e reduzido o rácio local C/A de Epstein, a mobilização entra em cascata[17]. Segundo os dados NAVCO de Chenoweth e Stephan (323 campanhas entre 1900 e 2006), campanhas não violentas disciplinadas que mobilizam sustentadamente cerca de 3,5% da população no pico apresentam uma taxa histórica extraordinária de êxito — mas trata-se de uma tendência empírica e não de uma lei mecânica infalível (o Bahrein em 2011–2014 falhou apesar de ultrapassar 6% devido à coesão das forças de segurança e intervenção externa, enquanto a maioria das vitórias não violentas ocorreu abaixo dos 3,5%)[265]. Além disso, campanhas pós-2010 excessivamente dependentes de manifestações espontâneas via redes sociais, sem estrutura organizativa para negociar e sujeitas a infiltração estatal, exibem taxas de sucesso inferiores[87]. O fator mais decisivo é a defeção das forças de segurança: quando a disciplina não violenta transforma a repressão estatal em indignação (backfire) e induz militares ou polícias a desertar ou recusar ordens, a probabilidade de sucesso multiplica-se por 46 vezes[87]. Em contrapartida, a perda de disciplina não violenta (flancos radicais violentos) legitima a repressão indiscriminada — que reduz o êxito da campanha em cerca de 35% — e abre caminho à guerra civil[87].

Possíveis desfechos:

- Supressão e Endurecimento: Forças de segurança coesas esmagam a revolta, empurrando autocracias informacionais para regimes abertos de medo (regressed autocracy)[5].

- Transição Democrática: Mais provável em campanhas não violentas que derrubam juntas militares colegiadas ou regimes de partido dominante perante uma oposição moderada organizada[50].

- Nova Autocracia ou Ciclo Termidoriano: Mais de metade dos colapsos autocráticos entre 1946 e 2010 deu origem a uma nova ditadura (menos de 25% das mudanças de liderança autocrática resultaram em democracia), sendo a reincidência autoritária particularmente provável após o derrube coercivo de ditaduras personalistas (> 90% caem pela força e raramente democratizam)[19]. Na sequência revolucionária clássica, moderados iniciais tendem a ser deslocados por radicais e, depois, por uma reação autoritária[260].

#### Autogolpe e Erosão Democrática Gradual (Executive Aggrandizement)

Precondições estruturais: Vitória eleitoral de um líder ou partido antipluralista com maioria legislativa ou controlo partidário disciplinado[68]; polarização afetiva aguda levando eleitores a tolerar violações constitucionais do seu próprio campo para impedir o regresso do adversário existencial[152]; e instituições de controlo horizontal alteráveis por maiorias simples, referendos ou nomeações concentradas[69].

Crise / Gatilho imediato: Crise de segurança, choque económico ou impasse legislativo usado para invocar poderes de emergência, capturar o Tribunal Constitucional, subordinar a autoridade eleitoral (EMB) e marginalizar a burocracia profissional[68].

Possíveis desfechos:

- Retrocesso Evitado (Resiliência Democrática): Tribunais, burocracia (shirking/sabotage) e uma coligação oposicionista alargada retardam a captura institucional o suficiente para derrotar o incumbente em eleições ainda competitivas (verificado em 7 de 69 episódios completos de autocratização democrática no ERT entre 1900 e 2021)[71].

- Autocracia Eleitoral Consolidada: Após cerca de dois mandatos de erosão contínua (seguindo a sequência horizontal -> diagonal -> vertical), o campo de jogo torna-se estruturalmente desigual e a Poliarquia cai abaixo de 0,50[68].

#### Rebelião Armada, Guerra Civil ou Secessão Étnica

Precondições estruturais: Grande parcela da população excluída do Executivo central com base étnico-regional (na amostra EPR de 1946–2005, 90 dos 110 conflitos étnicos foram travados por grupos excluídos, e a grande maioria dos 60 conflitos secessionistas teve caráter étnico) ou perda recente de representação no poder central[80]; fraca presença infraestrutural do Estado na periferia[161]; Estado incoeso com elites segmentadas no centro[81]; e vizinhança conflituosa ou afinidades étnicas transfronteiriças (EPR-TEK)[120].

Crise / Gatilho imediato: Violência estatal indiscriminada contra protestos pacíficos do grupo excluído (inviabilizando a resistência civil não violenta)[121]; choque distributivo em regiões extrativas periféricas; ou golpe na capital que exclui abruptamente a fação étnico-regional rival[19].

Possíveis desfechos:

- Insurgência Prolongada e Desgaste Estatal: Conflito assimétrico que drena receitas fiscais e eleva o risco secundário de golpe militar na capital quando o governo aparenta estar a perder a guerra[243].

- Acordo de Partilha de Poder e Federalismo Incongruente: Concessão de autonomia territorial ou inclusão executiva para desarmar a rebelião[40].

- Secessão ou Colapso do Estado: Desintegração territorial e fragmentação da soberania central[81].

## 6. Integração Arquitetónica: O Ciclo de Turno do Simulador

Para que os cinco subsistemas gerem histórias emergentes credíveis sem guiões pré-programados, cada turno (trimestral ou semestral) do simulador deve executar cinco fases sequenciais acopladas:

- Fase Económica e Demográfica: Atualiza crescimento do PIB, inflação, salários relativos (w), dívida pública, receitas fiscais (limitadas pelo stock τ e rendas extrativas), urbanização e coorte jovem (A_20–29), recalculando o PSI (Ψ) e a receita disponível (R) para o orçamento e para a coligação vencedora (W)[119].

- Fase de Decisão Institucional e Veto Players: O jogador ou a IA apresenta propostas legislativas, orçamentais ou nomeações. O motor avalia a viabilidade verificando o winset dos veto players (em democracias) ou exigindo o acionamento da caixa de ferramentas presidencial (em presidencialismos com alto ICN)[35]. Reformas que ataquem tribunais, imprensa, burocracia ou o órgão eleitoral atualizam diretamente os subíndices de Poliarquia (P), Componente Liberal (L) e Personalismo (I_pers)[25].

- Fase de Execução Estatal e Integridade: Cada lei aprovada passa pelo filtro de capacidade infraestrutural — sofrendo decaimento multiplicativo de Pressman–Wildavsky (p_i^n), ajuste pela curva de autonomia–capacidade de Fukuyama e eventuais perdas por shirking ou sabotage burocrática[15]. Em paralelo, a equação IPI de Mungiu-Pippidi recalcula o equilíbrio de corrupção e captura do Estado, drenando eficiência orçamental e gerando risco de escândalos caso existam imprensa livre ou auditorias centrais ativas[14].

- Fase de Reação dos Grupos e Mercado Eleitoral: Os oito arquétipos de grupos de interesse atualizam a sua satisfação com base nos efeitos reais (pós-implementação) das políticas e, abaixo dos seus limiares, acionam o respetivo repertório de contestação[9]. Em turnos eleitorais, os partidos reposicionam-se segundo as regras de Laver–Sergenti no espaço tridimensional, os eleitores votam por proximidade ou clientelismo, e a engenharia eleitoral (M, S, fórmula divisora, dois turnos ou colégio eleitoral) converte votos em lugares e atualiza a polarização afetiva[11].

- Fase de Verificação de Sobrevivência e Transição: O motor testa as condições críticas de rutura — velocidade da queda de legitimidade (dL/dt), limiares de austeridade (≥ 3%–5% do PIB), transição de fase de Granovetter, perda do escudo legislativo, violação da restrição do Seletorado (W/S, δ) e coordenação militar de Singh — para decidir entre estabilidade, início/progressão de um Episódio de Transformação de Regime (ERT) ou crise terminal[18].

Com este acoplamento, cada decisão do jogador produz consequências de segunda ordem inteiramente endógenas: cortar impostos para evitar uma greve de investimentos do Grande Capital pode abrir um défice que exija cortes acima de 5% do PIB, desencadeando greves sindicais e uma cascata urbana liderada por jovens e contra-elites; se o jogador responder criando uma guarda paramilitar de contrapeso para conter as ruas, dispara no turno seguinte o risco de um golpe militar preventivo[22]. É precisamente essa cadeia de dilemas estruturais que sustenta a profundidade estratégica de um simulador político procedural.

#### Referências citadas

- Agent-Based Models for Policy Analysis - NCBI - NIH, [https://www.ncbi.nlm.nih.gov/books/NBK305903/](https://www.ncbi.nlm.nih.gov/books/NBK305903/)

- Generative Social Science: Studies in Agent-Based Computational, [http://www.cs.unibo.it/babaoglu/courses/cas/papers/Epstein%20-%202006%20-%20Generative%20Social%20Science%20Studies%20in%20Agent-Based%20Computational%20Modeling.pdf](http://www.cs.unibo.it/babaoglu/courses/cas/papers/Epstein%20-%202006%20-%20Generative%20Social%20Science%20Studies%20in%20Agent-Based%20Computational%20Modeling.pdf)

- (PDF) V-Dem's Conceptions of Democracy and Their Consequences, [https://www.researchgate.net/publication/370959363_V-Dem's_Conceptions_of_Democracy_and_Their_Consequences](https://www.researchgate.net/publication/370959363_V-Dem's_Conceptions_of_Democracy_and_Their_Consequences)

- (PDF) Regimes of the World (RoW): Opening New Avenues for the, [https://www.researchgate.net/publication/323861097_Regimes_of_the_World_RoW_Opening_New_Avenues_for_the_Comparative_Study_of_Political_Regimes](https://www.researchgate.net/publication/323861097_Regimes_of_the_World_RoW_Opening_New_Avenues_for_the_Comparative_Study_of_Political_Regimes)

- A Framework for Understanding Regime Transformation - V-Dem, [https://www.v-dem.net/media/publications/wp113.pdf](https://www.v-dem.net/media/publications/wp113.pdf)

- Measuring Democracy with Expert-Coded Data, [http://ijeais.org/wp-content/uploads/2026/10/IJAPR261010.pdf](http://ijeais.org/wp-content/uploads/2026/10/IJAPR261010.pdf)

- Structural power and political science in the post-crisis era, [https://cadmus.eui.eu/bitstreams/9e3b7f87-6492-51ec-b7fc-c56508e3ecb4/download](https://cadmus.eui.eu/bitstreams/9e3b7f87-6492-51ec-b7fc-c56508e3ecb4/download)

- The Logic of Collective Action - Wikipedia, [https://en.wikipedia.org/wiki/The_Logic_of_Collective_Action](https://en.wikipedia.org/wiki/The_Logic_of_Collective_Action)

- 'Repertoires of contention': examining concept, method, context and, [https://www.researchgate.net/publication/377507364_'Repertoires_of_contention'_examining_concept_method_context_and_practice](https://www.researchgate.net/publication/377507364_'Repertoires_of_contention'_examining_concept_method_context_and_practice)

- (PDF) Predicting Voter Ideology Using Machine Learning, [https://www.researchgate.net/publication/368802682_Predicting_Voter_Ideology_Using_Machine_Learning](https://www.researchgate.net/publication/368802682_Predicting_Voter_Ideology_Using_Machine_Learning)

- The Seat Product Model of the Effective Number of Assembly Parties, [https://www.cambridge.org/core/books/votes-from-seats/seat-product-model-of-the-effective-number-of-assembly-parties/13E787699C645056EA1158A8E2102D05](https://www.cambridge.org/core/books/votes-from-seats/seat-product-model-of-the-effective-number-of-assembly-parties/13E787699C645056EA1158A8E2102D05)

- Who Dislikes Whom? Affective Polarization between Pairs of Parties, [https://www.cambridge.org/core/journals/british-journal-of-political-science/article/who-dislikes-whom-affective-polarization-between-pairs-of-parties-in-western-democracies/4AAAA9771D0F4B0FB6A395E727F5154F](https://www.cambridge.org/core/journals/british-journal-of-political-science/article/who-dislikes-whom-affective-polarization-between-pairs-of-parties-in-western-democracies/4AAAA9771D0F4B0FB6A395E727F5154F)

- (PDF) Unpacking the Strength of the State - ResearchGate, [https://www.researchgate.net/publication/225231238_Unpacking_the_Strength_of_the_State_The_Utility_of_State_Infrastructural_Power](https://www.researchgate.net/publication/225231238_Unpacking_the_Strength_of_the_State_The_Utility_of_State_Infrastructural_Power)

- Measuring Control of Corruption by a New Index of Public Integrity, [https://www.researchgate.net/publication/305691593_Measuring_Control_of_Corruption_by_a_New_Index_of_Public_Integrity](https://www.researchgate.net/publication/305691593_Measuring_Control_of_Corruption_by_a_New_Index_of_Public_Integrity)

- Analyze implementation challenges (capacity, incentives, street, [https://www.varsitytutors.com/practice/subjects/college-political-science/lessons/policy-implementation](https://www.varsitytutors.com/practice/subjects/college-political-science/lessons/policy-implementation)

- Selectorate theory - Wikipedia, [https://en.wikipedia.org/wiki/Selectorate_theory](https://en.wikipedia.org/wiki/Selectorate_theory)

- Thresholds: Why Two Nearly Identical Crowds Do Opposite Things, [https://theholbrookreport.com/reports/thresholds-and-collective-behavior/](https://theholbrookreport.com/reports/thresholds-and-collective-behavior/)

- Modeling civil violence: An agent- based computational approach, [http://cse.unl.edu/~lksoh/Classes/CSCE475_875_Spring20/seminars/SeminarMatrix.pdf](http://cse.unl.edu/~lksoh/Classes/CSCE475_875_Spring20/seminars/SeminarMatrix.pdf)

- Autocratic Breakdown and Regime Transitions: A New Data Set, [https://www.researchgate.net/publication/272010840_Autocratic_Breakdown_and_Regime_Transitions_A_New_Data_Set](https://www.researchgate.net/publication/272010840_Autocratic_Breakdown_and_Regime_Transitions_A_New_Data_Set)

- Power Tool or Dull Blade? Selectorate Theory for Autocracies, [https://www.researchgate.net/publication/276455501_Power_Tool_or_Dull_Blade_Selectorate_Theory_for_Autocracies](https://www.researchgate.net/publication/276455501_Power_Tool_or_Dull_Blade_Selectorate_Theory_for_Autocracies)

- [https://amory-gethin.fr/files/pdf/GethinMartinez2025Handbook.pdf](https://amory-gethin.fr/files/pdf/GethinMartinez2025Handbook.pdf)

- Austerity and Anarchy: Budget Cuts and Social Unrest in Europe, [https://www.crei.cat/wp-content/uploads/users/working-papers/voth_austerity_anarchy.pdf](https://www.crei.cat/wp-content/uploads/users/working-papers/voth_austerity_anarchy.pdf)

- (PDF) Oligarchy - ResearchGate, [https://www.researchgate.net/publication/304584421_Oligarchy](https://www.researchgate.net/publication/304584421_Oligarchy)

- The Islamic Republic of Iran's Power Centers, [https://www.cfr.org/articles/islamic-republics-power-centers](https://www.cfr.org/articles/islamic-republics-power-centers)

- Structure of V-Dem Indices, Components, and Indicators, [https://www.v-dem.net/documents/73/structureofaggregation_v16.pdf](https://www.v-dem.net/documents/73/structureofaggregation_v16.pdf)

- A measure of personalism in dictatorships - CDN, [https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/0/12570/files/2017/10/PersMeasure-1ph2gwp.pdf](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/0/12570/files/2017/10/PersMeasure-1ph2gwp.pdf)

- Methodology - V-Dem, [https://www.v-dem.net/static/website/img/refs/methodologyv111.pdf](https://www.v-dem.net/static/website/img/refs/methodologyv111.pdf)

- Democratizing Democracy Indices - Lund University Publications, [https://lup.lub.lu.se/student-papers/record/9108870/file/9108871.pdf](https://lup.lub.lu.se/student-papers/record/9108870/file/9108871.pdf)

- Regimes In the World (RIW) - V-Dem, [https://www.v-dem.net/media/publications/v-dem_working_paper_2017_47.pdf](https://www.v-dem.net/media/publications/v-dem_working_paper_2017_47.pdf)

- Opening New Avenues for the Comparative Study of Political Regimes, [https://d-nb.info/1187355658/34](https://d-nb.info/1187355658/34)

- The “Regimes of the World” data: how do researchers measure, [https://ourworldindata.org/regimes-of-the-world-data](https://ourworldindata.org/regimes-of-the-world-data)

- Competitive Authoritarianism - Cambridge Assets, [https://assets.cambridge.org/97805218/82521/excerpt/9780521882521_excerpt.pdf](https://assets.cambridge.org/97805218/82521/excerpt/9780521882521_excerpt.pdf)

- V-DEM Democracy Report 2026, [https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf](https://www.v-dem.net/documents/75/V-Dem_Institute_Democracy_Report_2026_lowres.pdf)

- Democracy in Decline: The Economic Implications of Democratic, [https://bibliothek.wzb.eu/pdf/2025/v25-502.pdf](https://bibliothek.wzb.eu/pdf/2025/v25-502.pdf)

- Veto Players in Presidentialism, Parliamentarism, Multicameralism, [https://peacemaker.un.org/sites/default/files/document/files/2022/07/sbdecisionmakingposystems1995j.pdf](https://peacemaker.un.org/sites/default/files/document/files/2022/07/sbdecisionmakingposystems1995j.pdf)

- V-Dem Codebook V15 - March 2025 - Policy Commons, [https://policycommons.net/artifacts/19372155/codebook-v15/20272692/](https://policycommons.net/artifacts/19372155/codebook-v15/20272692/)

- Welcome to the Religion and State Project (RAS), [https://ras.thearda.com/](https://ras.thearda.com/)

- Beyond Presidentialism and Parliamentarism, [https://home.uchicago.edu/~tginsburg/pdf/workingpapers/Beyond%20PresidentialismAndParliamentarism.pdf](https://home.uchicago.edu/~tginsburg/pdf/workingpapers/Beyond%20PresidentialismAndParliamentarism.pdf)

- Beyond Presidentialism and Parliamentarism, [https://comparativeconstitutionsproject.org/wp-content/uploads/Beyond-Presidentialism-and-Parliamentarism.pdf](https://comparativeconstitutionsproject.org/wp-content/uploads/Beyond-Presidentialism-and-Parliamentarism.pdf)

- Summary of Lijphart: Patterns of democracy, [https://adambrown.info/p/notes/lijphart_patterns_of_democracy](https://adambrown.info/p/notes/lijphart_patterns_of_democracy)

- Structure of V-Dem Indices, Components, and Indicators, [https://www.v-dem.net/static/website/img/refs/structurev111.pdf](https://www.v-dem.net/static/website/img/refs/structurev111.pdf)

- The Politics of Authoritarian Rule - SciSpace, [https://scispace.com/pdf/the-politics-of-authoritarian-rule-2lgqt7kpsr.pdf](https://scispace.com/pdf/the-politics-of-authoritarian-rule-2lgqt7kpsr.pdf)

- [https://www.v-dem.net/documents/70/codebook_v16.pdf](https://www.v-dem.net/documents/70/codebook_v16.pdf)

- Iran: A Brief Study of the Theocratic Regime, [https://www.files.ethz.ch/isn/26514/PN05.07.pdf](https://www.files.ethz.ch/isn/26514/PN05.07.pdf)

- Jeffrey A. Winters - Oligarchy-Cambridge University Press (2011) PDF, [https://www.scribd.com/document/407136595/Jeffrey-A-Winters-Oligarchy-Cambridge-University-Press-2011-pdf](https://www.scribd.com/document/407136595/Jeffrey-A-Winters-Oligarchy-Cambridge-University-Press-2011-pdf)

- Oligarchy by Jeffrey A. Winters | Perspectives on Politics, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/oligarchy-by-jeffrey-a-winters/260318039C826647520FDF483DFAFCCD](https://www.cambridge.org/core/journals/perspectives-on-politics/article/oligarchy-by-jeffrey-a-winters/260318039C826647520FDF483DFAFCCD)

- The Coalitional Presidentialism Project - UK Data Service. ReShare, [https://reshare.ukdataservice.ac.uk/852003/6/ProjectOverview.pdf](https://reshare.ukdataservice.ac.uk/852003/6/ProjectOverview.pdf)

- Spin Dictators: The Changing Face of Tyranny in the 21st Century, [https://www.marcialpons.es/media/pdf/9780691211411.pdf](https://www.marcialpons.es/media/pdf/9780691211411.pdf)

- Islam, Theocratic Republicanism, and Governance in Iran, [https://www.researchgate.net/publication/396580448_Islam_Theocratic_Republicanism_and_Governance_in_Iran](https://www.researchgate.net/publication/396580448_Islam_Theocratic_Republicanism_and_Governance_in_Iran)

- Autocratic Breakdown and Regime Transitions: A New Data Set, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/autocratic-breakdown-and-regime-transitions-a-new-data-set/EBDB9E5E64CF899AD50B9ACC630B593F](https://www.cambridge.org/core/journals/perspectives-on-politics/article/autocratic-breakdown-and-regime-transitions-a-new-data-set/EBDB9E5E64CF899AD50B9ACC630B593F)

- Military Rule - CDN, [https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/0/12570/files/2014/06/GeddesFrantzWrightAR.pdf](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/0/12570/files/2014/06/GeddesFrantzWrightAR.pdf)

- (PDF) Autocracies: Their Duration and Motivation - ResearchGate, [https://www.researchgate.net/publication/275640285_Autocracies_Their_Duration_and_Motivation](https://www.researchgate.net/publication/275640285_Autocracies_Their_Duration_and_Motivation)

- PATTERNS OF DEMOCRACY, [https://commonweb.unifr.ch/artsdean/pub/gestens/f/as/files/4760/46386_131728.pdf](https://commonweb.unifr.ch/artsdean/pub/gestens/f/as/files/4760/46386_131728.pdf)

- Processos Decisórios em Sistemas Políticos, [https://www.gcpp.com.br/wp-content/uploads/2020/02/Aula-22-Tsebelis-Processo-Decis%C3%B3rio-1.pdf](https://www.gcpp.com.br/wp-content/uploads/2020/02/Aula-22-Tsebelis-Processo-Decis%C3%B3rio-1.pdf)

- Forthcoming GOVERNANCE, [http://www.uh.edu/democracy/tsebslis.pdf](http://www.uh.edu/democracy/tsebslis.pdf)

- Coalitional Presidentialism in Comparative Perspective: Minority, [https://www.researchgate.net/publication/323357869_Coalitional_Presidentialism_in_Comparative_Perspective_Minority_Presidents_in_Multiparty_Systems](https://www.researchgate.net/publication/323357869_Coalitional_Presidentialism_in_Comparative_Perspective_Minority_Presidents_in_Multiparty_Systems)

- Presidencialismo de coalizão: - SciELO, [https://www.scielo.br/j/rbcpol/a/fmVjS6nMXFZHFYBJ9jpwH9g/?lang=pt&format=pdf](https://www.scielo.br/j/rbcpol/a/fmVjS6nMXFZHFYBJ9jpwH9g/?lang=pt&format=pdf)

- Coalition Management and Governance Outcomes in Multiparty, [https://ora.ox.ac.uk/objects/uuid:f60db67d-9881-4384-b3b0-7e0479cdc7ae/files/rh989r526j](https://ora.ox.ac.uk/objects/uuid:f60db67d-9881-4384-b3b0-7e0479cdc7ae/files/rh989r526j)

- 1 RATIONAL REVOLUTIONS* Ronald Wintrobe Department of, [https://www.diw.de/sixcms/detail.php?id=41457](https://www.diw.de/sixcms/detail.php?id=41457)

- Mass Atrocities and their Prevention - Households in Conflict Network, [https://hicn.org/wp-content/uploads/2019/01/HiCN-WP-290.pdf](https://hicn.org/wp-content/uploads/2019/01/HiCN-WP-290.pdf)

- (PDF) 2 Some Lessons on the Efficiency of Democracy from a Study, [https://www.researchgate.net/publication/242306869_2_Some_Lessons_on_the_Efficiency_of_Democracy_from_a_Study_of_Dictatorship](https://www.researchgate.net/publication/242306869_2_Some_Lessons_on_the_Efficiency_of_Democracy_from_a_Study_of_Dictatorship)

- In Conversation with Sergei Guriev: Spin Dictators and Rising, [https://wheelerblog.london.edu/in-conversation-with-professor-sergei-guriev/](https://wheelerblog.london.edu/in-conversation-with-professor-sergei-guriev/)

- Political Cycles of Media Repression, [https://uni-freiburg.de/econ-iep/wp-content/uploads/sites/552/DP52_Political_Cycles_of_Media_Repression.pdf](https://uni-freiburg.de/econ-iep/wp-content/uploads/sites/552/DP52_Political_Cycles_of_Media_Repression.pdf)

- Episodes of regime transformation | Journal of Peace Research, [https://academic.oup.com/jpr/article/61/6/967/8364875](https://academic.oup.com/jpr/article/61/6/967/8364875)

- Episodes of Regime Transformation (ERT) dataset - V-Dem, [https://www.v-dem.net/documents/9/ert_codebook.pdf](https://www.v-dem.net/documents/9/ert_codebook.pdf)

- V-DEM Democracy Report 2025 25 Years of Autocratization, [https://www.v-dem.net/documents/60/V-dem-dr__2025_lowres.pdf](https://www.v-dem.net/documents/60/V-dem-dr__2025_lowres.pdf)

- Relatório da Democracia 2025 - V-Dem, [https://www.v-dem.net/documents/63/V-DemDemocracyReport_portuguese_2025_lowres.pdf](https://www.v-dem.net/documents/63/V-DemDemocracyReport_portuguese_2025_lowres.pdf)

- Executive Aggrandizement and Its Outcomes - V-Dem, [https://www.v-dem.net/media/publications/UWP_54.pdf](https://www.v-dem.net/media/publications/UWP_54.pdf)

- Democratic backsliding - Wikipedia, [https://en.wikipedia.org/wiki/Democratic_backsliding](https://en.wikipedia.org/wiki/Democratic_backsliding)

- Declining Democracy, a Case of Democratic Backsliding or, [https://lup.lub.lu.se/luur/download?func=downloadFile&recordOId=9143704&fileOId=9143792](https://lup.lub.lu.se/luur/download?func=downloadFile&recordOId=9143704&fileOId=9143792)

- Institutional Order in Episodes of Autocratization - V-Dem, [https://v-dem.net/media/publications/WP_133.pdf](https://v-dem.net/media/publications/WP_133.pdf)

- 6 Formal models and theories, [https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/FF1FE7BF90F76273F8C8F499C06847D3/9781139016179c6_p158-193_CBO.pdf/formal_models_and_theories.pdf](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/FF1FE7BF90F76273F8C8F499C06847D3/9781139016179c6_p158-193_CBO.pdf/formal_models_and_theories.pdf)

- Journal of Theoretical Politics - Lisa Blaydes, [https://blaydes.people.stanford.edu/sites/g/files/sbiybj24621/files/media/file/democracy.pdf](https://blaydes.people.stanford.edu/sites/g/files/sbiybj24621/files/media/file/democracy.pdf)

- The Fourth Wave of Democracy and Dictatorship: Noncooperative, [https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/7EF10B22E6D5DF8FC0A3A04C69EE3F52/9780511751769c2_p58-95_CBO.pdf/fourth_wave_of_democracy_and_dictatorship_noncooperative_transitions_in_the_postcommunist_world.pdf](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/7EF10B22E6D5DF8FC0A3A04C69EE3F52/9780511751769c2_p58-95_CBO.pdf/fourth_wave_of_democracy_and_dictatorship_noncooperative_transitions_in_the_postcommunist_world.pdf)

- (PDF) TRANSITIONAL PARADIGM AS AN EXPLANATION FOR THE, [https://www.researchgate.net/publication/280897091_TRANSITIONAL_PARADIGM_AS_AN_EXPLANATION_FOR_THE_DEMOCRATIZATION_PROCESSES](https://www.researchgate.net/publication/280897091_TRANSITIONAL_PARADIGM_AS_AN_EXPLANATION_FOR_THE_DEMOCRATIZATION_PROCESSES)

- Remaking the Working Class and its Power - rs21, [https://revsoc21.uk/2014/06/01/remaking-the-working-class-and-its-power/](https://revsoc21.uk/2014/06/01/remaking-the-working-class-and-its-power/)

- Book Summary: The Logic of Collective Action by Mancur Olson, [https://www.tosummarise.com/book-summary-the-logic-of-collective-action-by-mancur-olson/](https://www.tosummarise.com/book-summary-the-logic-of-collective-action-by-mancur-olson/)

- Summary of Olson: The logic of collective action, [https://adambrown.info/p/notes/olson_the_logic_of_collective_action](https://adambrown.info/p/notes/olson_the_logic_of_collective_action)

- (PDF) Mancur Olson's Collective Action Theory 50 Years Later. A, [https://www.researchgate.net/publication/313106752_Mancur_Olson's_Collective_Action_Theory_50_Years_Later_A_View_From_The_Institutionalist_Perspective](https://www.researchgate.net/publication/313106752_Mancur_Olson's_Collective_Action_Theory_50_Years_Later_A_View_From_The_Institutionalist_Perspective)

- Why Do Ethnic Groups Rebel? New Data and Analysis, [https://www.almendron.com/tribuna/wp-content/uploads/2020/07/why-do-ethnic-groups-rebel.pdf](https://www.almendron.com/tribuna/wp-content/uploads/2020/07/why-do-ethnic-groups-rebel.pdf)

- Ethnic Politics and Armed Conflict: A Configurational Analysis of a, [http://www.columbia.edu/~aw2951/EthnicPoliticsArmedConflict.pdf](http://www.columbia.edu/~aw2951/EthnicPoliticsArmedConflict.pdf)

- Ethnic Politics and Armed Conflict: A Configurational Analysis of a, [https://www.researchgate.net/publication/254077897_Ethnic_Politics_and_Armed_Conflict_A_Configurational_Analysis_of_a_New_Global_Data_Set](https://www.researchgate.net/publication/254077897_Ethnic_Politics_and_Armed_Conflict_A_Configurational_Analysis_of_a_New_Global_Data_Set)

- 1 armed servants: agency, oversight and civil-military relations, [https://repository.bilkent.edu.tr/server/api/core/bitstreams/ac3641f8-4247-4199-a37c-d8d96f396b19/content](https://repository.bilkent.edu.tr/server/api/core/bitstreams/ac3641f8-4247-4199-a37c-d8d96f396b19/content)

- Coups d'état and Defense Spending: A Counterfactual Analysis - IRIS, [https://iris.imtlucca.it/bitstream/20.500.11771/30898/1/Bove%20Nistico%20PC.pdf](https://iris.imtlucca.it/bitstream/20.500.11771/30898/1/Bove%20Nistico%20PC.pdf)

- Coup-Proofing and Military Effectiveness in Interstate Wars, 1967–99, [https://www.researchgate.net/publication/227573830_Coup-Proofing_and_Military_Effectiveness_in_Interstate_Wars_1967-99](https://www.researchgate.net/publication/227573830_Coup-Proofing_and_Military_Effectiveness_in_Interstate_Wars_1967-99)

- CIVIL-MILITARY RELATIONS THEORY AND MILITARY, [https://spaef.org/file.php?id=178](https://spaef.org/file.php?id=178)

- The decline in success of nonviolent conflicts - Uppsala universitet, [https://journals.uu.se/pax-et-bellum/article/download/140/155](https://journals.uu.se/pax-et-bellum/article/download/140/155)

- Seizing Power | Hopkins Press, [https://www.press.jhu.edu/books/title/10989/seizing-power?srsltid=AfmBOoqfcftRxjukSAmPbC1cylxQCSAYm4sX0-G6annKOOMeXv-fAQ3R](https://www.press.jhu.edu/books/title/10989/seizing-power?srsltid=AfmBOoqfcftRxjukSAmPbC1cylxQCSAYm4sX0-G6annKOOMeXv-fAQ3R)

- Structural Power and Bank Bailouts in the United Kingdom and the, [https://sps.unibocconi.eu/sites/default/files/files/media/attachments/Culpepper%252020140313121145.pdf](https://sps.unibocconi.eu/sites/default/files/files/media/attachments/Culpepper%252020140313121145.pdf)

- The structural political power of firms – and its boundaries, [https://researchportal.helsinki.fi/files/1004826049/The_structural_political_power_of_firms_and_its_boundaries.pdf](https://researchportal.helsinki.fi/files/1004826049/The_structural_political_power_of_firms_and_its_boundaries.pdf)

- What determines the structural power of business? City mayors and, [https://dlabac.org/wp-content/uploads/2017/02/reinke_dlabac_svpw_structural_power.pdf](https://dlabac.org/wp-content/uploads/2017/02/reinke_dlabac_svpw_structural_power.pdf)

- Politics is no Match for Business: Charles Lindblom, Elon Musk and, [https://socialscienceworks.org/2022/04/30614/politics-is-no-match-for-business-charles-lindblom-elon-musk-and-the-privileged-position-of-business/](https://socialscienceworks.org/2022/04/30614/politics-is-no-match-for-business-charles-lindblom-elon-musk-and-the-privileged-position-of-business/)

- Structural power and corporate governance under asset manager, [https://osf.io/download/4uesc/](https://osf.io/download/4uesc/)

- Structural Power and the Politics of Bank Capital Regulation in the UK, [https://eprints.whiterose.ac.uk/id/eprint/92761/5/Structural%20power.pdf](https://eprints.whiterose.ac.uk/id/eprint/92761/5/Structural%20power.pdf)

- Mancur Olson The Logic of, [https://users.ssc.wisc.edu/~peoliver/SOC924/Articles/olsonlogic.pdf](https://users.ssc.wisc.edu/~peoliver/SOC924/Articles/olsonlogic.pdf)

- Social-Movements-1768-2004-by-Charles-Tilly.pdf, [https://voidnetwork.gr/wp-content/uploads/2016/09/Social-Movements-1768-2004-by-Charles-Tilly.pdf](https://voidnetwork.gr/wp-content/uploads/2016/09/Social-Movements-1768-2004-by-Charles-Tilly.pdf)

- Forces of Labor: Workers' Movements and Globalization Since 1870, [https://files.libcom.org/files/Beverly_J._Silver-Forces_of_Labor__Workers'_Movements_and_Globalization_Since_1870_(Cambridge_Studies_in_Comparative_Politics)__-Cambridge_University_Press(2003).pdf](https://files.libcom.org/files/Beverly_J._Silver-Forces_of_Labor__Workers'_Movements_and_Globalization_Since_1870_(Cambridge_Studies_in_Comparative_Politics)__-Cambridge_University_Press(2003).pdf)

- Fiscal consolidation and political instability, [https://www.imk-boeckler.de/data/downloads/OEA/Veranstaltungen/2026/v_2026_10_24_heimberger.pdf](https://www.imk-boeckler.de/data/downloads/OEA/Veranstaltungen/2026/v_2026_10_24_heimberger.pdf)

- Lord, Peasant … and Tractor? Agricultural Mechanization, Moore's, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/lord-peasant-and-tractor-agricultural-mechanization-moores-thesis-and-the-emergence-of-democracy/0D322FCC606F75D44D9446358F3B9690](https://www.cambridge.org/core/journals/perspectives-on-politics/article/lord-peasant-and-tractor-agricultural-mechanization-moores-thesis-and-the-emergence-of-democracy/0D322FCC606F75D44D9446358F3B9690)

- Economic Origins of Dictatorship and Democracy by | PDF - Scribd, [https://www.scribd.com/document/762759097/Economic-Origins-of-Dictatorship-and-Democracy-By](https://www.scribd.com/document/762759097/Economic-Origins-of-Dictatorship-and-Democracy-By)

- Social Origins of Dictatorship and Democracy - Wikipedia, [https://en.wikipedia.org/wiki/Social_Origins_of_Dictatorship_and_Democracy](https://en.wikipedia.org/wiki/Social_Origins_of_Dictatorship_and_Democracy)

- The Politics of Land Reform - Autocracy and Redistribution, [https://api.pageplace.de/preview/DT0400.9781316405376_A25763282/preview-9781316405376_A25763282.pdf](https://api.pageplace.de/preview/DT0400.9781316405376_A25763282/preview-9781316405376_A25763282.pdf)

- Working, Shirking, and Sabotage in Times of Democratic Backsliding, [https://www.cambridge.org/core/books/democratic-backsliding-and-public-administration/working-shirking-and-sabotage-in-times-of-democratic-backsliding-an-experimental-study-in-brazil/DC5EE1F4720DC462C15DB65E0176B12A](https://www.cambridge.org/core/books/democratic-backsliding-and-public-administration/working-shirking-and-sabotage-in-times-of-democratic-backsliding-an-experimental-study-in-brazil/DC5EE1F4720DC462C15DB65E0176B12A)

- Middle Class Support for Autocracies Podcast #32, [https://democracyparadox.com/2021/01/26/middle-class-support-for-autocracies-podcast-32/](https://democracyparadox.com/2021/01/26/middle-class-support-for-autocracies-podcast-32/)

- Bureaucratic Structure and Bureaucratic Performance in Less, [https://escholarship.org/content/qt0sb0w38d/qt0sb0w38d.pdf?v=lg](https://escholarship.org/content/qt0sb0w38d/qt0sb0w38d.pdf?v=lg)

- Administrative Backsliding - eui cadmus, [https://cadmus.eui.eu/bitstreams/ba6681ea-566b-5e05-825e-ef192dabc8b1/download](https://cadmus.eui.eu/bitstreams/ba6681ea-566b-5e05-825e-ef192dabc8b1/download)

- ações e reações: mecanismos de opressão à burocracia e suas, [https://repositorio.ipea.gov.br/server/api/core/bitstreams/2b1d029f-1c3e-4f5a-93a8-030d1d591d8b/content](https://repositorio.ipea.gov.br/server/api/core/bitstreams/2b1d029f-1c3e-4f5a-93a8-030d1d591d8b/content)

- Exit, Voice, and Sabotage: Public Service Motivation and Guerrilla, [https://academic.oup.com/jpart/article/32/2/416/6327462](https://academic.oup.com/jpart/article/32/2/416/6327462)

- State Dependency and the Limits of Middle Class Support for, [https://www.brynrosenfeld.com/research/state-dependency](https://www.brynrosenfeld.com/research/state-dependency)

- Autocratic Middle Class: How State Dependency Reduces the, [https://academic.oup.com/psq/article-abstract/137/1/169/6848754](https://academic.oup.com/psq/article-abstract/137/1/169/6848754)

- Nations Under God: How Churches Use Moral Authority to Influence, [https://politicalscience.stanford.edu/publications/nations-under-god-how-churches-use-moral-authority-influence-policy](https://politicalscience.stanford.edu/publications/nations-under-god-how-churches-use-moral-authority-influence-policy)

- Nations Under God: How Churches Use Moral Authority to Influence, [https://therestjournal.com/wp-content/uploads/2019/03/JGA_Vol_5_No_1_2_BR_4.pdf](https://therestjournal.com/wp-content/uploads/2019/03/JGA_Vol_5_No_1_2_BR_4.pdf)

- Book Review: Nations under God: How Churches Use - ProQuest, [https://www.proquest.com/docview.pagelayout.endsession:ping?t:ac=2211193119](https://www.proquest.com/docview.pagelayout.endsession:ping?t:ac=2211193119)

- Weapons of the Meek: How Churches Influence Public Policy, [https://scispace.com/papers/weapons-of-the-meek-how-churches-influence-public-policy-557k3rad8l](https://scispace.com/papers/weapons-of-the-meek-how-churches-influence-public-policy-557k3rad8l)

- Nations under God: How Churches Use Moral Authority to Influence, [https://www.goodreads.com/book/show/25796222-nations-under-god](https://www.goodreads.com/book/show/25796222-nations-under-god)

- APSA2016 Inglehart and Norris Populism 31-7-2016, [https://ces.fas.harvard.edu/uploads/files/events/Inglehart-and-Norris-Populism.pdf](https://ces.fas.harvard.edu/uploads/files/events/Inglehart-and-Norris-Populism.pdf)

- Structural-Demographic Theory - Peter Turchin, [https://peterturchin.com/research/structural-demographic-theory](https://peterturchin.com/research/structural-demographic-theory)

- Hypotheses Testing for the Structural-Demographic Model for, [https://www.sociostudies.org/almanac/articles/hypotheses_testing_for_the_structural-demographic_mo-_del_for_political_instability_and_social_unres/](https://www.sociostudies.org/almanac/articles/hypotheses_testing_for_the_structural-demographic_mo-_del_for_political_instability_and_social_unres/)

- Modeling Social Pressures Toward Political Instability - eScholarship, [https://escholarship.org/content/qt6qp8x28p/qt6qp8x28p.pdf?v=lg](https://escholarship.org/content/qt6qp8x28p/qt6qp8x28p.pdf?v=lg)

- Ethnic Power Relations (EPR) Dataset Family 2021, [https://icr.ethz.ch/data/epr/](https://icr.ethz.ch/data/epr/)

- Does Ethnopolitical Exclusion Cause Civil War Onset via, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/does-ethnopolitical-exclusion-cause-civil-war-onset-via-grievances-evidence-from-15-case-studies/CE5513B67D98E4911DD709EBA0BCEB2A](https://www.cambridge.org/core/journals/perspectives-on-politics/article/does-ethnopolitical-exclusion-cause-civil-war-onset-via-grievances-evidence-from-15-case-studies/CE5513B67D98E4911DD709EBA0BCEB2A)

- Cleavage (politics) - Wikipedia, [https://en.wikipedia.org/wiki/Cleavage_(politics)](https://en.wikipedia.org/wiki/Cleavage_(politics))

- Bryn Rosenfeld: The Autocratic Middle Class. How State, [https://sreview.soc.cas.cz/pdfs/csr/2022/06/11.pdf](https://sreview.soc.cas.cz/pdfs/csr/2022/06/11.pdf)

- Objectifying the Measurement of Voter Ideology With Expert Data, [https://osf.io/download/6jmga/](https://osf.io/download/6jmga/)

- Changing Voting Dimensions in the European Parliament, 2004-2021, [https://www.eustudies.org/conference/papers/download/887](https://www.eustudies.org/conference/papers/download/887)

- Data Set Description for Chapter 8: The CHES Dataset, [https://www.foundationsofeuropeanpolitics.com/project/chapter8/](https://www.foundationsofeuropeanpolitics.com/project/chapter8/)

- CHES-Europe — Chapel Hill Expert Survey, [https://www.chesdata.eu/ches-europe/](https://www.chesdata.eu/ches-europe/)

- sakhadib/LLM-Ideoplasticity - GitHub, [https://github.com/sakhadib/LLM-Ideoplasticity](https://github.com/sakhadib/LLM-Ideoplasticity)

- Cultural Backlash - the United Nations, [https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2018/09/Norris_Inglehart_Cultural_Backlash_Overview_Chapter-1.pdf](https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2018/09/Norris_Inglehart_Cultural_Backlash_Overview_Chapter-1.pdf)

- (PDF) Cleavage theory meets Europe's crises: Lipset, Rokkan, and, [https://www.researchgate.net/publication/329825634_Cleavage_theory_meets_Europe's_crises_Lipset_Rokkan_and_the_transnational_cleavage](https://www.researchgate.net/publication/329825634_Cleavage_theory_meets_Europe's_crises_Lipset_Rokkan_and_the_transnational_cleavage)

- Trade and the transnational cleavage in European party politics, [https://www.tandfonline.com/doi/full/10.1080/13501763.2023.2245443](https://www.tandfonline.com/doi/full/10.1080/13501763.2023.2245443)

- A computational model of spatial politics: Hotelling-downs model as, [https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0352242](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0352242)

- Policy and the Dynamics of Political Competition, [http://simulation.su/uploads/files/default/2005-laver-1.pdf](http://simulation.su/uploads/files/default/2005-laver-1.pdf)

- Spatial models of political competition with endogenous political, [https://royalsocietypublishing.org/rstb/article/362/1485/1711/58240/Spatial-models-of-political-competition-with](https://royalsocietypublishing.org/rstb/article/362/1485/1711/58240/Spatial-models-of-political-competition-with)

- Simulating Party Competition in Dynamic Voter Distributions - Uni Graz, [https://static.uni-graz.at/fileadmin/sowi-zentren/Schumpeter-Centre/GSC_Discussion_Paper/32_Geyer_and_Mellacher_2024.pdf](https://static.uni-graz.at/fileadmin/sowi-zentren/Schumpeter-Centre/GSC_Discussion_Paper/32_Geyer_and_Mellacher_2024.pdf)

- Strategic voting in two-round elections: confirming the learning, [https://www.tandfonline.com/doi/full/10.1080/14782804.2024.2415679](https://www.tandfonline.com/doi/full/10.1080/14782804.2024.2415679)

- Seat product model - Wikipedia, [https://en.wikipedia.org/wiki/Seat_product_model](https://en.wikipedia.org/wiki/Seat_product_model)

- Electoral districts as samples from the national population, [https://www.chrishanretty.co.uk/20251217-districts-as-samples.pdf](https://www.chrishanretty.co.uk/20251217-districts-as-samples.pdf)

- Effective number of parties - Wikipedia, [https://en.wikipedia.org/wiki/Effective_number_of_parties](https://en.wikipedia.org/wiki/Effective_number_of_parties)

- Nationwide threshold of representation - eScholarship.org, [https://escholarship.org/content/qt8cm3z51t/qt8cm3z51t_noSplash_41781df46e1f4b3f2649afcdc3bfa99b.pdf](https://escholarship.org/content/qt8cm3z51t/qt8cm3z51t_noSplash_41781df46e1f4b3f2649afcdc3bfa99b.pdf)

- CDL-AD(2008)037 Or. Engl. - The Council of Europe, [https://www.coe.int/documents/268333607/300678634/CDL-AD%282008%29037-e.pdf/02471627-b802-6575-e41e-cbb51ecedf47?t=1783344880729](https://www.coe.int/documents/268333607/300678634/CDL-AD%282008%29037-e.pdf/02471627-b802-6575-e41e-cbb51ecedf47?t=1783344880729)

- Proportional Representation - Moritz College of Law, [https://moritzlaw.osu.edu/sites/default/files/2026-06/Chapter%203.pdf](https://moritzlaw.osu.edu/sites/default/files/2026-06/Chapter%203.pdf)

- Gallagher index - Wikipedia, [https://en.wikipedia.org/wiki/Gallagher_index](https://en.wikipedia.org/wiki/Gallagher_index)

- Proportionality, Disproportional&y and Electoral Systems, [https://www.almendron.com/tribuna/wp-content/uploads/2017/03/proportionality-disproportionality-and-electoral-systems.pdf](https://www.almendron.com/tribuna/wp-content/uploads/2017/03/proportionality-disproportionality-and-electoral-systems.pdf)

- Understanding electoral system changes - Lancaster University, [https://www.lancaster.ac.uk/fass/events/epop2013/docs/RUIZRUFINO_EPOP_SEPT2013.pdf](https://www.lancaster.ac.uk/fass/events/epop2013/docs/RUIZRUFINO_EPOP_SEPT2013.pdf)

- What's the difference between open and closed list proportional, [https://electoral-reform.org.uk/whats-the-difference-between-open-and-closed-list-proportional-representation/](https://electoral-reform.org.uk/whats-the-difference-between-open-and-closed-list-proportional-representation/)

- Summary of Carey and Shugart: Incentives to cultivate a personal vote, [https://adambrown.info/p/notes/carey_and_shugart_incentives_to_cultivate_a_personal_vote](https://adambrown.info/p/notes/carey_and_shugart_incentives_to_cultivate_a_personal_vote)

- (PDF) Incentives for Personal Votes and Women's Representation in, [https://www.researchgate.net/publication/258130252_Incentives_for_Personal_Votes_and_Women's_Representation_in_Legislatures](https://www.researchgate.net/publication/258130252_Incentives_for_Personal_Votes_and_Women's_Representation_in_Legislatures)

- Proportional representation decreases political polarization, [https://www.fairvote.ca/01/04/2026/proportional-representation-decreases-political-polarization/](https://www.fairvote.ca/01/04/2026/proportional-representation-decreases-political-polarization/)

- BUILDING LEGISLATIVE SUPPORT IN A MULTIPARTY PRESIDENTI, [https://repositorio.fgv.br/bitstreams/7051589f-8893-4100-a828-640b3c52a4a2/download](https://repositorio.fgv.br/bitstreams/7051589f-8893-4100-a828-640b3c52a4a2/download)

- Linking Party Preferences and the Composition of Government: A, [https://www.cambridge.org/core/journals/political-science-research-and-methods/article/linking-party-preferences-and-the-composition-of-government-a-new-standard-for-evaluating-the-performance-of-electoral-democracy/DBF930444AAE0762B37C470A4C69A50E](https://www.cambridge.org/core/journals/political-science-research-and-methods/article/linking-party-preferences-and-the-composition-of-government-a-new-standard-for-evaluating-the-performance-of-electoral-democracy/DBF930444AAE0762B37C470A4C69A50E)

- Effect of Electoral Seat Bias on Political Polarization - arXiv, [https://arxiv.org/html/2602.08160v1](https://arxiv.org/html/2602.08160v1)

- Vulnerability of democratic electoral systems - arXiv, [https://arxiv.org/html/2308.10066v1](https://arxiv.org/html/2308.10066v1)

- Susceptibilities of Democratic Electoral Systems - WUR eDepot, [https://edepot.wur.nl/678164](https://edepot.wur.nl/678164)

- Two-Round Presidential Election Systems - IRIS, [https://iris.uniroma1.it/retrieve/a858b9d9-3b9f-4fea-b7c1-40a9fe5fb2fa/Passarelli_Runoff_2022.pdf](https://iris.uniroma1.it/retrieve/a858b9d9-3b9f-4fea-b7c1-40a9fe5fb2fa/Passarelli_Runoff_2022.pdf)

- Shortcomings of the Current System of Electing the President 1, [https://www.nationalpopularvote.com/sites/default/files/202410/chapter-1-every-vote-equal-5th-edition-2024-9-1.pdf](https://www.nationalpopularvote.com/sites/default/files/202410/chapter-1-every-vote-equal-5th-edition-2024-9-1.pdf)

- Ending the Electoral College - JHU - School of Government and Policy, [https://sgp.jhu.edu/primers/the-electoral-college/](https://sgp.jhu.edu/primers/the-electoral-college/)

- The Electoral College and Our Broken Presidential Election System, [https://ash.harvard.edu/articles/the-electoral-college-and-our-broken-presidential-election-system/](https://ash.harvard.edu/articles/the-electoral-college-and-our-broken-presidential-election-system/)

- Inversions in US Presidential Elections: 1836–2016 - PMC - NIH, [https://pmc.ncbi.nlm.nih.gov/articles/PMC10782436/](https://pmc.ncbi.nlm.nih.gov/articles/PMC10782436/)

- Can proportional representation create better governance?, [https://protectdemocracy.org/work/can-proportional-representation-create-better-governance/](https://protectdemocracy.org/work/can-proportional-representation-create-better-governance/)

- The Utility of State Infrastructural Power - Sign in, [https://pure.manchester.ac.uk/ws/files/19670251/POST-PEER-REVIEW-PUBLISHERS-DOCUMENT.PDF](https://pure.manchester.ac.uk/ws/files/19670251/POST-PEER-REVIEW-PUBLISHERS-DOCUMENT.PDF)

- Is Administrative Capacity a Useful Concept? Review of the ... - LSE, [https://personal.lse.ac.uk/addisonh/papers/ac_concept.pdf](https://personal.lse.ac.uk/addisonh/papers/ac_concept.pdf)

- state capacity as power: a conceptual framework, [https://ces.fas.harvard.edu/uploads/files/events/State-Capacity-as-Power-September-2016.pdf](https://ces.fas.harvard.edu/uploads/files/events/State-Capacity-as-Power-September-2016.pdf)

- The origins of state capacity: Property rights, taxation, and politics, [https://www.lse.ac.uk/economics/Assets/Documents/personal-pages/tim-besley/selected-publications/the-origins-of-state-capacity.pdf](https://www.lse.ac.uk/economics/Assets/Documents/personal-pages/tim-besley/selected-publications/the-origins-of-state-capacity.pdf)

- NBER WORKING PAPER SERIES STATE CAPACITY, CONFLICT, [https://www.nber.org/system/files/working_papers/w15088/w15088.pdf](https://www.nber.org/system/files/working_papers/w15088/w15088.pdf)

- State capacity, conflict and development, [https://www.lse.ac.uk/economics/Assets/Documents/personal-pages/tim-besley/selected-publications/state-capacity-conflict-and-development.pdf](https://www.lse.ac.uk/economics/Assets/Documents/personal-pages/tim-besley/selected-publications/state-capacity-conflict-and-development.pdf)

- PROPERTY RIGHTS, TAXATION, AND POLITICS Timothy Besley, [https://www.nber.org/system/files/working_papers/w13028/w13028.pdf](https://www.nber.org/system/files/working_papers/w13028/w13028.pdf)

- (PDF) State Capacity, Conflict and Development - ResearchGate, [https://www.researchgate.net/publication/50903014_State_Capacity_Conflict_and_Development](https://www.researchgate.net/publication/50903014_State_Capacity_Conflict_and_Development)

- Pressman & Wildavsky's Implementation Model, [https://www.atlas101.ca/pm/concepts/pressman-wildavskys-implementation-model/](https://www.atlas101.ca/pm/concepts/pressman-wildavskys-implementation-model/)

- Pressman and Wildavsky | PDF - Scribd, [https://www.scribd.com/doc/255631845/Pressman-and-Wildavsky](https://www.scribd.com/doc/255631845/Pressman-and-Wildavsky)

- [unknown_url](http://docs.google.com/unknown_url)

- Bureaucratic Quality and the Gap between Implementation Burden, [https://www.researchgate.net/publication/375516257_Bureaucratic_Quality_and_the_Gap_between_Implementation_Burden_and_Administrative_Capacities](https://www.researchgate.net/publication/375516257_Bureaucratic_Quality_and_the_Gap_between_Implementation_Burden_and_Administrative_Capacities)

- Bureaucratic Quality and the Gap between Implementation Burden, [https://www.cambridge.org/core/journals/american-political-science-review/article/bureaucratic-quality-and-the-gap-between-implementation-burden-and-administrative-capacities/D4F1B8007FCA4753D2803F3EFC8A84A9](https://www.cambridge.org/core/journals/american-political-science-review/article/bureaucratic-quality-and-the-gap-between-implementation-burden-and-administrative-capacities/D4F1B8007FCA4753D2803F3EFC8A84A9)

- (PDF) Bureaucracy and Growth: A Cross-National Analysis of the, [https://www.researchgate.net/publication/272581551_Bureaucracy_and_Growth_A_Cross-National_Analysis_of_the_Effects_of_Weberian_State_Structures_on_Economic_Growth](https://www.researchgate.net/publication/272581551_Bureaucracy_and_Growth_A_Cross-National_Analysis_of_the_Effects_of_Weberian_State_Structures_on_Economic_Growth)

- A Cross-National Analysis of the Effects of "Weberian" State, [https://homepage.ntu.edu.tw/~kslin/macro2009/Evans%20and%20Rauch%201999.pdf](https://homepage.ntu.edu.tw/~kslin/macro2009/Evans%20and%20Rauch%201999.pdf)

- Combating Corruption in Singapore: What Can Be Learned?, [https://www.researchgate.net/publication/227505949_Combating_Corruption_in_Singapore_What_Can_Be_Learned](https://www.researchgate.net/publication/227505949_Combating_Corruption_in_Singapore_What_Can_Be_Learned)

- Working Paper 314 January 2013 What Is Governance?, [https://www.cgdev.org/sites/default/files/1426906_file_Fukuyama_What_Is_Governance.pdf](https://www.cgdev.org/sites/default/files/1426906_file_Fukuyama_What_Is_Governance.pdf)

- What is Governance?, [https://www.files.ethz.ch/isn/159182/1426906_file_Fukuyama_What_Is_Governance.pdf](https://www.files.ethz.ch/isn/159182/1426906_file_Fukuyama_What_Is_Governance.pdf)

- Particularism's Empire | Journal of Democracy, [https://www.journalofdemocracy.org/articles/particularisms-empire/](https://www.journalofdemocracy.org/articles/particularisms-empire/)

- Index of Public Integrity Methodology - Corruption Risk Forecast, [https://corruptionrisk.org/ipi-methodology/](https://corruptionrisk.org/ipi-methodology/)

- A note on What causes change in governance and How to measure, [https://www.againstcorruption.eu/wp-content/uploads/2015/05/A-Note-how-to-understand-and-measure-public-integrity-.pdf](https://www.againstcorruption.eu/wp-content/uploads/2015/05/A-Note-how-to-understand-and-measure-public-integrity-.pdf)

- Testing the Rentier State Theory - Journal of Global Analysis, [https://therestjournal.com/wp-content/uploads/2019/03/JGA_Vol_5_No_1_2_A_3.pdf](https://therestjournal.com/wp-content/uploads/2019/03/JGA_Vol_5_No_1_2_A_3.pdf)

- Oil's Impact on Democracy: Ross 2001 | PDF - Scribd, [https://www.scribd.com/document/921529602/Does-Oil-Hinder-Democracy](https://www.scribd.com/document/921529602/Does-Oil-Hinder-Democracy)

- Politics of the Resource Curse: A Review - Oxford Handbooks, [https://escholarship.org/content/qt9cm6h1rk/qt9cm6h1rk.pdf](https://escholarship.org/content/qt9cm6h1rk/qt9cm6h1rk.pdf)

- Book Review – The Oil Curse: How Petroleum Wealth Shapes, [https://www.brookings.edu/articles/book-review-the-oil-curse-how-petroleum-wealth-shapes-the-development-of-nations/](https://www.brookings.edu/articles/book-review-the-oil-curse-how-petroleum-wealth-shapes-the-development-of-nations/)

- Measuring Control of Corruption by a New Index of Public Integrity, [https://iris.luiss.it/retrieve/7384dcf5-2b02-4823-b88e-96ce1d487e06/Measuring%20Control%20of%20Corruption%20by%20a%20New%20Index%20of%20Public%20Integrity.pdf](https://iris.luiss.it/retrieve/7384dcf5-2b02-4823-b88e-96ce1d487e06/Measuring%20Control%20of%20Corruption%20by%20a%20New%20Index%20of%20Public%20Integrity.pdf)

- (PDF) From Corruption to State Capture: A New Analytical, [https://www.researchgate.net/publication/269113674_From_Corruption_to_State_Capture_A_New_Analytical_Framework_with_Empirical_Applications_from_Hungary](https://www.researchgate.net/publication/269113674_From_Corruption_to_State_Capture_A_New_Analytical_Framework_with_Empirical_Applications_from_Hungary)

- From corruption to state capture: - Government Transparency Institute, [https://www.govtransparency.eu/wp-content/uploads/2015/11/GTI_WP2014_1_Fazekas-Toth_HUcapture_generaljournal_141128.pdf](https://www.govtransparency.eu/wp-content/uploads/2015/11/GTI_WP2014_1_Fazekas-Toth_HUcapture_generaljournal_141128.pdf)

- The theory of the captured state | InnoK Living Lab, [https://livinglab.hu/en/knowledge-base/the-theory-of-the-captured-state/](https://livinglab.hu/en/knowledge-base/the-theory-of-the-captured-state/)

- Corruption as a Self-Reinforcing Trap: Implications for Reform Strategy, [https://openknowledge.worldbank.org/bitstreams/315ebb89-420f-5a49-b6e6-d70f5807c9bf/download](https://openknowledge.worldbank.org/bitstreams/315ebb89-420f-5a49-b6e6-d70f5807c9bf/download)

- CORRUPTION AS A SELF-REINFORCING “TRAP”: IMPLICATIONS, [https://www.gu.se/sites/default/files/2020-05/2019_10_Stephenson.pdf](https://www.gu.se/sites/default/files/2020-05/2019_10_Stephenson.pdf)

- (PDF) Anti-corruption: The indirect 'big bang' approach, [https://www.researchgate.net/publication/233058668_Anti-corruption_The_indirect_'big_bang'_approach](https://www.researchgate.net/publication/233058668_Anti-corruption_The_indirect_'big_bang'_approach)

- Anti-Corruption – A Big Bang Theory - Göteborgs universitet, [https://www.gu.se/sites/default/files/2020-05/2007_3_Rothstein.pdf](https://www.gu.se/sites/default/files/2020-05/2007_3_Rothstein.pdf)

- ACCOUNTABILITY AND CORRUPTION, [https://knowledgehub.transparencycdn.org/helpdesk/Links_between_accountability_and_corruption.pdf](https://knowledgehub.transparencycdn.org/helpdesk/Links_between_accountability_and_corruption.pdf)

- Limited Access Orders - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/906591468315558892/pdf/WPS4359.pdf](https://documents1.worldbank.org/curated/en/906591468315558892/pdf/WPS4359.pdf)

- Rethinking the Problems of Development and Violence, [https://www.researchgate.net/publication/259552628_Limited_Access_Orders_Rethinking_the_Problems_of_Development_and_Violence](https://www.researchgate.net/publication/259552628_Limited_Access_Orders_Rethinking_the_Problems_of_Development_and_Violence)

- Limited Access Orders: An Introduction to the Conceptual Framework, [https://www.researchgate.net/publication/292111051_Limited_access_orders_An_introduction_to_the_conceptual_framework](https://www.researchgate.net/publication/292111051_Limited_access_orders_An_introduction_to_the_conceptual_framework)

- Monitoring Corruption: Evidence from a Field Experiment in Indonesia, [https://www.povertyactionlab.org/sites/default/files/research-paper/27_Olken_Monitoring_Corruption.pdf](https://www.povertyactionlab.org/sites/default/files/research-paper/27_Olken_Monitoring_Corruption.pdf)

- Can Top-down Monitoring Crowd-Out Grassroots Participation?, [https://foteinitzachrista.github.io/MyWebsite/GHT_corruption.pdf](https://foteinitzachrista.github.io/MyWebsite/GHT_corruption.pdf)

- Do Government Audits Reduce Corruption - GitHub Pages, [https://berkeley-econ.github.io/ffinan-site/papers/published/Finan_PoliticalSelection.pdf](https://berkeley-econ.github.io/ffinan-site/papers/published/Finan_PoliticalSelection.pdf)

- Electoral Accountability and Corruption: Evidence from the Audits of, [https://eml.berkeley.edu/~ffinan/Finan_Termlimits.pdf](https://eml.berkeley.edu/~ffinan/Finan_Termlimits.pdf)

- Do Government Audits Reduce Corruption? Estimating the Impacts, [https://ungated.research.bowdoin.edu/article/5932](https://ungated.research.bowdoin.edu/article/5932)

- Anti-Corruption Institutions: Some History and Theory* Avinash Dixit, [https://www.princeton.edu/~dixitak/home/IEAConf_Dixit_Rev.pdf](https://www.princeton.edu/~dixitak/home/IEAConf_Dixit_Rev.pdf)

- Anti-corruption Reform – Evolution or Big Bang? | EBA, [https://eba.se/en/reports/anti-corruption-reform-evolution-or-big-bang/5020/](https://eba.se/en/reports/anti-corruption-reform-evolution-or-big-bang/5020/)

- Anti-corruption reform – evolution or big bang?, [https://eba.se/app/uploads/2016/12/2016_08_webb_Tillganp.pdf](https://eba.se/app/uploads/2016/12/2016_08_webb_Tillganp.pdf)

- Building Blocks of Politics: An Overview of Selectorate Theory, [https://www.lesswrong.com/posts/N6jeLwEzGpE45ucuS/building-blocks-of-politics-an-overview-of-selectorate](https://www.lesswrong.com/posts/N6jeLwEzGpE45ucuS/building-blocks-of-politics-an-overview-of-selectorate)

- Matt Golder - Selectorate Theory, [http://mattgolder.com/files/teaching/selectorate_handouts.pdf](http://mattgolder.com/files/teaching/selectorate_handouts.pdf)

- Selectorate Theory - LessWrong, [https://www.lesswrong.com/w/selectorate-theory](https://www.lesswrong.com/w/selectorate-theory)

- Consequences of Elite Uncertainty Under Authoritarian Rule - arXiv, [https://arxiv.org/html/2408.01887v1](https://arxiv.org/html/2408.01887v1)

- Authoritarian Survival, Resilience, and the Selectorate Theory, [https://websites.umich.edu/~jkhanson/resources/gallagher_hanson11.pdf](https://websites.umich.edu/~jkhanson/resources/gallagher_hanson11.pdf)

- Democracy and the Logic of Political Survival, [https://www.cambridge.org/core/journals/american-political-science-review/article/democracy-and-the-logic-of-political-survival/7491213337F77D8CB765BD8BA8899197](https://www.cambridge.org/core/journals/american-political-science-review/article/democracy-and-the-logic-of-political-survival/7491213337F77D8CB765BD8BA8899197)

- The Politics of Authoritarian Rule, [https://www.cambridge.org/core/books/politics-of-authoritarian-rule/7F78A8828A5714F0BE74E44A90A44868](https://www.cambridge.org/core/books/politics-of-authoritarian-rule/7F78A8828A5714F0BE74E44A90A44868)

- Countering Coups: Leadership Succession Rules in Dictatorships, [https://www.researchgate.net/publication/301553794_Countering_Coups_Leadership_Succession_Rules_in_Dictatorships](https://www.researchgate.net/publication/301553794_Countering_Coups_Leadership_Succession_Rules_in_Dictatorships)

- [https://www.systemicpeace.org/vlibrary/PITFForecastingInstabilityAJPS2010.pdf](https://www.systemicpeace.org/vlibrary/PITFForecastingInstabilityAJPS2010.pdf)

- The Future is a Moving Target: Predicting Political Instability, [https://www.researchgate.net/publication/331233334_The_Future_is_a_Moving_Target_Predicting_Political_Instability](https://www.researchgate.net/publication/331233334_The_Future_is_a_Moving_Target_Predicting_Political_Instability)

- (PDF) Revolution and Democracy in the Twenty-First Century, [https://www.researchgate.net/publication/379680772_Revolution_and_Democracy_in_the_Twenty-First_Century](https://www.researchgate.net/publication/379680772_Revolution_and_Democracy_in_the_Twenty-First_Century)

- The Future is a Moving Target: Predicting Political Instability, [https://www.cambridge.org/core/journals/british-journal-of-political-science/article/future-is-a-moving-target-predicting-political-instability/0028744BE1AFF83F879E7759D798D88A](https://www.cambridge.org/core/journals/british-journal-of-political-science/article/future-is-a-moving-target-predicting-political-instability/0028744BE1AFF83F879E7759D798D88A)

- PITF democracy indicator - GitHub Pages, [https://xmarquez.github.io/democracyData/reference/pitf.html](https://xmarquez.github.io/democracyData/reference/pitf.html)

- Democracy and Economic Development* Adam Przeworski, [https://as.nyu.edu/content/dam/nyu-as/faculty/documents/sisson.pdf](https://as.nyu.edu/content/dam/nyu-as/faculty/documents/sisson.pdf)

- Modernization: Theories and Facts - World Politics 49:2, [https://www.la.utexas.edu/users/chenry/core/Course%20Materials/Przeworski97/Adam%20Przeworski%20and%20Fernando%20Papaterra%20Limongi%20Neto%20-%20Modernization%20Theories%20and%20Facts%20-%20World%20Politics%20492.htm](https://www.la.utexas.edu/users/chenry/core/Course%20Materials/Przeworski97/Adam%20Przeworski%20and%20Fernando%20Papaterra%20Limongi%20Neto%20-%20Modernization%20Theories%20and%20Facts%20-%20World%20Politics%20492.htm)

- Capitalism, Development, and Democracy, [https://periodicos.fgv.br/bjpe/article/download/95738/89207/222712](https://periodicos.fgv.br/bjpe/article/download/95738/89207/222712)

- The New Competitive Authoritarianism - IS MUNI, [https://is.muni.cz/el/fss/jaro2020/POLn4002/um/Levitsky_Way_2020.pdf](https://is.muni.cz/el/fss/jaro2020/POLn4002/um/Levitsky_Way_2020.pdf)

- (PDF) Economic Origins of Dictatorship and Democracy. By Daron, [https://www.researchgate.net/publication/231791256_Economic_Origins_of_Dictatorship_and_Democracy_By_Daron_Acemoglu_and_James_A_Robinson_Cambridge_and_New_York_Cambridge_University_Press_2006_416p_35_cloth](https://www.researchgate.net/publication/231791256_Economic_Origins_of_Dictatorship_and_Democracy_By_Daron_Acemoglu_and_James_A_Robinson_Cambridge_and_New_York_Cambridge_University_Press_2006_416p_35_cloth)

- (PDF) The 2010 Structural-Demographic Forecast for the 2010, [https://www.researchgate.net/publication/338545369_The_2010_Structural-Demographic_Forecast_for_the_2010-2020_Decade_A_Retrospective_Assessment](https://www.researchgate.net/publication/338545369_The_2010_Structural-Demographic_Forecast_for_the_2010-2020_Decade_A_Retrospective_Assessment)

- (PDF) Fiscal consolidation and political instability - ResearchGate, [https://www.researchgate.net/publication/404638793_Fiscal_consolidation_and_political_instability](https://www.researchgate.net/publication/404638793_Fiscal_consolidation_and_political_instability)

- Modeling civil violence: An agent-based computational approach, [https://www.pnas.org/doi/10.1073/pnas.092080199](https://www.pnas.org/doi/10.1073/pnas.092080199)

- Repositório ISCTE-IUL - Lisboa, [https://repositorio.iscte-iul.pt/bitstreams/84932d2f-8c7f-4d03-adac-70d0ff1ad65c/download](https://repositorio.iscte-iul.pt/bitstreams/84932d2f-8c7f-4d03-adac-70d0ff1ad65c/download)

- Preference falsification - Wikipedia, [https://en.wikipedia.org/wiki/Preference_falsification](https://en.wikipedia.org/wiki/Preference_falsification)

- Threshold Models of Collective Behavior II: The Predictability, [https://sociologicalscience.com/download/vol-7/december/SocSci_v7_628to648.pdf](https://sociologicalscience.com/download/vol-7/december/SocSci_v7_628to648.pdf)

- Book Review: Seizing Power - TheGeoPolity, [https://thegeopolity.com/2020/11/20/book-review-seizing-power/](https://thegeopolity.com/2020/11/20/book-review-seizing-power/)

- Personalism, Coups, and Assassinations - CDN, [https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/b/13577/files/2021/09/PersAssassinations_CPSreduced.pdf](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/b/13577/files/2021/09/PersAssassinations_CPSreduced.pdf)

- (PDF) Resilient Autocrats: Negotiation vs. Repression in War and, [https://www.researchgate.net/publication/397214903_Resilient_Autocrats_Negotiation_vs_Repression_in_War_and_Rebellion_in_Post-Soviet_Eurasia](https://www.researchgate.net/publication/397214903_Resilient_Autocrats_Negotiation_vs_Repression_in_War_and_Rebellion_in_Post-Soviet_Eurasia)

- The Role of the Military in Syrian Politics and the 2011 Uprising, [https://www.insightturkey.com/articles/the-role-of-the-military-in-syrian-politics-and-the-2011-uprising](https://www.insightturkey.com/articles/the-role-of-the-military-in-syrian-politics-and-the-2011-uprising)

- (PDF) How do the Variations in Military Organization Influence the, [https://www.researchgate.net/publication/355370880_How_do_the_Variations_in_Military_Organization_Influence_the_Implementation_of_Economic_Coup_Proofing_Mechanisms_in_the_MENA_Region_The_Cases_of_Jordan_Syria_and_Egypt](https://www.researchgate.net/publication/355370880_How_do_the_Variations_in_Military_Organization_Influence_the_Implementation_of_Economic_Coup_Proofing_Mechanisms_in_the_MENA_Region_The_Cases_of_Jordan_Syria_and_Egypt)

- Predicting coups with economic model - LSE, [https://www.lse.ac.uk/school-of-public-policy/study/master-of-public-administration/capstone/can-we-predict-which-countries-are-most-at-risk-of-a-coup](https://www.lse.ac.uk/school-of-public-policy/study/master-of-public-administration/capstone/can-we-predict-which-countries-are-most-at-risk-of-a-coup)

- The Politics of Authoritarian Rule - ResearchGate, [https://www.researchgate.net/publication/289162554_The_politics_of_authoritarian_rule](https://www.researchgate.net/publication/289162554_The_politics_of_authoritarian_rule)

- Presidentialism, Parliamentarism, and Democracy, [https://web.stanford.edu/~jrodden/oslo/cheibub.pdf](https://web.stanford.edu/~jrodden/oslo/cheibub.pdf)

- How Mechanization Shapes Coups - White Rose Research Online, [https://eprints.whiterose.ac.uk/id/eprint/192022/1/00104140221100194.pdf](https://eprints.whiterose.ac.uk/id/eprint/192022/1/00104140221100194.pdf)

- Preventing Coups d'état: How Counterbalancing Works | Request PDF, [https://www.researchgate.net/publication/314295734_Preventing_Coups_d'etat_How_Counterbalancing_Works](https://www.researchgate.net/publication/314295734_Preventing_Coups_d'etat_How_Counterbalancing_Works)

- Coup-proofing: latent concept and measurement | Political Science, [https://www.cambridge.org/core/journals/political-science-research-and-methods/article/coupproofing-latent-concept-and-measurement/79EC01CC0FB5E00F9F8FE79CE1D01DAC](https://www.cambridge.org/core/journals/political-science-research-and-methods/article/coupproofing-latent-concept-and-measurement/79EC01CC0FB5E00F9F8FE79CE1D01DAC)

- IMPEACHMENT OR BACKSLIDING? Threats to democracy in the, [https://www.scielo.br/j/rbcsoc/a/5fNc9G8V36HhP8c4NQYjtxK/?lang=en&format=pdf](https://www.scielo.br/j/rbcsoc/a/5fNc9G8V36HhP8c4NQYjtxK/?lang=en&format=pdf)

- (PDF) IMPEACHMENT OR BACKSLIDING? Threats to democracy in, [https://www.researchgate.net/publication/329811803_IMPEACHMENT_OR_BACKSLIDING_Threats_to_democracy_in_the_twenty-first_century](https://www.researchgate.net/publication/329811803_IMPEACHMENT_OR_BACKSLIDING_Threats_to_democracy_in_the_twenty-first_century)

- The impact of coups d'état on civil war duration - ResearchGate, [https://www.researchgate.net/publication/277552772_The_impact_of_coups_d'etat_on_civil_war_duration](https://www.researchgate.net/publication/277552772_The_impact_of_coups_d'etat_on_civil_war_duration)

- Seizing Power: The Strategic Logic of Military Coups 1421413361, [https://dokumen.pub/seizing-power-the-strategic-logic-of-military-coups-1421413361-9781421413365.html](https://dokumen.pub/seizing-power-the-strategic-logic-of-military-coups-1421413361-9781421413365.html)

- Power Concentration (Chapter 4) - How Dictatorships Work, [https://www.cambridge.org/core/books/how-dictatorships-work/power-concentration/74EC2F0CAE7F1E9C9AD9DB72E8708AE5](https://www.cambridge.org/core/books/how-dictatorships-work/power-concentration/74EC2F0CAE7F1E9C9AD9DB72E8708AE5)

- Why Dictatorships Fall (Chapter 8), [https://www.cambridge.org/core/books/how-dictatorships-work/why-dictatorships-fall/2D04CE2B80CB358F2C843F4FB3C15092](https://www.cambridge.org/core/books/how-dictatorships-work/why-dictatorships-fall/2D04CE2B80CB358F2C843F4FB3C15092)

- Elite Purges and Political Violence in Authoritarian Regimes, [https://repository.lsu.edu/cgi/viewcontent.cgi?article=5535&context=gradschool_dissertations](https://repository.lsu.edu/cgi/viewcontent.cgi?article=5535&context=gradschool_dissertations)

- #Reviewing How to Prevent Coups d'État - The Strategy Bridge, [https://thestrategybridge.org/the-bridge/2021/6/7/reviewing-how-to-prevent-coups-detat](https://thestrategybridge.org/the-bridge/2021/6/7/reviewing-how-to-prevent-coups-detat)

- Erica De Bruin - IPRA Foundation, [https://iprafoundation.org/erica-de-bruin/](https://iprafoundation.org/erica-de-bruin/)

- Impeachment presidencial e a nova instabilidade política na, [https://revista.compolitica.org/index.php/revista/article/download/106/109](https://revista.compolitica.org/index.php/revista/article/download/106/109)

- (Anibal Perez-Linan) Presidential Impeachment | PDF - Scribd, [https://www.scribd.com/document/312109579/Anibal-Perez-Linan-Presidential-Impeachment](https://www.scribd.com/document/312109579/Anibal-Perez-Linan-Presidential-Impeachment)

- Presidential Instability in Latin America: Why Institutionalized Parties, [https://www.cambridge.org/core/journals/government-and-opposition/article/presidential-instability-in-latin-america-why-institutionalized-parties-matter/1309E205E537C023C9C62CA933E144EB](https://www.cambridge.org/core/journals/government-and-opposition/article/presidential-instability-in-latin-america-why-institutionalized-parties-matter/1309E205E537C023C9C62CA933E144EB)

- Presidential Impeachment and the New Political Instability in Latin, [https://www.researchgate.net/publication/39730928_Presidential_Impeachment_and_the_New_Political_Instability_in_Latin_America](https://www.researchgate.net/publication/39730928_Presidential_Impeachment_and_the_New_Political_Instability_in_Latin_America)

- The Politics of Presidential Impeachment in Latin America, [https://www.researchgate.net/publication/361466098_Tenuous_Pacts_and_Multiparty_Coalitions_The_Politics_of_Presidential_Impeachment_in_Latin_America](https://www.researchgate.net/publication/361466098_Tenuous_Pacts_and_Multiparty_Coalitions_The_Politics_of_Presidential_Impeachment_in_Latin_America)

- Oversight or Representation? Public Opinion and Impeachment, [https://www.ssoar.info/ssoar/bitstream/handle/document/83855/ssoar-lsq-2021-2-llanos_et_al-Oversight_or_Representation_Public_Opinion.pdf?sequence=1](https://www.ssoar.info/ssoar/bitstream/handle/document/83855/ssoar-lsq-2021-2-llanos_et_al-Oversight_or_Representation_Public_Opinion.pdf?sequence=1)

- elite polarization, mass mobilization, and corruption scandals, [https://www.researchgate.net/publication/405812659_Overcoming_impeachment_hurdles_elite_polarization_mass_mobilization_and_corruption_scandals](https://www.researchgate.net/publication/405812659_Overcoming_impeachment_hurdles_elite_polarization_mass_mobilization_and_corruption_scandals)

- The Politics of Presidential Impeachment in Latin America, [https://www.cambridge.org/core/services/aop-cambridge-core/content/view/46B5241FE5E01BE8E7B62857F1852C58/S0022216X22000219a.pdf/tenuous_pacts_and_multiparty_coalitions_the_politics_of_presidential_impeachment_in_latin_america.pdf](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/46B5241FE5E01BE8E7B62857F1852C58/S0022216X22000219a.pdf/tenuous_pacts_and_multiparty_coalitions_the_politics_of_presidential_impeachment_in_latin_america.pdf)

- Presidential Impeachment and the New Political Instability in Latin, [https://www.scielo.edu.uy/j/rucp/a/7QPCXRZ4NDpJCsWLpCpcx6f/?lang=es](https://www.scielo.edu.uy/j/rucp/a/7QPCXRZ4NDpJCsWLpCpcx6f/?lang=es)

- Explain revolutions and regime change drivers - Varsity Tutors, [https://www.varsitytutors.com/learner/subjects/college-political-science/lessons/revolutions-and-regime-change](https://www.varsitytutors.com/learner/subjects/college-political-science/lessons/revolutions-and-regime-change)

- POLI 333B. Issues in Comparative Politics: Social Revolutions, [https://blogs.ubc.ca/socialrevolutions/files/2013/07/Session-2-Studying-Social-Revolutions-for-blog.pptx](https://blogs.ubc.ca/socialrevolutions/files/2013/07/Session-2-Studying-Social-Revolutions-for-blog.pptx)

- A Scientific Civilizational Perspective On The Theory Of Revolution, [https://scholarsarchive.byu.edu/cgi/viewcontent.cgi?article=1934&context=ccr](https://scholarsarchive.byu.edu/cgi/viewcontent.cgi?article=1934&context=ccr)

- Revolutions against the State (Chapter 21) - The New Handbook of, [https://www.cambridge.org/core/books/new-handbook-of-political-sociology/revolutions-against-the-state/8FD0F8B015A6952CE40C2C4DA0E4009C](https://www.cambridge.org/core/books/new-handbook-of-political-sociology/revolutions-against-the-state/8FD0F8B015A6952CE40C2C4DA0E4009C)

- TOWARD A FOURTH GENERATION OF REVOLUTIONARY THEORY, [https://bcpolscima.wordpress.com/wp-content/uploads/2011/08/toward-a-fourth-generation-of-revolutionary-theory.pdf](https://bcpolscima.wordpress.com/wp-content/uploads/2011/08/toward-a-fourth-generation-of-revolutionary-theory.pdf)

- The rise of competitive authoritarianism - SciSpace, [https://scispace.com/pdf/the-rise-of-competitive-authoritarianism-3y8yhwlsih.pdf](https://scispace.com/pdf/the-rise-of-competitive-authoritarianism-3y8yhwlsih.pdf)

- CARR CENTER FOR HUMAN RIGHTS POLICY HARVARD, [https://www.hks.harvard.edu/sites/default/files/2024-05/Erica%20Chenoweth_2020-005.pdf](https://www.hks.harvard.edu/sites/default/files/2024-05/Erica%20Chenoweth_2020-005.pdf)

- Civil Resistance and the 3.5% Rule: An Overview - Commons Library, [https://commonslibrary.org/chenoweth-3-5percent-rule/](https://commonslibrary.org/chenoweth-3-5percent-rule/)

- (PDF) Decline in success of nonviolent conflicts - ResearchGate, [https://www.researchgate.net/publication/369167485_Decline_in_success_of_nonviolent_conflicts](https://www.researchgate.net/publication/369167485_Decline_in_success_of_nonviolent_conflicts)

- "The Black Knight Rises” - DiVA Portal, [https://www.diva-portal.org/smash/get/diva2:1762802/FULLTEXT01.pdf](https://www.diva-portal.org/smash/get/diva2:1762802/FULLTEXT01.pdf)

- Explainable models for forecasting the emergence of political ... - PMC, [https://pmc.ncbi.nlm.nih.gov/articles/PMC8321219/](https://pmc.ncbi.nlm.nih.gov/articles/PMC8321219/)
