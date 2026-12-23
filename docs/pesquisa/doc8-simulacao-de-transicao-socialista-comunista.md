<!-- Gerado por tools/convert-docs.mjs a partir de "8- Simulação de Transição Socialista-Comunista.docx". Não editar à mão. -->
<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\dots" no fim: cortada no original. [123] é citação. -->

# Arquitetura Sistêmica para Simulação da Transição Socialista a uma Economia sem Dinheiro

Modelar a transição de uma economia capitalista ou mista até a abolição gradual do dinheiro em um simulador político-econômico procedural exige tratar a mudança de modo de produção não como uma troca linear de decretos, mas como um sistema dinâmico acoplado em cinco camadas: estrutura de propriedade, algoritmo de alocação, infraestrutura informacional, base biofísica/energética e equilíbrio político-externo. O motor do jogo deve impor uma tensão estrutural permanente: abolir o dinheiro prematuramente — antes de existirem integração produtiva, telemetria em tempo real, superávit energético líquido e controle democrático efetivo — colapsa a coordenação e força recuos mercantis, como ocorreu no Comunismo de Guerra soviético (1918–1921)[1]. Por outro lado, estacionar em uma economia de comando burocratizada sem sinais confiáveis de demanda nem orçamento rígido aprisiona a sociedade na economia de escassez crônica analisada por János Kornai e na cristalização de uma casta dirigente (nomenklatura) descrita por Milovan Djilas[4].

Ao mesmo tempo, as trajetórias históricas de reforma parcial ou socialismo de mercado — como a autogestão iugoslava ou o sistema de preços duplos (dual-track) da China pós-1978 — revelam dilemas igualmente simuláveis: aliviar gargalos microeconômicos reintroduzindo mecanismos de mercado reduz filas e eleva a oferta no curto prazo, mas gera desemprego estrutural, desigualdade regional, inflação ou recomposição gradual da acumulação privada de capital[7]. Este documento traduz esse acervo histórico e o debate teórico do Problema do Cálculo Econômico (Mises, Hayek, Lange, Neurath, Kantorovich, Beer, Cockshott, Kornai, Dapprich e Saros) em mecânicas, equações de estado, métricas pós-monetárias, gargalos endógenos, choques externos calibrados empiricamente e um mapa executável de transição fase a fase.

## 1. Fases da Transição Institucional e Pré-Requisitos de Desbloqueio

Para evitar que o arco de jogo se comporte como um trilho determinista, a transição deve ser modelada como uma máquina de estados com quatro fases principais, duas ramificações híbridas (Socialismo de Mercado e Recuo Tático/Misto) e gatilhos de regressão acionados por crises produtivas, energéticas ou políticas. Na teoria marxista clássica — particularmente na Crítica do Programa de Gotha (1875) —, Karl Marx não distingue terminologicamente "socialismo" e "comunismo" como o fará a ortodoxia soviética posterior, mas identifica três momentos claros: o período de transformação política revolucionária, uma primeira fase marcada por "estigmas da velha sociedade" (em que o consumo individual ainda é mediado por certificados de tempo de trabalho) e uma fase superior regida pelo princípio "de cada qual segundo sua capacidade, a cada qual segundo suas necessidades"[12]. Para fins de simulação procedural, convém desdobrar essa trajetória em quatro estágios operacionais.

### Fase 1: Ruptura, Estatização das Alturas de Comando, Cooperativização e Reforma Agrária

O jogador assume o comando em uma economia capitalista ou mista e precisa quebrar o poder estrutural do capital privado sem paralisar a produção básica. Historicamente, essa etapa combinou reforma agrária, estatização de bancos, infraestrutura e grandes indústrias, e cooperativização progressiva de pequenos produtores. No Chile de Salvador Allende (1970–1973), o governo buscou uma transição democrática ocupando o Estado, nacionalizando a grande mineração de cobre e assumindo cerca de 85% do crédito bancário e 83% dos depósitos ao fim de 1971 (segundo memorando da CIA sobre o período), enquanto trabalhadores organizavam Cordones Industriales e Juntas de Abastecimento e Controle de Preços (JAP)[15]. Na China (1950–1956), a transição rural foi escalonada: primeiro a reforma agrária redistribuiu cerca de 47 milhões de hectares (700 milhões de mu) para aproximadamente 300 milhões de camponeses; em seguida, introduziram-se Equipes de Ajuda Mútua (1951–1953) para compartilhar ferramentas e animais de tração; depois Cooperativas Elementares (1953–1955), que dividiam a produção em 70% pelo trabalho e 30% pelos meios aportados; e só então Cooperativas Avançadas (1955–1956), remunerando integralmente pelo trabalho[19]. Em Cuba (1959–1963), o Estado nacionalizou telecomunicações, refinarias estrangeiras de petróleo, bancos e grandes indústrias, a reforma agrária entregou títulos a 150.000 agricultores sem terra e a campanha de alfabetização de 1961 mobilizou quase 200.000 voluntários para ensinar cerca de 700.000 pessoas[23].

O principal dilema de design da Fase 1 é a velocidade da expropriação versus capacidade administrativa. Na URSS dos anos 1920, o "Debate da Industrialização" opôs Evgeny Preobrazhensky — defensor da "acumulação socialista primitiva" por meio de termos de troca desfavoráveis ao campo para financiar a indústria — a Nikolai Bukharin, que priorizava preservar a aliança operário-camponesa (smychka) e acumular gradualmente sob a Nova Política Econômica (NEP)[26]. Quando os preços industriais atingiram cerca de três vezes o nível relativo dos preços agrícolas frente a 1913 — a Crise da Tesoura de outubro de 1923 —, os camponeses retiveram grãos, ameaçando o abastecimento urbano[28]. No simulador, tentar saltar diretamente da Fase 1 para a abolição do dinheiro ou para a estatização total do varejo sem base industrial aciona crises severas: no Comunismo de Guerra, a grande indústria russa caiu para cerca de um quinto (20%–21%) do volume pré-guerra de 1913[2]; a fusão apressada em cerca de 25.000–26.000 Comunas Populares (tentando distribuir 60% em "suprimento gratuito" e 40% por trabalho) e altos-fornos de quintal no Grande Salto Adiante (1958–1961) derrubou a produção chinesa de grãos de 200 milhões para 143 milhões de toneladas, contribuindo para uma fome estimada em 20–45 milhões de mortes[19]; e a Ofensiva Revolucionária cubana de 1968, ao confiscar cerca de 55.000–57.000 pequenos negócios e mobilizar o país para a meta frustrada de 10 milhões de toneladas de açúcar em 1970 (atingindo o recorde de 8,5 milhões, mas à custa de deslocar até 350.000–400.000 trabalhadores e paralisar o transporte), desorganizou gravemente o restante da economia[32].

### Fase 2: Economia Planificada com Moeda Passiva e Circuito Financeiro Dual

Superada a fase de consolidação, o planejamento central passa a governar o investimento e a alocação de bens de produção, mas o dinheiro permanece ativo na esfera de consumo e como unidade contábil. Na prática soviética, o sistema operava com moeda passiva — subordinada às metas físicas do plano — e um circuito monetário dual gerido pelo monobanco (Gosbank): o dinheiro contábil não monetário (beznalichnye ou beznal), restrito a transferências entre empresas estatais, e o papel-moeda (nalichnye ou nal), usado para salários e varejo[36]. Empresas eram proibidas de converter livremente beznal em nal, criando um firewall que impedia excessos de liquidez corporativa de pressionar diretamente as prateleiras de consumo[36]. A arrecadação estatal apoiava-se sobretudo no imposto de giro (nalog s oborota), embutido nos bens de consumo e responsável por mais de metade das receitas fiscais soviéticas nas primeiras décadas (cerca de 58% em 1940, ou 104 de 180 bilhões de rublos, segundo séries consolidadas)[39].

Nesta fase, o simulador pode oferecer ao jogador escolhas arquitetônicas inspiradas em debates históricos reais. A primeira grande bifurcação refere-se à gestão das estatais, tema do Grande Debate Cubano (1963–1965): adotar o khozraschet soviético (Sistema de Autofinanciamento), no qual cada fábrica mantém conta própria, cobre custos com receitas e usa incentivos materiais, ou o Sistema de Financiamento Orçamentário (BFS) criado por Che Guevara no Ministério da Indústria (MININD), que eliminou o dinheiro entre empresas ao concentrar todas as receitas em uma conta única do Tesouro, subsidiar unidades deficitárias com o excedente das superavitárias, agrupar fábricas por ramo em Empresas Consolidadas e combinar contabilidade rigorosa de custos/estoques físicos com incentivos morais e coletivos[24]. A segunda bifurcação envolve descentralização: manter planejamento centralizado ou desviar para uma ramificação de socialismo de mercado, seja na via iugoslava — propriedade social autogerida por Conselhos Operários e Organizações Básicas de Trabalho Associado (BOALs), em que o produto cresceu em média 11,8% ao ano entre 1953 e 1965 com Gini de 0,25 (segundo levantamento de Mulaj), mas que permaneceu sob controle de partido único e degenerou nos anos 1980 em desemprego de 16,1% e hiperinflação[7] —, seja na via dual-track chinesa pós-1978, que preservou as cotas do plano a preços fixos enquanto liberou a venda do excedente a preços de mercado, permitindo "crescer para fora do plano" sem colapso produtivo, mas expandindo progressivamente o peso capitalista[9].

### Fase 3: Desmercadorização de Bens Essenciais e Contabilidade em Vales-Trabalho

A passagem da Fase 2 para a Fase 3 representa o rompimento efetivo com a forma-dinheiro circulante. Em vez de abolir a escassez por decreto, o sistema separa a economia em duas esferas complementares, combinando a primeira fase de Marx com os modelos de Paul Cockshott & Allin Cottrell e de Serviços Básicos Universais (UBS)[14]. A primeira esfera desmercadoriza integralmente os bens e serviços essenciais (saúde, educação, saneamento, moradia básica, transporte coletivo, conectividade básica e nutrição fundamental), financiados por deduções democráticas prévias do tempo de trabalho social[45]. A segunda esfera governa bens de consumo discricionários e diferenciados por meio de vales-trabalho digitais (labor vouchers), emitidos proporcionalmente ao trabalho contribuído, estritamente intransferíveis entre pessoas, proibidos de adquirir meios de produção e cancelados/extintos no ato do resgate[49].

Operacionalmente, o avanço para a Fase 3 só se torna viável no motor do jogo quando a infraestrutura cibernética supera o gargalo informacional do planejamento em papel — isto é, quando o jogador consegue construir o equivalente funcional de uma rede nacional de telemetria e otimização em tempo real (combinando a escala do OGAS soviético com a autonomia recursiva do Projeto Cybersyn chileno)[52] e derrotar a resistência da burocracia ministerial que historicamente bloqueou essa transparência na URSS[53]. Sem esse salto técnico-político, eliminar a moeda produz apenas escambo primitivo e mercado negro explosivo[1].

### Fase 4: Economia sem Dinheiro e Distribuição por Necessidade (Pós-Escassez Parcial)

Na Fase 4, a automação avançada e o aumento sustentado da produtividade reduzem o tempo de trabalho direto necessário na produção material a uma fração pequena da vida social — concretizando a tese de Marx no Fragmento sobre as Máquinas dos Grundrisse, segundo a qual, quando o trabalho direto deixa de ser a fonte principal da riqueza, o tempo de trabalho deixa de ser sua medida e o valor de troca colapsa[55]. Os vales-trabalho tornam-se gradualmente redundantes à medida que mais categorias de bens alcançam saturação de demanda, migrando para o acesso livre (free access)[57].

Contudo, para manter profundidade sistêmica no estágio final, o simulador deve rejeitar a caricatura de "abundância infinita sem restrições". A literatura contemporânea sobre pós-escassez e economia ecológica converge em que certos bens e sumidouros ecológicos permanecem fisicamente finitos — recursos minerais raros, bens posicionais ou únicos, serviços humanos intensivos e capacidade de absorção da biosfera[59]. Assim, na Fase 4, os vales-trabalho desaparecem, mas a coordenação continua ativa por meio de alocação física in natura, corredores de consumo sustentável (piso garantido de necessidades mais teto ecológico científico)[63] e mecanismos não monetários de priorização (filas transparentes, cotas ecológicas comunitárias, bibliotecas de compartilhamento de bens duráveis de baixo uso e deliberação democrática)[66].

| Transição de Fase | Pré-Requisitos Econômicos | Pré-Requisitos Tecnológicos | Pré-Requisitos Políticos e Institucionais |
| --- | --- | --- | --- |
| Fase 0 → Fase 1 (Ruptura e Reforma) | Controle inicial de reservas ou linhas alternativas de abastecimento; reforma agrária que preserve ou amplie o excedente alimentar comercializável[22]. | Cadastro fundiário e industrial básico; infraestrutura mínima de transporte e energia operante. | Hegemonia política suficiente (eleitoral ou revolucionária) para estatizar crédito/bancos e setores estratégicos sem guerra civil descontrolada[15]. |
| Fase 1 → Fase 2 (Planificação com Moeda) | Estabilização da relação campo-cidade (razão de preços industriais/agrícolas afastada da zona de ruptura de 3:1); monopólio estatal do comércio exterior; separação beznal/nal[28]. | Rede estatística nacional capaz de compilar balanços materiais dos setores-chave; eletrificação e base industrial pesada em expansão[22]. | Neutralização de sabotagem patronal; reposição parcial de quadros técnicos (cooptação de especialistas ou formação acelerada)[71]. |
| Fase 2 → Fase 3 (Desmercadorização e Vales-Trabalho) | Capacidade produtiva cobrindo 100% dos pisos básicos (DLS) para a esfera gratuita (UBS)[46]; EROI societário ≥7:1–10:1[74]; equilíbrio macro de deduções sociais vs. fundo de consumo[45]. | Rede computacional nacional unificada com coleta única de dados em tempo real (nível OGAS/Cybersyn); matriz insumo-produto desagregada e otimizadores iterativos/lineares[45]. | Superação do veto burocrático de ministérios e nomenklatura; instituições democráticas de votação do orçamento social e auditoria aberta[53]. |
| Fase 3 → Fase 4 (Economia sem Dinheiro / Necessidade) | Oferta produtiva superior à demanda saturada em bens de consumo massivo; economia circular com alta taxa de reciclagem e estabilidade dentro de limites planetários[60]. | Automação generalizada e IA industrial reduzindo trabalho direto necessário; sensores de estoque/consumo em tempo real e plataformas de perfil de necessidades[55]. | Redução da divisão hierárquica entre trabalho manual e intelectual; trabalho voluntário/significativo sustentando taxas de participação; conselhos científicos independentes para tetos ecológicos[14]. |

## 2. Alternativas ao Dinheiro e Algoritmos de Alocação no Motor do Jogo

O núcleo intelectual do simulador reside no Debate sobre o Cálculo Econômico Socialista. Em 1920, respondendo à proposta de economia natural (in natura) de Otto Neurath, Ludwig von Mises argumentou que, sem propriedade privada e mercado de bens de produção, não existem preços monetários para fatores de produção e, portanto, torna-se impossível comparar racionalmente técnicas alternativas com insumos heterogêneos ("somar quilowatts e quilogramas")[80]. Friedrich Hayek (1945) deslocou a crítica para o plano epistemológico: o conhecimento econômico decisivo é disperso, local ("de circunstâncias particulares de tempo e lugar") e tácito ("sabemos mais do que podemos dizer", na formulação de Michael Polanyi), nunca existindo previamente agregado em uma única mente ou central de planejamento[83].

A teoria socialista respondeu em quatro ondas — tentativa e erro paramétrico (Oskar Lange), programação linear (Leonid Kantorovich), cibernética organizacional (Stafford Beer) e computação em tempo de trabalho/plataformas digitais (Cockshott & Cottrell, Dapprich, Saros) —, fornecendo os módulos algorítmicos que o motor do jogo pode desbloquear e alternar ao longo das fases[45].

### 2.1. Cálculo In Natura, Matrizes de Leontief, Kantorovich e Algoritmo Harmony

Otto Neurath defendeu o cálculo em espécie (in natura) sob o argumento — hoje resgatado pela economia ecológica — de que nenhum escalar único (nem dinheiro, nem horas-trabalho, nem quilowatts-hora) pode resumir dimensões incomensuráveis do bem-estar humano (Lebenslagen) ou da sustentabilidade das gerações futuras[79]. Embora Mises tenha apontado que Neurath carecia de um método formal para otimizar combinações produtivas, três desenvolvimentos matemáticos tornaram o planejamento físico operacionalizável no motor do jogo:

- Balanços Materiais do Gosplan vs. Inversão de Leontief: Em uma economia com matriz de coeficientes técnicos $\mathbf A$ (onde $a_{ij}$ é a quantidade física do insumo $i$ necessária para produzir uma unidade do bem $j$) e vetor de demanda final $\mathbf D$, o vetor de produção bruta consistente $\mathbf X$ satisfaz:$\mathbf X=\mathbf{AX}+\mathbf D\implies\mathbf X=(\mathbf I-\mathbf A)^{-1}\mathbf D$Na ausência de computadores capazes de inverter grandes matrizes, o Gosplan soviético aplicava balanços materiais por iteração manual e barganha entre agências, resolvendo em geral apenas 1 ou 2 rodadas da iteração $\mathbf X^{(k)}=\mathbf{AX}^{(k-1)}+\mathbf D$[70]. Como demonstrou Michael Manove (1971), cada iteração reduz o vetor de desequilíbrio $E^{(k)}=\mathbf A^kE^{(0)}$ aproximadamente pela metade, mas parar cedo — e cobrir apenas 2.000 produtos no Gosplan central e cerca de 200.000 no Gossnab e nos ministérios, diante de aproximadamente 24 milhões de itens produzidos na URSS em meados dos anos 1980 (segundo Yun, 1988, citado por Cottrell e Cockshott) — institucionalizava gargalos crônicos em cascata[92].

- Programação Linear de Kantorovich e Custos de Oportunidade Ecológicos: Leonid Kantorovich (1939, 1959) demonstrou como maximizar a produção física ao longo de uma cesta proporcional fixa ("raio do plano" $\alpha$) sujeita a restrições rígidas de máquinas, trabalho e recursos naturais[87]. Do problema dual emergem valorações objetivamente determinadas (chamadas no Ocidente de preços-sombra por Koopmans), que medem o ganho marginal de aliviar cada gargalo físico sem requerer mercados privados de capital[95]. Em um modelo ilustrativo de programação linear com três restrições (duas máquinas de 100 horas e um teto ecológico de 120 unidades de emissões), a solução ótima aloca cada máquina à tarefa em que tem vantagem comparativa e atribui preço-sombra positivo (6,67 unidades adicionais da cesta por unidade extra de teto ecológico) exclusivamente à restrição ambiental vinculante, enquanto máquinas com folga recebem preço-sombra zero[98]. Jan Philipp Dapprich (2021) mostrou em simulação computacional que substituir valores-trabalho puros por esses Custos de Oportunidade (OC) corrige uma distorção crítica: quando surge uma técnica limpa mais intensiva em trabalho, o cálculo em valor-trabalho desvia o plano a favor do produto poluente, enquanto o modelo OC desloca metas para o produto ecologicamente superior[89]. Dapprich adverte, porém, que embora otimizadores lineares modernos resolvam um plano ótimo para 200 milhões de produtos em cerca de 22 minutos, calcular preços OC individuais executando uma otimização separada por produto multiplica a complexidade por $m$ e permanece computacionalmente proibitivo em tempo real[89].

- Algoritmo Harmony vs. Barreira de Complexidade de Shalizi: Um debate computacional acirrado define a árvore tecnológica do simulador. Resolver um sistema linear denso por eliminação gaussiana exige $O(n^3)$ operações (para 10 milhões de bens, $10^{21}$ multiplicações), e métodos de pontos interiores em programação linear escalam aproximadamente em $O(n^{3,5})$[99]. O estatístico Cosma Shalizi (2012) argumentou que, ao desagregar os 12 milhões de produtos estimados por Alec Nove por localização e tempo (multiplicador conservador de 1.000, gerando 12–13 bilhões de variáveis), um otimizador $n^{3,5}$ saltaria de 1 segundo para cerca de 1.000 anos por plano, além de não-convexidades (como economias de escala) empurrarem o problema para classes exponenciais[100]. Em contraponto, Paul Cockshott (1990, 2019) explora a esparsidade das economias reais (cada bem usa em média $M=n^{0,4}$ insumos diretos) e propõe o Algoritmo Harmony — inspirado em redes neurais (Smolensky) e recozimento simulado (simulated annealing) — cuja complexidade cai para $O(N\log N)$ (ou $O(R\cdot N\cdot M)$), tornando planos altamente desagregados computacionalmente tratáveis[99]. O algoritmo maximiza a soma de funções de harmonia parciais assimétricas sobre desvios relativos $x_p=(o_p-g_p)/g_p$ entre produção $o_p$ e meta $g_p$:$H(x_p)=\frac12x_p\text{ se }x_p>0\text{ (excedente)},\ -x_p^2\text{ se }x_p\le0\text{ (escassez)}$Essa assimetria é altamente útil para o motor do jogo: penalizar déficits quadraticamente e recompensar excedentes de modo linear decrescente impede que o otimizador "compense" falta de pão produzindo montanhas de sapatos[99].

[Figura doc8/image18: Iteração computacional reduz desequilíbrios exponencialmente, enquanto a harmonia assimétrica pune escassez]

A implicação prática para o simulador é imediata: em vez de presumir cálculo perfeito ou impossibilidade absoluta, o motor deve acoplar o número de iterações $k$, o grau de desagregação de categorias $N$ e a presença de preços-sombra ecológicos diretamente à infraestrutura computacional e institucional do país. Na Fase 2, o jogador opera com $k$ baixo e categorias agregadas (gerando desequilíbrios residuais $E^{(k)}$ que se manifestam como falta de insumos nas fábricas); ao desbloquear supercomputação distribuída e algoritmos $O(N\log N)$ na Fase 3, o erro de consistência interna cai drasticamente, deslocando o desafio principal da aritmética de balanço para a veracidade dos dados locais e das preferências dos cidadãos — exatamente o terreno de Hayek e Shalizi[84].

### 2.2. Contabilidade em Tempo de Trabalho, Vales-Trabalho e Sinais de Demanda

Para abolir o dinheiro sem cegar a produção às preferências humanas, o motor pode implementar a arquitetura de Cockshott & Cottrell (Towards a New Socialism, 1993) combinada com as seis deduções do produto social definidas por Marx na Crítica do Programa de Gotha[45]. Primeiro, o sistema calcula o valor-trabalho incorporado $v_j$ (trabalho direto $\lambda_j$ mais trabalho indireto contido nas matérias-primas e na depreciação de máquinas) de cada produto resolvendo o sistema linear complementar ao de Leontief[45]:

$\mathbf v=\mathbf l+\mathbf{vA}\implies\mathbf v=\mathbf l(\mathbf I-\mathbf A)^{-1}$

Esse sistema satisfaz uma identidade macroeconômica exata que serve como teste de integridade do motor do jogo: o total de horas diretas trabalhadas ($\mathbf l\cdot\mathbf X$) é rigorosamente igual ao valor-trabalho incorporado na demanda final ($\mathbf v\cdot\mathbf D$) — por exemplo, 1.177,46 horas em ambos os lados em um modelo ilustrativo de três setores (energia, máquinas e bens de consumo)[98]. Vale ressaltar um ponto crítico levantado por Mises no debate original e útil como decisão de design: o trabalho humano não é homogêneo, exigindo uma regra institucional explícita para reduzir trabalho qualificado ou árduo a trabalho simples — seja a remuneração horária estritamente igualitária (proposta por Cockshott & Cottrell para abolir hierarquias salariais), seja a ponderação por esforço, sacrifício e desejabilidade do posto (como em ParEcon e no modelo de Daniel Saros)[63].

A partir do orçamento total de horas sociais, o jogador (ou votações democráticas no jogo) aplica as seis deduções obrigatórias de Marx antes de emitir vales-trabalho de consumo pessoal[48]: (1) reposição de meios de produção desgastados; (2) fundo de expansão/investimento produtivo; (3) fundo de reserva e seguro contra acidentes e calamidades naturais; (4) custos administrativos gerais (que devem cair com a desburocratização); (5) fundos de satisfação comum de necessidades (escolas, hospitais, infraestrutura gratuita UBS); e (6) sustento daqueles incapazes de trabalhar[48]. Se a sociedade vota por destinar 55% do trabalho social a investimento, serviços públicos gratuitos e administração, um imposto democrático uniforme de 55% sobre os créditos-hora garante que os 45% restantes em vales-trabalho igualem exatamente o valor-trabalho da cesta de consumo individual, neutralizando inflação de demanda[45].

Como os vales-trabalho não circulam entre pessoas, não rendem juros e são extintos na leitura do caixa (como um ingresso de teatro, na analogia de Marx sobre Robert Owen)[13], eles bloqueiam a reconversão de renda pessoal em capital privado. Para captar mudanças de preferência dos consumidores, o motor pode simular três mecanismos de retroalimentação de demanda, correspondentes a diferentes doutrinas:

- Razão Preço de Compensação / Valor-Trabalho ($P/V$) de Cockshott & Cottrell: Os bens discricionários são ofertados em lojas públicas a preços em vales-trabalho que flutuam até zerar os estoques (market-clearing prices)[45]. O planejador lê a razão $P_i/V_i$: em um exemplo numérico de dois bens, se um par de sapatos tem valor-trabalho de 6 h, mas a demanda elevada leva seu preço de compensação a 7 vales-hora ($P/V=1,17$), o algoritmo expande sua produção no turno seguinte; se o pão (valor-trabalho de 2 h) compensa a 1,5 vale-hora ($P/V=0,75$), sua produção é reduzida[45]. Em equilíbrio de longo prazo, $P_i/V_i\to1$[99].

- Tentativa e Erro Paramétrico de Oskar Lange (1936) (aplicável à Fase 2 monetária): O Conselho Central fixa preços paramétricos e ordena que gerentes minimizem o custo médio e produzam até o ponto em que o custo marginal iguale o preço; o Conselho eleva preços diante de escassez e reduz diante de sobras[88]. Em 1967 (The Computer and the Market), Lange sugeriu substituir o mercado ("dispositivo computacional da era pré-eletrônica") por computadores resolvendo equações simultâneas, mas Hayek e críticos austríacos retrucaram que equações estáticas não capturam incerteza dinâmica, descoberta empreendedora nem incentivos reais dos gestores[83].

- Catálogo Geral e Perfil de Necessidades de Daniel Saros (2014): Em uma plataforma digital unificada ("socialismo estilo Amazon"), cidadãos registram antecipadamente seus perfis de necessidades ranqueados em ciclos de cinco fases sobrepostas (registro, alocação de pontos às empresas segundo demanda registrada, aquisição de insumos, produção/transporte e retirada)[63]. Usuários recebem bônus por consumir estritamente o que registraram e por manter o consumo abaixo da média, incentivando revelação honesta de preferências ex ante e contenção ecológica sem depender de volatilidade de mercado[63].

Para decidir investimentos em novas máquinas sem taxa de juros capitalista, Cockshott & Cottrell derivam um critério objetivo baseado na taxa de desconto social $R$ (ligada ao crescimento da força de trabalho $g$ e ao progresso técnico poupador de trabalho $b$, tal que $1+R=(1+g)(1+b)$)[99]. Uma nova tecnologia que reduz trabalho direto de $d_0$ para $d_1$, exigindo mais trabalho indireto em equipamentos ($i_1>i_0$), é socialmente superior se:

$\frac{d_0-d_1}{i_1-i_0}>1+R$

Sob o capitalismo, o mesmo teste substitui $(1+R)$ por $H/W$ (razão entre valor criado por hora e salário horário, onde $H/W-1$ equivale à taxa de mais-valia), o que explica por que o planejamento pode adotar automação poupadora de trabalho desgastante mesmo quando salários capitalistas baixos a tornariam "não lucrativa"[99].

### 2.3. Planejamento Cibernético em Tempo Real: Lições do Cybersyn e do OGAS

O maior risco do planejamento central é o atraso informacional: na URSS, relatórios mensais e planos anuais faziam o sistema oscilar lentamente e reagir tarde demais[113]. Duas experiências históricas fornecem o desenho exato da camada cibernética do jogo: o Projeto Cybersyn (Synco) no Chile (1971–1973) e o OGAS na URSS (1962–1970s).

Concebido por Stafford Beer e Fernando Flores para gerir o setor nacionalizado chileno sem replicar o autoritarismo soviético, o Cybersyn baseou-se no Modelo de Sistema Viável (VSM) recursivo, inspirado no sistema nervoso humano e na Lei da Variedade Requerida de Ashby[52]. Em vez de enviar todos os dados brutos para um planejador onisciente, a variedade é absorvida no nível mais baixo possível por cinco subsistemas aninhados em cada fábrica, ramo e na economia nacional[52]. Em lugar de moeda, cada processo fabril reportava diariamente três magnitudes físicas — Atualidade (produção real), Capacidade (máximo alcançável com o equipamento atual em operação suave) e Potencialidade (máximo alcançável com novos investimentos) — gerando três razões adimensionais universais: $Produtividade=Atualidade/Capacidade$, $\text{Latência}=Capacidade/Potencialidade$ e $\text{Desempenho Global}=Produtividade\times \text{Latência}$[118].

| Camada VSM / Canal | Módulo Histórico no Cybersyn | Operação Técnica e Mecânica no Simulador |
| --- | --- | --- |
| Sistema 1 (Operações Autônomas) | Fábricas estatais ligadas ao Cybernet (~500 telexes na rede planejada; ~20 fábricas totalmente mapeadas antes do golpe e 20 telexes simultâneos na central industrial durante a greve de 1972)[54]. | Unidades produtivas retêm autonomia local e transmitem diariamente estoques, absenteísmo e índices de Atualidade/Capacidade para a rede[52]. |
| Sistema 2 (Coordenação) | Protocolos de comunicação interfabril e padronização de fluxos[115]. | Amortece oscilações horizontais entre fornecedores e clientes, prevenindo ciclos de falta de peças e shturmovshchina[121]. |
| Sistema 3 e Canal 3* (Controle e Auditoria) | Software estatístico Cyberstride + inspeção direta no chão de fábrica[54]. | Aplica filtragem bayesiana de Harrison-Stevens (1971) (normalização por arco-seno e 4 probabilidades: ruído aleatório, transiente, mudança de inclinação e degrau) para detectar anomalias reais; o canal 3* audita fisicamente fábricas para neutralizar dados falsificados[54]. |
| Sistema 4 (Inteligência e Futuro) | Simulador econômico CHECO[52]. | Monitora o ambiente externo, recursos finitos e P&D, permitindo ao jogador testar políticas e investimentos antes de executá-los[54]. |
| Sistema 5 (Política e Identidade) | Opsroom hexagonal (7 cadeiras com painéis nos braços) sob mandato normativo que Allende definiu como "o povo"[52]. | Define prioridades estratégicas e limites ético-ecológicos, equilibrando estabilidade presente (S3) contra adaptação futura (S4)[121]. |
| Canal Algedônico ("Dor/Prazer") | Alerta de emergência inter-hierárquico e protótipo não implantado Cyberfolk[52]. | Contorna a burocracia intermediária e dispara alertas diretos de S1 para S5 somente quando uma fábrica falha em corrigir um gargalo dentro de seu prazo de autonomia — além de captar satisfação cidadã direta[52]. |

Enquanto o Cybersyn demonstrou em crise real que comunicação em tempo real pode coordenar distribuição sob bloqueio (mantendo suprimentos durante a greve de 1972 com cerca de 2.000 mensagens de telex diárias)[52], o OGAS (Sistema Automatizado de Toda a União) projetado por Viktor Glushkov na URSS a partir de 1962 expõe a vulnerabilidade política da cibernética[53]. Glushkov concebeu uma rede piramidal de três níveis (dezenas de milhares de centros fabris, 30–50 centros regionais intermediários — 100–200 em rascunho inicial — e um centro de topo) com coleta única de dados primários, estimada em 20 bilhões de rublos ao longo de 15–20 anos (mais complexa que os programas espacial e nuclear combinados, com retorno projetado de 100 bilhões de rublos), incluindo uma proposta separada para eliminar o papel-moeda via pagamentos eletrônicos, que foi cortada do plano principal por cautela política e rejeitada pelo Partido[53]. Segundo a pesquisa histórica de Slava Gerovitch, o OGAS não fracassou por impossibilidade matemática, mas foi esvaziado por três burocracias: a Administração Central de Estatística (TsSU), que temia perder o monopólio sobre dados; o Gosplan, que resistia a perder poder discricionário; e os ministérios setoriais, que construíram redes próprias propositalmente incompatíveis entre si[53]. No simulador, pesquisar computação não basta: o jogador precisa vencer uma batalha política contra o feudalismo ministerial para unificar protocolos de dados.

### 2.4. Racionamento versus Acesso Livre em Setores de Abundância

Como o motor determina, bem a bem, se a distribuição ocorre por racionamento físico, vales-trabalho ou acesso livre? A resposta operacional combina o debate entre Ernest Mandel e Alec Nove sobre saturação de necessidades, a literatura de Serviços Básicos Universais (UBS) e o conceito de Corredores de Consumo Sustentável (Di Giulio & Fuchs)[46]. Mandel argumenta que a tese de "necessidades infinitas" ignora o limite biológico do tempo de vida humano: uma pessoa não consome comida infinita nem ocupa dez leitos hospitalares por escolha; a maioria dos bens básicos possui um ponto de saturação fisiológica ou social bem definido ($Q_{sat}$)[58]. Quando a capacidade produtiva sustentável supera $Q_{sat}$ — ou quando o custo administrativo de medir, cobrar e policiar o acesso (catracas, auditores de vales) excede o custo marginal de eventual desperdício —, a migração para o acesso livre reduz o trabalho improdutivo e eleva a igualdade[47].

| Regime de Distribuição no Motor | Condição de Ativação (Parâmetros do Bem iii) | Mecanismo Operacional | Riscos e Trade-Offs Simuláveis |
| --- | --- | --- | --- |
| Racionamento Igualitário de Crise (ex.: libreta cubana, cartões de guerra) | Escassez severa ($Q_i<\dots$) e bem vital de baixa elasticidade (alimentos básicos, combustível, remédios). | Cotas nominais fixas por habitante/família distribuídas diretamente; preço zero ou simbólico[1]. | Garante sobrevivência mínima igualitária, mas se o descompasso com a renda/demanda persistir, cria mercado negro agudo (em Cuba nos anos 1990, alimentos fora da libreta chegaram a custar até 10× mais, segundo relatório da Oxfam)[127]. |
| Acesso Livre / Serviços Básicos Universais (UBS) | Bem essencial saturável ($Q_i>\dots$), bens digitais de custo marginal próximo a zero, ou infraestrutura coletiva de alto retorno social (saúde, educação, água, transporte público)[46]. | Retirada gratuita sob demanda; expansão guiada pela taxa de consumo real e auditoria de qualidade (padrão AAAQ: disponibilidade, acessibilidade, aceitabilidade, qualidade)[46]. | Forte efeito redistributivo (em média em 27 países da OCDE, serviços públicos equivalem a 76% da renda pós-imposto do quintil mais pobre vs. 14% do mais rico, segundo Verbist et al., citado por Ian Gough)[47]. Se ativado antes de $Q_i>\dots$, degenera em filas, desperdício ou captura por blat. |
| Vales-Trabalho com Ajuste $P/V$ ou Perfil de Necessidades | Bens discricionários, variados ou semi-escassos ($Q_{min}<Q_i<\dots$) com alta heterogeneidade de preferências (vestuário variado, eletrônicos, cultura, lazer)[45]. | Troca por vales-hora não circuláveis (extintos no uso) com preço ajustável até compensação de estoque ($P/V$) ou pré-registro no Catálogo Geral[45]. | Preserva soberania do consumidor e envia sinal quantitativo claro ao planejador, mas mantém custo administrativo de contabilização e o "direito burguês" desigual entre trabalhadores de diferentes capacidades[14]. |
| Corredor de Consumo com Teto Ecológico / Uso Compartilhado | Bens de alto impacto ambiental (carne bovina, voos, minerais raros) ou bens duráveis ociosos (automóveis, ferramentas) na Fase 4[65]. | Cotas ecológicas máximas fixadas por conselho científico + bibliotecas comunitárias de compartilhamento ou filas de prioridade transparentes[63]. | Mantém a economia dentro das fronteiras planetárias mesmo sem preços de mercado; exige legitimidade deliberativa para evitar ressentimento por paternalismo ou surgimento de privilégios ocultos[46]. |

## 3. Métricas que Substituem PIB e Orçamento Monetário

Historicamente, os países socialistas nunca chegaram a abolir o dinheiro, mas abandonaram o PIB ocidental (Sistema de Contas Nacionais — SNA) em favor do Sistema de Produto Material (MPS), desenvolvido na URSS desde 1923, padronizado no COMECON em 1969 e mantido como base única na China até 1984 (coexistindo com o SNA entre 1985 e 1992)[131]. O MPS media o Produto Material Líquido (NMP) enfatizando quantidades físicas e excluindo grande parte dos serviços tidos como "não produtivos"[131]. Para um simulador, o MPS serve como interface intermediária instrutiva na Fase 2, pois evidencia uma tensão real: quando saúde, moradia e educação são gratuitas ou fortemente subsidiadas, valorá-las a preços monetários perde sentido, mas excluir serviços das contas nacionais subestima o bem-estar e o trabalho de cuidado[131].

Quando o jogador avança às Fases 3 e 4 e abole o dinheiro, PIB, receita fiscal, déficit nominal e inflação devem ser substituídos no painel do jogo por seis métricas biofísicas, laborais e sociais incomensuráveis — combinando o vetor de condições de vida (Lebenslagen) de Otto Neurath com a economia biofísica contemporânea[61]:

| Variável Capitalista Substituída | Nova Métrica no Motor Pós-Monetário | Fórmula / Limiares Empíricos de Referência | Função no Loop do Simulador |
| --- | --- | --- | --- |
| Receita Fiscal e Orçamento Público | Orçamento de Tempo de Trabalho Social ($L_{total}$) | $L_{total}=L_{consumo}+L_{reposição}+L_{expansão}+L_{UBS}+\dots$[48] | Define a restrição dura de capacidade humana; cada política ou megaprojeto custa horas de trabalho diretas e indiretas (e não moeda imprimível). |
| Solvência Macroeconômica e Crédito | Balanço Energético Líquido e EROI Societário | $EROI=\dots$; fração líquida $=1-\dots$; pirâmide de Hall: 3:1 transporte, 5:1 carga, 7:1 famílias, 8–9:1 educação, 10–11:1 saúde/sociedade industrial (sendo os degraus superiores estimativas exploratórias)[74] | Determina o excedente físico real disponível para sustentar complexidade social, automação e serviços comuns sem colapso termodinâmico. |
| PIB per capita | Taxa de Atendimento de Pisos de Vida Digna (DLS / Lebenslagen) | Vetor não agregável (Rao & Min / Millward-Hopkins): 2.084 kcal/dia, 15 m² moradia/cap, 50 L água/dia, ~15,3 GJ/cap/ano energia, 8.274 pkm/cap/ano mobilidade, 1,6 m² saúde, 2,48 m² educação e 4,7 m² serviços coletivos/cap[73] | Substitui médias monetárias por cobertura de pisos universais (via índice multidimensional tipo Alkire-Foster)[137]; déficits em uma dimensão não são mascarados por luxo em outra. |
| Liquidez e Reservas Cambiais | Estoques Físicos Críticos e Índices de Beer | Dias de cobertura de grãos, combustíveis, aço, fármacos e semicondutores; $Produtividade=\dots$, $\text{Latência}=\dots$[119] | Dispara alertas antecipados de gargalos em cascata e mede quanto da capacidade instalada está sendo aproveitada vs. bloqueada por falta de investimento. |
| Produtividade do Capital / Lucro | Índice de Automação e Custo Ecológico (Exergia / Pegada Material) | Pegada material DLS média de 6 t/cap/ano (faixa 3–14 t), estoques diretos em uso de 32 t/cap e indiretos de 11 t/cap[73]; razão exergia de resíduos / exergia de insumos (Ayres) como proxy de poluição[138] | Controla o teto ecológico planetário (evitando o passivo ambiental do socialismo real)[105] e a taxa $b$ de poupança de trabalho humano[99]. |
| Crescimento do PIB (Condição de Vitória) | Tempo Livre Disponível (Disposable Time) | $T_{livre}=T_{ativo}-\dots$, com DLS = 100%[55] | Concretiza a tese de Marx nos Grundrisse: a verdadeira riqueza de uma sociedade pós-monetária é a redução da jornada obrigatória mantendo pleno atendimento das necessidades[55]. |

[Figura doc8/image60: Abaixo de EROI 5:1 o excedente energético desaba, ameaçando os pisos físicos de vida digna]

Essa modelagem cria uma consequência de alto impacto para o balanceamento do jogo: o custo energético da depleção geológica e da transição renovável. Enquanto o petróleo convencional do início do século XX chegou a alcançar EROI próximo de 100:1 — com projeções na literatura biofísica indicando queda da média ponderada dos líquidos petrolíferos de 44,4 em 1950 para 6,7 em 2050 —, fontes não convencionais e renováveis exigem elevado investimento energético inicial (construção de turbinas, painéis e armazenamento) antes de gerar excedente contínuo[138]. Se o jogador tentar automatizar toda a economia (Fase 4) enquanto o EROI societário recua para a faixa de 5:1–7:1, uma fração crescente do trabalho e da energia será absorvida pelo próprio setor energético, comprimindo o tempo livre disponível e gerando um dilema estratégico genuíno entre automação intensiva em energia e suficiência de baixo consumo energético (os 15,3 GJ/cap/ano estimados globalmente para o DLS)[73].

## 4. Gargalos Sistêmicos e Falhas de Planejamento

Um simulador rigoroso não pode reduzir falhas de planejamento a choques exógenos aleatórios; elas devem emergir endogenamente das regras institucionais. A história econômica do século XX oferece cinco engrenagens causais que devem operar como sub-rotinas permanentes do motor.

### 4.1. A Cadeia de Causalidade de Kornai e a Restrição Orçamentária Branda (SBC)

János Kornai (Economics of Shortage, 1980; The Socialist System, 1992) argumentou que a escassez crônica sob o socialismo clássico não era um mero erro técnico de planejadores, mas uma propriedade sistêmica gerada por uma cadeia principal de causalidade em cinco blocos[5]: Bloco 1 (poder político indiviso de partido único e ideologia oficial) e Bloco 2 (propriedade estatal e quase-estatal dominante), que juntos formam as "sementes" do sistema, engendram o Bloco 3 (predominância da coordenação burocrática sobre o mercado), o qual molda o Bloco 4 (comportamento dos agentes: paternalismo, barganha de planos, impulso quantitativo e restrição orçamentária branda), culminando no Bloco 5 (crescimento forçado, economia de escassez crônica, escassez de mão de obra combinada a "desemprego oculto dentro da fábrica" e distorções no comércio exterior)[6].

No núcleo do Bloco 4 está a Restrição Orçamentária Branda (SBC): sempre que uma empresa estatal ou cooperativa espera que seus déficits sejam cobertos por uma instituição superior — via subsídios diretos, tolerância a atrasos fiscais, rolagem de crédito bancário não pago ou inadimplência impune com fornecedores —, sua sensibilidade a custos e preços se enfraquece drasticamente[146]. Modelos de teoria dos jogos (Dewatripont e Maskin, sintetizados por Kornai, Maskin e Roland) explicam a SBC como um problema de compromisso dinâmico: depois que o investimento inicial foi afundado em um projeto ineficiente, liquidá-lo ex post gera demissões e custo político maiores que refinanciá-lo; antecipando o resgate, gestores submetem projetos inviáveis ex ante[147]. O resultado é a fome de investimento (investment hunger): corrida permanente por obras faraônicas, recursos diluídos em projetos inacabados, açambarcamento defensivo de insumos e trabalhadores (hoarding) e o paradoxo da escassez e folga (slack) simultâneas — estoques inchados de peças não complementares coexistem com paralisias fabris por falta de um único componente[5]. No varejo, preços fixos transformam excesso de demanda em filas (que consomem tempo da população sem transmitir sinal produtivo ao fabricante) e substituição forçada (o consumidor aceita o bem inferior disponível, contabilizado como venda realizada e inflando artificialmente o cumprimento do plano)[5].

### 4.2. Efeito Catraca, Distorção Val e Shturmovshchina

Mesmo quando o centro tenta impor disciplina por metas físicas, a assimetria informacional gera três patologias microeconômicas integráveis diretamente ao comportamento das unidades produtivas no motor. Primeiro, o Efeito Catraca (Ratchet Principle ou planirovanie ot dostignutogo), modelado por Martin Weitzman (1980) a partir da pesquisa de Joseph Berliner (1957), emerge quando o planejador define a meta do período $t$ a partir do desempenho realizado em $t-1$ ("sempre para cima, nunca para baixo")[149]. Como superar amplamente a meta atual eleva a barra futura e aumenta o risco de não cumprir o próximo plano — perdendo integralmente o bônus, o chamado "efeito Micawber" —, gestores racionalmente ocultam capacidade produtiva e barganham por metas brandas e cotas inchadas de insumos[149].

Segundo, avaliar empresas por indicadores agregados de peso, volume ou valor bruto (valovaya produktsiya, ou val) desencadeia a Lei de Goodhart: como documentou Alec Nove e satirizou a revista soviética Krokodil, fábricas sujeitas a metas em toneladas maximizavam peso fabricando itens excessivamente pesados e inúteis, enquanto metas em quantidade levavam a produzir peças minúsculas e frágeis[144]. Terceiro, entregas erráticas de matérias-primas institucionalizavam a shturmovshchina ("assalto de fim de mês"): as fábricas alternavam hibernação (spiachka) no primeiro terço do mês com trabalho frenético e horas extras (goriachka) nos últimos dias para fechar a cota, acelerando o desgaste das máquinas e derrubando a qualidade do produto final[154].

### 4.3. Déficit de Inovação, Fadiga de Incentivos e Armadilhas de Reforma Parcial

No simulador, a variável Taxa de Inovação Tecnológica deve refletir o diagnóstico nuançado de Joseph Berliner (The Innovation Decision in Soviet Industry, 1976): o planejamento central possui vantagens em inovação voltada a bens públicos e difusão sem monopólio de patentes (como a URSS demonstrou em equipamentos oftalmológicos e processos metalúrgicos selecionados), mas sofre crônica resistência à inovação na fábrica[159]. Introduzir um novo processo ou modelo interrompe linhas correntes — ameaçando o bônus trimestral — e depende de novos insumos que o sistema rígido de suprimentos dificilmente assegura; além disso, institutos de P&D e plantas industriais operam em silos verticais desconectados[159].

Tentar remediar esses gargalos por reformas parciais sem resolver a arquitetura de sinais ou propriedade aciona três armadilhas históricas simuláveis. Em Cuba (1963–1970), a aposta em incentivos morais puros no BFS e na Zafra de 1970 gerou mobilização inicial, mas, combinada com compressão do consumo e ausência de autogestão operária efetiva, desembocou em fadiga, absenteísmo crescente e endurecimento disciplinar, obrigando o país a recuar para um modelo soviético modificado nos anos 1970[34]. Na URSS, a Reforma Kosygin de 1965 (inspirada nas propostas de Evsei Liberman) tentou julgar fábricas pelo lucro mantendo preços administrativos rígidos — por temor político após o massacre de trabalhadores em Novocherkassk em 1962, deflagrado por aumentos de preços de carne e laticínios; com preços distorcidos e clientes garantidos, gerentes criaram "produtos novos" cosméticos para faturar margens maiores e abandonaram peças baratas essenciais, paralisando cadeias produtivas até o esvaziamento silencioso da reforma pelos ministérios[38]. Por fim, na autogestão de mercado iugoslava, Benjamin Ward (1958) mostrou teoricamente que a "firma ilíria" maximizadora de renda líquida por trabalhador tende a restringir contratações e pode exibir oferta perversa diante de aumentos de preço[7], enquanto o problema do horizonte de Furubotn-Pejovich (1970) desestimula o autofinanciamento de longo prazo porque trabalhadores não podem capitalizar cotas patrimoniais ao sair da empresa[164]. Embora a pesquisa empírica indique que a curva de oferta perversa de Ward raramente apareceu em forma pura (e Alberto Chilosi tenha mostrado que obrigar firmas autogeridas a aceitar candidatos neutraliza o subemprego ilírio)[162], na prática a combinação de autonomia salarial, controle bancário frouxo e endividamento externo acima de US$ 20 bilhões empurrou a Iugoslávia para desemprego crônico e estagflação severa[8].

### 4.4. Segunda Economia, Blat e a Quebra do Firewall Monetário

Quanto maior a escassez sob preços fixos, maior o vazamento para a Segunda Economia (conceito de Gregory Grossman, estimada em cerca de 12% do PIB soviético agregado, com participação informal bem mais alta em rendas familiares de certas repúblicas)[169]. Ela assume três formas no simulador: o blat (estudado por Alena Ledeneva), rede informal de favores de acesso que funciona como moeda social alternativa quando o bem — e não o dinheiro — é escasso[172]; os tolkachi, despachantes extraoficiais usados pelas próprias estatais para negociar insumos por fora do plano[174]; e o mercado negro alimentado por desvios do varejo estatal[176]. No jogo, a Segunda Economia cria um dilema ambíguo: no curto prazo atua como válvula de escape que impede o colapso de fábricas e famílias, mas no médio prazo desvia insumos estratégicos, amplia a desigualdade e fortalece o crime organizado[170].

Um evento-catástrofe específico para a Fase 2 é a Ruptura do Firewall Beznal/Nal, reproduzindo o desarranjo das reformas de Mikhail Gorbachev (1987–1988). A Lei das Empresas Estatais (efetiva em janeiro de 1988) permitiu reajustes salariais muito acima da produtividade, enquanto a Lei das Cooperativas autorizou cooperativas privadas a converter livremente dinheiro contábil empresarial (beznal) em moeda em espécie (nal)[38]. Diretores de estatais celebraram contratos fictícios com cooperativas para transformar beznal em caixa vivo, despejando liquidez maciça sobre prateleiras com preços tabelados: em 1991, o déficit fiscal agregado da URSS atingiu 26% do PIB e o excesso monetário represado (ruble overhang) alcançou cerca de 38% dos saldos monetários das famílias (exigindo um ajuste teórico de 61% nos preços), explodindo em alta de 600% no varejo e mais de 1.000% no atacado nos três primeiros meses de 1992 após a liberação de preços[38].

### 4.5. Burocratização (Nomenklatura) e Salvaguardas Institucionais

Milovan Djilas (The New Class, 1957) e Mikhail Voslensky analisaram como a concentração do controle sobre a propriedade estatal, sobre as nomeações de cargos-chave (as listas sigilosas da nomenklatura, iniciadas em 1922) e sobre a informação consolida uma Nova Classe burocrática[4]. Mesmo sem deter propriedade privada formal, essa elite apropria privilégios de acesso (abastecimento diferenciado, moradia, viagens), bloqueia inovações que reduzam sua discricionariedade (como o OGAS) e, sob crise aguda, tem incentivo para converter poder administrativo em propriedade privada durante transições de volta ao mercado[4].

[Figura doc8/image65: Cadeia de Kornai: do poder indiviso à escassez crônica]

Para evitar que a burocratização seja uma sentença inevitável — dando agência estratégica ao jogador —, o simulador deve incluir mecânicas institucionais antiburocráticas, cada qual com seu próprio custo de coordenação:

- Demarquia / Sorteio Cidadão (Cockshott & Cottrell): preenchimento de conselhos de supervisão do planejamento e da mídia por sorteio aleatório (estilo democracia ateniense) para impedir a formação de uma casta política profissional[76].

- Coordenação Negociada e Subsidiariedade (Pat Devine) e Economia Participativa — ParEcon (Albert & Hahnel): comitês de trabalhadores, consumidores e comunidades afetadas deliberam planos de investimento e complexos balanceados de tarefas, mobilizando conhecimento tácito localmente[68]. O trade-off real a simular é a fadiga deliberativa (tempo excessivo em reuniões e sobrecarga de informação) e o risco, apontado por Jan Philipp Dapprich (2025), de sujeitar escolhas pessoais de consumo à tirania da maioria em conselhos de bairro[183].

- Governança Cibernética Aberta: auditoria pública dos algoritmos de otimização, proteção de privacidade e sinais algedônicos diretos — reconhecendo a maleabilidade apontada por Raul Espejo e Evgeny Morozov de que sistemas de dados em tempo real tanto podem emancipar a autonomia fabril quanto sustentar vigilância autoritária se a variável Pluralismo e Controle Democrático se deteriorar[63].

## 5. Choques de Transição, Pressão Externa e Contramedidas Históricas

Nenhuma transição socialista real ocorreu em isolamento. No motor do jogo, a ruptura com a acumulação capitalista deve acionar um Sistema de Pressão Externa e Resistência Interna calibrado em magnitudes históricas verificáveis, evitando tanto o viés de atribuir 100% das crises a sanções externas quanto o de ignorar o estrangulamento geopolítico.

### 5.1. Anatomia e Calibração Empírica dos Choques de Ruptura

O primeiro vetor de crise é o estrangulamento financeiro e o bloqueio de crédito. Quando o jogador estatiza ativos estrangeiros sem indenização plena ou decreta moratória, linhas comerciais de curto prazo secam e o país passa a pagar importações à vista em divisas fortes. No Chile de Allende (1970–1973), o "bloqueio invisível" cortou empréstimos de desenvolvimento (USAID, Eximbank, Banco Mundial e quase totalmente o BID), reduziu drasticamente as linhas de curto prazo de bancos privados norte-americanos (que mantinham US$ 200–300 milhões contínuos entre 1964 e 1970, segundo o Relatório da Comissão Church do Senado dos EUA), provocou ações judiciais da Kennecott na Europa contra cargas de cobre e somou-se a US$ 8 milhões em operações encobertas da CIA[120]. Apesar da reorientação parcial para Europa, América Latina e bloco socialista — elevando a dívida externa de ~US$ 2 bilhões (1970) para ~US$ 2,7 bilhões (1973), segundo Sideri —, a literatura econômica evidencia forte controvérsia causal: enquanto autores destacam a asfixia creditícia e a escassez de peças norte-americanas, economistas como Sebastián Edwards apontam que o Plano Vuskovic gerou um desequilíbrio macroeconômico interno explosivo[188]. Após o boom de 1971 (+8,5% a +8,6% no PIB real, queda da inflação de ~35%–36% para 22,1% e desemprego em 3,8%), o financiamento de um quarto do gasto público via emissão monetária, reajustes salariais públicos acima de 50% e congelamento rígido de preços após esgotar a capacidade ociosa detonaram inflação de 441% em 1973 (chegando a quase 1.600% em taxa semestral anualizada em meados de 1973, segundo Edwards), escassez generalizada e mercados negros[17]. No simulador, essa controvérsia vira mecânica central: o bloqueio externo atua como multiplicador sobre desequilíbrios macroeconômicos internos. De forma análoga, nos anos 1920, após o repúdio da dívida czarista, a Rússia Soviética enfrentou um bloqueio do ouro e de crédito que impedia vendas diretas em praças financeiras ocidentais[196].

O segundo vetor é a fuga de cérebros (brain drain) e a sabotagem interna. A compressão de rendas altas e a perda de patrimônio aceleram a emigração de quadros técnicos. Entre 1959 e 1962, Cuba sofreu perda migratória líquida de cerca de 183.000 cidadãos (mais de 80% para os EUA); dentre os emigrantes em idade ativa chegados legalmente aos EUA nesse período, 31% eram profissionais, semiprofissionais ou gerentes (contra apenas 9% no censo cubano de 1953) e 33% eram vendedores ou funcionários de escritório (contra 14%)[197]. Até 1963, metade dos 6.000 médicos cubanos havia deixado a ilha, elevando temporariamente doenças e mortalidade infantil[71]. No Chile, a escassez de quadros técnicos nas empresas estatizadas agravou-se com ações de sabotagem (Patria y Libertad) e com a greve patronal de cerca de 40.000 proprietários de caminhões em outubro de 1972[15].

O terceiro vetor envolve embargos comerciais, isolamento tecnológico e colapso de bloco aliado. O embargo dos EUA a Cuba (formalizado na Proclamação 3447 de 1962 e endurecido extraterritorialmente em 1992 pela Lei Torricelli/CDA — que proibiu por 180 dias em portos norte-americanos navios de terceiros países que atracassem em Cuba e cortou US$ 400–700 milhões anuais em comércio de subsidiárias —, seguido pela Lei Helms-Burton) encareceu permanentemente fretes e insumos[199]. Contra a URSS e o bloco socialista, o CoCom (1949–1994, sucedido pelo Acordo de Wassenaar em 1996) restringiu bens estratégicos e de uso duplo; em 1970, a URSS não possuía indústria de semicondutores capaz de fabricar circuitos integrados, acumulando obsolescência de capital físico e humano ("museu tecnológico")[201]. Ainda assim, estudos quantitativos — como as estimativas de Adler-Karlsson e análises econômicas recentes sobre produtividade no Leste Europeu — indicam que o custo isolado do CoCom foi menor que as ineficiências internas do sistema de comando, embora ambos tenham se agravado mutuamente na era microeletrônica[202]. Já o choque externo mais extremo ocorreu no Período Especial em Cuba (1990–1993), quando a dissolução da URSS eliminou cerca de US$ 4,3 bilhões anuais em subsídios e comércio preferencial (estimativa de Hernández-Catá), desencadeando apagões de até 16 horas e uma retração alimentar e energética sem precedentes[205]. Por contraste, a via mercantil autogerida da Iugoslávia evitou filas e choques súbitos de desabastecimento nos anos 1960–1970, mas sofreu uma deriva estrutural lenta e cumulativa: o desemprego subiu de 6,6% (1965) para 7,7% (1970), 11,9% (1980), 16,1% (1987) e ultrapassou 16% em 1990, enquanto a renda pessoal líquida real caiu 19,5% e o dinar despencou de 15 para 1.370 por dólar entre 1979 e 1985, culminando em inflação de 1.000% ao fim de 1989[7].

A tabela a seguir oferece parâmetros históricos calibrados para os multiplicadores de dano no motor de choques do simulador:

| Episódio Histórico | Categoria do Choque | Indicador Afetado | Magnitude Verificada |
| --- | --- | --- | --- |
| Cuba — Período Especial (1990–1993) | Colapso de Bloco + Embargo | Importação de petróleo | −90% (caiu para 10% do nível pré-1990)[206] |
| Cuba — Período Especial (1990–1993) | Colapso de Bloco + Embargo | Comércio exterior (export. e import.) | > −80%[206] |
| URSS — Comunismo de Guerra (1913–1920) | Ruptura Prematura + Guerra Civil | Grande indústria / Indústria bruta | −79% a −80% (grande indústria) / −69% (bruta)[2] |
| Cuba — Êxodo Pós-Revolução (1959–1963) | Fuga de Cérebros | Estoque nacional de médicos | −50% (metade de 6.000 médicos)[71] |
| URSS — Comunismo de Guerra (1913–1920) | Ruptura Prematura + Requisições | Produção agrícola | −40% (para 60% de 1913; ou de >69 para <31 Mt até 1921)[2] |
| Cuba — Período Especial (1989–1993) | Colapso de Bloco + Embargo | PIB real | −35% (1989–93) a −40,1% acumulados (1990–93)[199] |
| Cuba — Período Especial (1989–1993) | Colapso de Bloco + Embargo | Ingestão calórica diária média | −31,2% (3.052 → 2.099 kcal/dia; até −39,0%, 1.863 kcal/dia, em séries clínicas)[206] |
| China — Grande Salto Adiante (1958–1960) | Salto Coletivista Prematuro | Produção de grãos / Carne | −28,5% em grãos (200 → 143 Mt) / −75% em carne (4 → 1 Mt)[21] |
| Iugoslávia — Crise Autogerida (1965–1990) | Deriva de Socialismo de Mercado | Taxa de desemprego e inflação | Desemprego: 6,6% → 7,7% → 11,9% → 16,1% (1965–87; >16% em 1990); inflação 1.000% (fim de 1989)[7] |

### 5.2. Estratégias Históricas de Contramedida e Seus Trade-Offs no Jogo

Para cada choque, o jogador deve ter acesso a um conjunto de contramedidas históricas modeladas com benefícios imediatos e custos colaterais de médio prazo:

| Estratégia Histórica | Casos de Referência | Benefício Operacional no Simulador | Custo Colateral / Limitação Sistêmica |
| --- | --- | --- | --- |
| Substituição de Importações (ISI) e Autarquia | Cuba (1959–1963); início do COMECON[23]. | Reduz vulnerabilidade a bloqueios comerciais em bens essenciais e fomenta base industrial doméstica. | Ignora economias de escala e vantagens comparativas[209]; consome divisas com importação de máquinas e peças; em economias pequenas pode falhar e forçar retorno à monocultura (como em Cuba em 1964)[23]. |
| Bloco de Escambo / Câmara de Compensação | COMECON e Rublo Transferível (1949–1991); petróleo soviético por açúcar cubano[23]. | Permite comércio exterior sem dólares/ouro; viabiliza subsídios cruzados entre aliados (estimados em US$ 87,2 bi da URSS ao Leste Europeu em 1960–1980, sendo US$ 75,5 bi em 1971–1980)[211]. | Bilateralismo estrutural: o rublo transferível não era conversível entre terceiros, congelando superávits[210]. Surge a cisão entre hard goods (petróleo, carne) e soft goods (manufaturas inferiores), limitando trocas a hard-por-hard e criando dependência fatal se o país âncora cair[144]. |
| Contrabando, Intermediários Neutros e Espionagem | Ouro soviético derretido via Suécia (anos 1920); desvios do CoCom via Suíça/Áustria/Suécia; rede de ≥25 empresas offshore cubanas (segundo reportagem citada na literatura)[196]. | Rompe gargalos críticos de peças, semicondutores e liquidez internacional sob embargo. | Alto desconto/ágio (ouro soviético vendido 20%–25% abaixo do mercado, segundo relatos históricos do comércio dos anos 1920)[196]; ganhos agregados modestos frente às falhas internas[202]; risco diplomático de sanções secundárias. |
| Cooptação de Especialistas (Spetsy) + Formação Acelerada | URSS (anos 1920); policlínicas integrais e serviço médico rural obrigatório em Cuba (1960–1969)[71]. | Mantém fábricas e hospitais rodando enquanto forma nova geração técnica socialmente comprometida (Cuba vacinou 80% das crianças contra pólio em 11 dias em 1962 e em 1 dia em 1970)[214]. | Pagar prêmios a antigos especialistas gera tensão ideológica e risco de purgas populistas (spetseedstvo)[215]; restrições de viagem para reter médicos geram desmoralização e subornos[216]. |
| Mobilização de Trabalho e Relocalização Agroecológica | Stakhanovismo e subbotniks (URSS); Microbrigadas (Cuba, 1.150 brigadas e >30.000 trabalhadores em 1975); organopónicos e cooperativas UBPC no Período Especial[127]. | Compensa falta de capital e petróleo com trabalho coletivo; agricultura urbana forneceu cerca de 50% dos vegetais de Havana e 60% de Cuba nos anos 1990[127]; telex do Cybersyn manteve abastecimento na greve de 1972 com ~200 caminhões[52]. | Stakhanovismo acelera desgaste de máquinas e gera hostilidade operária quando eleva normas[154]; Microbrigadas esbarram em escassez de materiais de construção[218]; relocalização sem combustível reduz produtividade agrícola. |
| Abertura Seletiva, ZEEs e Moeda Dual | Zonas Econômicas Especiais e dual-track (China 1978+); legalização do dólar/CUC, joint ventures e exportação de serviços médicos (Cuba 1993+)[10]. | Captura divisas, tecnologia externa e estabiliza o PIB (Cuba voltou a crescer 3,4%–3,6%/ano em 1994–2001; exportações médicas atingiram US$ 2,31 bi em 2006, ou 28% das receitas externas)[220]. | Fragmenta a economia em estratos de acesso a divisas (CUC/USD vs. CUP), corrói a coesão igualitária, pode pressionar serviços domésticos (pacientes por médico de família em Cuba subiram de 139 para 179 em 2005)[220] e abre vetor de restauração capitalista[209]. |

## 6. Mapa de Transição Fase a Fase para o Motor do Jogo

A seguir apresenta-se o mapa operacional da transição no formato estruturado solicitado ([Estágio] -> [Mecanismo de Alocação] -> [Novas Variáveis-Chave] -> [Principais Gargalos] -> [Condição para Avançar ou Regredir]), abrangendo as quatro fases principais e as duas ramificações híbridas de escape ou deriva, seguido pela arquitetura do loop de turno.

### Cadeia Executável de Estados

- [Fase 1: Estatização, Cooperativização e Reforma Agrária] -> [Economia mista com preços parcialmente regulados, crédito estatal centralizado, cooperativas graduais (ajuda mútua → elementares → avançadas) e compras estatais de excedentes agrícolas] -> [Índice de Controle das Alturas de Comando (% crédito/indústria); Razão de Termos de Troca Campo-Cidade (Tesoura); Estoque de Quadros Técnicos; Reservas Cambiais/Ouro; Apoio de Coalizão] -> [Fuga de capitais e bloqueio de crédito ("bloqueio invisível"); Fuga de cérebros (30%–50% de especialistas); Crise da Tesoura (≥3:1) e retenção de grãos; Sabotagem/greves patronais; Inflação por expansão monetária sem lastro produtivo (risco Plano Vuskovic)] -> [Avançar para Fase 2: controlar ≥75% do crédito/setores estratégicos, estabilizar abastecimento agrícola sem tesoura crítica, criar cadastro estatístico nacional e conter inflação/sabotagem. Regredir ou Colapsar: se abolir comércio/moeda prematuramente → Evento "Comunismo de Guerra" (queda industrial >60%) forçando recuo para Ramificação B (NEP); se reservas = 0 + hiperinflação + perda de coalizão → Golpe/Restauração Capitalista.]

- [Fase 2: Economia Planificada com Moeda Passiva] -> [Balanços Materiais iterativos (Gosplan) + Circuito Monetário Dual (beznal contábil inter-empresas vs. nal no varejo) + Imposto de Giro; escolha de doutrina entre Khozraschet (autonomia contábil), BFS guevarista (conta única sem dinheiro inter-empresas) ou Lange (preços paramétricos por tentativa e erro)] -> [Produto Material Líquido (NMP); Cobertura de Desagregação do Plano (itens planejados / itens totais); Grau de Dureza Orçamentária; Excesso Monetário Represado (Overhang); Taxa de Inovação Industrial; Índice de Captura da Nomenklatura] -> [Restrição Orçamentária Branda (Kornai) e fome de investimento; Escassez e folga (slack) simultâneas + filas e substituição forçada; Efeito Catraca (ocultação de capacidade) e distorção Val/Shturmovshchina; Atraso informacional; Crescimento da Segunda Economia e blat; Isolamento tecnológico (CoCom) e bilateralismo do bloco (hard vs. soft goods); Veto burocrático à automação do planejamento (síndrome OGAS)] -> [Avançar para Fase 3: unificar rede cibernética nacional em tempo real (VSM/OGAS derrotando o veto ministerial), atingir matriz insumo-produto operacional ($O(N\log N)$), alcançar EROI societário ≥7:1–10:1, cobrir 100% dos pisos básicos DLS para desmercadorização e instituir controle democrático/auditoria aberta. Regredir: se quebrar o firewall beznal/nal mantendo preços congelados → Hiperinflação/Colapso (cenário URSS 1988–91); se o jogador optar por liberalizar margens para aliviar escassez → desvia para Ramificação A (Socialismo de Mercado) ou Ramificação B (Dual-Track).]

- [Fase 3: Desmercadorização de Bens Essenciais e Vales-Trabalho] -> [Esfera gratuita universal (UBS) financiada pelas 6 deduções democráticas do orçamento de trabalho + Vales-Trabalho digitais intransferíveis e cancelados no resgate + Alocação via Algoritmo Harmony / Otimização Linear com Preços-Sombra Ecológicos (Kantorovich/Dapprich) + Feedback de demanda por razão $P/V$ (Cockshott) ou Perfil de Necessidades (Saros) + Telemetria Cybersyn/Cyberstride (filtragem bayesiana e Sinais Algedônicos)] -> [Orçamento de Tempo de Trabalho Social ($L_{total}$ e fração das 6 deduções); Vetor de Valor-Trabalho ($\mathbf v$) e Razões $P_i/V_i$; Índices de Beer (Produtividade, Latência, Desempenho Global); Taxa de Cobertura DLS (Lebenslagen); Preços-Sombra Ecológicos e Exergia de Resíduos; Nível de Automação e Progresso Técnico ($b$)] -> [Complexidade de desagregação espaço-temporal e não-convexidades (crítica de Shalizi); Distorção de preferências ou conhecimento tácito não codificado (crítica de Hayek); Fadiga deliberativa em conselhos ou tirania da maioria (crítica a ParEcon/Coordenação Negociada); Desvio de bens gratuitos/vales para escambo paralelo se $Q<Q_{sat}$; Risco de vigilância panóptica/tecnocracia caso o controle democrático dos algoritmos caia; Tensão energética se a automação pressionar o EROI] -> [Avançar para Fase 4: elevar automação e produtividade até que a oferta sustentável exceda a demanda saturada ($Q\ge Q_{sat}$) na vasta maioria dos bens de consumo, manter EROI estável com matriz renovável/circular dentro de limites planetários, consolidar trabalho voluntário/significativo e reduzir drasticamente a divisão hierárquica do trabalho. Regredir para Fase 2: se um choque externo/energético derrubar o EROI <5:1 ou os estoques críticos abaixo do piso DLS → reintrodução emergencial de racionamento de crise (libreta) e moeda/divisas duais para comércio externo.]

- [Fase 4: Economia sem Dinheiro / Distribuição por Necessidade] -> [Acesso livre automatizado para bens saturados e serviços comuns (UBS ampliado) + Cálculo físico in natura contínuo acoplado a sensores de estoque e Perfis de Necessidades + Corredores de Consumo Sustentável (piso DLS + teto científico de emissões/recursos raros) + Bibliotecas de compartilhamento de bens duráveis e priorização democrática para bens posicionais/únicos] -> [Tempo Livre Disponível (Disposable Time — métrica suprema de riqueza); Índice de Atendimento Multidimensional de Necessidades (DLS + bem-estar cultural); Taxa de Circularidade/Reciclagem de Materiais; Margem de Segurança das Fronteiras Planetárias; Taxa de Participação em Trabalho Voluntário/Criativo; Índice de Autonomia Local vs. Coesão Viável] -> [Escassez irredutível de bens posicionais, trabalho humano de cuidado/arte e recursos minerais críticos (pós-escassez parcial); Queda de participação em tarefas árduas ainda não automatizadas; Estagnação de inovação radical caso falte variedade experimental descentralizada; Conflitos ético-políticos na definição dos tetos dos Corredores de Consumo; Risco de captura tecnocrática da infraestrutura de IA/dados] -> [Estado Estável / Condição de Vitória: manter Tempo Livre elevado, DLS = 100%, pegada ecológica dentro dos limites planetários e governança democrática ativa por ciclos consecutivos. Regredir para Fase 3: se depleção de recursos/choque climático reduzir oferta abaixo da saturação ou se a participação laboral cair abaixo do mínimo de manutenção da infraestrutura automatizada → reativação seletiva de vales-trabalho ou cotas para setores em déficit.]

- [Ramificação A: Socialismo de Mercado Autogerido — Modelo Iugoslavo] -> [Propriedade social sob Conselhos Operários (BOALs) competindo em mercados de bens com crédito bancário descentralizado e planejamento indicativo] -> [Renda Líquida por Trabalhador; Taxa de Desemprego Aberto; Disparidade Regional; Índice de Inflação; Relação Dívida Externa / Exportações] -> [Tendência da Firma Ilíria à restrição de emprego (Ward); Problema do Horizonte / subinvestimento de longo prazo (Furubotn-Pejovich); Espiral salário-preço e estagflação; Captura por bancos regionais e crise de dívida externa/FMI] -> [Retornar à Fase 2/3: reintroduzir fundos centrais de investimento, regras de contratação aberta (FML) ou planejamento cibernético federal (alto custo político regional). Colapsar: crise de dívida externa + hiperinflação + desintegração federativa → Privatização Capitalista.]

- [Ramificação B: Economia Mista de Recuo Tático / Preço Duplo — NEP ou China Pós-1978] -> [Sistema Dual-Track (cotas obrigatórias ao preço do plano + excedente livre ao preço de mercado), Zonas Econômicas Especiais, cooperativas/TVEs e controle estatal estratégico] -> [Fração de Mercado da Produção $(Q_{total}-Cota)/Q_{total}$; Fluxo de Transferência Tecnológica Externa; Coeficiente de Gini; Poder Político da Nova Burguesia / Setor Privado] -> [Arbitragem e corrupção entre preço do plano e preço de mercado; Inflação cíclica de superaquecimento; Desigualdade crescente; Erosão gradual do setor planificado à medida que a cota fixa perde peso relativo] -> [Retornar à Fase 2/3: após modernização industrial e tecnológica, usar a infraestrutura digital/produtiva acumulada para reabsorver gradualmente o setor mercantil no planejamento cibernético (exige enorme capital político). Deriva Sistêmica: se a fração de mercado ultrapassar limiar crítico e privatizar estatais estratégicas → Consolidação de Capitalismo de Estado / Mercado.]

### Síntese para o Loop de Turno do Motor Procedural

Para integrar todas as camadas em cada ciclo (trimestre ou ano) do simulador, o motor pode executar cinco etapas encadeadas: (1) Política e Orçamento (definição democrática ou burocrática da alocação de $L_{total}$, taxas de dedução, teto ecológico e grau de abertura externa); (2) Cálculo do Plano (execução do algoritmo ativo na fase — balanços truncados com $k\in\{1,2\}$ na Fase 2, Harmony/Kantorovich $O(N\log N)$ nas Fases 3 e 4 — distorcido pela ocultação de capacidade gerada pelo Efeito Catraca e pela qualidade da telemetria); (3) Resolução Física e Biofísica (cálculo da produção efetiva sujeita a gargalos de insumos complementares, limite energético do EROI e choques de embargo/sabotagem, computando simultaneamente escassez e folga); (4) Distribuição e Sinais de Retorno (compensação via moeda, vales-trabalho com razão $P/V$, racionamento ou acesso livre, drenagem proporcional para a Segunda Economia/blat e atualização do vetor DLS e do Tempo Livre); e (5) Dinâmica Política e Transição (avaliação de sinais algedônicos, ganho ou perda de poder da nomenklatura, fuga ou formação de quadros técnicos e checagem automática das condições de avanço, ramificação ou regressão de fase). Assim, abolir o dinheiro deixa de ser um comando ideológico instantâneo e torna-se o resultado emergente — difícil, arriscado e historicamente verossímil — de resolver conjuntamente o cálculo econômico, a restrição energética e a democratização do poder.

#### Referências citadas

- Hyperinflation in early Soviet Russia - Wikipedia, [https://en.wikipedia.org/wiki/Hyperinflation_in_early_Soviet_Russia](https://en.wikipedia.org/wiki/Hyperinflation_in_early_Soviet_Russia)

- War Communism Revision Notes for Edexcel A-Level History, [https://simplestudy.com/gb/a-level/edexcel/history/revision-notes/1e-russia-191791-from-lenin-to-yeltsin/industrial-and-agricultural-change-towards-a-command-economy-191728/war-communism](https://simplestudy.com/gb/a-level/edexcel/history/revision-notes/1e-russia-191791-from-lenin-to-yeltsin/industrial-and-agricultural-change-towards-a-command-economy-191728/war-communism)

- War Communism | 1914-1918 Online, [https://encyclopedia.1914-1918-online.net/article/war-communism/?format=pdf](https://encyclopedia.1914-1918-online.net/article/war-communism/?format=pdf)

- Milovan Djilas The New Class - Kic.kdheks.gov, [https://kic.kdheks.gov/default.aspx/uploaded-files/MilovanDjilasTheNewClass/Tej2VO701129](https://kic.kdheks.gov/default.aspx/uploaded-files/MilovanDjilasTheNewClass/Tej2VO701129)

- Socialist Economies and the CMEA - UPSC Notes - LotusArise IAS, [https://lotusarise.com/socialist-economies-and-the-cmea/](https://lotusarise.com/socialist-economies-and-the-cmea/)

- [https://www.akjournals.com/view/journals/032/73/S1/article-p173.xml](https://www.akjournals.com/view/journals/032/73/S1/article-p173.xml)

- From Illyria towards Capitalism: Did Labour-Management Theory, [https://www.researchgate.net/publication/23691682_From_Illyria_towards_Capitalism_Did_Labour-Management_Theory_Teach_Us_Anything_about_Yugoslavia_and_Transition_in_Its_Successor_States](https://www.researchgate.net/publication/23691682_From_Illyria_towards_Capitalism_Did_Labour-Management_Theory_Teach_Us_Anything_about_Yugoslavia_and_Transition_in_Its_Successor_States)

- Phillips Curve in Self-management Socialism of Yugoslavia, [https://www.researchgate.net/publication/355782021_Phillips_Curve_in_Self-management_Socialism_of_Yugoslavia](https://www.researchgate.net/publication/355782021_Phillips_Curve_in_Self-management_Socialism_of_Yugoslavia)

- Dual-track price system - Wikipedia, [https://en.wikipedia.org/wiki/Dual-track_price_system](https://en.wikipedia.org/wiki/Dual-track_price_system)

- I Overview in: China at the Threshold of a Market Economy, [https://www.elibrary.imf.org/display/book/9781557753496/ch01.xml](https://www.elibrary.imf.org/display/book/9781557753496/ch01.xml)

- Dual pricing: meaning and explanation | LTP - Learn Thru Practice, [https://www.learnthrupractice.com/upsc-glossary/economy/dual-pricing](https://www.learnthrupractice.com/upsc-glossary/economy/dual-pricing)

- Critique of the Gotha Programme - Wikipedia, [https://en.wikipedia.org/wiki/Critique_of_the_Gotha_Programme](https://en.wikipedia.org/wiki/Critique_of_the_Gotha_Programme)

- Marx's critique of socialist labor-money schemes and the myth of, [https://libcom.org/article/marxs-critique-socialist-labor-money-schemes-and-myth-council-communisms-proudhonism-david](https://libcom.org/article/marxs-critique-socialist-labor-money-schemes-and-myth-council-communisms-proudhonism-david)

- Critique of the Gotha Programme - Michael Harrison, [https://michaelharrison.org.uk/wp-content/uploads/2022/04/Critique-of-the-Gotha-Programme-Karl-Marx-FLP-Peking-1972.pdf](https://michaelharrison.org.uk/wp-content/uploads/2022/04/Critique-of-the-Gotha-Programme-Karl-Marx-FLP-Peking-1972.pdf)

- September 11, 1973: Breakdown of Democracy in Chile, [https://academic.oup.com/book/56192/chapter/443482519](https://academic.oup.com/book/56192/chapter/443482519)

- A experiência dos Cordones Industriales no Chile de Allende, [https://www.historia.uff.br/stricto/td/1319.pdf](https://www.historia.uff.br/stricto/td/1319.pdf)

- CHILE ALLENDE'S ECONOMIC RECORD - CIA, [https://www.cia.gov/readingroom/docs/CIA-RDP85T00875R001700030070-0.pdf](https://www.cia.gov/readingroom/docs/CIA-RDP85T00875R001700030070-0.pdf)

- LMT #146: Cordón Industrial Cerrillos-Maipú, Santiago, Chile - LEHMT, [https://lehmt.org/cordon-industrial-cerrillos-maipu-santiago-chile-marco-lagos-catalan/](https://lehmt.org/cordon-industrial-cerrillos-maipu-santiago-chile-marco-lagos-catalan/)

- Collectivisation of Agriculture (农业集体化) (1953-1958) Overview, [https://chinesehistoryforteachers.omeka.net/exhibits/show/collective-agriculture](https://chinesehistoryforteachers.omeka.net/exhibits/show/collective-agriculture)

- The Commune System - Asia for Educators | Columbia University, [https://afe.easia.columbia.edu/special/china_1950_commune.htm](https://afe.easia.columbia.edu/special/china_1950_commune.htm)

- China - Changes under Mao III: Agriculture 1950-62 - JohnDClare.net, [https://www.johndclare.net/China6.htm](https://www.johndclare.net/China6.htm)

- Land Reform and Collectivization (1950-1953) | Chineseposters.net, [https://chineseposters.net/themes/land-reform](https://chineseposters.net/themes/land-reform)

- Economy of Cuba - Wikipedia, [https://en.wikipedia.org/wiki/Economy_of_Cuba](https://en.wikipedia.org/wiki/Economy_of_Cuba)

- Che Guevara: The Economics of Revolution, [https://www.ushandsoffcubacommittee.com/uploads/3/7/7/8/37781147/che_guevara_the_economics_of_revolution_by_helen_yaffe__z-lib.org__1_.pdf](https://www.ushandsoffcubacommittee.com/uploads/3/7/7/8/37781147/che_guevara_the_economics_of_revolution_by_helen_yaffe__z-lib.org__1_.pdf)

- The Curious Case of Cuba - PMC - NIH, [https://pmc.ncbi.nlm.nih.gov/articles/PMC3464859/](https://pmc.ncbi.nlm.nih.gov/articles/PMC3464859/)

- Primitive socialist accumulation - Wikipedia, [https://en.wikipedia.org/wiki/Primitive_socialist_accumulation](https://en.wikipedia.org/wiki/Primitive_socialist_accumulation)

- The New Economics - Libcom.org, [https://files.libcom.org/files/%5BPreobrazhensky%2C_Evgeny_Alekseevich%5D_The_New_Econo(BookZZ.org).pdf](https://files.libcom.org/files/%5BPreobrazhensky%2C_Evgeny_Alekseevich%5D_The_New_Econo(BookZZ.org).pdf)

- Soviet Industrialization Debate Highlights | PDF - Scribd, [https://www.scribd.com/document/946032257/RIMA-CED-ASSIGNMENT-23OCT](https://www.scribd.com/document/946032257/RIMA-CED-ASSIGNMENT-23OCT)

- The Role of Inflation in Soviet History: Prices, Living Standards, and, [https://dc.etsu.edu/cgi/viewcontent.cgi?article=2667&context=etd](https://dc.etsu.edu/cgi/viewcontent.cgi?article=2667&context=etd)

- War Communism to NEP: The Road from Serfdom - Mises Institute, [https://cdn.mises.org/5_1_5_0.pdf](https://cdn.mises.org/5_1_5_0.pdf)

- Mao Zedong Economic Policies - Kic.kdheks.gov, [https://kic.kdheks.gov/fetch.php/T5N30N/702267/Mao%20Zedong%20Economic%20Policies.pdf](https://kic.kdheks.gov/fetch.php/T5N30N/702267/Mao%20Zedong%20Economic%20Policies.pdf)

- Cuba Transition | PDF | Fidel Castro | Francisco Franco - Scribd, [https://www.scribd.com/document/134724213/Cuba-Transition](https://www.scribd.com/document/134724213/Cuba-Transition)

- Perez Jr Cuba Between Reform and Revolution.pdf - pdfcoffee.com, [https://pdfcoffee.com/perez-jr-cuba-between-reform-and-revolutionpdf-pdf-free.html](https://pdfcoffee.com/perez-jr-cuba-between-reform-and-revolutionpdf-pdf-free.html)

- Revolutionary Offensive - Wikipedia, [https://en.wikipedia.org/wiki/Revolutionary_Offensive](https://en.wikipedia.org/wiki/Revolutionary_Offensive)

- CUBA: THE 1970 SUGAR HARVEST AND ITS ECONOMIC ... - CIA, [https://www.cia.gov/readingroom/docs/CIA-RDP85T00875R001600030136-8.pdf](https://www.cia.gov/readingroom/docs/CIA-RDP85T00875R001600030136-8.pdf)

- Sanctions and the Financial System (Chapter 6), [https://www.cambridge.org/core/books/russias-response-to-sanctions/sanctions-and-the-financial-system/675D4FE9CEE4CD562113111825C71AEC](https://www.cambridge.org/core/books/russias-response-to-sanctions/sanctions-and-the-financial-system/675D4FE9CEE4CD562113111825C71AEC)

- PERESTROIKA IM/POSSIBLE van der Maarel, Tim, [https://research.rug.nl/files/1544642076/Complete_thesis.pdf](https://research.rug.nl/files/1544642076/Complete_thesis.pdf)

- Why Communist reforms nearly always failed - Works in Progress, [https://worksinprogress.co/issue/why-communist-reforms-nearly-always-failed/](https://worksinprogress.co/issue/why-communist-reforms-nearly-always-failed/)

- Turnover tax in the Soviet Union - Wikipedia, [https://en.wikipedia.org/wiki/Turnover_tax_in_the_Soviet_Union](https://en.wikipedia.org/wiki/Turnover_tax_in_the_Soviet_Union)

- Tax, Turnover | Encyclopedia.com, [https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/tax-turnover](https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/tax-turnover)

- RUSSIA: Taxation Rationalized - TIME, [https://time.com/archive/6779278/russia-taxation-rationalized/](https://time.com/archive/6779278/russia-taxation-rationalized/)

- Phillips Curve in Self-management Socialism of Yugoslavia, [https://knowledgecenter.ubt-uni.net/cgi/viewcontent.cgi?article=3721&context=conference](https://knowledgecenter.ubt-uni.net/cgi/viewcontent.cgi?article=3721&context=conference)

- Yugoslavia's Workers Self-Management | transversal texts, [https://transversal.at/transversal/0805/kuljic/en](https://transversal.at/transversal/0805/kuljic/en)

- Economy of the Socialist Federal Republic of Yugoslavia - Wikipedia, [https://en.wikipedia.org/wiki/Economy_of_the_Socialist_Federal_Republic_of_Yugoslavia](https://en.wikipedia.org/wiki/Economy_of_the_Socialist_Federal_Republic_of_Yugoslavia)

- [https://users.wfu.edu/cottrell/socialism_book/new_socialism.pdf](https://users.wfu.edu/cottrell/socialism_book/new_socialism.pdf)

- UNIVERSAL BASIC SERVICES, [https://www.neep-poverty.org/wp-content/uploads/2026/06/3.0_Universal-Basic-Services.pdf](https://www.neep-poverty.org/wp-content/uploads/2026/06/3.0_Universal-Basic-Services.pdf)

- Move the debate from Universal Basic Income to Universal Basic, [https://community.unesco.org/inclusivepolicylab/s/thinkpiece/1773-MCE6MZPQE6DZHGJMSWZ7GRH2W3LA](https://community.unesco.org/inclusivepolicylab/s/thinkpiece/1773-MCE6MZPQE6DZHGJMSWZ7GRH2W3LA)

- [https://www.marxists.org/archive/marx/works/download/Marx_Critque_of_the_Gotha_Programme.pdf](https://www.marxists.org/archive/marx/works/download/Marx_Critque_of_the_Gotha_Programme.pdf)

- Labour voucher - Wikipedia, [https://en.wikipedia.org/wiki/Labour_voucher](https://en.wikipedia.org/wiki/Labour_voucher)

- [All] Let's discuss Labor Vouchers : r/CapitalismVSocialism - Reddit, [https://www.reddit.com/r/CapitalismVSocialism/comments/5fdssz/all_lets_discuss_labor_vouchers/](https://www.reddit.com/r/CapitalismVSocialism/comments/5fdssz/all_lets_discuss_labor_vouchers/)

- Labour vouchers - Leftypedia - Miraheze, [https://leftypedia.miraheze.org/wiki/Labour_vouchers](https://leftypedia.miraheze.org/wiki/Labour_vouchers)

- Cybernetics in Chile: Project Cybersyn, [https://neo-cybernetics.org/articles/cybernetics-in-chile/](https://neo-cybernetics.org/articles/cybernetics-in-chile/)

- why the Soviet Union did not build a nationwide computer network, [https://web.mit.edu/slava/homepage/articles/Gerovitch-InterNyet.pdf](https://web.mit.edu/slava/homepage/articles/Gerovitch-InterNyet.pdf)

- Project Cybersyn: Bayesian Socialist Algocracy in 1970s Chile, [https://www.blopig.com/blog/2026/09/project-cybersyn/](https://www.blopig.com/blog/2026/09/project-cybersyn/)

- The Fragment on Machines, [https://thenewobjectivity.com/pdf/marx.pdf](https://thenewobjectivity.com/pdf/marx.pdf)

- #15 Sept. 2008 - UBC Library, [https://ices.library.ubc.ca/index.php/workplace/article/view/182216/182227](https://ices.library.ubc.ca/index.php/workplace/article/view/182216/182227)

- Fundamental Principles of Communist Production and Distribution, [https://cominsitu.wordpress.com/wp-content/uploads/2021/01/fundamental-principles-of-communist-production-and-distribution.pdf](https://cominsitu.wordpress.com/wp-content/uploads/2021/01/fundamental-principles-of-communist-production-and-distribution.pdf)

- Ernest Mandel: In Defence of Socialist Planning (September 1986), [https://www.marxists.org/archive/mandel/1986/09/planning.html](https://www.marxists.org/archive/mandel/1986/09/planning.html)

- Post-scarcity - Wikipedia, [https://en.wikipedia.org/wiki/Post-scarcity](https://en.wikipedia.org/wiki/Post-scarcity)

- Claims that we live in a "post-scarce" society incorrectly assume that, [https://www.reddit.com/r/CapitalismVSocialism/comments/twlgv4/claims_that_we_live_in_a_postscarce_society/](https://www.reddit.com/r/CapitalismVSocialism/comments/twlgv4/claims_that_we_live_in_a_postscarce_society/)

- Biophysical Economics, [https://www.ecologicaleconomicsforall.org/biophysical-economics](https://www.ecologicaleconomicsforall.org/biophysical-economics)

- HANDBOOK OF ECOLOGICAL ECONOMICS - Jimdo, [https://storage.e.jimdo.com/file/c9e7beb7-d53d-460f-8283-cb1bc2ca8807/Martenze%20Alier%20Handbook.pdf](https://storage.e.jimdo.com/file/c9e7beb7-d53d-460f-8283-cb1bc2ca8807/Martenze%20Alier%20Handbook.pdf)

- [https://www.ipe-berlin.org/fileadmin/institut-ipe/Dokumente/Working_Papers/ipe_working_paper_231_v2.pdf](https://www.ipe-berlin.org/fileadmin/institut-ipe/Dokumente/Working_Papers/ipe_working_paper_231_v2.pdf)

- Myths about Sustainable Consumption: Dispelled, [https://api.taylorfrancis.com/content/chapters/edit/download?identifierName=doi&identifierValue=10.4324/9781003613718-12&type=chapterpdf](https://api.taylorfrancis.com/content/chapters/edit/download?identifierName=doi&identifierValue=10.4324/9781003613718-12&type=chapterpdf)

- using consumption corridors to define sustainable meat, [https://d-nb.info/1278011021/34](https://d-nb.info/1278011021/34)

- Labour Vouchers - World Socialist Movement, [https://www.worldsocialism.org/wsm/labour-vouchers/](https://www.worldsocialism.org/wsm/labour-vouchers/)

- The Theory of Socialist Economic Administration - Henry Flynt, [https://henryflynt.org/economics/comconsume5.html](https://henryflynt.org/economics/comconsume5.html)

- Participatory Planning Through Negotiated Coordination - LINKE.SDS, [http://linkesds.minuskel.de/fileadmin/linke.sds/MCH_Reader/Pat_Devine_-_Participatory_Planning_Through_Negotiated_Coordination.pdf](http://linkesds.minuskel.de/fileadmin/linke.sds/MCH_Reader/Pat_Devine_-_Participatory_Planning_Through_Negotiated_Coordination.pdf)

- DEVELOPMENT ECONOMICS AND THE RUSSIAN REVOLUTION, [https://www.cambridge.org/core/journals/revista-de-historia-economica-journal-of-iberian-and-latin-american-economic-history/article/development-economics-and-the-russian-revolution-the-soviet-industrialisation-debate/1D5E33ED98F9EA5396C02C4348A0AF35](https://www.cambridge.org/core/journals/revista-de-historia-economica-journal-of-iberian-and-latin-american-economic-history/article/development-economics-and-the-russian-revolution-the-soviet-industrialisation-debate/1D5E33ED98F9EA5396C02C4348A0AF35)

- The mystery of growth mechanism in a centrally planned economy, [https://pages.nes.ru/vpopov/documents/CPE%20growth%20mechanism%20&%20shortages.pdf](https://pages.nes.ru/vpopov/documents/CPE%20growth%20mechanism%20&%20shortages.pdf)

- The 3,000 Who Stayed - Monthly Review, [https://monthlyreview.org/articles/the-3000-who-stayed/](https://monthlyreview.org/articles/the-3000-who-stayed/)

- The Russian Revolution in Retreat, 1920–24 - Libcom.org, [https://files.libcom.org/files/[Simon_Pirani]_The_Russian_Revolution_in_Retreat,_(b-ok.org).pdf](https://files.libcom.org/files/%5BSimon_Pirani%5D_The_Russian_Revolution_in_Retreat,_(b-ok.org).pdf)

- Material Requirements of Decent Living Standards - PMC - NIH, [https://pmc.ncbi.nlm.nih.gov/articles/PMC10537420/](https://pmc.ncbi.nlm.nih.gov/articles/PMC10537420/)

- Book Review: Charles AS Hall, Energy return on investment - PMC, [https://pmc.ncbi.nlm.nih.gov/articles/PMC10424555/](https://pmc.ncbi.nlm.nih.gov/articles/PMC10424555/)

- How much net energy return required to prevent collapse?, [https://energyskeptic.com/2016/lambert-hall-energy-eroi-and-quality-of-life/](https://energyskeptic.com/2016/lambert-hall-energy-eroi-and-quality-of-life/)

- Towards a New Socialism - Wikipedia, [https://en.wikipedia.org/wiki/Towards_a_New_Socialism](https://en.wikipedia.org/wiki/Towards_a_New_Socialism)

- Democratic Planned Socialism: Feasible Economic Procedures - Free, [http://gesd.free.fr/campbell.pdf](http://gesd.free.fr/campbell.pdf)

- The biophysical foundation of socio-economic systems, [https://www.rethinkeconomics.org/wp-content/uploads/2023/10/MelgarHall2020_The-Biophysical-Foundation-of-Socio-Economic-Systems.pdf](https://www.rethinkeconomics.org/wp-content/uploads/2023/10/MelgarHall2020_The-Biophysical-Foundation-of-Socio-Economic-Systems.pdf)

- Socialist calculation debate - Wikipedia, [https://en.wikipedia.org/wiki/Socialist_calculation_debate](https://en.wikipedia.org/wiki/Socialist_calculation_debate)

- 4.-LUDWIG-VON-MISES-AND-THE-START-OF-THE-DEBATE-ON, [https://www.jesushuertadesoto.com/wp-content/uploads/2014/04/4.-LUDWIG-VON-MISES-AND-THE-START-OF-THE-DEBATE-ON-ECONOMIC-CALCULATION.pdf](https://www.jesushuertadesoto.com/wp-content/uploads/2014/04/4.-LUDWIG-VON-MISES-AND-THE-START-OF-THE-DEBATE-ON-ECONOMIC-CALCULATION.pdf)

- The Bolshevik Revolution and the Socialist Calculation Debate, [https://thaleszp.com/files/White_socialist_calculation.pdf](https://thaleszp.com/files/White_socialist_calculation.pdf)

- Revisitando o Debate Sobre o Cálculo Econômico, [https://revistas.ufg.br/reoeste/article/download/42531/21361/178350](https://revistas.ufg.br/reoeste/article/download/42531/21361/178350)

- Hayek, the Problem of Order and the Socialist Calculation Debate:, [https://criticalstudy.ihcs.ac.ir/article_11347_11eba2991cc62daa4a85be5c0cfdae97.pdf](https://criticalstudy.ihcs.ac.ir/article_11347_11eba2991cc62daa4a85be5c0cfdae97.pdf)

- The Use of Knowledge in Society, by F. A. Hayek, [https://home.uchicago.edu/~vlima/courses/econ200/spring01/hayek.pdf](https://home.uchicago.edu/~vlima/courses/econ200/spring01/hayek.pdf)

- (PDF) Hayek on tacit knowledge - ResearchGate, [https://www.researchgate.net/publication/231881677_Hayek_on_tacit_knowledge](https://www.researchgate.net/publication/231881677_Hayek_on_tacit_knowledge)

- On the Knowledge Problem, Tacit Knowledge, and Artificial, [https://reliancecollege.org/knowledge-problem-and-ai/](https://reliancecollege.org/knowledge-problem-and-ai/)

- Soviet Mathematics and Economic Theory in the Past Century, [https://pubs.aeaweb.org/doi/10.1257/jel.20241699](https://pubs.aeaweb.org/doi/10.1257/jel.20241699)

- On the Economic Theory of Socialism: Part One - Oskar Lange, [https://competitionandappropriation.econ.ucla.edu/wp-content/uploads/sites/95/2018/06/LangeEcTheorySocI.pdf](https://competitionandappropriation.econ.ucla.edu/wp-content/uploads/sites/95/2018/06/LangeEcTheorySocI.pdf)

- Optimal Planning with Consumer Feedback: A Simulation of a, [https://aftertheoligarchy.wordpress.com/wp-content/uploads/2022/05/dapprich-philipp-2021-optimal-planning-with-consumer-feedback-a-simulation-of-a-socialist-economy.pdf](https://aftertheoligarchy.wordpress.com/wp-content/uploads/2022/05/dapprich-philipp-2021-optimal-planning-with-consumer-feedback-a-simulation-of-a-socialist-economy.pdf)

- Calculation in-Natura, from Neurath to Kantorovich, [https://www.dcs.gla.ac.uk/~wpc/reports/standalonearticle.pdf](https://www.dcs.gla.ac.uk/~wpc/reports/standalonearticle.pdf)

- Between Frankfurt and Vienna (Chapter 7) - Nature, Action and the, [https://www.cambridge.org/core/books/nature-action-and-the-future/between-frankfurt-and-vienna/0ED58C4E490552CB22BE74BBF295EAAD](https://www.cambridge.org/core/books/nature-action-and-the-future/between-frankfurt-and-vienna/0ED58C4E490552CB22BE74BBF295EAAD)

- A Model of Soviet-Type Economic Planning, [https://sites.bu.edu/manove/files/2013/05/ManoveSoviet-TypePlanningAER19711.pdf](https://sites.bu.edu/manove/files/2013/05/ManoveSoviet-TypePlanningAER19711.pdf)

- SOCIALIST PLANNING AFTER THE COLLAPSE OF THE SOVIET, [http://digamoo.free.fr/cottrell1993.pdf](http://digamoo.free.fr/cottrell1993.pdf)

- Mises, Kantorovich and Economic Computation, [https://mpra.ub.uni-muenchen.de/6063/1/MPRA_paper_6063.pdf](https://mpra.ub.uni-muenchen.de/6063/1/MPRA_paper_6063.pdf)

- Leonid Vitaliyevich Kantorovich – Prize Lecture - NobelPrize.org, [https://www.nobelprize.org/prizes/economic-sciences/1975/kantorovich/lecture/](https://www.nobelprize.org/prizes/economic-sciences/1975/kantorovich/lecture/)

- Concepts of Optimality and Their Uses - EliScholar, [https://elischolar.library.yale.edu/cgi/viewcontent.cgi?article=1653&context=cowles-discussion-paper-series](https://elischolar.library.yale.edu/cgi/viewcontent.cgi?article=1653&context=cowles-discussion-paper-series)

- Kantorovich L. The Best Use of Economic Resources | PDF - Scribd, [https://www.scribd.com/document/582904540/Kantorovich-L-the-Best-Use-of-Economic-Resources](https://www.scribd.com/document/582904540/Kantorovich-L-the-Best-Use-of-Economic-Resources)

- [unknown_url](http://docs.google.com/unknown_url)

- Economic planning, computers and labor values, [https://copejournal.com/wp-content/uploads/2015/12/Cockshott-and-Cottrell-Economic-Planning-Computers-and-Labor-Values.pdf](https://copejournal.com/wp-content/uploads/2015/12/Cockshott-and-Cottrell-Economic-Planning-Computers-and-Labor-Values.pdf)

- [https://crookedtimber.org/2012/05/30/in-soviet-union-optimization-problem-solves-you/](https://crookedtimber.org/2012/05/30/in-soviet-union-optimization-problem-solves-you/)

- Projected Time to Compute 5-year Plans Using Harmony Algorithm, [https://www.researchgate.net/figure/Projected-Time-to-Compute-5-year-Plans-Using-Harmony-Algorithm_tbl4_340406033](https://www.researchgate.net/figure/Projected-Time-to-Compute-5-year-Plans-Using-Harmony-Algorithm_tbl4_340406033)

- How Feasible are Jack Ma's Proposals for Computerized Planning?, [https://www.researchgate.net/publication/340406033_How_Feasible_are_Jack_Ma's_Proposals_for_Computerized_Planning](https://www.researchgate.net/publication/340406033_How_Feasible_are_Jack_Ma's_Proposals_for_Computerized_Planning)

- [https://www.dcs.gla.ac.uk/~wpc/reports/plan_with_AIT.pdf](https://www.dcs.gla.ac.uk/~wpc/reports/plan_with_AIT.pdf)

- Does modern ICT enable more efficient economic models?, [https://files.ifi.uzh.ch/CSG/staff/poullie/extern/theses/genazzi-moneyless_economy.pdf](https://files.ifi.uzh.ch/CSG/staff/poullie/extern/theses/genazzi-moneyless_economy.pdf)

- The Socialist Calculation Debate Once Again, [https://users.wfu.edu/cottrell/socialism_book/calculation_debate.pdf](https://users.wfu.edu/cottrell/socialism_book/calculation_debate.pdf)

- Overview - Participatory Economy Project, [https://participatoryeconomy.org/overview/](https://participatoryeconomy.org/overview/)

- Socialist Calculation and Market Socialism, [https://mpra.ub.uni-muenchen.de/64255/1/MPRA_paper_64255.pdf](https://mpra.ub.uni-muenchen.de/64255/1/MPRA_paper_64255.pdf)

- towards a new socialism? by w. paul cockshott, [https://library.freecapitalists.org/journals/qjae/pdf/qjae7_1_6.pdf](https://library.freecapitalists.org/journals/qjae/pdf/qjae7_1_6.pdf)

- The Socialist Calculation Debate moving forward: What hap, [https://www.austriancenter.com/wp-content/uploads/2015/09/The-Socialist-Calculation-Debate-moving-forward-What-happened-after-%E2%80%98The-Use-of-Knowledge-in-Society%E2%80%99-.pdf](https://www.austriancenter.com/wp-content/uploads/2015/09/The-Socialist-Calculation-Debate-moving-forward-What-happened-after-%E2%80%98The-Use-of-Knowledge-in-Society%E2%80%99-.pdf)

- The 20th Century Socialism Debate and Modern Economics, [https://chrissurro.com/wp-content/uploads/2018/08/Market_Socialism_Paper.pdf](https://chrissurro.com/wp-content/uploads/2018/08/Market_Socialism_Paper.pdf)

- Reply to Leland B. Yeager on “Mises and Hayek on Calculation and, [https://mises.org/online-book/review-austrian-economics/reply-leland-b-yeager-mises-and-hayek-calculation-and-knowledge](https://mises.org/online-book/review-austrian-economics/reply-leland-b-yeager-mises-and-hayek-calculation-and-knowledge)

- Behemoth, [https://freidok.uni-freiburg.de/files/218963/-BquHQljIuzFTQRG/Futures+of+Critique.+Theorising+Governmentality+and+Power+in+the+Digital+Age.pdf](https://freidok.uni-freiburg.de/files/218963/-BquHQljIuzFTQRG/Futures+of+Critique.+Theorising+Governmentality+and+Power+in+the+Digital+Age.pdf)

- In Soviet Union, Optimization Problem Solves You (2012), [https://news.ycombinator.com/item?id=18369652](https://news.ycombinator.com/item?id=18369652)

- Cybersyn - Metaphorum, [https://metaphorum.org/staffords-work/cybersyn](https://metaphorum.org/staffords-work/cybersyn)

- Viable system model - Wikipedia, [https://en.wikipedia.org/wiki/Viable_system_model](https://en.wikipedia.org/wiki/Viable_system_model)

- Four Laws of Complex System Design — Full Reference - Jon Martin, [https://thejonmartin.com/four-laws-complex-system-design-full](https://thejonmartin.com/four-laws-complex-system-design-full)

- What is VSM - Viable Systems Model Documentation, [https://viable-systems.github.io/vsm-docs/overview/what-is-vsm/](https://viable-systems.github.io/vsm-docs/overview/what-is-vsm/)

- Stafford Beer - Fanfare for Effective Freedom - Das Cwarel Isaf Institute, [https://kybernetik.ch/dwn/Fanfare_for_Freedom.pdf](https://kybernetik.ch/dwn/Fanfare_for_Freedom.pdf)

- cybernetics of national development evolved from work in chile, [https://www.arvindguptatoys.com/arvindgupta/beer.pdf](https://www.arvindguptatoys.com/arvindgupta/beer.pdf)

- Cybernetic Revolutionaries: Technology and Politics in Allende's Chile, [https://uberty.org/wp-content/uploads/2015/10/Eden_Medina_Cybernetic_Revolutionaries.pdf](https://uberty.org/wp-content/uploads/2015/10/Eden_Medina_Cybernetic_Revolutionaries.pdf)

- Organizing for sustainability: a cybernetic concept for sustainable, [https://www.emerald.com/k/article/44/6-7/935/265382/Organizing-for-sustainability-a-cybernetic-concept](https://www.emerald.com/k/article/44/6-7/935/265382/Organizing-for-sustainability-a-cybernetic-concept)

- CyberSyn and the Viable System Model | Grasp - grasp.study, [https://grasp.study/modules/4eb423aa-4b2b-4a83-88d6-644ed97cdd4f/lessons/1e72a8de-0f5e-4693-899a-f4f20ee8db49](https://grasp.study/modules/4eb423aa-4b2b-4a83-88d6-644ed97cdd4f/lessons/1e72a8de-0f5e-4693-899a-f4f20ee8db49)

- Stafford Beer's Management Cybernetics: How an Organisation, [https://www.winstonpeng.com/worldview/stafford-beer-s-management-cybernetics-how-an-organisation-stays-viable](https://www.winstonpeng.com/worldview/stafford-beer-s-management-cybernetics-how-an-organisation-stays-viable)

- Project Cybersyn - Wikipedia, [https://en.wikipedia.org/wiki/Project_Cybersyn](https://en.wikipedia.org/wiki/Project_Cybersyn)

- Big Data, Algorithmic Regulation, and the History of the Cybersyn, [https://www.mdpi.com/2076-0760/7/4/65](https://www.mdpi.com/2076-0760/7/4/65)

- How Not to Network a Nation, [https://glushkov.su/uploads/books/843/new.pdf](https://glushkov.su/uploads/books/843/new.pdf)

- III. Reforming Cuban Agriculture - Amazon S3, [https://s3.amazonaws.com/oxfam-us/www/static/oa4/OA-CubaGoingAgainstGrain_ReformingGag.pdf](https://s3.amazonaws.com/oxfam-us/www/static/oa4/OA-CubaGoingAgainstGrain_ReformingGag.pdf)

- Editorial: Scarcity, regulation, and the abundance society - PMC - NIH, [https://pmc.ncbi.nlm.nih.gov/articles/PMC9908002/](https://pmc.ncbi.nlm.nih.gov/articles/PMC9908002/)

- Understanding "Labor Certificates" on the Basis of the Theory of Value, [https://www.marxists.org/subject/japan/tsushima/labor-certificates.htm](https://www.marxists.org/subject/japan/tsushima/labor-certificates.htm)

- (PDF) On the Edge of Abundance A Post-Scarcity Economic, [https://www.researchgate.net/publication/393051723_On_the_Edge_of_Abundance_A_Post-Scarcity_Economic_Analysis_of_Reborn_as_a_Space_Mercenary](https://www.researchgate.net/publication/393051723_On_the_Edge_of_Abundance_A_Post-Scarcity_Economic_Analysis_of_Reborn_as_a_Space_Mercenary)

- Material Product System - Wikipedia, [https://en.wikipedia.org/wiki/Material_Product_System](https://en.wikipedia.org/wiki/Material_Product_System)

- Chapter 1 Transformation from MPS to SNA, [https://www.ier.hit-u.ac.jp/COE/Japanese/online_data/china/chapter1.htm](https://www.ier.hit-u.ac.jp/COE/Japanese/online_data/china/chapter1.htm)

- RICHARD STONE AND THE INCOMPATIBILITY BETWEEN THE, [https://enep.sep.org.br/uploads/2974_1709769937_FINAL_INGLES_5_SEP_01_pdf_n_ide.pdf](https://enep.sep.org.br/uploads/2974_1709769937_FINAL_INGLES_5_SEP_01_pdf_n_ide.pdf)

- The Structural Transformation of Transition Economies - IARIW 2024, [https://iariw.org/wp-content/uploads/2024/08/gd196-3.pdf](https://iariw.org/wp-content/uploads/2024/08/gd196-3.pdf)

- otto neurath - cooltexts, [https://cooltexts.github.io/sources/otto_neurath.pdf](https://cooltexts.github.io/sources/otto_neurath.pdf)

- What Do EROIs Measure? Implications for Energy Transition ... - arXiv, [https://arxiv.org/pdf/2606.02015](https://arxiv.org/pdf/2606.02015)

- Towards a Multidimensional Poverty Index for Germany - DIW Berlin, [https://www.diw.de/documents/publikationen/73/diw_01.c.497895.de/diw_sp0736.pdf](https://www.diw.de/documents/publikationen/73/diw_01.c.497895.de/diw_sp0736.pdf)

- Biophysical Economics - P2P Foundation Wiki, [https://wiki.p2pfoundation.net/Biophysical_Economics](https://wiki.p2pfoundation.net/Biophysical_Economics)

- Energy return on investment - Wikipedia, [https://en.wikipedia.org/wiki/Energy_return_on_investment](https://en.wikipedia.org/wiki/Energy_return_on_investment)

- EROI of different fuels and the implications for society, [https://www.ourenergypolicy.org/wp-content/uploads/2015/03/Hall-Different-Fuels.pdf](https://www.ourenergypolicy.org/wp-content/uploads/2015/03/Hall-Different-Fuels.pdf)

- EROI of Global Energy Resources | 1 | MAHB, [https://mahb.stanford.edu/wp-content/uploads/2014/03/EROI-of-Global-Energy-Resources_SUNYNGEI1.pdf](https://mahb.stanford.edu/wp-content/uploads/2014/03/EROI-of-Global-Energy-Resources_SUNYNGEI1.pdf)

- (PDF) EROI of Global Energy Resources! Status, Trends and Social, [https://www.researchgate.net/publication/394815897_EROI_of_Global_Energy_Resources_Status_Trends_and_Social_Implications](https://www.researchgate.net/publication/394815897_EROI_of_Global_Energy_Resources_Status_Trends_and_Social_Implications)

- The labour and resource use requirements of a good life for all, [https://diposit.ub.edu/bitstreams/55426e84-80bf-4975-98f4-cd1f160210c8/download](https://diposit.ub.edu/bitstreams/55426e84-80bf-4975-98f4-cd1f160210c8/download)

- IB History Impact of Soviet Economic Policies Including COMECON, [https://www.revisiondojo.com/ib/ib-history-new/ib-history-new-impact-of-soviet-economic-policies-including-comecon/notes](https://www.revisiondojo.com/ib/ib-history-new/ib-history-new-impact-of-soviet-economic-policies-including-comecon/notes)

- [https://hetecon.net/wp-content/uploads/2019/12/Balazs2006.pdf](https://hetecon.net/wp-content/uploads/2019/12/Balazs2006.pdf)

- The Soft Budget Constraint - JÁNOS KORNAI, [https://www.kornai-janos.hu/media/konyvek_cikkek/w20825/Kornai1986_The_Soft_budget_Constraint_-_Kyklos.pdf](https://www.kornai-janos.hu/media/konyvek_cikkek/w20825/Kornai1986_The_Soft_budget_Constraint_-_Kyklos.pdf)

- [https://eml.berkeley.edu/~groland/pubs/understanding.pdf](https://eml.berkeley.edu/~groland/pubs/understanding.pdf)

- János Kornai: A Hungarian insight into China's economic development, [https://www.thinkchina.sg/economy/janos-kornai-hungarian-insight-chinas-economic-development](https://www.thinkchina.sg/economy/janos-kornai-hungarian-insight-chinas-economic-development)

- THE SOCIALIST ECONOMIC SYSTEM - eClass, [https://eclass.aueb.gr/modules/document/file.php/DEOS211/AUEB_Lecture_I_TGrigoriadis.pdf](https://eclass.aueb.gr/modules/document/file.php/DEOS211/AUEB_Lecture_I_TGrigoriadis.pdf)

- The Ratchet, Tautness and Managerial Behaviour in Soviet-Type, [https://www.researchgate.net/publication/238287543_The_Ratchet_Tautness_and_Managerial_Behaviour_in_Soviet-Type_Economies](https://www.researchgate.net/publication/238287543_The_Ratchet_Tautness_and_Managerial_Behaviour_in_Soviet-Type_Economies)

- The Palgrave Handbook of Comparative Economics, [https://www.ekof.bg.ac.rs/wp-content/uploads/2014/05/Douarin-Havrylyshyn-Handbook-of-Comparative-Economics.pdf](https://www.ekof.bg.ac.rs/wp-content/uploads/2014/05/Douarin-Havrylyshyn-Handbook-of-Comparative-Economics.pdf)

- Capitalism and Class Struggle in the USSR A Marxist Theory, [https://files.libcom.org/files/CCSUSSR.pdf](https://files.libcom.org/files/CCSUSSR.pdf)

- IB History Alexei Kosygin's Economic Policies Notes - RevisionDojo, [https://www.revisiondojo.com/ib/ib-history-new/ib-history-new-alexei-kosygins-economic-policies-1964-1970/notes](https://www.revisiondojo.com/ib/ib-history-new/ib-history-new-alexei-kosygins-economic-policies-1964-1970/notes)

- The Five-Year Plans - JohnDClare.net, [https://www.johndclare.net/Russ11.htm](https://www.johndclare.net/Russ11.htm)

- Soviet Nail Quotas Paradox USSR(Soviet) - YouTube, [https://www.youtube.com/watch?v=teGlBzpcCM8](https://www.youtube.com/watch?v=teGlBzpcCM8)

- The Soviet Economic System Explained | PDF | Communism - Scribd, [https://www.scribd.com/document/909818108/The-Soviet-economic-system-Alec-Nove-3rd-ed-Boston-1987-1986-Unwin-Hyman-9780044970255-cf2871d019db48448614f49c40cd4883-Anna-s](https://www.scribd.com/document/909818108/The-Soviet-economic-system-Alec-Nove-3rd-ed-Boston-1987-1986-Unwin-Hyman-9780044970255-cf2871d019db48448614f49c40cd4883-Anna-s)

- Shturmovshchina - Wikipedia, [https://en.wikipedia.org/wiki/Shturmovshchina](https://en.wikipedia.org/wiki/Shturmovshchina)

- Shturmovshchina - Designer's wiki, [https://designers.wiki/notes/Shturmovshchina/](https://designers.wiki/notes/Shturmovshchina/)

- Socialism and Innovation, [https://people.umass.edu/dmkotz/Soc_and_Innovation_02.pdf](https://people.umass.edu/dmkotz/Soc_and_Innovation_02.pdf)

- Cuban economists on the Cuban economy 9780813044231, [https://dokumen.pub/cuban-economists-on-the-cuban-economy-9780813044231-9780813048345-0813048346.html](https://dokumen.pub/cuban-economists-on-the-cuban-economy-9780813044231-9780813048345-0813048346.html)

- Cuba's Revolution: Achievements and Challenges | PDF | Fidel Castro, [https://www.scribd.com/document/156516806/Peter-Binns](https://www.scribd.com/document/156516806/Peter-Binns)

- Self-Managed Market Socialism with “Free Mobility of Labor”', [https://www.chilosi.it/selfmanaged%20socialism%20with%20fml.pdf](https://www.chilosi.it/selfmanaged%20socialism%20with%20fml.pdf)

- The critique of workers' self-management: Austrian perspectives and, [https://www.researchgate.net/publication/280385322_The_critique_of_workers'_self-management_Austrian_perspectives_and_economic_theory](https://www.researchgate.net/publication/280385322_The_critique_of_workers'_self-management_Austrian_perspectives_and_economic_theory)

- The intellectual legacy of Jaroslav Vanek: how the twain met, [https://www.emerald.com/jpeo/article/3/2-3/107/252574/The-intellectual-legacy-of-Jaroslav-Vanek-how-the](https://www.emerald.com/jpeo/article/3/2-3/107/252574/The-intellectual-legacy-of-Jaroslav-Vanek-how-the)

- SIMON FRASER UNIVERSITY Department of Economics, [http://www.sfu.ca/repec-econ/sfu/sfudps/dp00-03.pdf](http://www.sfu.ca/repec-econ/sfu/sfudps/dp00-03.pdf)

- The labor-managed firm, Jaroslav Vanek and me - Emerald Publishing, [https://www.emerald.com/jpeo/article/3/2-3/123/252556/The-labor-managed-firm-Jaroslav-Vanek-and-me](https://www.emerald.com/jpeo/article/3/2-3/123/252556/The-labor-managed-firm-Jaroslav-Vanek-and-me)

- Historical Documents - Office of the Historian, [https://history.state.gov/historicaldocuments/frus1981-88v10/d201](https://history.state.gov/historicaldocuments/frus1981-88v10/d201)

- THE CAUSES OF THE PUBLIC FINANCE CRASH IN THE, [https://hrcak.srce.hr/file/339966](https://hrcak.srce.hr/file/339966)

- Second economy of the Soviet Union - Wikipedia, [https://en.wikipedia.org/wiki/Second_economy_of_the_Soviet_Union](https://en.wikipedia.org/wiki/Second_economy_of_the_Soviet_Union)

- Informal economy activities of Soviet households: Size and dynamics, [https://www.researchgate.net/publication/222417852_Informal_economy_activities_of_Soviet_households_Size_and_dynamics](https://www.researchgate.net/publication/222417852_Informal_economy_activities_of_Soviet_households_Size_and_dynamics)

- 1 An Evaluation of the Socialist Economy - Cambridge University, [https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/64203E69B9F2423E806E44AC14A3E706/9781316874882c1_p6-40_CBO.pdf/an-evaluation-of-the-socialist-economy.pdf](https://resolve.cambridge.org/core/services/aop-cambridge-core/content/view/64203E69B9F2423E806E44AC14A3E706/9781316874882c1_p6-40_CBO.pdf/an-evaluation-of-the-socialist-economy.pdf)

- Russia's Economy of Favours: Blat, Networking and Informal, [https://books.google.me/books?id=Ly_4xHZkbcEC](https://books.google.me/books?id=Ly_4xHZkbcEC)

- From Russia with Blat: Can Informal Networks Help Modernize, [https://www.researchgate.net/publication/265808681_From_Russia_with_Blat_Can_Informal_Networks_Help_Modernize_Russia](https://www.researchgate.net/publication/265808681_From_Russia_with_Blat_Can_Informal_Networks_Help_Modernize_Russia)

- Soviet Union (Economic Initiatives) (5) Box: RAC Box 12, [https://www.reaganlibrary.gov/public/digitallibrary/smof/nsc-internationaleconomicaffairs/danzansky/r12/40-733-R12-033-2019.pdf](https://www.reaganlibrary.gov/public/digitallibrary/smof/nsc-internationaleconomicaffairs/danzansky/r12/40-733-R12-033-2019.pdf)

- Tolkach - Wikipedia, [https://en.wikipedia.org/wiki/Tolkach](https://en.wikipedia.org/wiki/Tolkach)

- THE ILLEGAL ECONOMY UNDER GORBACHEV - CIA, [https://www.cia.gov/readingroom/docs/DOC_0000500702.pdf](https://www.cia.gov/readingroom/docs/DOC_0000500702.pdf)

- Law On State Enterprise (Soviet) - Wikipedia, [https://en.wikipedia.org/wiki/Law_On_State_Enterprise_(Soviet)](https://en.wikipedia.org/wiki/Law_On_State_Enterprise_(Soviet))

- Law on State Enterprise | Soviet Union [1988] - Britannica, [https://www.britannica.com/topic/Law-on-State-Enterprise](https://www.britannica.com/topic/Law-on-State-Enterprise)

- World Bank Document, [https://documents1.worldbank.org/curated/en/124181468773757412/pdf/multi0page.pdf](https://documents1.worldbank.org/curated/en/124181468773757412/pdf/multi0page.pdf)

- 1 Elite Continuity and Democratic Resilience: Assessing the Impact, [https://ir.library.oregonstate.edu/downloads/xs55mn738](https://ir.library.oregonstate.edu/downloads/xs55mn738)

- Nomenklatura: what it was and who belonged to it in the USSR, [https://en.logikaprogressa.com/nomenklatura/what-is-it.html](https://en.logikaprogressa.com/nomenklatura/what-is-it.html)

- 15 Years after the “Collapse” of Soviet Socialism: The Role of Elite, [https://escholarship.org/uc/item/03q8t431](https://escholarship.org/uc/item/03q8t431)

- Participatory economics - Wikipedia, [https://en.wikipedia.org/wiki/Participatory_economics](https://en.wikipedia.org/wiki/Participatory_economics)

- Participatory Planning Through Negotiated Coordination - Free, [http://gesd.free.fr/devine.pdf](http://gesd.free.fr/devine.pdf)

- A Critique of Participatory Economics | DPRP, [https://www.planningresearch.net/ref/democratic-theory-and-economic-planning-a-critique-of-participatory-economics/](https://www.planningresearch.net/ref/democratic-theory-and-economic-planning-a-critique-of-participatory-economics/)

- Democratic Theory and Economic Planning - Semantic Scholar, [https://pdfs.semanticscholar.org/5fd0/ca91ea7f85aee23c1928e01bc30d864712cd.pdf](https://pdfs.semanticscholar.org/5fd0/ca91ea7f85aee23c1928e01bc30d864712cd.pdf)

- Negotiated Coordination - P2P Foundation Wiki, [https://wiki.p2pfoundation.net/Negotiated_Coordination](https://wiki.p2pfoundation.net/Negotiated_Coordination)

- Did the “Invisible Blockade” against Allende's Chile work?, [https://pseudoerasmus.com/2015/05/21/the-invisible-blockade-against-allendes-chile/](https://pseudoerasmus.com/2015/05/21/the-invisible-blockade-against-allendes-chile/)

- Green Light For The Generals, [https://www.tandfonline.com/doi/pdf/10.1080/10714839.1973.11724107](https://www.tandfonline.com/doi/pdf/10.1080/10714839.1973.11724107)

- Covert Action in Chile 1963-1973 - Transnational Institute, [https://www.tni.org/en/article/covert-action-in-chile-1963-1973](https://www.tni.org/en/article/covert-action-in-chile-1963-1973)

- COVERT ACTION IN CHILE 1963-1973, [https://www.intelligence.senate.gov/wp-content/uploads/2024/08/sites-default-files-94chile.pdf](https://www.intelligence.senate.gov/wp-content/uploads/2024/08/sites-default-files-94chile.pdf)

- Runaway Inflation in Chile, 1970-1973 * - Dialnet, [https://dialnet.unirioja.es/descarga/articulo/9980729.pdf](https://dialnet.unirioja.es/descarga/articulo/9980729.pdf)

- Vuskovic Plan - Wikipedia, [https://en.wikipedia.org/wiki/Vuskovic_Plan](https://en.wikipedia.org/wiki/Vuskovic_Plan)

- Evidence from the Chicago Boys in Chile - Felipe González, [https://fagonza4.github.io/bgroups.pdf](https://fagonza4.github.io/bgroups.pdf)

- Salvador Allende - Wikipedia, [https://en.wikipedia.org/wiki/Salvador_Allende](https://en.wikipedia.org/wiki/Salvador_Allende)

- Gold blockade of the USSR in the 1920th - TAdviser, [https://tadviser.com/index.php/Article:Gold_blockade_of_the_USSR_in_the_1920th](https://tadviser.com/index.php/Article:Gold_blockade_of_the_USSR_in_the_1920th)

- Migration, Brain Drain, and Cuba-U.S. Relations - ResearchGate, [https://www.researchgate.net/publication/324876766_Migration_Brain_Drain_and_Cuba-US_Relations](https://www.researchgate.net/publication/324876766_Migration_Brain_Drain_and_Cuba-US_Relations)

- Cuba - Wikipedia, [https://en.wikipedia.org/wiki/Cuba](https://en.wikipedia.org/wiki/Cuba)

- Migration, Brain Drain, and Cuba-U.S. Relations, [https://www.ethicsandinternationalaffairs.org/online-exclusives/migration-brain-drain-and-cuba-u-s-relations](https://www.ethicsandinternationalaffairs.org/online-exclusives/migration-brain-drain-and-cuba-u-s-relations)

- Summary of Findings - MEDICC, [https://medicc.org/wp-content/uploads/2024/08/The_impact_of_the_U.S._Embargo_on_Health__Nutrition_in_Cuba-compressed.pdf](https://medicc.org/wp-content/uploads/2024/08/The_impact_of_the_U.S._Embargo_on_Health__Nutrition_in_Cuba-compressed.pdf)

- Economy and Politics in the Embargo of High Technology during the, [https://www.researchgate.net/publication/326837313_Economy_and_Politics_in_the_Embargo_of_High_Technology_during_the_Cold_War_The_Case_of_a_Semi_Peripheral_Country_Spain](https://www.researchgate.net/publication/326837313_Economy_and_Politics_in_the_Embargo_of_High_Technology_during_the_Cold_War_The_Case_of_a_Semi_Peripheral_Country_Spain)

- No Trading with the Enemy (Chapter 7) - Economic Warfare and, [https://www.cambridge.org/core/books/economic-warfare-and-sanctions-since-1688/no-trading-with-the-enemy/9DD2C02861DDF5719ABB82A8697D0FAD](https://www.cambridge.org/core/books/economic-warfare-and-sanctions-since-1688/no-trading-with-the-enemy/9DD2C02861DDF5719ABB82A8697D0FAD)

- Coordinating Committee for Multilateral Export Controls - Wikipedia, [https://en.wikipedia.org/wiki/Coordinating_Committee_for_Multilateral_Export_Controls](https://en.wikipedia.org/wiki/Coordinating_Committee_for_Multilateral_Export_Controls)

- Technological Determinisms in Computing Blockades, 1949 to 1994, [https://inria.hal.science/hal-02386549/document](https://inria.hal.science/hal-02386549/document)

- Cuba's Socialist Economy Today : Navigating Challenges and, [https://dokumen.pub/cubas-socialist-economy-today-navigating-challenges-and-change-1nbsped-9781626373235-9781626370647.html](https://dokumen.pub/cubas-socialist-economy-today-navigating-challenges-and-change-1nbsped-9781626373235-9781626370647.html)

- Special Period - Wikipedia, [https://en.wikipedia.org/wiki/Special_Period](https://en.wikipedia.org/wiki/Special_Period)

- Obesity reduction and its possible consequences: What can we, [https://pmc.ncbi.nlm.nih.gov/articles/PMC2276538/](https://pmc.ncbi.nlm.nih.gov/articles/PMC2276538/)

- The Framework of Trade in the Council for Mutual Economic, [https://digitalcommons.lib.uconn.edu/cgi/viewcontent.cgi?article=1131&context=srhonors_theses](https://digitalcommons.lib.uconn.edu/cgi/viewcontent.cgi?article=1131&context=srhonors_theses)

- China's Post-1978 Economic Development and Entry into the Global, [https://www.cato.org/publications/chinas-post-1978-economic-development-entry-global-trading-system](https://www.cato.org/publications/chinas-post-1978-economic-development-entry-global-trading-system)

- Collapse of the Ruble Zone and Its Lessons - ifo Institut, [https://www.ifo.de/DocDL/forum-2016-4-december.pdf](https://www.ifo.de/DocDL/forum-2016-4-december.pdf)

- The Transferable Rouble and 'Socialist Integration' – What Kind of, [https://www.researchgate.net/publication/305054272_The_Transferable_Rouble_and_'Socialist_Integration'_-_What_Kind_of_Relationship](https://www.researchgate.net/publication/305054272_The_Transferable_Rouble_and_'Socialist_Integration'_-_What_Kind_of_Relationship)

- Oil Price Shock and Structural Changes in CMEA Trade ... - EconStor, [https://www.econstor.eu/bitstream/10419/104287/1/lmu-mdp_2009-12.pdf](https://www.econstor.eu/bitstream/10419/104287/1/lmu-mdp_2009-12.pdf)

- L -Dev.lopmwnt Economics - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/432791468752076765/pdf/multi0page.pdf](https://documents1.worldbank.org/curated/en/432791468752076765/pdf/multi0page.pdf)

- When Cuban Polyclinics Were Born | Black Agenda Report, [https://www.blackagendareport.com/when-cuban-polyclinics-were-born](https://www.blackagendareport.com/when-cuban-polyclinics-were-born)

- Specialist-baiting - Wikipedia, [https://en.wikipedia.org/wiki/Specialist-baiting](https://en.wikipedia.org/wiki/Specialist-baiting)

- Families Torn Apart: II. Cuba's Restrictions on Travel, [https://www.hrw.org/reports/2005/cuba1005/2.htm](https://www.hrw.org/reports/2005/cuba1005/2.htm)

- The Stakhanovite Movement in Soviet Ideology - Columbia ASIT, [https://sites.asit.columbia.edu/wp-content/uploads/sites/29/2020/05/Young-Perry_SNR-Thesis_web.pdf](https://sites.asit.columbia.edu/wp-content/uploads/sites/29/2020/05/Young-Perry_SNR-Thesis_web.pdf)

- Microbrigadas in Cuba a collective form of self-help housing, [https://newformalism.aaschool.ac.uk/wp-content/uploads/2019/02/Microbrigadas_in_Cuba_A_collective_form.pdf](https://newformalism.aaschool.ac.uk/wp-content/uploads/2019/02/Microbrigadas_in_Cuba_A_collective_form.pdf)

- Stakhanovite movement - Wikipedia, [https://en.wikipedia.org/wiki/Stakhanovite_movement](https://en.wikipedia.org/wiki/Stakhanovite_movement)

- An Overview of the Cuban Economy, the Transformations Underway, [https://www.files.ethz.ch/isn/93490/WP%2031,%202008.pdf](https://www.files.ethz.ch/isn/93490/WP%2031,%202008.pdf)

- Cuban medical internationalism - Wikipedia, [https://en.wikipedia.org/wiki/Cuban_medical_internationalism](https://en.wikipedia.org/wiki/Cuban_medical_internationalism)

- An Overview of the Cuban Economy, the Transformations Underway, [https://www.realinstitutoelcano.org/en/work-document/an-overview-of-the-cuban-economy-the-transformations-underway-and-the-prospective-challenges-it-faces-wp/](https://www.realinstitutoelcano.org/en/work-document/an-overview-of-the-cuban-economy-the-transformations-underway-and-the-prospective-challenges-it-faces-wp/)
