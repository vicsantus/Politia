<!-- Gerado por tools/convert-docs.mjs a partir de "4- Regras Geopolíticas para Geração Procedural.docx". Não editar à mão. -->
<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\dots" no fim: cortada no original. [123] é citação. -->

# Arquitetura de Geração Procedural Geopolítica e Regras de Política Externa para Simulação Política

Para construir um gerador procedural de países e cenários geopolíticos crível sem renderização cartográfica detalhada, o motor de simulação deve operar em uma arquitetura causal em quatro camadas: atributos físicos imutáveis (acesso marítimo, hidrografia, relevo, solo, bioma, risco de desastres e escala territorial) alimentam variáveis estruturais internas (custo de infraestrutura, capacidade fiscal, fragmentação etnolinguística e potencial agrícola), que por sua vez interagem com a qualidade institucional para definir se recursos naturais geram desenvolvimento ou captura rentista. Somente sobre essa fundação doméstico-territorial o algoritmo deve construir o grafo relacional de vizinhança — agrupando nações em Complexos Regionais de Segurança, calculando fluxos comerciais por gravidade estrutural, derivando assimetrias de dependência e instanciando blocos econômicos e alianças militares coerentes.

As evidências empíricas de geografia econômica, geografia humana e relações internacionais mostram que a geografia não impõe determinismo mecânico, mas define custos marginais e gradientes de probabilidade que estruturam os dilemas do jogador. Países em desenvolvimento sem litoral enfrentam custos de transporte 50% a 100% superiores e volumes comerciais em média 40% menores do que pares costeiros[1]; relevos fortemente montanhosos elevam a defesa contra invasões externas, mas mais que dobram o risco estimado de guerra civil interna[3]; e a abundância de recursos primários tende a converter-se em crescimento sustentado apenas acima de elevados limiares de qualidade institucional[5]. Da mesma forma, ferramentas de política externa carregam taxas empíricas de sucesso modestas — entre 30% e 40% para sanções econômicas e cerca de 39% nas operações encobertas norte-americanas de mudança de regime durante a Guerra Fria — acompanhadas de efeitos colaterais severos, como desvio de comércio, instabilidade política e retaliação[7].

Duas ressalvas metodológicas são indispensáveis para calibrar o algoritmo com realismo. Primeiro, diversas relações são não lineares e dependentes do contexto: regras fiscais e fundos soberanos, isoladamente, não garantem prudência nem neutralizam a Maldição dos Recursos em ambientes de baixa governança[11], e o multiplicador fiscal do consumo público passa de positivo em economias fechadas (+1,30) para negativo em economias abertas (-0,34) e fortemente negativo quando a dívida pública excede 60% do PIB (-4,70)[14]. Segundo, certas métricas — como o multiplicador exato de custo rodoviário em montanhas ou a taxa consolidada de sucesso coercitivo de operações cibernéticas — apresentam grande dispersão ou lacunas empíricas na literatura[15]; nesses pontos, o gerador deve adotar faixas parametrizadas moduladas por corrupção, conflito e capacidade estatal, evitando constantes rígidas artificiais.

## 1. Atributos Geográficos que Moldam Nações

A geração procedural do território deve substituir coordenadas cartográficas por um vetor de sete dimensões físicas interligadas. Cada atributo altera simultaneamente custos econômicos, estrutura social e geometria militar, produzindo trade-offs estratégicos emergentes desde o primeiro turno da simulação.

### Acesso ao Mar, Insularidade e Dependência de Trânsito

Cerca de 80% do comércio global de mercadorias por volume é transportado por via marítima[18]. De acordo com o mapeamento geoeconômico de Mellinger, Sachs e Gallup (com dados de 1995 para 152 países), regiões situadas a menos de 100 km da costa ou de vias fluviais navegáveis por navios oceânicos ocupam apenas 17,4% da massa terrestre mundial, mas concentram 67,6% do PIB global, com densidade econômica (PIB por km²) em média 10 vezes superior à do interior continental[19]. Quando o gerador instancia um país em desenvolvimento sem litoral (landlocked), a penalidade não decorre apenas da distância física até o mar, mas de três parcelas logísticas distintas documentadas pelo Banco Mundial: tarifas diretas de frete, sobrecustos administrativos de trânsito (pedágios, taxas portuárias, fianças aduaneiras e múltiplos desembaraços — no Leste Africano, cargas destinadas a países sem litoral enfrentam o equivalente a pelo menos três processos alfandegários contra apenas um em países costeiros) e custos de proteção contra atrasos (delay hedging), pois a imprevisibilidade das fronteiras obriga firmas a manter estoques elevados[20].

Empiricamente, a UN-OHRLLS (2013) estimou que países em desenvolvimento sem litoral registraram entre 1980 e 2010 um volume comercial em média 40% inferior ao de pares costeiros, com reduções de exportações entre 27% e 41% no período 2005–2014[1]. Os custos de transporte são estimados em 50% superiores por Limão e Venables (2001) e chegam ao dobro dos países costeiros quando incluídos fretes e seguros (Radelet e Sachs, 1998), absorvendo cerca de 22% do preço de importação na África[1]. Em análise ampla de corredores logísticos, Arvis et al. (2010) documentam penalidades de custo entre 8% e 250% e penalidades de tempo entre 9% e 130%, associadas a um freio estrutural estimado em cerca de 1,5 ponto percentual a menos no crescimento anual do PIB (em amostra de 92 países de renda baixa e média, 1960–1992)[2]. Além disso, estimativas citadas pelo Banco Central Europeu sobre importações norte-americanas indicam que cada dia adicional em trânsito equivale a uma tarifa ad valorem implícita de 0,6% a 2,1%, penalizando mais severamente cadeias industriais de peças e componentes[21].

Para o motor geopolítico, a ausência de litoral cria quatro dependências diretas frente aos vizinhos de trânsito: qualidade da infraestrutura viária alheia, estabilidade diplomática bilateral, paz interna do país de trânsito e eficiência de sua burocracia aduaneira[2]. Contudo, o algoritmo não deve condenar esses Estados permanentemente. Inovações institucionais podem reduzir em até 68% o efeito negativo sobre o PIB[22], e a UNCTAD (2013) aponta que um país sem litoral conquista poder de barganha logístico quando sua carga representa entre 10% e 15% do volume total movimentado nos portos do vizinho costeiro[1]. Diversificar corredores para quebrar monopólios portuários, melhorar a infraestrutura regional (que pode elevar receitas cambiais em até 52%, segundo Grigoriou) e orientar a economia para serviços digitais ou bens de alto valor por peso atenuam a penalidade geográfica[2].

No extremo oposto, Estados insulares ou arquipélagos de médio e grande porte beneficiam-se do "poder de parada da água" (stopping power of water), formulado por John Mearsheimer para descrever os obstáculos logísticos severos que grandes massas oceânicas impõem à projeção de exércitos terrestres e invasões anfíbias[23]. Simulações operacionais contemporâneas — como a série de jogos de guerra do CSIS sobre uma invasão anfíbia a Taiwan — ilustram que frotas de assalto sofrem atrito pesado diante de submarinos, aviação defensiva e mísseis antinavio[26], permitindo a potências insulares reduzir exércitos terrestres e concentrar recursos em poder naval e aéreo.

### Rios Navegáveis e Conectividade Interna

Na geografia econômica, rios navegáveis em escala comercial são definidos por um calado mínimo operacional de aproximadamente 3 metros para embarcações oceânico-fluviais (Mellinger, Sachs e Gallup, 1999)[19]. Uma rede hidroviária navegável reduz drasticamente os custos fixos de integração do mercado interno, pois a via é provida pela natureza, consome mínima área urbana e evita congestionamento rodoviário[28]. Um estudo empírico de equilíbrio de transportes na Colômbia (em dólares de 2005) estimou custos internos de US$ 0,0095 por tonelada-km no transporte fluvial, frente a US$ 0,0135 no ferroviário e US$ 0,037 no rodoviário — com o custo interno rodoviário agregadamente cerca de 3,5 vezes superior ao fluvial (e o ferroviário 1,7 vez superior)[29]. Dados oficiais do Corpo de Engenheiros do Exército dos EUA e estimativas da associação setorial norte-americana IRPT corroboram essa vantagem de escala: uma única barcaça comporta entre 1.500 e 3.500 toneladas (equivalente a 15 ou mais vagões ferroviários de 100 toneladas ou mais de 60 caminhões), e um galão de combustível movimenta uma tonelada por 514 milhas em barcaça, contra 202 milhas em ferrovia e 59 milhas em caminhão (enquanto relatórios de mercado estimam economia de 30% a 40% da barcaça sobre a ferrovia por tonelada-milha)[28].

O simulador deve impor dois limites realistas às hidrovias. Primeiro, o transporte fluvial é lento: no estudo colombiano, o custo de oportunidade do tempo representou 60% do custo interno fluvial, contra 30% no ferroviário e apenas 5% no rodoviário[29]. Assim, rios navegáveis conferem bônus expressivos ao escoamento de commodities pesadas a granel (grãos, minérios, energia), mas não substituem rodovias e ferrovias para manufaturados de alto valor ou entregas urgentes[29]. Segundo, secas severas rebaixam o calado e restringem o carregamento das embarcações[32], acoplando o desempenho logístico a choques climáticos. Militarmente, grandes cursos fluviais funcionam como barreiras defensivas que obrigam atacantes a operações custosas de transposição forçada[33].

### Relevo Montanhoso: O Paradoxo entre Defesa Externa e Capacidade Estatal

A rugosidade topográfica (terrain ruggedness) é o atributo com efeitos mais complexos e ambivalentes para o gerador procedural, atuando simultaneamente sobre infraestrutura, capacidade estatal, diversidade cultural e conflito armado.

No plano da infraestrutura e manutenção, padrões de engenharia viária compilados pelo Banco Mundial mostram que passar de terreno plano para ondulado e montanhoso eleva a inclinação máxima (greide) de 4% para 8% e 12%, reduz o raio mínimo de curvatura horizontal de 60 m para 40 m e 20 m, impõe sinuosidade severa (até 500 graus/km em montanha) e derruba a velocidade de projeto de 70–100 km/h para cerca de 40 km/h[35]. O volume de terraplenagem por quilômetro salta de 5.000 m³ em planícies para 30.000 m³ em regiões montanhosas (6 vezes maior), enquanto escavações em rocha dura chegam a custar 15 vezes mais por metro cúbico do que em solo macio[39]. Estudos de engenharia da JICA registram custos de construção rodoviária em montanha mais de 3 vezes superiores aos de terreno plano[40], somados a ciclos de manutenção mais frequentes e maior desgaste superficial[35]. Ainda assim, não existe um multiplicador único universal nos dados do Banco Mundial: obras comparáveis exibem dispersão de 3 a 4 vezes entre países devido à exigência de túneis, sismicidade, insegurança em zonas de conflito e cartéis de licitação (que inflam contratos rodoviários entre 8% e 60%)[15].

No plano da capacidade estatal e coesão cultural, Jimenez-Ayora e Ulubaşoğlu (2015), analisando 187 países, demonstram que a rugosidade do terreno reduz significativamente a arrecadação tributária, a provisão de bens públicos, o Estado de Direito e até a qualidade de censos e estatísticas oficiais, pois encarece a projeção administrativa do centro para a periferia — confirmando a tese de Jeffrey Herbst sobre o decaimento espacial da autoridade estatal[43]. Simultaneamente, Stelios Michalopoulos (2012, American Economic Review) mostrou que variações regionais de altitude e de qualidade do solo isolam populações e geram capital humano adaptado a microambientes locais, elevando de forma robusta a fragmentação etnolinguística[48]. No agregado nacional, alta fragmentação etnolinguística tende a dificultar consensos redistributivos e reduzir a oferta de bens públicos (pavimentação, rede elétrica, escolaridade) e a sindicalização — embora instituições inclusivas fortes mitiguem essa penalidade e a diversidade em escala urbana favoreça inovação[51].

Na esfera militar, montanhas criam um paradoxo clássico. Contra exércitos convencionais estrangeiros, cordilheiras canalizam forças blindadas em poucos eixos viários e multiplicam a eficácia do defensor, como ilustrado na Península Coreana (70% coberta por montanhas e colinas)[4]. Embora a doutrina convencional frequentemente utilize a regra prática de superioridade local de 3:1 do atacante no setor de ruptura (correspondendo a ~1,5:1 a 2:1 no teatro de operações), análises históricas críticas (Epstein, Dupuy Institute, Motin e Biddle) mostram que a qualidade tática e o emprego das forças permitem rupturas com razões menores em terreno aberto, enquanto em relevo acidentado o defensor retém forte vantagem de atrito[57]. Em sentido inverso, contra insurgências domésticas, o terreno montanhoso favorece guerrilhas pequenas e móveis que precisam ocultar-se do Estado: Fearon e Laitin (2003, APSR), analisando 127 guerras civis (1945–1999), estimaram que um país com metade do território montanhoso (percentil 90) apresenta 13,2% de risco de conflito civil, frente a 6,5% em um país não montanhoso comparável[3]. Como nuance histórica útil para a geração de contextos regionais, Nunn e Puga (2012) mostraram ainda que, embora a rugosidade reduza diretamente o PIB no mundo todo, na África ela exerceu um efeito indireto protetor contra incursões escravagistas e repressão extrativa[46].

### Terra Arável, Bioma, Clima e Vulnerabilidade a Desastres

A fração de terra arável determina a soberania alimentar estrutural e o teto demográfico agrário. Em compilação dos Indicadores de Desenvolvimento Mundial do Banco Mundial cobrindo 206 países, a média simples nacional é de 13,95% da área terrestre (desvio-padrão de 13,75%), indo de celeiros férteis como Bangladesh (60,6%), Dinamarca (59,1%), Ucrânia (56,8%) e Índia (51,8%) até territórios fortemente limitados por aridez, relevo ou clima como Egito (3,1%), Noruega (2,2%), Arábia Saudita (1,6%) e Islândia (1,2%) — ficando Estados Unidos (16,6%), Rússia (7,4%) e Brasil (6,7%) em faixas intermediárias[64]. Em termos per capita, a disponibilidade global caiu de 0,45 para 0,25 hectare por habitante segundo a FAO[65]. Como referência empírica para calibrar o gerador, faixas em torno de 0,14 ha/hab (nível observado em países populosos ou montanhosos como China e Tajiquistão) impõem forte pressão sobre a produtividade agrícola, enquanto níveis abaixo de 0,07 ha/hab caracterizam escassez extrema de solo cultivável e propensão estrutural à importação de alimentos[66], expondo governos a choques de pobreza e protestos urbanos diante de altas globais nos alimentos[69]. Ademais, erosão e desertificação podem reduzir a produtividade do solo em até 50% (com perda média de rendimento de 8,2% na África)[70].

O bioma e o clima modulam produtividade agrícola, capital humano e depreciação de capital físico. Zonas temperadas ocupam 39,2% da superfície emersa, mas geram 67,2% do PIB mundial; em especial, regiões temperadas costeiras cobrem apenas 8% da área habitada e produzem 53% do PIB global, atingindo densidade econômica 18 vezes superior ao interior não temperado (dados de 1995)[19]. Já nos trópicos, a produtividade agrícola é em média 30% a 35% inferior à das zonas temperadas (Gallup, 1998) devido a solos lixiviados (ferralíticos ácidos), ausência de geadas invernais para controle natural de pragas e forte sensibilidade ao fenômeno ENSO — cada aumento de +1°C no índice ENSO reduz a produção de cereais tropicais em 3,5% e a renda agrícola em 1,8%[71]. A carga endêmica de doenças tropicais, como a malária, associa-se a rendas 33% mais baixas e subtrai de 0,25 a mais de 1,0 ponto percentual ao ano do crescimento do PIB per capita por absenteísmo, menor mobilidade do trabalho e desestímulo a investimentos[72]. Importante para a progressão no jogo, Dell, Jones e Olken (2012) demonstraram que um aumento de +1°C na temperatura anual reduz o crescimento econômico em ~1,3 ponto percentual em países pobres (afetando agricultura, indústria e elevando trocas irregulares de liderança), mas não apresenta efeito estatisticamente discernível em países ricos — indicando que desenvolvimento econômico e infraestrutura reduzem drasticamente a penalidade climática[76].

Biomas extremos impõem gargalos próprios. Em regiões áridas e semiáridas, a escassez hídrica sem gestão adaptativa pode comprimir o PIB regional acumulado até 2050 em relação ao cenário-base em até -11,7% no Oriente Médio, -10,7% na África Central, -7,1% no Sahel e -7,1% na Ásia Central (modelo High and Dry do Banco Mundial, 2016); em contrapartida, realocar 25% da água para usos de maior valor corta as perdas pela metade no Oriente Médio (-6,0%) e transforma a Ásia Central em ganho líquido de +11,5%[79]. Em zonas boreais e árticas com permafrost, o degelo progressivo reduz a capacidade de suporte do solo e ameaça entre 29% e 44% das rodovias, 23% e 34% das ferrovias e 11% e 17% das edificações árticas até 2055–2064, com custos de mitigação e reposição estimados entre US$ 182 bilhões e US$ 276 bilhões nos Estados árticos (US$ 115–169 bilhões apenas na Rússia) e entre 200 e 600 bilhões de euros no Hemisfério Norte até 2085[80].

A vulnerabilidade a desastres naturais introduz risco de cauda inversamente proporcional ao porte do território. Segundo o FMI, secas, inundações e tempestades perfazem 81% dos eventos[82]. Países em desenvolvimento situados no quartil superior de exposição crescem em média 1,0 ponto percentual a menos por ano apenas pela frequência e intensidade desses choques, acumulando perda permanente de 1,6% no consumo[82]. O impacto relativo diverge drasticamente por tamanho: em pequenos Estados em desenvolvimento (população abaixo de 1,5 milhão), o desastre médio (1950–2014) destruiu quase 13% do PIB e atingiu 10% da população, contra menos de 1% do PIB e 1% da população em Estados maiores — mais de quatro vezes o peso relativo, podendo alcançar 50% do PIB em eventos catastróficos[82]. Nas ilhas do Pacífico, cada 1% do PIB em danos reduz o crescimento em 0,7 p.p. no ano do choque[84]. Fiscalmente, estudos sobre grandes desastres no Caribe (Rasmussen, 2004) estimam elevação mediana da dívida pública em +6,5 p.p. do PIB em três anos e aumento de 10,8% do PIB no déficit em conta corrente; painéis amplos (2001–2025) confirmam que o efeito de alta da dívida é significativamente mais intenso em países que já entram no choque com endividamento elevado[85].

### Tamanho Territorial e Demográfico: Escala vs. Heterogeneidade

A escala do Estado estabelece o dilema clássico formalizado por Alberto Alesina e Enrico Spolaore (1997, 2003)[87]. Países grandes diluem custos fixos de bens públicos (defesa, moeda, diplomacia, judiciário) por uma base tributária ampla, absorvem choques regionais com mais facilidade e contam com mercado doméstico profundo; por comparação, pequenos Estados em desenvolvimento (<1,5 milhão de habitantes) destinam uma mediana de 31% do PIB apenas à folha salarial do setor público, contra 21% em países em desenvolvimento maiores[87]. Em contrapartida, territórios vastos ampliam a heterogeneidade de preferências políticas, a fragmentação cultural e os custos de agência para monitorar burocratas e tributar periferias distantes — especialmente quando grandes vazios demográficos separam núcleos populacionais[44]. Por fim, o porte demográfico governa a abertura comercial natural: Alesina e Wacziarg (1998) estimaram que dobrar a população reduz a razão comércio/PIB em cerca de 9 pontos percentuais (com correlação de -0,91 entre abertura natural e logaritmo da população), obrigando economias pequenas a depender do comércio internacional para alcançar economias de escala[89].

O esquema arquitetural abaixo sintetiza como esses sete atributos físicos se conectam aos quatro sistemas centrais de estado do simulador, destacando tanto os efeitos diretos quanto os paradoxos modulados pela qualidade institucional.

[Figura doc4/image16: Atributos geográficos, filtro institucional e efeitos]

Para alimentar diretamente o algoritmo de geração procedural, a tabela a seguir traduz cada atributo físico em faixas parametrizadas recomendadas para o simulador, calibradas a partir das ordens de grandeza empíricas sintetizadas na coluna final.

| Atributo Geográfico | Perfil / Categoria Procedural | Modificador de Infraestrutura e Logística | Modificador Agrícola e de Crescimento | Modificador Cultural e de Capacidade Estatal | Modificador de Defesa Externa vs. Risco Interno | Lastro Empírico e Regra de Modulação |
| --- | --- | --- | --- | --- | --- | --- |
| Acesso ao Mar | Costeiro Amplo (referência) | 1,00x frete; 1,00x volume comercial | Referência (0,0 p.p.) | Neutra (1,00x) | Defesa 1,00x; acesso naval aberto | 80% do comércio é marítimo; faixa <100 km da costa gera 67,6% do PIB global (dados 1995)[18]. |
| Acesso ao Mar | Sem Litoral (Landlocked) | 1,50x–2,00x frete; -25% a -40% comércio | -1,0 a -1,5 p.p. crescimento anual base | Dependência diplomática dos vizinhos de trânsito | Sem fronteira naval; vulnerável a bloqueio terrestre | Custos 50%–100% maiores; comércio em média -40% em LLDCs[1]. Atenuar até 50%–68% com instituições fortes, ≥2 corredores ou carga >10%–15% do porto vizinho[1]. |
| Acesso ao Mar | Insular / Arquipélago | 1,10x–1,35x logística interna (portos/cabotagem) | Área agrícola restrita; alta dependência externa | Alta coesão em ilhas médias; fragmentação em arquipélagos | Defesa externa +40% a +60% (stopping power of water) | Operações anfíbias sofrem alto atrito naval e aéreo[23]; faixa parametrizada de design militar. |
| Rios Navegáveis | Bacia Extensa (calado ≥3 m) | -25% a -35% custo logístico interno de granel | +20% a +30% escoamento agrário/mineral | +15% integração de mercado interno | +15% a +25% defesa em linhas fluviais | Frete fluvial ~3,5x mais barato que rodoviário e ~1,7x que ferroviário para cargas pesadas[29]; vulnerável a secas[32]. |
| Rios Navegáveis | Sem Rios Navegáveis / Sazonais | 1,15x–1,25x logística interna (viés rodoviário) | -10% margem agrícola no interior | -10% integração territorial do interior | Sem barreiras fluviais naturais | Eleva dependência de capital em rodovias e ferrovias[29]. |
| Relevo | Planície / Ondulado Suave | 1,00x construção rodoviária/ferroviária | +15% a +20% mecanização agrícola | +15% alcance fiscal e homogeneidade | Defesa externa -15% (favorável a manobra blindada); insurgência 1,0x | Facilita projeção estatal (Herbst) e integração comercial, mas oferece poucos obstáculos naturais[3]. |
| Relevo | Montanhoso / Alta Rugosidade (>40% área) | 2,50x–3,50x construção; 1,50x manutenção | -25% a -40% área mecanizável | -20% a -35% capacidade fiscal; +35% a +60% fragmentação étnica | Defesa externa +35% a +50%; risco insurgência 2,0x | Terraplenagem 6x maior e obras >3x mais caras[39]; 50% montanhoso eleva risco de guerra civil de 6,5% para 13,2%[3]; reduz coleta fiscal e eleva diversidade[46]. |
| Terra Arável | Abundante (>30% área ou >0,35 ha/hab) | Neutra (1,00x) | Autossuficiência alimentar (>110%); exportador líquido | Base rural ampla (favorece rendas difusas) | Alta resiliência a bloqueios alimentares | Referência de celeiros agrícolas (Ucrânia 56,8%, Dinamarca 59,1%, Índia 51,8%)[64]. |
| Terra Arável | Escassa (<5% área ou <0,14 ha/hab) | Exige infraestrutura portuária de importação | Déficit alimentar crônico (<70% demanda) | Urbanização concentrada; vulnerável a inflação alimentar | Alta vulnerabilidade a embargos/bloqueios | Referência de Egito (3,1%), Noruega (2,2%), Arábia Saudita (1,6%)[64]; choques alimentares elevam pobreza[69]. |
| Bioma / Clima | Temperado Úmido / Subtropical | 1,00x referência | 1,00x produtividade máxima | Menor carga de doenças; maior estabilidade histórica | Neutra (1,00x) | Concentra 67,2% do PIB global; geada invernal reduz pragas e doenças vetoriais[19]. |
| Bioma / Clima | Tropical Úmido / Equatorial | 1,25x–1,45x erosão/drenagem viária | -30% a -35% produtividade agrícola; alta exposição ENSO | Carga de doenças (-0,25 a -1,0 p.p. PIB/ano); alta diversidade | Selva eleva defesa irregular e risco insurgência (+30%) | Solos lixiviados e malária penalizam produtividade; +1°C corta -1,3 p.p. do crescimento em países pobres[72]. Atenuar com renda e saúde pública. |
| Bioma / Clima | Árido / Semiárido | 1,20x infraestrutura hídrica/dessalinização | -40% a -70% sem irrigação; alto estresse hídrico | População concentrada em oásis/vales (facilita controle central) | Terreno aberto facilita manobra convencional; baixa logística invasora | Escassez hídrica sem gestão pode cortar PIB regional em -7% a -11,7% até 2050[79]. |
| Bioma / Clima | Boreal / Ártico (Permafrost) | 1,80x–2,50x construção e manutenção (degelo) | -60% a -80% ciclo agrícola curto | Baixa densidade demográfica; alto custo de presença estatal | Forte atrito climático/logístico contra invasões (+30%) | 29%–44% das rodovias árticas ameaçadas por subsidência do permafrost até 2055–2064[80]. |
| Desastres Naturais | Alto Risco (quartil superior: ciclones, sismos, secas) | +15% a +30% reconstrução e resiliência | -1,0 p.p. crescimento tendencial anual | Pressão fiscal recorrente (+6,5 p.p. dívida pós-desastre grande no Caribe) | Desvio de recursos militares para defesa civil | Dano médio ~13% do PIB em pequenos Estados vs. <1% em grandes[82]. Escalar dano inversamente ao tamanho territorial. |
| Tamanho Territorial e Demográfico | Pequeno (<5M hab. / <50 mil km²) | Custo fixo estatal alto (folha pública ~31% PIB); abertura >100% PIB | Baixa diversificação interna; depende de importações | Alta coesão e fácil projeção estatal no território | Profundidade estratégica mínima; exige alianças | Abertura natural inversamente ligada à população (-9 p.p. ao dobrar hab.)[89]; multiplicador fiscal negativo[14]. |
| Tamanho Territorial e Demográfico | Grande / Continental (>80M hab. / >1M km²) | 1,30x–1,60x custo total de malha nacional; folha pública diluída (~21% PIB) | Diversificação de choques; amplo mercado interno | Alta heterogeneidade regional; decaimento de poder na periferia | Alta profundidade estratégica (+30% defesa territorial) | Baixa abertura comercial (~25%–46% PIB)[92]; forte multiplicador fiscal interno[14]. |

Combinando esses vetores, o gerador pode instanciar perfis geográficos compostos que sintetizam arquétipos territoriais reconhecíveis com dilemas estratégicos imediatos para o jogador.

| Perfil Geográfico Composto | Combinação Procedural de Entrada | Perfil Macroeconômico Emergente | Dilema Estratégico Principal para o Jogador |
| --- | --- | --- | --- |
| Entrepôt Insular / Costeiro | Pequeno + Insular/Costeiro + Baixa Terra Arável + Temperado/Subtropical | Abertura comercial >150% PIB; serviços, finanças e manufatura; quase zero renda extrativa | Máxima eficiência comercial e defesa marítima, mas vulnerabilidade existencial a bloqueios, tarifas e choques financeiros globais. |
| Fortaleza Montanhosa Sem Litoral | Médio/Pequeno + Sem Litoral + Montanhoso (>50%) + Minerais | Frete 1,8x; alta fragmentação étnica; baixa arrecadação periférica; forte defesa contra invasão | Quase impossível de conquistar convencionalmente, mas sofre estrangulamento comercial por vizinhos e risco crônico de separatismo. |
| Celeiro Fluvial Continental | Grande + Costeiro + Bacia Navegável + Planície + Alta Terra Arável | Logística de granel ultrabarata; superávit alimentar; mercado interno profundo | Alto potencial de hegemonia regional, mas fronteiras planas exigem orçamento militar permanente ou Estados-tampão. |
| Pequeno Estado Insular Tropical (SIDS) | Pequeno (<1,5M) + Insular + Tropical + Alto Risco de Desastres | Turismo e pesca; orçamento rígido; choques de 13%–50% do PIB por tempestades | Precisa manter reservas, seguros contra catástrofes e financiamento concessional externo para evitar espiral de dívida. |
| Gigante Boreal Extrativo | Grande + Boreal/Permafrost + Baixa Terra Arável + Hidrocarbonetos | Manutenção de infraestrutura altíssima; grande profundidade defensiva; economia concentrada em energia | Riqueza energética financia poder militar, mas degelo do permafrost e baixa densidade dificultam integração e diversificação. |

## 2. Recursos Naturais e a Maldição dos Recursos

No gerador procedural, nem todo recurso natural produz a mesma dinâmica econômica ou política. A literatura de economia política — consolidada por Isham, Woolcock, Pritchett e Busby (2005) — demonstra que a variável decisiva não é a abundância bruta, mas a geometria de apropriação da renda: recursos pontuais (point-source), extraídos em enclaves estreitos de capital intensivo (petróleo, gás, mineração industrial e lavouras de plantation), geram estruturas muito mais propensas à captura por elites e à erosão institucional do que recursos difusos (diffuse), como grãos e pecuária distribuídos por milhares de produtores familiares[95].

### Classificação dos Cinco Grandes Tipos de Recursos

Os hidrocarbonetos (petróleo e gás natural) formam o arquétipo extremo de recurso point-source. Entre economias emergentes exportadoras de energia, as receitas ligadas a commodities representaram em média mais da metade das receitas fiscais totais desde 2000[98], enquanto o setor emprega uma fração ínfima da força de trabalho — no caso emblemático citado por Michael Ross (2012), o setor de petróleo e minerais da Arábia Saudita gerou até 90% do PIB empregando apenas 1,6% da força de trabalho ativa (0,35% da população)[99]. Segundo dados do Banco Mundial (1970–2021), os ciclos de energia e metais sincronizam-se fortemente com a atividade industrial global (um fator comum responde por 15%–25% da variabilidade e comove 60% do tempo com a produção industrial), com booms mais curtos e abruptos (média de 30 meses, +4%/mês) e quedas mais longas (39 meses, -1%/mês)[100]. Na política, após as nacionalizações da década de 1970 entregarem as rendas diretamente aos Estados, países em desenvolvimento ricos em petróleo tornaram-se 50% mais propensos a serem governados por autocratas[99].

Os minerais estratégicos e críticos (lítio, cobalto, terras raras, níquel, cobre) constituem o núcleo da chamada "maldição dos recursos verde"[103]. A Agência Internacional de Energia (IEA, 2021) projeta que a demanda mineral para tecnologias limpas quadruplicará até 2040 em cenários compatíveis com metas climáticas, com saltos de mais de 40 vezes no lítio e de 20 a 25 vezes em grafite, cobalto e níquel[104]. A concentração geográfica supera a do petróleo: os três maiores produtores controlam mais de 75% da extração global de lítio (~90% entre Austrália, Chile e China), cobalto (>60% na República Democrática do Congo) e terras raras, enquanto a Indonésia responde por mais da metade da mineração mundial de níquel[104]. O verdadeiro gargalo geopolítico, porém, reside no refino e processamento: a China concentra cerca de 35% do refino de níquel, 50% a 70% de lítio e cobalto e até 90% do processamento de terras raras[109]. No jogo, possuir reservas sem capacidade industrial de refino transfere o valor agregado e o poder de gargalo ao comprador externo[108], a menos que o país adote políticas industriais de retenção de valor[105]. Adicionalmente, mais de 50% da produção atual de lítio e cobre situa-se em áreas de alto estresse hídrico, fomentando conflitos socioambientais locais[110]; minerais saqueáveis (diamantes, ouro) intensificam o financiamento de rebeliões e exibem o efeito mais negativo sobre o crescimento[113]; e grandes potências frequentemente toleram retrocessos democráticos em fornecedores críticos para proteger suas cadeias de suprimento[115].

As commodities agrícolas devem ser separadas pelo algoritmo em dois subtipos com efeitos institucionais divergentes[95]. Culturas difusas (trigo, arroz, milho e pecuária familiar) distribuem renda amplamente, fortalecem direitos de propriedade, sustentam tributação doméstica e produzem recuperações mais rápidas após choques externos[95]. Por outro lado, lavouras de plantation (açúcar, banana) e culturas arbóreas perenes (café, cacau) possuem ativos imóveis de longo ciclo facilmente extraíveis via juntas estatais de comercialização (marketing boards), replicando a deterioração de governança dos recursos pontuais[96]. Embora exportadores agrícolas dependam menos diretamente de rendas fiscais de commodities do que exportadores de energia — e seus preços respondam pouco ao ciclo industrial global (apenas 2%–10% ligados ao fator comum)[100] —, o Banco Mundial observa que esse grupo enfrenta receitas fiscais cronicamente fracas e as dinâmicas de endividamento mais desfavoráveis entre os exportadores primários[98].

A água doce em bacias transfronteiriças é um recurso vital, localmente insubstituível e raramente exportado diretamente. O gerador deve parametrizar a escassez pelo Índice de Falkenmark: acima de 1.700 m³/hab/ano (sem estresse), 1.000–1.700 (estresse hídrico), 500–1.000 (escassez hídrica) e abaixo de 500 m³/hab/ano (escassez absoluta), cruzado com a taxa de retirada sobre oferta renovável (acima de 40% sinaliza alto risco, com a agricultura respondendo por 72% das retiradas globais)[117]. Em bacias compartilhadas — 263 sistemas fluviais internacionais atendem 40% da população mundial — emerge a hidro-hegemonia (Zeitoun e Warner), na qual Estados a montante usam barragens e desvios como alavanca sobre vizinhos a jusante (ex.: Nilo, Tigre-Eufrates, Mekong e Indo)[121]. Para evitar clichês de "guerras da água", o simulador deve incorporar os dados da Transboundary Freshwater Dispute Database (Aaron Wolf): dois terços (1.228 eventos) das interações interestatais registradas sobre água foram cooperativos, contra 28% (507) conflitivos e zero declarações formais de guerra motivadas exclusivamente pela água[126]. O risco de crise dispara sobretudo na ausência de tratados de bacia (apenas 117 de 263 bacias possuem tratados), após redesenhos fronteiriços recentes ou megaprojetos unilaterais, além de deflagrar "revoltas da água" domésticas[126].

Por fim, a energia renovável (solar, eólica e hidrelétrica) inverte a lógica geopolítica dos combustíveis fósseis, conforme revisão do Instituto Norueguês de Assuntos Internacionais (NUPI, 2020)[128]. Por serem inesgotáveis e geograficamente dispersas, fontes solares e eólicas favorecem a descentralização, reduzem dependências assimétricas de importação e diminuem a probabilidade de grandes guerras interestatais por energia[128]. Dados da IRENA registram custos nivelados (LCOE) de US$ 44/MWh para solar fotovoltaica e US$ 33/MWh para eólica terrestre em 2025 (41% e 53% mais baratas que as alternativas fósseis mais competitivas em 2024), sustentando pelo menos 16,6 milhões de empregos globais muito mais distribuídos do que enclaves petrolíferos[129]. No modelo procedural, contudo, renováveis exigem elevado investimento inicial (CAPEX) em geração, redes elétricas e armazenamento para lidar com intermitência, geram disputas locais por uso do solo, ampliam a exposição a ataques cibernéticos em redes integradas e transferem a vulnerabilidade externa dos combustíveis para minerais críticos e manufatura de equipamentos (fortemente concentrada na China para painéis fotovoltaicos)[128].

| Classe de Recurso | Geometria de Renda | Emprego Direto e Encadeamento | Captura Fiscal e Volatilidade | Pressão Autoritária e Conflito | Gargalo Geopolítico Central |
| --- | --- | --- | --- | --- | --- |
| Hidrocarbonetos (Petróleo/Gás) | Point-source extremo | Muito baixo (~1%–2% da força de trabalho em petroestados)[99] | Altíssima (>50% da receita fiscal em exportadores); ciclos abruptos[98] | Muito alta (efeito rentista, opacidade e repressão; +50% chance de autocracia)[99] | Rotas marítimas, dutos e poder de cartel[128] |
| Minerais Estratégicos / Críticos | Point-source (ou saqueável em aluvião) | Baixo a moderado na lavra; alto no refino/manufatura | Alta; forte comovimento com produção industrial global (60%)[100] | Moderada a alta; conflito local por água/terra e rebeliões em gemas/ouro[110] | Refino e processamento (50%–90% concentrados em poucos polos)[109] |
| Agrícola — Difusa (Grãos/Pecuária) | Difusa | Alto emprego rural e amplo efeito multiplicador | Moderada; baixa correlação industrial global, alta exposição climática[71] | Baixa; favorece direitos de propriedade e recuperação pós-choque[95] | Segurança alimentar de importadores e logística portuária/fluvial[29] |
| Agrícola — Plantation / Café e Cacau | Semi-point-source (ativos imóveis) | Alto emprego de baixa qualificação; desigualdade elevada | Moderada a alta via marketing boards estatais[97] | Moderada; erosão institucional comparável a minerais[96] | Volatilidade climática e monopsônios comerciais externos[96] |
| Água Doce (Bacias Compartilhadas) | Fluxo territorial assimétrico | Transversal (72% agricultura + indústria e energia)[120] | Indireta (corta até -7% a -11,7% do PIB regional sob escassez mal gerida)[79] | Predomínio de cooperação (67%), mas alta tensão sem tratados[126] | Controle físico a montante (barragens) e infraestrutura hídrica[122] |
| Energia Renovável (Solar/Eólica) | Difusa / Descentralizada | Moderado a alto (instalação, engenharia e operação)[131] | Estável após CAPEX; baixa volatilidade de combustível[128] | Reduz guerras interestatais; gera conflitos locais por terra[128] | Cadeia de minerais críticos, fabricação de equipamentos e cibersegurança[128] |

### Condições Institucionais: Riqueza (Noruega/Botsuana/Chile) vs. Maldição e Doença Holandesa

A bifurcação mais rica do simulador consiste em determinar quando recursos pontuais geram prosperidade ou estagnação. Entre 65 países em desenvolvimento ricos em recursos analisados na literatura comparada (van der Ploeg, 2011), apenas quatro (Botsuana, Indonésia, Malásia e Tailândia) mantiveram simultaneamente investimento acima de 25% do PIB e crescimento médio acima de 4%[6]. O contraste entre Nigéria e Botsuana delimita os extremos que o algoritmo precisa reproduzir: na Nigéria, a receita petrolífera per capita saltou de US$ 33 (1965) para US$ 325 (2000), mas a renda per capita estagnou em torno de US$ 1.100 (PPC), a pobreza extrema subiu de 26% para quase 70%, a produtividade total dos fatores recuou 1,2% ao ano e cerca de dois terços da capacidade industrial ficaram ociosos; em Botsuana, onde diamantes representaram ~40% do PIB, o investimento médio de 8% do PIB em educação (1998–2007, contra 3% na média dos países ricos em recursos) e instituições disciplinadas sustentaram uma renda per capita mais de 10 vezes superior à nigeriana[6].

A regra matemática mais operacional para o gerador provém de Mehlum, Moene e Torvik (2006)[5]. Os autores estimam que o efeito marginal da abundância de exportações primárias ($R$, medida como razão sobre o PIB) sobre o crescimento econômico ($g$) depende linearmente da Qualidade Institucional ($IQ\in[0,1]$, agregando Estado de Direito, qualidade burocrática, controle da corrupção e segurança contratual):

$\frac{\partial g}{\partial R}=-14,34+15,40\times IQ$

O ponto de equilíbrio ocorre em IQ* = 14,34 / 15,40 ≈ 0,931[6]. Abaixo de 0,931 (instituições propícias à apropriação predatória, ou grabber-friendly), rendas naturais desviam empreendedores e burocratas da produção para o rent-seeking, impondo freio crescente ao PIB — e potencialmente uma "dupla maldição" se a captura de rendas degradar ainda mais IQ[113]. Para um país com 20% do PIB em exportações primárias (R = 0,20), uma qualidade institucional de IQ = 0,40 gera arrasto de -1,64 p.p./ano no crescimento, ao passo que IQ = 0,98 (padrão escandinavo) converte o mesmo recurso em ganho líquido de +0,15 p.p./ano. Complementarmente, van der Ploeg (2011) aponta um limiar de volatilidade: a maldição ativa-se sobretudo quando a volatilidade não antecipada do crescimento supera 2,45% ao ano — distinguindo a Noruega (abaixo do limiar) da Bolívia (acima), apesar de ambas apresentarem dependência próxima de 15% em exportações point-source[6].

[Figura doc4/image15: Abaixo do limiar institucional de 0,93, a abundância de recursos penaliza o crescimento]

Além do canal institucional direto, o simulador precisa modelar três mecanismos endógenos disparados por rendas extrativas sem freios fiscais. O primeiro é a Doença Holandesa: o influxo súbito de divisas e o gasto doméstico expandido apreciam a Taxa de Câmbio Real Efetiva (REER) e encarecem salários e insumos locais, comprimindo a manufatura e a agricultura comercializável[137]. Dados do FMI e Banco Mundial (2004–2008) registram inclinação positiva de 0,3825 entre variação de termos de troca e apreciação real (R² = 0,24), e em economias onde o setor extrativo supera 30% do PIB o setor não extrativo de comercializáveis é em média 15% do PIB menor que a norma internacional[138]. Em simulações de equilíbrio geral do Banco Mundial para a Mongólia, dobrar a mineração integrada à economia doméstica produz +15% de apreciação real e -20% de contração nos demais setores comercializáveis — efeito que quase desaparece quando as receitas são mantidas em enclave e esterilizadas fora do país[140]. A literatura recente identifica ainda a "Doença Holandesa financeira", na qual diferenciais elevados de juros e entrada de capital de curto prazo (carry trade) apreciam o câmbio e enfraquecem a indústria mesmo sem boom de commodities[137].

O segundo mecanismo é a atrofia tributária e o efeito rentista. Bornhorst, Gupta e Thornton (2009, FMI) mostram que cada aumento de 1 ponto percentual do PIB em receitas de hidrocarbonetos desloca entre 0,20 e 0,30 ponto percentual da arrecadação doméstica não petrolífera[141]. Dispensado de negociar impostos com os cidadãos, o Estado perde incentivos à transparência e expande o emprego público clientelista (efeito particularmente acentuado para recursos point-source em regimes menos democráticos) e os gastos de repressão[99].

O terceiro mecanismo exige incorporar duas nuances empíricas contra o determinismo. Primeiro, a associação entre petróleo e autocracia admite exceções condicionais: Thad Dunning (2008) demonstra que, em sociedades com elevada desigualdade privada e histórico democrático prévio (como na América Latina), rendas petrolíferas podem atenuar o conflito redistributivo e estabilizar democracias, enquanto estudos na International Organization apontam que a própria exploração petrolífera pode ser parcialmente endógena a investimentos estatais prévios em capital humano e industrialização[101]. Segundo, ao contrário do autoritarismo e da corrupção (que crescem quase linearmente com a renda petrolífera), o risco de guerra civil segue um U invertido: rendas extrativas moderadas financiam rebeliões e separatismo, mas rendas petrolíferas muito elevadas permitem a autocratas cooptar opositores e financiar aparatos de segurança capazes de suprimir revoltas[101].

Para escapar da maldição durante a partida, o jogador deve replicar os três pilares institucionais de Noruega, Chile e Botsuana: esterilização cambial externa via Fundo Soberano (aplicando divisas no exterior — o fundo norueguês ultrapassou US$ 2,2 trilhões segundo estimativa setorial recente), regras fiscais anticíclicas com auditoria independente (a regra norueguesa restringe o saque anual ao retorno real esperado de ~3%, embora pressões eleitorais tenham ocasionalmente forçado gastos acima do teto; a regra chilena de balanço estrutural utiliza painel técnico independente para definir o preço de longo prazo do cobre e poupar excedentes) e reinvestimento em capital humano e diversificação[11]. Entretanto, um relatório do Banco Mundial (2026) impõe uma restrição vital ao balanceamento do jogo: entre 2007 e 2024, exportadores de commodities permaneceram duas vezes mais pró-cíclicos que importadores, e regras fiscais apenas formais não apresentaram melhora estatística no resultado primário (países com regras fracas elevaram dívida e pagamentos de juros tanto em booms quanto em quedas)[13]. Mesmo a bem-sucedida Botsuana segue estruturalmente exposta a oscilações dos diamantes por diversificação limitada[11]. Em código: um Fundo Soberano só deve esterilizar a Doença Holandesa se IQ >= 0,75 e houver supervisão parlamentar; abaixo desse patamar, parte do saldo vaza por captura política, alimentando corrupção e crise fiscal na queda seguinte.

## 3. Arquétipos Geopolíticos de Nações Vizinhas e Blocos Regionais

Sem renderização cartográfica de cidades, a coerência geopolítica do mundo procedural deve ser estruturada como um grafo ponderado de regiões e fronteiras, ancorado em três pilares teóricos das Relações Internacionais: a Teoria dos Complexos Regionais de Segurança (RSCT) de Barry Buzan e Ole Wæver, o Modelo de Gravidade Estrutural acoplado ao poder assimétrico de Albert Hirschman, e a Teoria do Equilíbrio de Ameaça de Stephen Walt.

### Complexos Regionais de Segurança e Hierarquia de Poder

Como ameaças militares e ondas de refugiados propagam-se com muito maior intensidade em curtas distâncias, a interdependência de segurança agrupa-se naturalmente em clusters chamados Complexos Regionais de Segurança (RSCs)[152]. Em vez de gerar nações isoladas, o algoritmo deve criar 1 a 2 Superpotências Globais (capazes de penetrar múltiplos complexos) e 3 a 5 RSCs, cada qual reunindo 4 a 8 países conectados por distâncias abstratas (d = 1 contíguo, d = 2 mesmo complexo regional, d = 4 extra-regional/oceânico) e separados por Estados ou barreiras naturais isoladoras (insulators) que amortecem o transbordamento entre regiões[152]. Cada RSC recebe dois atributos estruturais: polaridade regional (unipolar, bipolar ou multipolar) e padrões de amizade/inimizade (amity/enmity) derivados de afinidade de regime, disputas fronteiriças ou hídricas e assimetria de poder[152].

Para hierarquizar os atores, o motor pode combinar o tradicional índice CINC (Composite Index of National Capability, do projeto Correlates of War) com métricas contemporâneas de poder econômico e relacional. O CINC calcula a média simples da participação global do país em seis indicadores materiais — população total (TPR), população urbana (UPR), produção de ferro e aço (ISPR), consumo de energia primária (ECR), gasto militar (MER) e efetivo militar (MPR)[156]:

$CINC_i=\frac{TPR_i+UPR_i+ISPR_i+ECR_i+MER_i+MPR_i}{6}$

Como o CINC mede apenas hard power industrial-militar[156], métricas recentes como o índice composto da consultoria BCG (2026) atribuem pesos de 45% ao Poder Econômico/Tecnológico, 30% ao Poder Militar e 25% ao Soft Power, definindo um "polo" global como pontuação composta ≥10 ou ≥15 em uma dimensão[158]. Para definir faixas nominais de geração procedural, o relatório The Great Fragmentation do Institute for Economics & Peace (IEP, janeiro de 2026) fornece limiares empíricos claros baseados em PIB (USD constantes de 2015), gasto militar SIPRI (USD constantes de 2023) e contagem de países sob influência relacional significativa[105]:

- Superpotência / Hegemonia Global: PIB > US$ 10 trilhões, gasto militar > US$ 200 bilhões e influência em >20 países (2 países no mundo atual: EUA e China)[105].

- Grande Potência: PIB entre US$ 2 trilhões e US$ 10 trilhões, gasto militar > US$ 35 bilhões e influência em 10–20 países (7 países no relatório, incluindo Alemanha, França, Índia, Japão, Reino Unido e Rússia)[105].

- Potência Média / Regional: PIB entre US$ 450 bilhões e US$ 2 trilhões, gasto militar > US$ 10 bilhões e influência em 2–10 países — estrato que quase dobrou de 9 países em 1991 para 16 em 2024, dividindo-se entre potências médias alinhadas (ex.: Austrália, Canadá, Coreia do Sul) e potências médias ascendentes com autonomia estratégica (ex.: Brasil, Indonésia, México, Turquia, Emirados Árabes), que praticam diplomacia multivetorial e coalizões minilaterais[105].

- Potências Emergentes e Estados Menores: Países abaixo dos três limiares simultâneos de Potência Média (incluindo 17 potências emergentes regionais, que triplicaram desde 1991, além de parceiros dependentes, Estados-tampão e Estados frágeis)[105].

### Dinâmicas Relacionais: Ameaça, Corrida Armamentista e Poder de Rede

Para que as relações diplomáticas e militares nasçam coerentes, três equações empíricas devem governar o comportamento inicial dos vizinhos.

Na formação de alinhamentos, a Teoria do Equilíbrio de Ameaça (Stephen Walt, 1987) estabelece que Estados não reagem apenas ao poder bruto, mas à ameaça percebida, ponderando poder agregado, proximidade geográfica, capacidade ofensiva e intenções agressivas percebidas[159]:

$T_{j\to i}=w_1Poder_j+w_2Proximidade_{ij}+w_3CapacidadeOfensiva_j+w_4\text{IntençãoAgressiva}_{j\to i}$

Quando a ameaça supera o limiar crítico, potências médias e grandes tendem ao balanceamento (balancing, formando coalizões defensivas ou rearmando-se); Estados fracos, isolados ou de elites domésticas ilegítimas inclinam-se ao alinhamento ao mais forte (bandwagoning defensivo por apaziguamento, ou oportunista "por lucro" em Estados revisionistas, segundo Randall Schweller)[159]; e potências médias em ambientes multipolares recorrem a hedging e leash-slipping (coalizões temáticas para reduzir dependência do hegemon sem confronto direto)[105].

Nos orçamentos de defesa, a média global de gasto militar alcançou 2,5% do PIB em 2025 segundo o SIPRI (US$ 2,77 trilhões; média histórica de 3,4% em 1960–1999)[149]. O modelo econométrico de Paul Collier e Anke Hoeffler (2002, Banco Mundial) sobre 161 países fornece a regra de calibração para corridas armamentistas: autocracias gastam em média 2,0 p.p. do PIB a mais em defesa do que democracias plenas, guerras civis adicionam +1,85 a +2,19 p.p., histórico de guerra externa adiciona ~+1,27 p.p. e o gasto militar doméstico responde ao gasto dos vizinhos com coeficiente β = 0,603 a 0,728[149]. Em uma díade rival simétrica, onde o aumento de um aciona o outro recursivamente, um choque exógeno inicial de +1,2 p.p. amplia-se pelo multiplicador 1 / (1 − β²): com β = 0,603, o multiplicador é 1,57x (+1,89 p.p. no iniciador e +1,14 p.p. no rival); com β = 0,728, atinge 2,13x (+2,55 p.p. no iniciador e +1,86 p.p. no rival), podendo alcançar ~3,0 p.p. em equilíbrio quando multiplicado por múltiplos vizinhos[149].

Na economia política das redes comerciais, o trabalho clássico de Albert Hirschman e a teoria contemporânea da "Interdependência Armamentizada" (Weaponized Interdependence, Henry Farrell e Abraham Newman, 2019) mostram que o poder coercitivo bilateral não decorre do déficit comercial, mas da assimetria de vulnerabilidade à ruptura (custo de substituir compradores ou fornecedores como fração do próprio PIB) e do controle de nós centrais em redes financeiras, digitais e de insumos críticos[165]. Como exercício ilustrativo de calibração do gerador para uma região estilizada de 5 países usando gravidade estrutural (Hegemon com PIB 15.000, Rival Regional com 2.500, Parceiro Dependente com 120, Estado-Tampão com 80 e Estado Falido com 25, aplicando fricção de sanções entre Hegemon e Rival e acordo de livre comércio entre Hegemon e Dependente), o fluxo comercial bilateral representa 10,5% do PIB do Parceiro Dependente contra apenas 0,11% do PIB do Hegemon — uma assimetria coercitiva de quase 95 para 1 mesmo com balança equilibrada. No mesmo cenário estilizado, o Estado-Tampão fica simultaneamente exposto a 5,3% do PIB no comércio com o Rival e 3,9% com o Hegemon (enquanto representa apenas 0,20% e 0,03% do PIB de ambos), formalizando matematicamente sua vulnerabilidade estrutural e sua "ansiedade existencial"[169].

| Arquétipo Geopolítico | Critérios de Geração Procedural | Parâmetros Estruturais e Econômicos | Regra de Comportamento da IA e Efeito sobre o Jogador |
| --- | --- | --- | --- |
| Hegemonia Global (Superpotência) | 1–2 por mundo; CINC ≥0,12 ou PIB >15% global; controle de moeda-reserva e nós financeiros/digitais[105] | Baixa abertura comercial (~25%–38% PIB); gasto militar absoluto dominante; peso central no FMI e CSNU[94] | Penetra RSCs via sanções unilaterais, alianças assimétricas e política monetária que conduz o Ciclo Financeiro Global[8]. Teme aprisionamento (entrapment) em guerras de aliados menores[172]. |
| Potência Regional Rival | 1–2 por RSC; ≥25%–40% do poder regional; proximidade d = 1 ou 2; divergência ideológica ou disputa territorial/hídrica | Gasto militar elevado (autocracias +2,0 p.p. PIB)[149]; forte corrida armamentista (β ≈ 0,60–0,73)[149] | Atua como desafiante revisionista[173]; tenta bloquear alianças do jogador com o Hegemon, manipula dilemas de aliança e usa ações híbridas/cibernéticas[17]. |
| Parceiro Comercial Dependente | País pequeno/médio com alto índice Herfindahl-Hirschman (HHI) de parceiros; exposição bilateral >10% do PIB contra <0,5% no polo central[165] | Estrutura Centro-Periferia (Krugman): exporta commodities ou insumos intermediários; importa manufaturas/capital[174] | Propensão a bandwagoning diplomático, concessões tarifárias e alinhamento de votos em fóruns internacionais em troca de acesso a mercado e ajuda[176]. Só resiste se surgir polo comprador alternativo. |
| Estado Falido Fronteiriço | Contíguo (d = 1); arrecadação tributária <12%–15% PIB[177]; controle periférico colapsado; guerra civil ativa ou anocracia frágil[179] | Colapso comercial; economia ilícita; fluxos maciços de refugiados; santuários transfronteiriços[181] | Impõe externalidade de -0,7 p.p./ano no PIB de cada vizinho[184], eleva criminalidade fronteiriça e risco de contágio de guerra civil via laços étnicos (efeito espacial até 800 km)[183]. |
| Estado-Tampão (Buffer State) | Contíguo simultaneamente a duas potências rivais; poder <20% de cada rival[187] | Comércio dividido entre ambos os rivais; risco histórico elevado de perda de soberania em escaladas (71% conflito militar na Europa vs. 52% na Ásia, 1648–1995)[187] | Alterna entre neutralismo positivo/negativo e hedging estratégico[191]. Se o jogador o empurrar para sua aliança militar, dispara crise aguda ou retaliação do rival oposto[191]. |
| Potência Média Autônoma / Conector | PIB e capacidade intermediários; múltiplas rotas marítimas ou minerais estratégicos; governança estável[105] | Comércio diversificado (HHI baixo); reexportador ou nicho industrial/verde | Adota autonomia estratégica e coalizões minilaterais; atua como terceiro país beneficiário que absorve comércio desviado durante tarifas e sanções[8]. |

### Geração Procedural de Blocos Econômicos

Blocos internacionais devem ser instanciados segundo os cinco estágios clássicos de Bela Balassa (1961), nos quais cada degrau amplia ganhos de escala e comércio intrabloco ao custo de perda progressiva de autonomia política[194]: (1) Área de Livre Comércio (FTA), que elimina tarifas internas mas preserva tarifas externas nacionais (exigindo regras de origem); (2) União Aduaneira, que adiciona Tarifa Externa Comum e veda acordos comerciais unilaterais com terceiros; (3) Mercado Comum, que libera circulação de trabalho e capital; (4) União Econômica, que harmoniza políticas fiscais e regulatórias; e (5) União Econômica e Monetária / Integração Total, que unifica moeda e banco central — impulsionando o comércio bilateral em +166% na mediana estrutural[198], mas eliminando a taxa de câmbio como válvula de escape em choques assimétricos. Seguindo Jacob Viner (1950), o motor deve avaliar se a entrada em um bloco gera saldo líquido de criação de comércio (substituindo produção doméstica ineficiente por parceiros competitivos) superior ao desvio de comércio (substituindo fornecedores globais eficientes por parceiros protegidos pela tarifa externa comum)[194].

## 4. Ferramentas de Política Externa e Pressão Internacional

Para que a política externa produza dilemas materiais em vez de medidores cosméticos de "opinião", cada ferramenta diplomática, econômica ou secreta deve incidir diretamente sobre fluxos comerciais, contas públicas, risco soberano ou segurança do alvo e do iniciador.

### Tratados Comerciais, Tarifas e Guerras Comerciais

O comércio bilateral do simulador deve ser computado pelo Modelo de Gravidade Estrutural (Anderson e van Wincoop; Head e Mayer, 2014), que explica empiricamente entre 60% e 90% da variância dos fluxos reais de bens e serviços[199]:

$X_{ij,t}=\frac{Y_{i,t}E_{j,t}}{Y_{W,t}}\left(\frac{\tau_{ij,t}}{\Pi_{i,t}P_{j,t}}\right)^{1-\sigma}$

Aqui, $Y_i$ representa a produção do exportador, $E_j$ o dispêndio do importador, $Y_W$ o produto mundial, $\Pi_i$ e $P_j$ os termos de resistência multilateral (acessibilidade relativa ao restante do mundo), $\tau_{ij}\ge1$ os custos bilaterais de comércio (frete, fronteira, tarifas e barreiras não tarifárias) e $\sigma\approx6$ a elasticidade de substituição (correspondendo a uma elasticidade comercial $\epsilon\approx5,03$)[202]. A meta-análise de Head e Mayer (2014, reunindo 2.508 estimativas de 159 estudos) oferece os coeficientes estruturais exatos de calibração[198]: elasticidade-distância de -1,10 (média estrutural; -1,14 mediana), fronteira contígua +0,52 (+68,2% no comércio; média +0,66 ou +93,5%), idioma comum +0,33 (+39,1%; média +47,7%), vínculo colonial +0,84 (+131,6%), moeda comum +0,98 (+166,4%) e viés doméstico de fronteira +1,55 (um país comercializa 4,71 vezes mais internamente do que através de fronteiras)[198].

Sobre essa linha de base gravitacional, acordos de livre comércio (FTAs) elevam o comércio bilateral em +43,3% na média estrutural (coeficiente +0,36)[198]. Quando se controla o viés de seleção e se avalia a maturação completa de 5 a 10 anos, Baier e Bergstrand (2007) demonstram que um FTA em média dobra (+100%) o comércio entre membros[206]. A profundidade do tratado é determinante: mais da metade dos cerca de 300 acordos preferenciais vigentes incorporam normas técnicas, concorrência e subsídios, gerando aumento de +106% no longo prazo (em contraste com efeitos muito menores de acordos rasos, enquanto uniões aduaneiras superam FTAs simples — ex.: +63% contra +22% em estudos de acordos europeus)[209]. Paralelamente, reformas de facilitação aduaneira que cortam atrasos fronteiriços pela metade podem elevar exportações em até +30,2% e importações em +12,7% em regiões de alta fricção como a África[212]. Em escala macroeconômica, episódios de liberalização comercial (1950–1998) associam-se a ganhos médios de +1,5 p.p./ano no crescimento e +1,5 a +2,0 p.p. na taxa de investimento (Wacziarg e Welch, 2008), mas concentram perdas de emprego em regiões industriais anteriormente protegidas[213].

No campo protecionista, com tarifas mundiais ponderadas hoje em média baixa de 4,34% (base WITS/Banco Mundial)[215], medidas não tarifárias (NTMs) — quotas, padrões sanitários (SPS) e barreiras técnicas (TBT), aplicados em ~30% dos produtos — tornaram-se o principal instrumento restritivo: Kee, Nicita e Olarreaga (2009) estimaram Equivalentes Ad Valorem (AVE) médios de 15% em países de renda média-baixa, 10% em renda média-alta e <9% em alta renda (com picos de até 40% em economias mais restritivas)[216]. Na teoria estratégica de tarifas, Ralph Ossa (2014, AER) mostra que uma grande economia com poder de mercado tem incentivo unilateral para aplicar uma tarifa ótima não cooperativa de até ~60% visando ganhos de termos de troca; porém, quando os parceiros retaliam em equilíbrio de Nash, a guerra comercial global reduz a renda mundial em cerca de 3,4%, enquanto terceiros países neutros lucram desviando rotas[21]. A evidência empírica da guerra comercial EUA–China de 2018 (Fajgelbaum et al., 2020, QJE, com tarifas médias sobre itens visados saltando de 2,6% para 16,6%–17,0%) adiciona três mecânicas indispensáveis ao jogo: o repasse (pass-through) das tarifas aos preços pagos pelos importadores domésticos foi praticamente completo (~100%)[213]; a retaliação mirou setores de alta elasticidade e redutos eleitorais do iniciador para maximizar o custo político[219]; e a mera incerteza de política comercial (TPU) freia a entrada de exportadores e investimentos, impondo custos aos consumidores que, no caso pré-OMC entre EUA e China, equivaleram a metade da eliminação completa daquele comércio bilateral (Handley e Limão, 2017)[218].

### Sanções Econômicas e o Paradoxo da Coerção

A Global Sanctions Database (GSDB, 1.547 casos entre 1950 e 2023) revela uma forte expansão do instrumento: os programas ativos triplicaram de ~200 em 2013 para ~600 em 2023, atingindo 12% de todos os pares de países e 27% do comércio global (com 5,4% das sanções iniciadas nos anos 1950 ainda em vigor)[8]. A base classifica cinco modalidades: comerciais (parciais ou embargos completos), financeiras (congelamento de ativos e desconexão do sistema SWIFT, que intermedia pelo menos um terço do valor mundial de comércio e serviços[222]), de armas, militares e de viagens[8].

Os impactos sobre o PIB dependem criticamente do grau de coordenação internacional. Em painel de 68 países (1976–2012), Neuenkirch e Neumeier (2015, EJPE) estimaram que sanções multilaterais da ONU reduzem o crescimento anual do PIB per capita do alvo em 2,3 a 3,5 pontos percentuais por até 10 anos — escalando de -1,36 p.p. (leves) e -3,22 p.p. (moderadas) para -5,08 p.p./ano em embargos abrangentes[224]. Já sanções unilaterais dos EUA provocam choque substancialmente menor e mais curto: -0,5 a -1,0 p.p./ano durante ~7 anos (queda acumulada média de 13,4% no PIB)[224]. Estudos de eventos recentes confirmam queda de -2,8% no PIB per capita nos dois primeiros anos (-1,32 p.p. no Ano 1 e -1,50 p.p. no Ano 2), com perda persistente mesmo três anos após o levantamento formal das restrições[227].

[Figura doc4/image10: Integração profunda dobra o comércio bilateral, enquanto só sanções multilaterais impõem choques severos ao PIB]

Apesar do custo econômico, a taxa média de sucesso político das sanções (concessão parcial ou total) situa-se em apenas 30% a 40% na GSDB, caindo ainda mais em ações unilaterais ou quando exigem concessões existenciais de autocratas[7]. Três dinâmicas explicam esse paradoxo e devem compor a lógica do simulador: (1) desvio comercial via terceiros países (black knights), que compram exportações sancionadas com desconto (como petróleo russo redirecionado para a Ásia) e, agregadamente, compensam grande parcela do fluxo perdido pelo alvo[8]; (2) giro estatista doméstico, no qual sanções prolongadas induzem o governo-alvo a centralizar mercados, elevando corrupção e enfraquecendo a oposição privada[231]; e (3) custos heterogêneos para o emissor, em que democracias e economias muito maiores impõem sanções com maior frequência (+5 p.p. de chance de serem emissores e -17 p.p. de serem alvos), mas arcam com perdas desiguais conforme sua dependência comercial prévia com o alvo[8].

### Empréstimos do FMI e Condicionalidades

O FMI opera como credor de última instância em crises de balanço de pagamentos, porém sob estrutura de governança assimétrica: em 2021, os EUA detinham 16,5% dos votos (poder efetivo de veto em deliberações qualificadas), seguidos por Japão (6,2%), China (6,1%), Alemanha (5,3%), França (4,0%) e Reino Unido (4,0%)[170]. Empiricamente, tomadores com forte conectividade geopolítica ocidental ou assento rotativo no Conselho de Segurança da ONU recebem pacotes mais favoráveis e Critérios Quantitativos de Desempenho (QPCs) mais brandos[176], enquanto Estados ricos em rendas naturais recorrem menos ao Fundo (-5% de probabilidade por desvio-padrão de rendas/PIB)[234].

As condicionalidades combinam QPCs (tetos de déficit fiscal, pisos de reservas) e Marcos Estruturais (SBs) (cortes de subsídios, privatizações, abertura financeira e reformas trabalhistas)[170]. Para o jogador, recorrer ao Fundo dispara um duplo mecanismo antagônico. No plano financeiro, embora estudos como os de Przeworski e Vreeland associem programas a desaceleração no curto prazo e perda relativa de renda do trabalho — com o próprio FMI revendo para cima os custos recessivos da austeridade[232] —, aceitar condicionalidades rígidas funciona como sinal crível de compromisso ("escudo político") que recupera o sentimento dos investidores estrangeiros e melhora o crescimento quando há boa qualidade institucional prévia[234]. No plano político, análises causais vinculam condicionalidades intrusivas a três vetores de crise: protestos de massa e greves contra austeridade, fissuras na coalizão de elites e aumento de crises governamentais ou golpes[170]. A reação dos eleitores depende da gravidade prévia: em crises severas de baixo crescimento, cidadãos tendem a aceitar a perda temporária de soberania pela credibilidade técnica do Fundo para estancar o colapso; em momentos de crescimento elevado, programas penalizam a reeleição[235]. Além disso, Clark e Meyerrose (2024) documentaram 397 disputas interestatais iniciadas por países sob programas do FMI (1978–2014): governantes pressionados pela austeridade frequentemente provocam escaramuças fronteiriças de baixo custo e sem baixas para gerar efeito nacionalista (rally-around-the-flag) e desviar a atenção da economia[239].

### Alianças Militares, Operações Encobertas, Guerra Cibernética e Soft Power

Na arquitetura de alianças militares (classificadas pela base ATOP em pactos defensivos, ofensivos, de neutralidade, de não agressão — 17% do total — e de consulta), Brett Ashley Leeds (2003) estima que Estados cobertos por um pacto defensivo têm ~28% menos probabilidade de serem atacados, enquanto pactos ofensivos elevam a iniciação de conflitos[240]. Contrariando o ceticismo extremo de que tratados são "meros papéis", aliados cumpriram suas obrigações em cerca de 75% dos casos quando formalmente invocados — com confiabilidade superior entre democracias, sustentada por custos reputacionais domésticos (experimentos nos EUA mostram que o apoio público à intervenção militar salta 33 a 50 pontos percentuais quando a vítima é aliada)[241]. Em alianças assimétricas, o algoritmo deve implementar o Dilema de Segurança da Aliança (Glenn Snyder): o parceiro mais fraco teme abandono (e, se o patrono vacilar em uma crise crítica, cresce sua propensão a desenvolver armas nucleares próprias[246]) ao mesmo tempo em que tende ao free-riding orçamentário[161]; já o patrono teme aprisionamento (entrapment), inserindo cláusulas condicionais ou probabilísticas (presentes em 27% dos pactos defensivos da ATOP) para conter aliados imprudentes[172].

Nas operações encobertas e no domínio cibernético, os dados empíricos contrariam a fantasia de soluções limpas e secretas. Lindsey O'Rourke (2018) catalogou 64 operações encobertas norte-americanas de mudança de regime na Guerra Fria (contra apenas 6 invasões abertas), voltadas a fins ofensivos, preventivos ou hegemônicos[247]: apenas 39,1% (25 de 64) instalaram o governo desejado, mais de 70% falharam em permanecer secretas, raramente melhoraram as relações bilaterais de longo prazo e, em cerca de 40% dos casos, o país-alvo mergulhou em guerra civil nos 10 anos seguintes[9]. No espaço digital, a base Dyadic Cyber Incident and Campaign Dataset (DCID 2.0, com 429 incidentes interestatais entre 2000 e 2020) registra mais de 61% de espionagem (inteligência e roubo de propriedade intelectual), ~28% de disrupção (sinalização de baixo risco) e pouco mais de 10% de degradação (sabotagem de capacidades, com ataques a infraestrutura crítica crescendo +196% da primeira para a segunda década)[17]. Não há uma taxa percentual consolidada de sucesso coercitivo cibernético disponível no resumo da DCID 2.0 consultado; qualitativamente, a literatura (Valeriano, Jensen e Maness) mostra que campanhas cibernéticas isoladas raramente forçam concessões políticas expressivas — apenas operações custosas de degradação ampliam a chance de barganha, carregando alto risco de escalada, enquanto as potências mais digitalizadas são paradoxalmente as mais vulneráveis a contra-ataques[17].

Por último, soft power e ajuda externa possuem retornos mensuráveis que o simulador pode integrar diretamente à gravidade comercial e à diplomacia multilateral. Andrew Rose (2016), cruzando pesquisas internacionais BBC/GlobeScan com fluxos comerciais (2006–2013), estimou que cada aumento líquido de +1% na percepção positiva global de um país eleva suas exportações bilaterais em ~0,8% (e associa-se também a maior atração de investimento estrangeiro direto), enquanto imagem negativa penaliza as vendas[252]. Na arena diplomática, a ajuda externa funciona como compra de alinhamento: doadores recompensam convergência de votos na Assembleia Geral da ONU, e a ajuda bilateral dos EUA aumenta mais de 50% quando um país assume assento rotativo no Conselho de Segurança (privilegiando canais bilaterais para aliados e organismos multilaterais para não aliados)[176]. Contudo, os ganhos de soft power da ajuda dependem da transparência e da intenção percebida — evidências empíricas na África mostram que projetos transparentes elevam a aprovação pública do doador, enquanto financiamentos percebidos como opacos ou predatórios não produzem o mesmo retorno de imagem[255].

| Ferramenta Externa | Custo para o Iniciador | Efeito Principal Calibrado no Alvo / Sistema | Taxa de Sucesso / Confiabilidade Empírica | Efeito Colateral / Risco Estratégico |
| --- | --- | --- | --- | --- |
| Acordo de Livre Comércio (FTA / PTA Profundo) | Capital político doméstico; perda localizada em setores protegidos[213] | +43% comércio médio; +100% a +106% em 10 anos (se profundo)[198] | Alta permanência; reduz incerteza comercial (TPU)[218] | Desvio de comércio se União Aduaneira[194]; queda na receita tarifária |
| Tarifas Unilaterais e Barreiras Não Tarifárias | Repasse ~100% ao importador local[213]; pressão inflacionária | Queda de importações proporcional a ε ≈ 5; AVE típico de NTMs 9%–15%[202] | Ganho de termos de troca apenas sem retaliação (tarifa ótima até 60% em grandes)[21] | Retaliação em Nash impõe -3,4% de perda global de renda[218]; neutros lucram[193] |
| Sanções Econômicas (Unilaterais vs. Multilaterais) | Perda comercial assimétrica no emissor; custo diplomático[230] | EUA unilateral: -0,5 a -1,0 p.p. PIB/ano (7 anos); ONU: -2,3 a -3,5 p.p. (embargo -5,08 p.p.)[224] | 30%–40% concessão parcial/total (financeiras mais eficazes)[7] | Evasão via black knights[8]; estatização/corrupção no alvo[231]; cicatriz pós-suspensão[227] |
| Empréstimo FMI + Condicionalidades | Perda de soberania fiscal do tomador; peso político dos grandes cotistas[170] | Liquidez imediata + recuperação de confiança de investidores[234]; corte fiscal/reformas | Eficácia de crescimento condicionada a IQ[235] | Protestos, fissura de elites, golpes e disputas fronteiriças diversionárias[170] |
| Aliança Militar Defensiva | Risco de aprisionamento (entrapment)[172]; coordenação militar | -28% probabilidade de o membro ser atacado[242] | ~75% cumprimento efetivo em guerra (maior entre democracias)[241] | Free-riding de aliados fracos[161]; medo de abandono incentiva proliferação nuclear[246] |
| Ação Encoberta / Mudança de Regime | Baixo custo financeiro; alto risco reputacional se exposta | Substituição de governo ou desestabilização interna | 39,1% sucesso (25/64, EUA Guerra Fria); >70% de vazamento[9] | ~40% chance de guerra civil no alvo em 10 anos[10]; relações raramente melhoram[247] |
| Operações Cibernéticas (Espionagem / Degradação) | Moderado (capacidade técnica); vulnerabilidade a contra-ataque[251] | >61% inteligência/PI; ~28% disrupção; >10% sabotagem de infraestrutura[17] | Sem taxa percentual consolidada; coerção isolada baixa (maior só em degradação)[17] | Risco de escalada cinética se atingir infraestrutura crítica[17] |
| Soft Power e Ajuda Externa | Gasto orçamentário contínuo (cultura, diplomacia, ODA) | +0,8% nas exportações por +1% de imagem positiva líquida[254]; votos ONU (+50% ajuda no CSNU)[176] | Depende de transparência e afinidade prévia[255] | Ajuda percebida como predatória falha em gerar aprovação[255] |

## 5. Interdependência e Propagação de Choques Externos

Um mesmo choque externo — uma queda de 30% nas commodities, uma alta de juros da superpotência ou uma guerra civil fronteiriça — propaga-se de modo drasticamente distinto em economias pequenas, médias e grandes. A absorção doméstica depende de três parâmetros estruturais interligados: abertura comercial, multiplicador fiscal e repasse cambial à inflação (Exchange Rate Pass-Through — ERPT).

Primeiro, a abertura comercial varia em mais de uma ordem de grandeza conforme o porte da economia. Na base WITS/WDI do Banco Mundial para 2023 (média mundial de 58,4% do PIB), pequenos hubs comerciais como Singapura atingem 325,7% do PIB (181,6% em exportações e 144,1% em importações) e economias médias altamente integradas como o Vietnã alcançam 164,8%, enquanto economias médias diversificadas ficam entre 65% e 83% (África do Sul 65,2%, Alemanha 82,8%) e gigantes continentais operam entre 25% e 46% (Estados Unidos 24,9%, Brasil 33,7%, China 36,1% e Índia 46,3%)[93].

Segundo, o multiplicador fiscal define se o Estado consegue usar gasto público para amortecer recessões importadas. As estimativas em painel VAR multivariado de Ilzetzki, Mendoza e Végh (FMI WP 11/52 / JME 2013, 44 países) demonstram que economias fechadas e regimes de câmbio fixo retêm forte capacidade anticíclica no longo prazo, ao passo que economias abertas vazam estímulos via importações e economias com dívida superior a 60% do PIB sofrem severa contração via prêmio de risco soberano e expulsão do investimento privado[14]. Adicionalmente, atingir o limiar fiscal mínimo de 12,75% a 15% de arrecadação tributária sobre o PIB (Gaspar, Jaramillo e Wingender, 2016) constitui pré-requisito para sustentar capacidade anticíclica e aceleração do crescimento (+7,5% no PIB per capita após 10 anos; 71 países em desenvolvimento ainda operam abaixo de 15%, contra média de 34,1% na OCDE em 2024)[177].

| Perfil Macroeconômico (Consumo do Governo, Ilzetzki et al.) | Multiplicador de Impacto (Curto Prazo) | Multiplicador Cumulativo (Longo Prazo) | Implicação para a Simulação de Política Fiscal |
| --- | --- | --- | --- |
| Economia Fechada (baixa razão comércio/PIB) | +0,11 | +1,30 | Alto escudo doméstico; gasto público absorve choques externos[14]. |
| Câmbio Fixo / Pré-determinado (incl. união monetária) | +0,04 | +1,25 | Política monetária acomoda o gasto (investimento público chega a +1,42)[14]. |
| Países de Alta Renda | +0,39 (ou +0,37) | +0,85 (ou +0,80) | Estímulo positivo e persistente, sustentado por credibilidade fiscal[14]. |
| Países em Desenvolvimento | -0,09 | +0,53 | Impacto inicial negativo; efeito cumulativo fraco/incerto[14]. |
| Câmbio Flexível | -0,05 | -0,03 | Apreciação cambial neutraliza estímulo de consumo (investimento +0,16)[14]. |
| Economia Aberta (alta razão comércio/PIB) | -0,09 | -0,34 | Vazamento rápido por importações anula expansão fiscal[14]. |
| Dívida Pública Alta (>60% do PIB) | -0,16 (estat. nulo) | -4,70 | Risco soberano dispara juros e gera contração severa no longo prazo[14]. |

Terceiro, o repasse cambial à inflação (ERPT) amplifica choques externos em economias menores e emergentes. Estimativas citadas pelo FMI (Carrière-Swallow et al., 2021; Gagnon e Ihrig, 2004) situam o repasse médio de longo prazo em apenas 0,05 nos EUA e 0,12 em economias avançadas, frente a 0,60 em economias emergentes[266]. Estudos de eventos do Banco Mundial (Ha, Stocker e Yilmazkuday, 1998–2017) mostram ainda forte não linearidade trimestral: depreciações de 5%–10% têm repasse próximo de zero em avançadas e ~0,10 em emergentes; depreciações de 10%–20% elevam-no a 0,10 e 0,20; e quedas acima de 20% disparam o repasse para ~0,40 em ambos os grupos (ao passo que apreciações têm repasse mínimo, ~0,02)[267]. Crucialmente, o FMI (WP/23/086) constatou que o repasse é cerca de três vezes maior quando a depreciação decorre de aperto monetário norte-americano, agravando-se sob inflação inicial elevada ou alta faturação comercial em dólar[266].

### Quatro Canais de Transmissão de Choques e Adequação de Reservas

No motor de simulação, choques internacionais atingem a economia interna por quatro canais principais.

Nos choques de preços de commodities (termos de troca), embora estimativas agregadas anteriores (Schmitt-Grohé e Uribe, 2018) atribuíssem apenas ~10% da variância do produto aos termos de troca, Di Pace, Juvenal e Petrella (FMI / AEJ: Macroeconomics) demonstraram que analisar separadamente preços de exportação e importação eleva a explicação para cerca de 40% das flutuações do PIB em economias em desenvolvimento — com choques nos preços de exportação sendo duas vezes mais importantes que choques de importação[270]. Mesmo sem queda média, um salto de 1 desvio-padrão na volatilidade dos termos de troca reduz o investimento em -2,51 p.p., o consumo em -1,05 p.p. e o PIB em -0,62 p.p.[273]. Pelo canal fiscal, cada variação de 1% no índice de commodities altera a receita pública de exportadores em 0,3% no impacto e 0,4% em cinco anos — pressão que mais que dobrou a parcela de exportadores primários de baixa renda em estresse ou alto risco de dívida, de ~20% em 2015 para quase 49% em 2026 (frente a 45% nos importadores)[98].

No Ciclo Financeiro Global (Dilema de Hélène Rey), ao contrário do Trilema clássico, câmbio flutuante não isola economias financeiramente abertas das taxas de juros da superpotência emissora da moeda-reserva[171]. Um único fator global ligado ao apetite ao risco (VIX) explica cerca de 25% da variância de ativos de risco globais, enquanto variáveis do ciclo financeiro dos EUA e fatores comuns explicam mais de 75% da variação das taxas básicas de juros e spreads soberanos, ~60% dos preços imobiliários e ~30% do crédito doméstico (FMI WP/24/158)[274]. Um aperto monetário do hegemon desencadeia fuga de capitais, depreciação cambial, inflação importada e encarecimento súbito da dívida denominada em moeda estrangeira (efeito balanço), exigindo controles prudenciais de capitais (CFMs) ou reservas robustas para preservar autonomia monetária[275].

No contágio financeiro regional, Kaminsky e Reinhart (2000) mostraram que crises se alastram não só por vínculos comerciais e desvalorizações competitivas, mas sobretudo por bancos credores comuns e hedge cruzado de portfólios[280]. A probabilidade de contágio é altamente não linear: dentro de agrupamentos ligados ao mesmo banco credor, a chance incondicional de crise é de 31,5%; sobe para 54,7% quando ocorre crise em outro país; e dispara para 83,5% quando múltiplos países da mesma coorte entram em crise simultaneamente[281].

No transbordamento de guerras vizinhas e fluxos de refugiados, o Relatório de Desenvolvimento Mundial (Banco Mundial, 2011) estima que cada vizinho em conflito reduz o crescimento anual do PIB em 0,7 p.p. (com efeitos espaciais significativos até um raio de 800 km via queda de IED, ruptura comercial e contágio de violência, segundo Murdoch e Sandler)[184]. Entre 71% e 75% dos refugiados globais concentram-se em países vizinhos de renda baixa e média[184]. O modelo deve oferecer ao jogador uma decisão política com consequências empíricas claras: manter refugiados em campos fechados gera inatividade, eleva custos fiscais e demanda até +40% de investimento adicional de capital em saúde quando a razão refugiados/população atinge ≥3%, além de amplificar tensões sociais e risco de difusão de conflito[183]; em contrapartida, regularização e direito ao trabalho reduzem em 42% o custo fiscal líquido do acolhimento (caso da Colômbia) e podem gerar arrecadação tributária superior ao gasto social em contextos de boa integração laboral (ex.: 1,1% do PIB em contribuições contra 0,6% em serviços)[287].

Para medir a capacidade de resistência a choques externos, o motor deve computar a Métrica de Adequação de Reservas do FMI (ARA) para mercados emergentes sob câmbio flutuante[289]:

$ARA=0,30\,STED+0,10\,OPL+0,05\,M_3+0,05\,X$

Onde STED é a dívida externa de curto prazo (referência clássica da regra de Guidotti-Greenspan de 100% de cobertura), OPL são outros passivos de portfólio, M₃ é a massa monetária ampla e X são exportações anualizadas (com pesos ampliados sob câmbio fixo ou forte exportação primária, e reduzidos sobre M₃ sob controles de capital)[279]. O intervalo prudencial recomendado pelo FMI situa-se entre 100% e 150% da métrica ARA; romper o piso de 100% eleva fortemente o risco de parada súbita (sudden stop), embora linhas de swap entre bancos centrais e Fundos Soberanos atuem como escudos complementares[290].

### Calibração Estilizada: Propagação de Choques por Porte de Economia

Para orientar o balanceamento numérico do simulador, a tabela abaixo apresenta uma calibração estilizada de impulso de 1 ano combinando as elasticidades empíricas acima com um fator linear de amortecimento por reservas (Fator = clamp(1,30 − 0,35 × ARA, 0,65, 1,25)). No choque de commodities (-30%), o impacto sobre o PIB escala com a participação das exportações primárias no PIB e aplica a elasticidade fiscal de 0,40[98]; no choque de juros do hegemon (+200 bps), a saída de capitais e a depreciação escalam com a dívida em moeda estrangeira (FX) e aplicam o multiplicador agravado de repasse cambial sob choques monetários do hegemon[266]. Trata-se de um modelo estilizado de referência para o algoritmo, não de coeficientes econométricos diretos.

| Parâmetro / Cenário de Choque (Impulso Estilizado de 1 Ano) | Pequena Economia Aberta (<5M hab.) | Economia Média Emergente (10–60M hab.) | Grande Economia Continental (>80M hab.) |
| --- | --- | --- | --- |
| Abertura Comercial Empírica Típica (Comércio / PIB) | 100%–325% (calibrado em 130%)[92] | 50%–90% (calibrado em 65%)[261] | 25%–46% (calibrado em 30%)[94] |
| Multiplicador Fiscal Doméstico (Longo Prazo) | -0,34 a -0,10 (vazamento externo)[14] | +0,30 a +0,55 (-4,70 se dívida >60%)[14] | +0,85 a +1,30 (alto escudo interno)[14] |
| Repasse Cambial à Inflação (ERPT base) | 0,30–0,45 (calibrado em 0,35)[266] | 0,18–0,30 (calibrado em 0,22)[266] | 0,05–0,12 (calibrado em 0,07)[266] |
| Perfil Base Estilizado (Exp. Primárias / Dívida FX / ARA) | 25% PIB / 45% PIB / ARA 0,90 | 14% PIB / 30% PIB / ARA 1,25 | 4% PIB / 12% PIB / ARA 1,60 |
| Choque A: Queda de -30% no Preço de Exportação Primária | PIB -4,1 p.p.; Câmbio +8,1% depr.; Inflação +2,8 p.p.; Receita Fiscal -0,8% PIB | PIB -2,0 p.p.; Câmbio +4,0% depr.; Inflação +0,9 p.p.; Receita Fiscal -0,7% PIB | PIB -0,5 p.p.; Câmbio +1,0% depr.; Inflação +0,1 p.p.; Receita Fiscal -0,2% PIB |
| Choque B: Alta de +200 bps nos Juros do Hegemon (GFCy) | PIB -1,6 p.p.; Câmbio +11,9% depr.; Inflação +6,3 p.p.; alto risco de sudden stop | PIB -1,1 p.p.; Câmbio +8,1% depr.; Inflação +2,7 p.p.; aperto de juros forçado | PIB -0,6 p.p.; Câmbio +4,6% depr.; Inflação +0,5 p.p.; absorção ordenada |
| Choque C: Crise Financeira em Vizinho (Credor Comum) | Contágio provável (55%–83,5% se cluster atingido)[281]; quebra bancária rápida | Contágio moderado a alto se ARA < 1,0 ou alta dívida FX[281] | Contágio limitado; potencial receptor de fuga para qualidade[277] |
| Choque D: Guerra Civil em País Fronteiriço | -0,7 a -1,5 p.p. PIB/ano (maior se vizinho for corredor de trânsito); choque severo de refugiados[2] | -0,7 p.p. PIB/ano por vizinho; custo fiscal depende de campos vs. regularização (-42% custo)[184] | -0,3 a -0,7 p.p. PIB/ano concentrado na fronteira; baixa ameaça existencial[184] |

## 6. Síntese Operacional: Ordem de Execução do Gerador Procedural

Para implementar essas regras no navegador (por exemplo, em TypeScript/JavaScript com geração instantânea por semente aleatória) sem dependências circulares na inicialização do cenário, o algoritmo deve executar estritamente a sequência abaixo:

- Instanciar a topologia macro de regiões (RSCs): Gerar 1–2 Superpotências globais e 3–5 Complexos Regionais de Segurança (4–8 países cada), definindo uma matriz simétrica de distâncias abstratas (d = 1, 2 ou 4), arestas de fronteira terrestre/marítima, corredores de trânsito obrigatórios para países sem litoral e bacias hidrográficas compartilhadas com hierarquia explícita de montante e jusante[2].

- Sortear o vetor físico de cada nação: Atribuir acesso ao mar, navegabilidade fluvial, rugosidade montanhosa, proporção de terra arável, bioma/clima, risco de desastres e área/população, aplicando restrições de coerência ecológica (por exemplo, biomas áridos e boreais limitam terra arável a <5%, e pequenos Estados insulares tropicais recebem risco elevado de tempestades)[64].

- Alocar dotações de recursos naturais: Distribuir reservas de hidrocarbonetos, minerais críticos, potencial agrícola difuso versus plantation e potencial renovável segundo distribuições de cauda longa (mediana global de rendas em ~1,6% do PIB, poucos petroestados acima de 25% e forte concentração de minerais críticos em poucos nós)[106].

- Derivar o estado interno inicial (economia, sociedade e instituições): Calcular custos de infraestrutura, produtividade agrícola, fragmentação etnolinguística (elevada por relevo montanhoso e proximidade equatorial), capacidade fiscal (verificando posição frente ao limiar de 15% do PIB), qualidade institucional (IQ entre 0 e 1) e regime político — aplicando a função de Mehlum, Moene e Torvik e o deslocamento tributário de Bornhorst et al. para que petroestados com baixo IQ já nasçam com sintomas de Doença Holandesa e traços rentistas[5].

- Calcular poder nacional e atribuir arquétipos: Computar a pontuação composta (PIB, capacidade militar/CINC e soft power) e classificar automaticamente cada ator em Superpotência, Potência Regional, Potência Média Autônoma, Parceiro Dependente, Estado-Tampão (identificado topologicamente por contiguidade simultânea com dois rivais) ou Estado Falido Fronteiriço[105].

- Inicializar a matriz comercial via Gravidade Estrutural e Assimetria de Hirschman: Rodar a equação de gravidade com os coeficientes estruturais de Head e Mayer (distância -1,10, contiguidade +0,52, idioma +0,33) modulados pela penalidade de países sem litoral, normalizar os fluxos pela abertura natural esperada para a população (Alesina e Wacziarg) e extrair a matriz de vulnerabilidade bilateral (fluxo dividido pelo PIB de cada parceiro) e o índice HHI de concentração comercial[1].

- Inicializar ameaças (Walt), blocos econômicos e alianças militares: Computar o escore de ameaça entre vizinhos, instanciar rivalidades regionais, ajustar gastos militares pelo equilíbrio de corrida armamentista de Collier e Hoeffler e gerar blocos comerciais (níveis de Balassa) e pactos defensivos coerentes com cláusulas de credibilidade e dilemas de abandono ou aprisionamento[149].

- Aplicar travas de jogabilidade e inércia institucional: Antes de entregar o cenário ao jogador, executar três validações automáticas: garantir que nenhum país jogável inicie simultaneamente com IQ < 0,25, ARA < 0,50, guerra civil ativa e bloqueio total (evitando soft-lock no primeiro turno); incorporar incerteza probabilística realista em alianças (~25% de risco de descumprimento) e operações encobertas (>70% de chance de vazamento), evitando soluções determinísticas triviais[10]; e restringir a velocidade de reforma institucional (IQ e razão tributos/PIB evoluem lentamente ao longo de ciclos plurianuais, refletindo a evidência empírica de que ganhos fiscais sustentados de 5%–8% do PIB levam cerca de uma década)[296].

#### Referências citadas

- Trade logistics costs in landlocked developing countries: The role of, [https://www.researchgate.net/publication/393975560_Trade_logistics_costs_in_landlocked_developing_countries_The_role_of_bargaining_power](https://www.researchgate.net/publication/393975560_Trade_logistics_costs_in_landlocked_developing_countries_The_role_of_bargaining_power)

- (PDF) How Landlocked Countries are Facing Regional Pressure in, [https://www.researchgate.net/publication/370543531_How_Landlocked_Countries_are_Facing_Regional_Pressure_in_Economic_Development_A_Curse_to_Accessing_World_Market](https://www.researchgate.net/publication/370543531_How_Landlocked_Countries_are_Facing_Regional_Pressure_in_Economic_Development_A_Curse_to_Accessing_World_Market)

- Geospatial Analysis of Conflict Dynamics in the Post-Soviet Caucasus, [https://www.researchgate.net/publication/310605647_Mountainous_Terrain_and_Civil_Wars_Geospatial_Analysis_of_Conflict_Dynamics_in_the_Post-Soviet_Caucasus](https://www.researchgate.net/publication/310605647_Mountainous_Terrain_and_Civil_Wars_Geospatial_Analysis_of_Conflict_Dynamics_in_the_Post-Soviet_Caucasus)

- (PDF) Conventional Balance and Deterrence on the Korean Peninsula, [https://www.researchgate.net/publication/342123185_Conventional_Balance_and_Deterrence_on_the_Korean_Peninsula](https://www.researchgate.net/publication/342123185_Conventional_Balance_and_Deterrence_on_the_Korean_Peninsula)

- NOU 2009: 19 - Regjeringen.no, [https://www.regjeringen.no/en/documents/nou-2009-19/id571718/?ch=12](https://www.regjeringen.no/en/documents/nou-2009-19/id571718/?ch=12)

- Natural Resources: Curse or Blessing? - eClass, [https://eclass.aueb.gr/modules/document/file.php/DEOS422/%CE%92%CE%B9%CE%B2%CE%BB%CE%B9%CE%BF%CE%B3%CF%81%CE%B1%CF%86%CE%AF%CE%B1/Resource%20curse/ploeg-2011-natural-resources-curse-or-blessing.pdf](https://eclass.aueb.gr/modules/document/file.php/DEOS422/%CE%92%CE%B9%CE%B2%CE%BB%CE%B9%CE%BF%CE%B3%CF%81%CE%B1%CF%86%CE%AF%CE%B1/Resource%20curse/ploeg-2011-natural-resources-curse-or-blessing.pdf)

- Do Sanctions Affect Growth? - ifo Institut, [https://www.ifo.de/DocDL/cesifo1_wp9818.pdf](https://www.ifo.de/DocDL/cesifo1_wp9818.pdf)

- Economic Sanctions: Stylized Facts and Quantitative Evidence, [https://www.lebow.drexel.edu/sites/default/files/2024-12/wp2024001-economic-sanctions.pdf](https://www.lebow.drexel.edu/sites/default/files/2024-12/wp2024001-economic-sanctions.pdf)

- the return of US strategic imperialism in the new "Arctic Cuba", [https://www.defensa.gob.es/documents/2073105/3332608/de_cuba_a_groenlandia_2026_dieeea07_eng.pdf/7670de5b-bc0f-15eb-e8b0-e8027387617e?t=1768982564520](https://www.defensa.gob.es/documents/2073105/3332608/de_cuba_a_groenlandia_2026_dieeea07_eng.pdf/7670de5b-bc0f-15eb-e8b0-e8027387617e?t=1768982564520)

- The Failure of Regime-Change Operations | Cato Institute, [https://www.cato.org/policy-analysis/more-things-change-more-they-stay-same-failure-regime-change-operations](https://www.cato.org/policy-analysis/more-things-change-more-they-stay-same-failure-regime-change-operations)

- Gold Is Finance, Not Growth: Why Resource Wealth Doesn't Build, [https://ticgl.com/gold-is-finance-not-growth-why-resource-wealth-doesnt-build-economies-on-its-own/](https://ticgl.com/gold-is-finance-not-growth-why-resource-wealth-doesnt-build-economies-on-its-own/)

- MANAGING MINERAL WEALTH THROUGH NATURAL RESOURCE, [https://eppi.ioe.ac.uk/cms/Portals/0/PDF%20reviews%20and%20summaries/Technical%20report%20final.pdf?ver=2018-04-30-162336-833](https://eppi.ioe.ac.uk/cms/Portals/0/PDF%20reviews%20and%20summaries/Technical%20report%20final.pdf?ver=2018-04-30-162336-833)

- Fiscal Policy in Commodity Exporters: A Balancing Act, [https://documents1.worldbank.org/curated/en/099733408102626728/pdf/IDU-addfb611-699a-4cda-8d7a-bef56b3b26e3.pdf](https://documents1.worldbank.org/curated/en/099733408102626728/pdf/IDU-addfb611-699a-4cda-8d7a-bef56b3b26e3.pdf)

- [https://www.imf.org/external/pubs/ft/wp/2011/wp1152.pdf](https://www.imf.org/external/pubs/ft/wp/2011/wp1152.pdf)

- The Cost of Road Infrastructure in Low- and Middle- Income Countries, [https://documents1.worldbank.org/curated/en/440461533296845815/pdf/129202-JRN-WBER-30-3-PUBLIC-The-Cost-of-Road-Infrastructure.pdf](https://documents1.worldbank.org/curated/en/440461533296845815/pdf/129202-JRN-WBER-30-3-PUBLIC-The-Cost-of-Road-Infrastructure.pdf)

- Getting infrastructure costs right: The tool that could save, [https://blogs.worldbank.org/en/developmenttalk/getting-infrastructure-costs-right--the-tool-that-could-save-gov](https://blogs.worldbank.org/en/developmenttalk/getting-infrastructure-costs-right--the-tool-that-could-save-gov)

- [https://cyberdefensereview.army.mil/Portals/6/Documents/2023_Summer/Maness_Macias%20et%20al%20CDR%20V8N2%20Summer%202023.pdf?ver=iJDHRpDvaq-hW4Zde6EwUg%3D%3D](https://cyberdefensereview.army.mil/Portals/6/Documents/2023_Summer/Maness_Macias%20et%20al%20CDR%20V8N2%20Summer%202023.pdf?ver=iJDHRpDvaq-hW4Zde6EwUg%3D%3D)

- Review of Maritime Transport 2013 | UNCTAD, [https://unctad.org/system/files/official-document/rmt2013_en.pdf](https://unctad.org/system/files/official-document/rmt2013_en.pdf)

- Climate, Water Navigability, and Economic Development, [https://pdxscholar.library.pdx.edu/cgi/viewcontent.cgi?article=1016&context=econ_fac](https://pdxscholar.library.pdx.edu/cgi/viewcontent.cgi?article=1016&context=econ_fac)

- The Cost of Being Landlocked: Logistics Costs and Supply Chain, [https://www.un.org/ohrlls/sites/www.un.org.ohrlls/files/lldcs_publications/wb_cost-of-being-landlocked.pdf](https://www.un.org/ohrlls/sites/www.un.org.ohrlls/files/lldcs_publications/wb_cost-of-being-landlocked.pdf)

- Geoeconomics and trade - European Central Bank, [https://www.ecb.europa.eu/pub/pdf/scpdps/ecb.dp31~0e62e3849a.en.pdf](https://www.ecb.europa.eu/pub/pdf/scpdps/ecb.dp31~0e62e3849a.en.pdf)

- Ilmiy tadqiqotlar va ularning yechimlari jurnali, [https://wosjournals.uz/index.php/ituy/article/download/4663/4582/8712](https://wosjournals.uz/index.php/ituy/article/download/4663/4582/8712)

- (PDF) Introduction: staring at the sea - ResearchGate, [https://www.researchgate.net/publication/378183772_Introduction_staring_at_the_sea](https://www.researchgate.net/publication/378183772_Introduction_staring_at_the_sea)

- Continuity and Change in post-Cold War Maritime Security, [https://www.diva-portal.org/smash/get/diva2:1162970/FULLTEXT01.pdf](https://www.diva-portal.org/smash/get/diva2:1162970/FULLTEXT01.pdf)

- This electronic thesis or dissertation has been downloaded from the, [https://kclpure.kcl.ac.uk/ws/portalfiles/portal/195728199/2022_Matsuda_Takuya_1674442_ethesis.pdf](https://kclpure.kcl.ac.uk/ws/portalfiles/portal/195728199/2022_Matsuda_Takuya_1674442_ethesis.pdf)

- The First Battle of the Next War, [https://www.naval.com.br/blog/wp-content/uploads/2023/01/Wargaming-a-chinese-invasion-of-Taiwan.pdf](https://www.naval.com.br/blog/wp-content/uploads/2023/01/Wargaming-a-chinese-invasion-of-Taiwan.pdf)

- Table 3 - CORE, [https://core.ac.uk/download/pdf/6445725.pdf](https://core.ac.uk/download/pdf/6445725.pdf)

- Cargo by rail and barge – cost-efficiency combines with, [https://www.drycargomag.com/cargo-by-rail-and-barge-%E2%80%93-cost-efficiency-combines-with-environmental-protection](https://www.drycargomag.com/cargo-by-rail-and-barge-%E2%80%93-cost-efficiency-combines-with-environmental-protection)

- Estimating marginal external costs for road, rail and river transport in, [http://www.scielo.org.co/scielo.php?script=sci_arttext&pid=S0120-56092011000100006&lng=e&nrm=iso&tlng=en](http://www.scielo.org.co/scielo.php?script=sci_arttext&pid=S0120-56092011000100006&lng=e&nrm=iso&tlng=en)

- Barge Transport Cost Advantage Over Rail and Trucking, [https://www.expertmarketresearch.com/featured-articles/barge-freight-cost-savings-in-bulk-logistics](https://www.expertmarketresearch.com/featured-articles/barge-freight-cost-savings-in-bulk-logistics)

- Compare Cargo Capacities, [https://www.nww.usace.army.mil/Portals/28/docs/navigation/CargoComparison.pdf?ref=agwaterdesk.org](https://www.nww.usace.army.mil/Portals/28/docs/navigation/CargoComparison.pdf?ref=agwaterdesk.org)

- Barge vs Rail vs Road: Choosing the Right Freight Mode, [https://noordnederlandbv.nl/barge-vs-rail-vs-road-choosing-the-right-freight-mode/](https://noordnederlandbv.nl/barge-vs-rail-vs-road-choosing-the-right-freight-mode/)

- CmhPub - 70-54 On Operational Art | PDF | Battles | Military Doctrine, [https://www.scribd.com/document/517749365/CmhPub-70-54-on-Operational-Art](https://www.scribd.com/document/517749365/CmhPub-70-54-on-Operational-Art)

- Reassessing Net Assessment - John Mearsheimer, [https://www.mearsheimer.com/wp-content/uploads/2019/07/A0012.pdf](https://www.mearsheimer.com/wp-content/uploads/2019/07/A0012.pdf)

- Infrastructure Notes - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/088020924204228599/pdf/IBArchive-a69359d8-ed77-46ea-9382-75a49529d759.pdf](https://documents1.worldbank.org/curated/en/088020924204228599/pdf/IBArchive-a69359d8-ed77-46ea-9382-75a49529d759.pdf)

- IDU1e22cf85a1a7c414c301b39... - Documents & Reports, [http://documents1.worldbank.org/curated/en/099720004182424988/txt/IDU1e22cf85a1a7c414c301b39e1de6233e46779.txt](http://documents1.worldbank.org/curated/en/099720004182424988/txt/IDU1e22cf85a1a7c414c301b39e1de6233e46779.txt)

- the preparatory study - JICA Report PDF, [https://openjicareport.jica.go.jp/pdf/11991544_01.pdf](https://openjicareport.jica.go.jp/pdf/11991544_01.pdf)

- The World Bank, [https://documents1.worldbank.org/curated/en/131631468251136610/pdf/multi-page.pdf](https://documents1.worldbank.org/curated/en/131631468251136610/pdf/multi-page.pdf)

- substitution of labor for equipment in road construction, [https://documents1.worldbank.org/curated/en/204011468915695244/pdf/Substitution-of-labor-for-equipment-in-road-construction.pdf](https://documents1.worldbank.org/curated/en/204011468915695244/pdf/Substitution-of-labor-for-equipment-in-road-construction.pdf)

- CHAPTER 11 PRELIMINARY DESIGN AND COST ESTIMATE, [https://openjicareport.jica.go.jp/pdf/11784287_04.pdf](https://openjicareport.jica.go.jp/pdf/11784287_04.pdf)

- Review of Rural Road Maintenance in Lao PDR, [https://www.ilo.org/media/28091/download](https://www.ilo.org/media/28091/download)

- (PDF) Cost of Expressways - ResearchGate, [https://www.researchgate.net/publication/369362749_Cost_of_Expressways](https://www.researchgate.net/publication/369362749_Cost_of_Expressways)

- Pre-colonial centralization and tax compliance norms in, [https://www.cambridge.org/core/journals/journal-of-institutional-economics/article/precolonial-centralization-and-tax-compliance-norms-in-contemporary-uganda/B9845D886CB5051E228F7EF3D3F1F9AA](https://www.cambridge.org/core/journals/journal-of-institutional-economics/article/precolonial-centralization-and-tax-compliance-norms-in-contemporary-uganda/B9845D886CB5051E228F7EF3D3F1F9AA)

- Precolonial States and Geography in the Partition of Africa, [https://static1.squarespace.com/static/5e56908ffedd07272f5e5b75/t/62dc53dd9d32f52f4e3190a7/1658606567073/African_borders_v6_opt.pdf](https://static1.squarespace.com/static/5e56908ffedd07272f5e5b75/t/62dc53dd9d32f52f4e3190a7/1658606567073/African_borders_v6_opt.pdf)

- Herbst – Electric Territorialities - WordPress.com, [https://electricterritorialities.wordpress.com/tag/herbst/](https://electricterritorialities.wordpress.com/tag/herbst/)

- (PDF) Democracy, transparency, and the production of official statistics, [https://www.researchgate.net/publication/415065803_Democracy_transparency_and_the_production_of_official_statistics](https://www.researchgate.net/publication/415065803_Democracy_transparency_and_the_production_of_official_statistics)

- National Institutions and Subnational Development in Africa∗, [http://papers.economics.ubc.ca/legacypapers/michalopoulos.pdf](http://papers.economics.ubc.ca/legacypapers/michalopoulos.pdf)

- The Origins of Ethnolinguistic Diversity | Request PDF - ResearchGate, [https://www.researchgate.net/publication/278304474_The_Origins_of_Ethnolinguistic_Diversity](https://www.researchgate.net/publication/278304474_The_Origins_of_Ethnolinguistic_Diversity)

- The Origins of Ethnolinguistic Diversity, [https://pubs.aeaweb.org/doi/abs/10.1257/aer.102.4.1508](https://pubs.aeaweb.org/doi/abs/10.1257/aer.102.4.1508)

- The Origins of Ethnolinguistic Diversity: Theory and Evidence, [https://www.researchgate.net/publication/46433203_The_Origins_of_Ethnolinguistic_Diversity_Theory_and_Evidence](https://www.researchgate.net/publication/46433203_The_Origins_of_Ethnolinguistic_Diversity_Theory_and_Evidence)

- Public Goods and Ethnic Divisions - NBER, [https://www.nber.org/system/files/working_papers/w6009/w6009.pdf](https://www.nber.org/system/files/working_papers/w6009/w6009.pdf)

- ETHNIC DIVERSITY AND GROWTH: REVISITING THE EVIDENCE, [https://repositori.upf.edu/server/api/core/bitstreams/e05f2ce5-f8a1-4072-9d41-a17555716044/content](https://repositori.upf.edu/server/api/core/bitstreams/e05f2ce5-f8a1-4072-9d41-a17555716044/content)

- NBER WORKING PAPER SERIES ETHNIC INEQUALITY Alberto F, [https://www.nber.org/system/files/working_papers/w18512/revisions/w18512.rev0.pdf](https://www.nber.org/system/files/working_papers/w18512/revisions/w18512.rev0.pdf)

- Ethnic fractionalization, migration and growth - EconStor, [https://www.econstor.eu/bitstream/10419/27438/1/517163012.PDF](https://www.econstor.eu/bitstream/10419/27438/1/517163012.PDF)

- The effect of ethnic diversity on the participation in social groups, [https://mpra.ub.uni-muenchen.de/112157/11/MPRA_paper_112157.pdf?utm_source=chatgpt.com](https://mpra.ub.uni-muenchen.de/112157/11/MPRA_paper_112157.pdf?utm_source=chatgpt.com)

- Air Manoeuvre Forces in European Large-Scale Combat Operations, [https://static.rusi.org/air-manoeuvre-forces-in-european-large-scale-combat-operations-final.pdf](https://static.rusi.org/air-manoeuvre-forces-in-european-large-scale-combat-operations-final.pdf)

- Tag Force Ratios - The Dupuy Institute, [https://dupuyinstitute.org/tag/force-ratios/](https://dupuyinstitute.org/tag/force-ratios/)

- Setting Conventional Force Requirements: Roughly Right or, [https://www.cambridge.org/core/journals/world-politics/article/setting-conventional-force-requirements-roughly-right-or-precisely-wrong/1DDA82C23F8C2795C20392D5EA6E94E8](https://www.cambridge.org/core/journals/world-politics/article/setting-conventional-force-requirements-roughly-right-or-precisely-wrong/1DDA82C23F8C2795C20392D5EA6E94E8)

- 3대1 법칙의 유효성 및 적용가능성에 관한 연구 - Korea Journal Central, [https://journal.kci.go.kr/jams/archive/articlePdf?artiId=ART002644335](https://journal.kci.go.kr/jams/archive/articlePdf?artiId=ART002644335)

- Don't count on the U.S.: can Russia achieve a rapid breakthrough in, [https://www.tandfonline.com/doi/full/10.1080/09662839.2025.2523031](https://www.tandfonline.com/doi/full/10.1080/09662839.2025.2523031)

- Geography, Outcome, and Casualties: A Unified Model of Insurgency, [https://artefacts-discovery.researcher.life/full_text_files/DA-2/76/76f7705d278e3a3283a170550d9f6903/full_text/sVM7jT_374yuZdvLr307llFIJbBn9TujYiFnb8unH1I%3D.pdf](https://artefacts-discovery.researcher.life/full_text_files/DA-2/76/76f7705d278e3a3283a170550d9f6903/full_text/sVM7jT_374yuZdvLr307llFIJbBn9TujYiFnb8unH1I%3D.pdf)

- Agricultural yield and conflict - IDEAS/RePEc, [https://ideas.repec.org/a/eee/jeeman/v92y2018icp397-417.html](https://ideas.repec.org/a/eee/jeeman/v92y2018icp397-417.html)

- Ruggedness: The Blessing of Bad Geography in Africa | Request PDF, [https://www.researchgate.net/publication/5119781_Ruggedness_The_Blessing_of_Bad_Geography_in_Africa](https://www.researchgate.net/publication/5119781_Ruggedness_The_Blessing_of_Bad_Geography_in_Africa)

- [https://countriesby.org/lists/countries-by-arable-land-of-land-area/](https://countriesby.org/lists/countries-by-arable-land-of-land-area/)

- Status of the World's Soil Resources, [https://www.fao.org/fileadmin/user_upload/newsroom/docs/FAO-world-soils-report-SUMMARY.pdf](https://www.fao.org/fileadmin/user_upload/newsroom/docs/FAO-world-soils-report-SUMMARY.pdf)

- Land degradation - UNESCO Digital Library, [https://unesdoc.unesco.org/ark:/48223/pf0000102953](https://unesdoc.unesco.org/ark:/48223/pf0000102953)

- World Bank Document, [https://documents.worldbank.org/curated/en/899301468750315042/pdf/multi-page.pdf](https://documents.worldbank.org/curated/en/899301468750315042/pdf/multi-page.pdf)

- 2000–2001 - World Resources Report, [http://pdf.wri.org/world_resources_2000-2001_people_and_ecosystems.pdf](http://pdf.wri.org/world_resources_2000-2001_people_and_ecosystems.pdf)

- Managing Global Growth Risks and Commodity Price Shocks, [https://www.elibrary.imf.org/view/journals/087/2012/004/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/087/2012/004/article-A001-en.xml)

- Soil Degradation, Conservation and Remediation - SciSpace, [https://scispace.com/pdf/soil-degradation-conservation-and-remediation-4u41lsgkyk.pdf](https://scispace.com/pdf/soil-degradation-conservation-and-remediation-4u41lsgkyk.pdf)

- Tropical Economics - University of California, Berkeley, [https://gspp.berkeley.edu/archived/files/research/pdf/aer.p20151030_.pdf](https://gspp.berkeley.edu/archived/files/research/pdf/aer.p20151030_.pdf)

- Myths and Realities of Long-run Development: A Look at Deeper, [https://mpra.ub.uni-muenchen.de/2206/1/MPRA_paper_2206.pdf](https://mpra.ub.uni-muenchen.de/2206/1/MPRA_paper_2206.pdf)

- Climate and Scale in Economic Growth William A. Masters and, [https://ora.ox.ac.uk/objects/uuid:5b25d059-b8b2-487d-865b-ce9a9809a4a5/download_file?safe_filename=20-13text.pdf&type_of_work=Working+paper](https://ora.ox.ac.uk/objects/uuid:5b25d059-b8b2-487d-865b-ce9a9809a4a5/download_file?safe_filename=20-13text.pdf&type_of_work=Working+paper)

- Ecology. Life in the 'Unstable Biosphere' - Social studies, [https://www.sociostudies.org/almanac/articles/ecology-_life_in_the_-unstable_biosphere/](https://www.sociostudies.org/almanac/articles/ecology-_life_in_the_-unstable_biosphere/)

- Malaria and Growth - Documents & Reports - World Bank, [https://documents.worldbank.org/curated/en/666711468767107226/pdf/multi-page.pdf](https://documents.worldbank.org/curated/en/666711468767107226/pdf/multi-page.pdf)

- Temperature Shocks and Economic Growth, [http://www.regionalclimateperspectives.com/uploads/4/4/2/5/44250401/delletal2012temp_econgrowth.pdf](http://www.regionalclimateperspectives.com/uploads/4/4/2/5/44250401/delletal2012temp_econgrowth.pdf)

- Temperature Shocks and Economic Growth: Evidence from the Last, [https://www.kellogg.northwestern.edu/faculty/jones-ben/htm/climatechange.pdf](https://www.kellogg.northwestern.edu/faculty/jones-ben/htm/climatechange.pdf)

- “Climate Change, Labor Market Frictions, and Inequality”, [https://www.tse-fr.eu/sites/default/files/TSE/documents/doc/wp/2025/wp_tse_1622.pdf](https://www.tse-fr.eu/sites/default/files/TSE/documents/doc/wp/2025/wp_tse_1622.pdf)

- [https://documents1.worldbank.org/curated/en/862571468196731247/pdf/105130-REVISED-K8517.pdf](https://documents1.worldbank.org/curated/en/862571468196731247/pdf/105130-REVISED-K8517.pdf)

- (PDF) The costs of Arctic infrastructure damages due to permafrost, [https://www.researchgate.net/publication/366244977_The_costs_of_arctic_infrastructure_damages_due_to_permafrost_degradation](https://www.researchgate.net/publication/366244977_The_costs_of_arctic_infrastructure_damages_due_to_permafrost_degradation)

- The infrastructure cost of permafrost degradation for the Northern, [https://www.researchgate.net/publication/377050256_The_infrastructure_cost_of_permafrost_degradation_for_the_Northern_Hemisphere](https://www.researchgate.net/publication/377050256_The_infrastructure_cost_of_permafrost_degradation_for_the_Northern_Hemisphere)

- Macroeconomic Outcomes in Disaster-Prone Countries - IMF E-Library, [https://www.elibrary.imf.org/downloadpdf/view/journals/001/2019/217/001.2019.issue-217-en.pdf](https://www.elibrary.imf.org/downloadpdf/view/journals/001/2019/217/001.2019.issue-217-en.pdf)

- Small States' Resilience to Natural Disasters and Climate Change, [https://www.imf.org/external/np/pp/eng/2016/110416.pdf](https://www.imf.org/external/np/pp/eng/2016/110416.pdf)

- Enhancing Macroeconomic Resilience to Natural Disasters and, [https://www.imf.org/external/pubs/ft/wp/2015/wp15125.pdf](https://www.imf.org/external/pubs/ft/wp/2015/wp15125.pdf)

- The fiscal impact of natural disasters, [https://www.uu.nl/sites/default/files/rebo_use_dp_2017_1717.pdf](https://www.uu.nl/sites/default/files/rebo_use_dp_2017_1717.pdf)

- (PDF) Natural Disasters, Public Debt, and Fiscal Vulnerability, [https://www.researchgate.net/publication/403026363_Natural_Disasters_Public_Debt_and_Fiscal_Vulnerability_Evidence_from_Emerging_and_Developing_Economies](https://www.researchgate.net/publication/403026363_Natural_Disasters_Public_Debt_and_Fiscal_Vulnerability_Evidence_from_Emerging_and_Developing_Economies)

- Country size and publicly provided goods, [https://epub.ub.uni-muenchen.de/13364/1/187.pdf](https://epub.ub.uni-muenchen.de/13364/1/187.pdf)

- City Size and Public Service Access: Evidence from Brazil and, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/city-size-and-public-service-access-evidence-from-brazil-and-indonesia/9B7C66A1E6DBD54CCCAC4A8DD703F71A](https://www.cambridge.org/core/journals/perspectives-on-politics/article/city-size-and-public-service-access-evidence-from-brazil-and-indonesia/9B7C66A1E6DBD54CCCAC4A8DD703F71A)

- World Bank Document, [https://documents1.worldbank.org/curated/en/731231468739534151/pdf/multi-page.pdf](https://documents1.worldbank.org/curated/en/731231468739534151/pdf/multi-page.pdf)

- African States since Independence: Order, Development, and, [https://dokumen.pub/african-states-since-independence-order-development-and-democracy-9780300244946.html](https://dokumen.pub/african-states-since-independence-order-development-and-democracy-9780300244946.html)

- When Distance Mattered: Geographic Scale and the Development of, [https://www.researchgate.net/publication/231929103_When_Distance_Mattered_Geographic_Scale_and_the_Development_of_European_Representative_Assemblies](https://www.researchgate.net/publication/231929103_When_Distance_Mattered_Geographic_Scale_and_the_Development_of_European_Representative_Assemblies)

- (PDF) Trade Facilitation and Country Size - ResearchGate, [https://www.researchgate.net/publication/259444690_Trade_Facilitation_and_Country_Size](https://www.researchgate.net/publication/259444690_Trade_Facilitation_and_Country_Size)

- Singapore Trade | WITS, [https://wits.worldbank.org/countrysnapshot/SGP/textview](https://wits.worldbank.org/countrysnapshot/SGP/textview)

- Trade by country - Data Mechanics, [https://data-mechanics.com/metrics/trade/](https://data-mechanics.com/metrics/trade/)

- Natural Resource Export Structures and the Political Economy of, [https://documents1.worldbank.org/curated/en/184571468149698798/pdf/774930JRN0200500Resource0Experience.pdf](https://documents1.worldbank.org/curated/en/184571468149698798/pdf/774930JRN0200500Resource0Experience.pdf)

- Natural Resource Export Structures and the Political Economy of, [https://www.researchgate.net/publication/5217633_The_Varieties_of_Resource_Experience_Natural_Resource_Export_Structures_and_the_Political_Economy_of_Economic_Growth](https://www.researchgate.net/publication/5217633_The_Varieties_of_Resource_Experience_Natural_Resource_Export_Structures_and_the_Political_Economy_of_Economic_Growth)

- Natural Resource Export Structures and the Political Economy of, [https://cat.middlebury.edu/~jisham/papers/Varieties%20of%20Resource%20Experience%20_WBER%202%20June%202005_.pdf](https://cat.middlebury.edu/~jisham/papers/Varieties%20of%20Resource%20Experience%20_WBER%202%20June%202005_.pdf)

- Fiscal Policy and Commodity Price Swings, [https://openknowledge.worldbank.org/bitstreams/c62b6f97-f142-4bbd-a281-d97110d25da1/download](https://openknowledge.worldbank.org/bitstreams/c62b6f97-f142-4bbd-a281-d97110d25da1/download)

- Book Review – The Oil Curse: How Petroleum Wealth Shapes, [https://www.brookings.edu/articles/book-review-the-oil-curse-how-petroleum-wealth-shapes-the-development-of-nations/](https://www.brookings.edu/articles/book-review-the-oil-curse-how-petroleum-wealth-shapes-the-development-of-nations/)

- Commodity price cycles - Public Documents, [https://thedocs.worldbank.org/en/doc/cb15f6d7442eadedf75bb95c4fdec1b3-0350012022/related/Global-Economic-Prospects-January-2022-Topical-Issue-3.pdf](https://thedocs.worldbank.org/en/doc/cb15f6d7442eadedf75bb95c4fdec1b3-0350012022/related/Global-Economic-Prospects-January-2022-Topical-Issue-3.pdf)

- Politics of the Resource Curse: A Review - Oxford Handbooks, [https://escholarship.org/content/qt9cm6h1rk/qt9cm6h1rk.pdf](https://escholarship.org/content/qt9cm6h1rk/qt9cm6h1rk.pdf)

- What Have We Learned about the Resource Curse?, [https://newuniversityinexileconsortium.org/wp-content/uploads/2022/09/What-Have-We-Learned-about-the-Resource-Curse.v2.pdf](https://newuniversityinexileconsortium.org/wp-content/uploads/2022/09/What-Have-We-Learned-about-the-Resource-Curse.v2.pdf)

- Geopolitical Issues of Natural Resource Extraction - ResearchGate, [https://www.researchgate.net/publication/400217696_Geopolitical_Issues_of_Natural_Resource_Extraction_Implications_for_Sustainable_Development](https://www.researchgate.net/publication/400217696_Geopolitical_Issues_of_Natural_Resource_Extraction_Implications_for_Sustainable_Development)

- The Role of Critical Minerals in Clean Energy Transitions, [https://iea.blob.core.windows.net/assets/278ae0c8-28b8-402b-b9ab-6e45463c273f/TheRoleofCriticalMineralsinCleanEnergyTransitions.pdf](https://iea.blob.core.windows.net/assets/278ae0c8-28b8-402b-b9ab-6e45463c273f/TheRoleofCriticalMineralsinCleanEnergyTransitions.pdf)

- Great Fragmentation - Institute for Economics & Peace (IEP), [https://www.economicsandpeace.org/wp-content/uploads/2026/01/The-Great-Fragmentation-web.pdf](https://www.economicsandpeace.org/wp-content/uploads/2026/01/The-Great-Fragmentation-web.pdf)

- The Role of Critical Minerals in Clean Energy Transitions, [https://www.igfmining.org/wp-content/uploads/2021/06/IEA-IGF-2-June-2021-Role-of-Critical-Minerals-in-Clean-Energy-Transitions.pdf](https://www.igfmining.org/wp-content/uploads/2021/06/IEA-IGF-2-June-2021-Role-of-Critical-Minerals-in-Clean-Energy-Transitions.pdf)

- GLOBAL MACRO RESEARCH THE RISE OF GREEN, [https://www.insightinvestment.com/link/0d872ce99b16447f9d12706d8d00f209.aspx](https://www.insightinvestment.com/link/0d872ce99b16447f9d12706d8d00f209.aspx)

- Brazil in the age of critical minerals: a new energy order - PwC, [https://www.pwc.com.br/pt/estudos/setores-atividades/mineracao-e-siderurgia/2025/tl-cop30-minerais-criticos-EN.pdf](https://www.pwc.com.br/pt/estudos/setores-atividades/mineracao-e-siderurgia/2025/tl-cop30-minerais-criticos-EN.pdf)

- The state of play - The Role of Critical Minerals in Clean Energy, [https://www.iea.org/reports/the-role-of-critical-minerals-in-clean-energy-transitions/the-state-of-play](https://www.iea.org/reports/the-role-of-critical-minerals-in-clean-energy-transitions/the-state-of-play)

- Critical Minerals, Water Insecurity and Injustice, [https://unu.edu/sites/default/files/2026-10/UNU-INWEH-Critical-Minerals-Water-Insecurity-and-Injustice.pdf](https://unu.edu/sites/default/files/2026-10/UNU-INWEH-Critical-Minerals-Water-Insecurity-and-Injustice.pdf)

- The Politics of Mining for Critical Minerals - GRIPE, [https://gripe.polisci.ucla.edu/wp-content/uploads/sites/121/2024/09/GRIPE_S11_E03_Brooks.pdf](https://gripe.polisci.ucla.edu/wp-content/uploads/sites/121/2024/09/GRIPE_S11_E03_Brooks.pdf)

- Executive summary - The Role of Critical Minerals in Clean Energy, [https://www.iea.org/reports/the-role-of-critical-minerals-in-clean-energy-transitions/executive-summary](https://www.iea.org/reports/the-role-of-critical-minerals-in-clean-energy-transitions/executive-summary)

- Cursed by resources or institutions? - WORKING PAPER SERIES, [https://www.svt.ntnu.no/iso/WP/2005/10worldeconomy7.pdf](https://www.svt.ntnu.no/iso/WP/2005/10worldeconomy7.pdf)

- Economic Freedom and the "Resource Curse": An Empirical Analysis, [https://efotw.org/sites/default/files/EconomicFreedomandResourceCurse_1.pdf](https://efotw.org/sites/default/files/EconomicFreedomandResourceCurse_1.pdf)

- Strategic Mineral Competition and Democratic Governance in Africa, [https://digitalcommons.odu.edu/cgi/viewcontent.cgi?article=1108&context=politicalscience_geography_pubs](https://digitalcommons.odu.edu/cgi/viewcontent.cgi?article=1108&context=politicalscience_geography_pubs)

- A Macroeconomic Model of a Developing Country Endowed with a, [https://ageconsearch.umn.edu/record/295491/files/wp165.pdf](https://ageconsearch.umn.edu/record/295491/files/wp165.pdf)

- The measurement of water scarcity: Defining a meaningful indicator, [https://pmc.ncbi.nlm.nih.gov/articles/PMC5547033/](https://pmc.ncbi.nlm.nih.gov/articles/PMC5547033/)

- Comparative Study of Water Supply Indicators for a Highly, [https://www.researchgate.net/publication/376501032_Comparative_Study_of_Water_Supply_Indicators_for_a_Highly-Regulated_Urbanized_Basin/fulltext/657afc54ea5f7f0205701a31/Comparative-Study-of-Water-Supply-Indicators-for-a-Highly-Regulated-Urbanized-Basin.pdf](https://www.researchgate.net/publication/376501032_Comparative_Study_of_Water_Supply_Indicators_for_a_Highly-Regulated_Urbanized_Basin/fulltext/657afc54ea5f7f0205701a31/Comparative-Study-of-Water-Supply-Indicators-for-a-Highly-Regulated-Urbanized-Basin.pdf)

- Falkenmark Water Stress Indicator Explained | PDF - Scribd, [https://www.scribd.com/document/481039441/TSKBThemeLook-WaterIstheNextDiamond2pager](https://www.scribd.com/document/481039441/TSKBThemeLook-WaterIstheNextDiamond2pager)

- What Is Water Stress? Causes, Measurement, and Data - Continuuiti, [https://continuuiti.com/blog/water-stress/](https://continuuiti.com/blog/water-stress/)

- Theorizing Transboundary Waters in International Relations, [https://dokumen.pub/theorizing-transboundary-waters-in-international-relations-springer-water-3031433750-9783031433757.html](https://dokumen.pub/theorizing-transboundary-waters-in-international-relations-springer-water-3031433750-9783031433757.html)

- (PDF) Geopolitical Tensions and Resource Wars: Navigating Global, [https://www.researchgate.net/publication/394254699_Geopolitical_Tensions_and_Resource_Wars_Navigating_Global_Conflicts_in_the_21st_Century](https://www.researchgate.net/publication/394254699_Geopolitical_Tensions_and_Resource_Wars_Navigating_Global_Conflicts_in_the_21st_Century)

- Water politics - Wikipedia.pdf - Scribd, [https://www.scribd.com/document/1101583222/Water-politics-Wikipedia-pdf](https://www.scribd.com/document/1101583222/Water-politics-Wikipedia-pdf)

- A global comparative analysis of river basins under climate change, [https://researchportal.murdoch.edu.au/view/pdfCoverPage?instCode=61MUN_INST&filePid=13136950830007891&download=true](https://researchportal.murdoch.edu.au/view/pdfCoverPage?instCode=61MUN_INST&filePid=13136950830007891&download=true)

- EMERGING CHALLENGES TO INDUS WATERS TREATY, [https://irs.org.pk/f310.pdf](https://irs.org.pk/f310.pdf)

- From Water 'Wars' to Water 'Riots': Lessons from Transboundary, [https://www.files.ethz.ch/isn/16829/Water_Wars_Riots.pdf](https://www.files.ethz.ch/isn/16829/Water_Wars_Riots.pdf)

- International conflict and cooperation over freshwater resources, [https://www.researchgate.net/publication/339319770_International_conflict_and_cooperation_over_freshwater_resources](https://www.researchgate.net/publication/339319770_International_conflict_and_cooperation_over_freshwater_resources)

- Renewable energy and geopolitics: A review - NUPI, [https://www.nupi.no/content/pdf_preview/21629/file/2020-Renewableenergyandgeopolitics,areview.pdf](https://www.nupi.no/content/pdf_preview/21629/file/2020-Renewableenergyandgeopolitics,areview.pdf)

- Renewable Energy Maintains Price Advantage Over Fossil Fuels, [https://cop30.br/en/news-about-cop30/renewable-energy-maintains-price-advantage-over-fossil-fuels-irena-report-confirms](https://cop30.br/en/news-about-cop30/renewable-energy-maintains-price-advantage-over-fossil-fuels-irena-report-confirms)

- Renewable power generation costs in 2025 - IRENA, [https://www.irena.org/Publications/2026/Jul/Renewable-Power-Generation-Costs-in-2025](https://www.irena.org/Publications/2026/Jul/Renewable-Power-Generation-Costs-in-2025)

- Renewable Energy and Jobs: Annual Review 2025, [https://www.ilo.org/publications/renewable-energy-and-jobs-annual-review-2025](https://www.ilo.org/publications/renewable-energy-and-jobs-annual-review-2025)

- Renewable energy and jobs: Annual review 2023 - IRENA, [https://www.irena.org/Digital-Report/Renewable-energy-and-jobs-Annual-review-2023](https://www.irena.org/Digital-Report/Renewable-energy-and-jobs-Annual-review-2023)

- Oil wealth and authoritarianism: Algeria in the Arab Spring - Dialnet, [https://dialnet.unirioja.es/descarga/articulo/5407003.pdf](https://dialnet.unirioja.es/descarga/articulo/5407003.pdf)

- Sharing Resource Wealth and Addressing Fragility - ResearchGate, [https://www.researchgate.net/publication/357944466_Sharing_Resource_Wealth_and_Addressing_Fragility](https://www.researchgate.net/publication/357944466_Sharing_Resource_Wealth_and_Addressing_Fragility)

- Cursed by Resources or Institutions? | Request PDF - ResearchGate, [https://www.researchgate.net/publication/227723294_Cursed_by_Resources_or_Institutions](https://www.researchgate.net/publication/227723294_Cursed_by_Resources_or_Institutions)

- CHAPTER 14 Terms of Trade and Growth of Resource Economies, [https://www.elibrary.imf.org/display/book/9781616351458/ch014.xml](https://www.elibrary.imf.org/display/book/9781616351458/ch014.xml)

- 05 - BJPE, [https://periodicos.fgv.br/bjpe/article/download/98980/91305/232595](https://periodicos.fgv.br/bjpe/article/download/98980/91305/232595)

- Dealing with Dutch Disease - Open Knowledge Repository, [https://openknowledge.worldbank.org/bitstreams/d8c90288-abd8-5876-999c-1e09ff1a281a/download](https://openknowledge.worldbank.org/bitstreams/d8c90288-abd8-5876-999c-1e09ff1a281a/download)

- (PDF) The Political Economy of the Resource Curse - ResearchGate, [https://www.researchgate.net/publication/235737580_The_Political_Economy_of_the_Resource_Curse](https://www.researchgate.net/publication/235737580_The_Political_Economy_of_the_Resource_Curse)

- WPS8183 - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/360391504722434946/pdf/WPS8183.pdf](https://documents1.worldbank.org/curated/en/360391504722434946/pdf/WPS8183.pdf)

- Natural Resource Endowments, Governance, and the Domestic, [https://www.researchgate.net/publication/228281105_Natural_Resource_Endowments_Governance_and_the_Domestic_Revenueeffort_Evidence_From_a_Panel_of_Countries](https://www.researchgate.net/publication/228281105_Natural_Resource_Endowments_Governance_and_the_Domestic_Revenueeffort_Evidence_From_a_Panel_of_Countries)

- Resource Blessing, Revenue Curse? Domestic Revenue Effort in, [https://www.elibrary.imf.org/view/journals/001/2014/005/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/001/2014/005/article-A001-en.xml)

- Domestic revenue displacement in resource-rich countries, [https://ideas.repec.org/a/eee/jrpoli/v66y2020ics0301420719309079.html](https://ideas.repec.org/a/eee/jrpoli/v66y2020ics0301420719309079.html)

- CESifo Working Paper No. 12973 - ifo Institut, [https://www.ifo.de/DocDL/cesifo1_wp12973.pdf](https://www.ifo.de/DocDL/cesifo1_wp12973.pdf)

- REVISITING THE OIL CURSE: ARE OIL RICH NATIONS REALLY, [https://mpra.ub.uni-muenchen.de/10109/1/MPRA_paper_10109.pdf](https://mpra.ub.uni-muenchen.de/10109/1/MPRA_paper_10109.pdf)

- Research — Michael L. Ross, [https://www.michaelross.info/research](https://www.michaelross.info/research)

- Tackling the Resource Curse - International IDEA, [https://www.idea.int/sites/default/files/publications/tackling-the-resource-curse.pdf](https://www.idea.int/sites/default/files/publications/tackling-the-resource-curse.pdf)

- Oil and Democracy: Endogenous Natural Resources and the, [https://www.cambridge.org/core/journals/international-organization/article/oil-and-democracy-endogenous-natural-resources-and-the-political-resource-curse/1770E911751F65F42C8BE1BAF7BFC491](https://www.cambridge.org/core/journals/international-organization/article/oil-and-democracy-endogenous-natural-resources-and-the-political-resource-curse/1770E911751F65F42C8BE1BAF7BFC491)

- Military Expenditure: Threats, Aid and Arms Races, [https://documents1.worldbank.org/curated/en/162611468739486410/pdf/multi0page.pdf](https://documents1.worldbank.org/curated/en/162611468739486410/pdf/multi0page.pdf)

- Sharing Resource Wealth Inclusively Within and Across Generations, [https://www.elibrary.imf.org/downloadpdf/view/journals/001/2021/097/article-A001-en.pdf](https://www.elibrary.imf.org/downloadpdf/view/journals/001/2021/097/article-A001-en.pdf)

- SOVEREIGN WEALTH FUNDS IN RESOURCE ECONOMIES, [https://dokumen.pub/download/sovereign-wealth-funds-in-resource-economies-institutional-and-fiscal-foundations-9780231544993.html](https://dokumen.pub/download/sovereign-wealth-funds-in-resource-economies-institutional-and-fiscal-foundations-9780231544993.html)

- Limites Teóricos da Teoria dos Complexos Regionais de Segurança, [https://www.aacademica.org/000-036/232.pdf](https://www.aacademica.org/000-036/232.pdf)

- The Yemen security complex in the Middle East, [https://internationalrelations-publishing.org/articles/5-31](https://internationalrelations-publishing.org/articles/5-31)

- Analysis of Regional Security in the Persian Gulf and the ... - Theses, [https://theses.cz/id/4xwxq8/D.K._Bachelor_Thesis_Analysis_of_Regional_Security_Importdocx?lang=sk;stahnout=1;dk=QShW_Xcs](https://theses.cz/id/4xwxq8/D.K._Bachelor_Thesis_Analysis_of_Regional_Security_Importdocx?lang=sk;stahnout%3D1;dk%3DQShW_Xcs)

- Mapping the Globe (Chapter 11) - The Big Picture as an Approach to, [https://www.cambridge.org/core/books/big-picture-as-an-approach-to-the-study-of-international-relations/mapping-the-globe/6C09991F86455F743C756A7064353166](https://www.cambridge.org/core/books/big-picture-as-an-approach-to-the-study-of-international-relations/mapping-the-globe/6C09991F86455F743C756A7064353166)

- Composite Index of National Capability - Wikipedia, [https://en.wikipedia.org/wiki/Composite_Index_of_National_Capability](https://en.wikipedia.org/wiki/Composite_Index_of_National_Capability)

- Measuring the rise and fall of countries - Oxford Academic, [https://academic.oup.com/cjip/article/19/3/237/8711324](https://academic.oup.com/cjip/article/19/3/237/8711324)

- Global Power Index: How Leaders Should Adapt | BCG, [https://www.bcg.com/publications/2026/global-power-index-how-leaders-adapt](https://www.bcg.com/publications/2026/global-power-index-how-leaders-adapt)

- Bandwagoning for Profit: Bringing the Revisionist State Back In, [https://www.almendron.com/tribuna/wp-content/uploads/2018/05/bandwagoning-for-profit-bringing-the-revisionist-state-back-in.pdf](https://www.almendron.com/tribuna/wp-content/uploads/2018/05/bandwagoning-for-profit-bringing-the-revisionist-state-back-in.pdf)

- Explain anarchy, balance of power, and security dilemma, [https://www.varsitytutors.com/learner/subjects/college-political-science/lessons/anarchy-and-security](https://www.varsitytutors.com/learner/subjects/college-political-science/lessons/anarchy-and-security)

- Structural Realism - Balancing, bandwagoning or what? - PEARL, [https://pearl.plymouth.ac.uk/cgi/viewcontent.cgi?article=1187&context=sc-research](https://pearl.plymouth.ac.uk/cgi/viewcontent.cgi?article=1187&context=sc-research)

- The defense strategies of middle powers: Competing for security, [https://www.tandfonline.com/doi/full/10.1080/01495933.2020.1718992](https://www.tandfonline.com/doi/full/10.1080/01495933.2020.1718992)

- SIPRI Military Expenditure Database, [https://www.sipri.org/databases/milex](https://www.sipri.org/databases/milex)

- Military spending as a share of GDP, 2025 - Our World in Data, [https://ourworldindata.org/grapher/military-spending-as-a-share-of-gdp-sipri](https://ourworldindata.org/grapher/military-spending-as-a-share-of-gdp-sipri)

- (PDF) Political Power in International Trade - ResearchGate, [https://www.researchgate.net/publication/409442149_Political_Power_in_International_Trade](https://www.researchgate.net/publication/409442149_Political_Power_in_International_Trade)

- MARKET AND MIGHT - DenkWerk, [https://denkwerk.online/media/1174/markt_en_macht_en.pdf](https://denkwerk.online/media/1174/markt_en_macht_en.pdf)

- Global structures of digital dependence and the rise of technopoles, [https://www.tandfonline.com/doi/full/10.1080/13563467.2025.2497766](https://www.tandfonline.com/doi/full/10.1080/13563467.2025.2497766)

- St. Antony's International Review - University of Oxford, [https://stair.shox.bodleian.ox.ac.uk/STAIR/issue/download/53/11](https://stair.shox.bodleian.ox.ac.uk/STAIR/issue/download/53/11)

- Navigating Interrole Conflicts and Maneuvering Sovereignty in the, [https://academic.oup.com/fpa/article/22/3/orag012/8675019](https://academic.oup.com/fpa/article/22/3/orag012/8675019)

- International Monetary Fund (IMF) - Thomas Stubbs, [https://tstubbs.net/files/publications/C8KN5BKT.pdf](https://tstubbs.net/files/publications/C8KN5BKT.pdf)

- US Monetary Policy and the Global Financial Cycle - NBER, [https://www.nber.org/system/files/working_papers/w21722/revisions/w21722.rev1.pdf](https://www.nber.org/system/files/working_papers/w21722/revisions/w21722.rev1.pdf)

- (PDF) Adversary's Influence on Alliance Security Dilemma: A Case, [https://www.researchgate.net/publication/368789015_Adversary's_Influence_on_Alliance_Security_Dilemma_A_Case_Study_of_PRC_vis-a-vis_the_ROC-US_Informal_Alliance](https://www.researchgate.net/publication/368789015_Adversary's_Influence_on_Alliance_Security_Dilemma_A_Case_Study_of_PRC_vis-a-vis_the_ROC-US_Informal_Alliance)

- What Do We Mean By 'Balance of Power'?, [https://bootcampmilitaryfitnessinstitute.com/2023/07/27/what-do-we-mean-by-balance-of-power/](https://bootcampmilitaryfitnessinstitute.com/2023/07/27/what-do-we-mean-by-balance-of-power/)

- The Core-Periphery Model | PDF | Economies Of Scale - Scribd, [https://www.scribd.com/document/514374994/The-Core-Periphery-Model](https://www.scribd.com/document/514374994/The-Core-Periphery-Model)

- Core–periphery structure - Wikipedia, [https://en.wikipedia.org/wiki/Core%E2%80%93periphery_structure](https://en.wikipedia.org/wiki/Core%E2%80%93periphery_structure)

- What Geopolitical Returns Does ODA Bring?, [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/31e6ab23-80c8-401a-b651-b013d7960a82-KWP_2305.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/31e6ab23-80c8-401a-b651-b013d7960a82-KWP_2305.pdf)

- Evidence-Based Analysis for Mobilizing Domestic Revenue, [https://www.elibrary.imf.org/downloadpdf/view/journals/087/2025/007/087.2025.issue-007-en.pdf](https://www.elibrary.imf.org/downloadpdf/view/journals/087/2025/007/087.2025.issue-007-en.pdf)

- Domestic Revenue Mobilization in Low Income Countries, [https://www.cgdev.org/sites/default/files/Gupta-DRM-in-LICS.pdf](https://www.cgdev.org/sites/default/files/Gupta-DRM-in-LICS.pdf)

- Inside Insurgencies: Politics and Violence in an Age of Civil War, [https://stathiskalyvas.com/wp-content/uploads/2016/01/tarrow.pdf](https://stathiskalyvas.com/wp-content/uploads/2016/01/tarrow.pdf)

- The Geography of Insurgent Organization and its Consequences for, [https://www.files.ethz.ch/isn/123388/2008_03_The_Geography_of_Insurgent_Organization.pdf](https://www.files.ethz.ch/isn/123388/2008_03_The_Geography_of_Insurgent_Organization.pdf)

- Ethnicity, Insurgency, and Civil War | American Political Science, [https://www.cambridge.org/core/journals/american-political-science-review/article/ethnicity-insurgency-and-civil-war/B1D5D0E7C782483C5D7E102A61AD6605](https://www.cambridge.org/core/journals/american-political-science-review/article/ethnicity-insurgency-and-civil-war/B1D5D0E7C782483C5D7E102A61AD6605)

- State Failure Revisited I: Globalization of Security and, [https://d-nb.info/1299605656/34](https://d-nb.info/1299605656/34)

- Refugees and the Spread of Civil War | International Organization, [https://www.cambridge.org/core/journals/international-organization/article/refugees-and-the-spread-of-civil-war/661D0F75EBC76E48585151BEBF858436](https://www.cambridge.org/core/journals/international-organization/article/refugees-and-the-spread-of-civil-war/661D0F75EBC76E48585151BEBF858436)

- World Development Report 2011, [https://kpsrl.org/sites/kpsrl/files/publications/files/20110427_world_development_report_2011.pdf](https://kpsrl.org/sites/kpsrl/files/publications/files/20110427_world_development_report_2011.pdf)

- CIVIL WARS AND ECONOMIC GROWTH - Carecon Home Page, [http://carecon.org.uk/Chula/2002%20Murdoch%20Sandler%20DPE.pdf](http://carecon.org.uk/Chula/2002%20Murdoch%20Sandler%20DPE.pdf)

- Civil Wars and Criminality: The Spillover of Violence, [https://ijcst.journals.yorku.ca/index.php/ijcst/article/download/35191/31917/37687](https://ijcst.journals.yorku.ca/index.php/ijcst/article/download/35191/31917/37687)

- Dangerous Europe Vs. Tolerant Asia: The Puzzling Survival Patterns, [https://www.inss.re.kr/common/download.do?atchFileId=F20240826154732603&fileSn=3](https://www.inss.re.kr/common/download.do?atchFileId=F20240826154732603&fileSn=3)

- Buffer zones and international rivalry: internal and external, [https://academic.oup.com/ia/article-pdf/99/2/645/49424170/iiad028.pdf](https://academic.oup.com/ia/article-pdf/99/2/645/49424170/iiad028.pdf)

- A Comparative Study of the Role of Buffer Geopolitical Location in, [https://www.ensani.ir/fa/article/download/644840](https://www.ensani.ir/fa/article/download/644840)

- State Death in the International System | Request PDF - ResearchGate, [https://www.researchgate.net/publication/4854191_State_Death_in_the_International_System](https://www.researchgate.net/publication/4854191_State_Death_in_the_International_System)

- Small States in Great Power Politics, [https://cejiss.org/images/issue_articles/2019-volume-13-issue-1-0/06-efremova.pdf](https://cejiss.org/images/issue_articles/2019-volume-13-issue-1-0/06-efremova.pdf)

- Buffer State Status and State Death | Download Table - ResearchGate, [https://www.researchgate.net/figure/Buffer-State-Status-and-State-Death_tbl2_254352922](https://www.researchgate.net/figure/Buffer-State-Status-and-State-Death_tbl2_254352922)

- Discussion Paper - Deutsche Bundesbank, [https://www.bundesbank.de/resource/blob/966092/41e32ce6e64e1026a71077ec9b13ca1f/472B63F073F071307366337C94F8C870/2026-03-23-dkp-10-data.pdf](https://www.bundesbank.de/resource/blob/966092/41e32ce6e64e1026a71077ec9b13ca1f/472B63F073F071307366337C94F8C870/2026-03-23-dkp-10-data.pdf)

- ECONOMIC DETERMINANTS OF REGIONAL INTEGRATION IN, [https://www.iises.net/international-journal-of-business-management/publication-detail-164?download=3](https://www.iises.net/international-journal-of-business-management/publication-detail-164?download=3)

- The economic integration: concept and end of process, [https://store.ectap.ro/articole/784.pdf](https://store.ectap.ro/articole/784.pdf)

- THE THEORY OF ECONOMIC INTEGRATION, [https://api.pageplace.de/preview/DT0400.9781136646317_A23860489/preview-9781136646317_A23860489.pdf](https://api.pageplace.de/preview/DT0400.9781136646317_A23860489/preview-9781136646317_A23860489.pdf)

- Balassa 1991 - Economic Integration in International Economics, [https://www.studocu.vn/vn/document/truong-cao-dang-kinh-te-doi-ngoai/kinh-doanh-xuat-nhap-khau/balassa-1991-kinh-te-quoc-tess/81988234](https://www.studocu.vn/vn/document/truong-cao-dang-kinh-te-doi-ngoai/kinh-doanh-xuat-nhap-khau/balassa-1991-kinh-te-quoc-tess/81988234)

- The Gravity Equation and Gains from Trade - Daniel Yi Xu, [https://www.danielyixu.com/teaching/trade/gravity.pdf](https://www.danielyixu.com/teaching/trade/gravity.pdf)

- Gravity Estimation: Best Practices and Useful Approaches, [https://www.usitc.gov/sites/default/files/publications/332/working_papers/herman_2023_gravity_estimation.pdf](https://www.usitc.gov/sites/default/files/publications/332/working_papers/herman_2023_gravity_estimation.pdf)

- An Advanced Guide to Trade Policy Analysis: The Structural Gravity, [https://www.wto.org/english/res_e/booksp_e/advancedwtounctad2016_e.pdf](https://www.wto.org/english/res_e/booksp_e/advancedwtounctad2016_e.pdf)

- Gravity Equations: Workhorse,Toolkit, and Cookbook - UBC Blogs, [https://blogs.ubc.ca/khead/files/2016/07/headmayer_revised.pdf](https://blogs.ubc.ca/khead/files/2016/07/headmayer_revised.pdf)

- The economic consequences of geopolitical fragmentation - arXiv, [https://arxiv.org/html/2404.03508v1](https://arxiv.org/html/2404.03508v1)

- Estimating Trade Policy Effects with Structural Gravity, [https://www.wto.org/english/res_e/reser_e/ersd201610_e.pdf](https://www.wto.org/english/res_e/reser_e/ersd201610_e.pdf)

- discriminatory trade policies within structural gravity models, [https://d-nb.info/1240309694/34](https://d-nb.info/1240309694/34)

- SAFTA and AFTA: A comparative welfare analysis of two regional, [https://www.econstor.eu/bitstream/10419/194930/1/1038680093.pdf](https://www.econstor.eu/bitstream/10419/194930/1/1038680093.pdf)

- Do Free Trade Agreements Actually Increase Members' International, [https://www.researchgate.net/publication/314911961_Do_Free_Trade_Agreements_Actually_Increase_Members'_International_Trade](https://www.researchgate.net/publication/314911961_Do_Free_Trade_Agreements_Actually_Increase_Members'_International_Trade)

- Reduced "Border Effects", FTAs and International Trade, [https://www.riksbank.se/globalassets/media/rapporter/working-papers/2018/no.-356-reduced-border-effects-ftas-and-international-trade.pdf](https://www.riksbank.se/globalassets/media/rapporter/working-papers/2018/no.-356-reduced-border-effects-ftas-and-international-trade.pdf)

- Economic integration works - Kommerskollegium, [https://www.kommerskollegium.se/globalassets/publikationer/rapporter/2019/publ-economic-integration-works.pdf](https://www.kommerskollegium.se/globalassets/publikationer/rapporter/2019/publ-economic-integration-works.pdf)

- Handbook of Deep Trade Agreements - Invest India, [https://static.investindia.gov.in/s3fs-public/2020-07/Handbook%20of%20DTAs.pdf](https://static.investindia.gov.in/s3fs-public/2020-07/Handbook%20of%20DTAs.pdf)

- Dissecting the Trade Effects of Europe's Economic Integration, [https://www.e-jei.org/upload/JEI_32_1_193_243_2013600126.pdf](https://www.e-jei.org/upload/JEI_32_1_193_243_2013600126.pdf)

- The Design of International Trade Agreements: Introducing a New, [https://www.designoftradeagreements.org/media/filer_public/7f/5e/7f5eed37-12b2-4f2c-aece-19b4fdd4a2f1/the_design_of_international_trade_agreements_-_introducing_a_new_dataset.pdf](https://www.designoftradeagreements.org/media/filer_public/7f/5e/7f5eed37-12b2-4f2c-aece-19b4fdd4a2f1/the_design_of_international_trade_agreements_-_introducing_a_new_dataset.pdf)

- Revisiting the impact of trade facilitation measures in Africa, [https://www.wto.org/english/forums_e/public_forum25_e/papers_e/Zaki.pdf](https://www.wto.org/english/forums_e/public_forum25_e/papers_e/Zaki.pdf)

- Trade War - Free, [http://digamoo.free.fr/tradewarcepr19.pdf](http://digamoo.free.fr/tradewarcepr19.pdf)

- Trade Liberalization and Growth: New Evidence, [https://documents1.worldbank.org/curated/en/660841468162283031/pdf/775730JRN020080alization0and0Growth.pdf](https://documents1.worldbank.org/curated/en/660841468162283031/pdf/775730JRN020080alization0and0Growth.pdf)

- World Trade Summary | WITS Data, [https://wits.worldbank.org/countryprofile/en/country/wld/year/ltst/summary](https://wits.worldbank.org/countryprofile/en/country/wld/year/ltst/summary)

- (PDF) Tariffs and Non-Tariff Measures: Substitutes or Complements, [https://www.researchgate.net/publication/270648303_Tariffs_and_Non-Tariff_Measures_Substitutes_or_Complements_A_Cross_Country_Analysis](https://www.researchgate.net/publication/270648303_Tariffs_and_Non-Tariff_Measures_Substitutes_or_Complements_A_Cross_Country_Analysis)

- Notes on Detecting The Effects of Non Tariff Measures, [https://www.e-jei.org/upload/H692TKG182Q71802.pdf](https://www.e-jei.org/upload/H692TKG182Q71802.pdf)

- Policy Uncertainty, Trade and Welfare: Theory and Evidence ... - AWS, [http://ungated-research.s3.amazonaws.com/pdf/3746-AER-2017-9-Policy_Uncertainty,_Trade,_and_Welfare__Theory_and_Evidence_for_China_and_the_United_States.pdf](http://ungated-research.s3.amazonaws.com/pdf/3746-AER-2017-9-Policy_Uncertainty,_Trade,_and_Welfare__Theory_and_Evidence_for_China_and_the_United_States.pdf)

- NBER WORKING PAPER SERIES THE RETURN TO, [https://www.nber.org/system/files/working_papers/w25638/revisions/w25638.rev0.pdf](https://www.nber.org/system/files/working_papers/w25638/revisions/w25638.rev0.pdf)

- The Return to Protectionism - Patrick Kennedy, [https://patrick-kennedy.github.io/files/RTP_FGKK_QJE_2020.pdf](https://patrick-kennedy.github.io/files/RTP_FGKK_QJE_2020.pdf)

- (PDF) From Protection to Retaliation: The Welfare Cost of Trade Wars, [https://www.researchgate.net/publication/386019746_From_Protection_to_Retaliation_The_Welfare_Cost_of_Trade_Wars](https://www.researchgate.net/publication/386019746_From_Protection_to_Retaliation_The_Welfare_Cost_of_Trade_Wars)

- An Empirical Analysis of the Economic Effects of Sanctions, [https://lup.lub.lu.se/student-papers/record/9133301/file/9133304.pdf](https://lup.lub.lu.se/student-papers/record/9133301/file/9133304.pdf)

- The Impact of Sanctions on International Trade during 1995-2020, [https://dspace.cuni.cz/bitstream/handle/20.500.11956/181886/130356510.pdf?sequence=1](https://dspace.cuni.cz/bitstream/handle/20.500.11956/181886/130356510.pdf?sequence=1)

- The Impact of UN and US Economic Sanctions on GDP Growth, [https://www.econstor.eu/bitstream/10419/121131/1/N_138.pdf](https://www.econstor.eu/bitstream/10419/121131/1/N_138.pdf)

- The impact of sanctions on a nation's GDP growth. - DiVA, [https://lnu.diva-portal.org/smash/get/diva2:1693119/FULLTEXT01.pdf](https://lnu.diva-portal.org/smash/get/diva2:1693119/FULLTEXT01.pdf)

- The impact of UN and US economic sanctions on GDP growth, [https://ideas.repec.org/a/eee/poleco/v40y2015ipap110-125.html](https://ideas.repec.org/a/eee/poleco/v40y2015ipap110-125.html)

- The Economic Effects of International Sanctions: An Event Study, [https://www.uni-trier.de/fileadmin/fb4/prof/VWL/EWF/Research_Papers/2021-03.pdf](https://www.uni-trier.de/fileadmin/fb4/prof/VWL/EWF/Research_Papers/2021-03.pdf)

- The Economic Impact of Trade Sanctions, [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/0827bfcf-9dfe-4f92-9aa3-23bda2aff0e9-KWP2295_Dependencies_and_Their_Weaponization_.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/0827bfcf-9dfe-4f92-9aa3-23bda2aff0e9-KWP2295_Dependencies_and_Their_Weaponization_.pdf)

- Effectiveness Of Economic Sanctions: Empirical Research Revisited, [https://www.researchgate.net/publication/297746953_Effectiveness_Of_Economic_Sanctions_Empirical_Research_Revisited](https://www.researchgate.net/publication/297746953_Effectiveness_Of_Economic_Sanctions_Empirical_Research_Revisited)

- Understanding economic sanctions, [https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/246a00c5-61d1-4619-a4ec-8425bc03a36e-Understanding_economic_sanctions_Interdisciplinary_perspectives_on_theory_and_evidence.pdf](https://www.kielinstitut.de/fileadmin/Dateiverwaltung/IfW-Publications/fis-import/246a00c5-61d1-4619-a4ec-8425bc03a36e-Understanding_economic_sanctions_Interdisciplinary_perspectives_on_theory_and_evidence.pdf)

- Empirical insights from a cross-national analysis, [https://rujec.org/article/145396/](https://rujec.org/article/145396/)

- IMF Austerity Since the Global Financial Crisis - Boston University, [https://www.bu.edu/gdp/files/2020/11/IMF-Austerity-Since-the-Global-Financial-Crisis-WP.pdf](https://www.bu.edu/gdp/files/2020/11/IMF-Austerity-Since-the-Global-Financial-Crisis-WP.pdf)

- IMF and economic growth: The effects of programs, loans, and, [https://ideas.repec.org/r/eee/wdevel/v34y2006i5p769-788.html](https://ideas.repec.org/r/eee/wdevel/v34y2006i5p769-788.html)

- Can IMF program design resurrect investor sentiment? An empirical, [https://www.cambridge.org/core/journals/business-and-politics/article/can-imf-program-design-resurrect-investor-sentiment-an-empirical-investigation/7C21DFD9415B6FCA7FAAFA63A435231A](https://www.cambridge.org/core/journals/business-and-politics/article/can-imf-program-design-resurrect-investor-sentiment-an-empirical-investigation/7C21DFD9415B6FCA7FAAFA63A435231A)

- Do IMF and World Bank Programs Induce Government Crises? An, [https://www.researchgate.net/publication/5160536_Do_IMF_and_World_Bank_Programs_Induce_Government_Crises_An_Empirical_Analysis](https://www.researchgate.net/publication/5160536_Do_IMF_and_World_Bank_Programs_Induce_Government_Crises_An_Empirical_Analysis)

- How to evaluate the effects of IMF conditionality, [https://d-nb.info/1176606794/34](https://d-nb.info/1176606794/34)

- How IMF Conditionalities Contribute to Political Destabilization, [https://www.tandfonline.com/doi/full/10.1080/1540496X.2025.2595066](https://www.tandfonline.com/doi/full/10.1080/1540496X.2025.2595066)

- Voters and the IMF: Experimental Evidence From European Crisis, [https://pmc.ncbi.nlm.nih.gov/articles/PMC11300164/](https://pmc.ncbi.nlm.nih.gov/articles/PMC11300164/)

- Government Responses to IMF Conditionality - Anna M. Meyerrose, [https://annameyerrose.com/wp-content/uploads/2024/03/clarkmeyerrose_wp.pdf](https://annameyerrose.com/wp-content/uploads/2024/03/clarkmeyerrose_wp.pdf)

- Deterrent and Compellent Alliances and Their Relationship with, [https://cdn.vanderbilt.edu/vu-my/wp-content/uploads/sites/510/2012/04/14095758/jop11.pdf](https://cdn.vanderbilt.edu/vu-my/wp-content/uploads/sites/510/2012/04/14095758/jop11.pdf)

- Allying For Peace: Treaty Obligations and Conflict Between Allies, [https://aquila.usm.edu/cgi/viewcontent.cgi?article=2888&context=fac_pubs](https://aquila.usm.edu/cgi/viewcontent.cgi?article=2888&context=fac_pubs)

- A NORMATIVE MODEL OF ALLIANCE MANAGEMENT A thesis, [https://research.manchester.ac.uk/files/348251742/FULL_TEXT.PDF](https://research.manchester.ac.uk/files/348251742/FULL_TEXT.PDF)

- (PDF) Alliance Treaty Obligations and Provisions, 1815-1944, [https://www.researchgate.net/publication/248938450_Alliance_Treaty_Obligations_and_Provisions_1815-1944](https://www.researchgate.net/publication/248938450_Alliance_Treaty_Obligations_and_Provisions_1815-1944)

- Military Alliances and Public Support for War - Oxford Academic, [https://academic.oup.com/isq/article/65/3/811/6149929](https://academic.oup.com/isq/article/65/3/811/6149929)

- How Democratic Alliances Solve the Power Parity Problem, [https://www.cambridge.org/core/journals/british-journal-of-political-science/article/how-democratic-alliances-solve-the-power-parity-problem/5F45A29A56880A6FA4FA5AFFE565FA5D](https://www.cambridge.org/core/journals/british-journal-of-political-science/article/how-democratic-alliances-solve-the-power-parity-problem/5F45A29A56880A6FA4FA5AFFE565FA5D)

- ALLIANCE CREDIBILITY AND NUCLEAR PROLIFERATION, [https://repository.digital.georgetown.edu/downloads/11c5e622-d4d7-436a-b1da-99714f365315](https://repository.digital.georgetown.edu/downloads/11c5e622-d4d7-436a-b1da-99714f365315)

- O'Rourke's Covert Regime Change Analysis | PDF - Scribd, [https://www.scribd.com/document/917405389/Covert-Regime-Change-Americas-Secret-Col](https://www.scribd.com/document/917405389/Covert-Regime-Change-Americas-Secret-Col)

- Covert Regime Change - Centre for Counter Hegemonic Studies -, [https://counter-hegemonic-studies.site/wp-content/uploads/2023/08/Cornell-Studies-in-Security-Affairs-Lindsey-A.-ORourke-Covert-Regime-Change_-Americas-Secret-Cold-War-2018-Cornell-University-Press.pdf](https://counter-hegemonic-studies.site/wp-content/uploads/2023/08/Cornell-Studies-in-Security-Affairs-Lindsey-A.-ORourke-Covert-Regime-Change_-Americas-Secret-Cold-War-2018-Cornell-University-Press.pdf)

- The Subversive Trilemma: Why Cyber Operations Fall Short of, [https://direct.mit.edu/isec/article/46/2/51/107693/The-Subversive-Trilemma-Why-Cyber-Operations-Fall](https://direct.mit.edu/isec/article/46/2/51/107693/The-Subversive-Trilemma-Why-Cyber-Operations-Fall)

- Harknett on Valeriano and Jensen and Maness, 'Cyber Strategy, [https://networks.h-net.org/node/28443/reviews/2675271/harknett-valeriano-and-jensen-and-maness-cyber-strategy-evolving](https://networks.h-net.org/node/28443/reviews/2675271/harknett-valeriano-and-jensen-and-maness-cyber-strategy-evolving)

- Great Power Cyberpolitics and Global Cyberhegemony, [https://www.cambridge.org/core/journals/perspectives-on-politics/article/great-power-cyberpolitics-and-global-cyberhegemony/F418036C85E656BAA5B54BC38ED09430](https://www.cambridge.org/core/journals/perspectives-on-politics/article/great-power-cyberpolitics-and-global-cyberhegemony/F418036C85E656BAA5B54BC38ED09430)

- Like Me, Buy Me: The Effect of Soft Power on Exports - ResearchGate, [https://www.researchgate.net/publication/301623169_Like_Me_Buy_Me_The_Effect_of_Soft_Power_on_Exports](https://www.researchgate.net/publication/301623169_Like_Me_Buy_Me_The_Effect_of_Soft_Power_on_Exports)

- foreign direct investment and soft power: how us leadership, [https://repository.digital.georgetown.edu/downloads/55b83c3e-e0bb-41db-aa71-40f816e56744](https://repository.digital.georgetown.edu/downloads/55b83c3e-e0bb-41db-aa71-40f816e56744)

- Like Me, Buy Me the Effect of Soft Power on Exports - Scribd, [https://www.scribd.com/document/1070629775/Like-Me-Buy-Me-the-Effect-of-Soft-Power-on-Exports](https://www.scribd.com/document/1070629775/Like-Me-Buy-Me-the-Effect-of-Soft-Power-on-Exports)

- How donor countries benefit from foreign aid - EconStor, [https://www.econstor.eu/bitstream/10419/319886/1/1928965644.pdf](https://www.econstor.eu/bitstream/10419/319886/1/1928965644.pdf)

- World Integrated Trade Solution (WITS) | Data on ... - World Bank, [https://wits.worldbank.org/](https://wits.worldbank.org/)

- Germany Trade Summary | WITS Data, [https://wits.worldbank.org/CountryProfile/en/Country/DEU/Year/LTST/Summary](https://wits.worldbank.org/CountryProfile/en/Country/DEU/Year/LTST/Summary)

- China Trade Summary | WITS Data, [https://wits.worldbank.org/CountryProfile/en/Country/CHN/Year/LTST/Summary](https://wits.worldbank.org/CountryProfile/en/Country/CHN/Year/LTST/Summary)

- Brazil Trade | WITS, [https://wits.worldbank.org/countrysnapshot/en/bra/textview](https://wits.worldbank.org/countrysnapshot/en/bra/textview)

- Vietnam Trade Summary | WITS Data, [https://wits.worldbank.org/CountryProfile/en/Country/VNM/Year/LTST/Summary](https://wits.worldbank.org/CountryProfile/en/Country/VNM/Year/LTST/Summary)

- South Africa Trade Summary | WITS Data, [https://wits.worldbank.org/CountryProfile/en/Country/ZAF/Year/LTST/Summary](https://wits.worldbank.org/CountryProfile/en/Country/ZAF/Year/LTST/Summary)

- How Big (Small?) Are Fiscal Multipliers? | Request PDF, [https://www.researchgate.net/publication/344549961_How_Big_Small_Are_Fiscal_Multipliers](https://www.researchgate.net/publication/344549961_How_Big_Small_Are_Fiscal_Multipliers)

- World Bank Document, [https://openknowledge.worldbank.org/bitstreams/8e536d05-ab13-537c-8481-561fed190260/download](https://openknowledge.worldbank.org/bitstreams/8e536d05-ab13-537c-8481-561fed190260/download)

- Revenue Statistics 2025 - OECD, [https://www.oecd.org/en/publications/revenue-statistics-2025_3a264267-en.html](https://www.oecd.org/en/publications/revenue-statistics-2025_3a264267-en.html)

- Tax Capacity and Growth: Is there a Tipping Point?, [https://www.imf.org/external/pubs/ft/wp/2016/wp16234.pdf](https://www.imf.org/external/pubs/ft/wp/2016/wp16234.pdf)

- State-Dependent Exchange Rate Pass-Through, [https://www.imf.org/-/media/files/publications/wp/2023/english/wpiea2023086-print-pdf.pdf](https://www.imf.org/-/media/files/publications/wp/2023/english/wpiea2023086-print-pdf.pdf)

- (PDF) Inflation and Exchange Rate Pass-Through - ResearchGate, [https://www.researchgate.net/publication/339889870_Inflation_and_Exchange_Rate_Pass-Through](https://www.researchgate.net/publication/339889870_Inflation_and_Exchange_Rate_Pass-Through)

- State-Dependent Exchange Rate Pass-Through: IMF Working Paper, [https://www.studocu.vn/vn/document/truong-dai-hoc-ngoai-thuong/exchange-program/state-dependent-exchange-rate-pass-through-imf-working-paper-wp-2023/156860967](https://www.studocu.vn/vn/document/truong-dai-hoc-ngoai-thuong/exchange-program/state-dependent-exchange-rate-pass-through-imf-working-paper-wp-2023/156860967)

- State-Dependent Exchange Rate Pass-Through in - IMF E-Library, [https://www.elibrary.imf.org/view/journals/001/2023/086/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/001/2023/086/article-A001-en.xml)

- Terms-of-Trade Shocks are Not all Alike, [https://pubs.aeaweb.org/doi/10.1257/mac.20220035](https://pubs.aeaweb.org/doi/10.1257/mac.20220035)

- Terms-of-Trade Shocks are Not all Alike* in - IMF E-Library, [https://www.elibrary.imf.org/view/journals/001/2020/280/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/001/2020/280/article-A001-en.xml)

- Terms-of-Trade Shocks are Not all Alike*† - Collegio Carlo Alberto, [https://www.carloalberto.org/wp-content/uploads/2023/09/TOT_DJP_2023.pdf](https://www.carloalberto.org/wp-content/uploads/2023/09/TOT_DJP_2023.pdf)

- Commodity terms of trade uncertainty and economic activity in, [https://www.federalreserve.gov/econres/notes/feds-notes/commodity-terms-of-trade-uncertainty-and-economic-activity-in-emerging-economies-20250707.html](https://www.federalreserve.gov/econres/notes/feds-notes/commodity-terms-of-trade-uncertainty-and-economic-activity-in-emerging-economies-20250707.html)

- The Global Financial Cycle, [https://www.helenerey.eu/Content/_Documents/MirandaAgrippino_Rey_Handbook.pdf](https://www.helenerey.eu/Content/_Documents/MirandaAgrippino_Rey_Handbook.pdf)

- International Channels of Transmission of Monetary Policy and the, [https://www.imf.org/-/media/websites/imf/imported-events/external/np/res/seminars/2014/arc/pdf/_Reypdf.pdf](https://www.imf.org/-/media/websites/imf/imported-events/external/np/res/seminars/2014/arc/pdf/_Reypdf.pdf)

- The Global Financial Cycle: Quantities versus Prices, [https://www.imf.org/-/media/files/publications/wp/2024/english/wpiea2024158-print-pdf.pdf](https://www.imf.org/-/media/files/publications/wp/2024/english/wpiea2024158-print-pdf.pdf)

- Global Spillover Effects of US Uncertainty, [https://www.bde.es/f/webbde/INF/MenuHorizontal/SobreElBanco/Conferencias/2019/Global_Spillovers_Effects_of_US_Uncertainty.pdf](https://www.bde.es/f/webbde/INF/MenuHorizontal/SobreElBanco/Conferencias/2019/Global_Spillovers_Effects_of_US_Uncertainty.pdf)

- UNDERSTANDING THE SLOWDOWN IN CAPITAL FLOWS TO, [https://www.elibrary.imf.org/downloadpdf/display/book/9781498398589/ch002.pdf](https://www.elibrary.imf.org/downloadpdf/display/book/9781498398589/ch002.pdf)

- Guidance Note on the Assessment of Reserve Adequacy and, [https://www.elibrary.imf.org/view/journals/007/2016/018/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/007/2016/018/article-A001-en.xml)

- (PDF) On Crises, Contagion, and Confusion - ResearchGate, [https://www.researchgate.net/publication/222676277_On_Crises_Contagion_and_Confusion](https://www.researchgate.net/publication/222676277_On_Crises_Contagion_and_Confusion)

- On crises, contagion, and confusion - Munich Personal RePEc Archive, [https://mpra.ub.uni-muenchen.de/13709/1/MPRA_paper_13709.pdf](https://mpra.ub.uni-muenchen.de/13709/1/MPRA_paper_13709.pdf)

- (PDF) Economic Growth, Civil Wars, and Spatial Spillovers, [https://www.researchgate.net/publication/2587111_Economic_Growth_Civil_Wars_and_Spatial_Spillovers](https://www.researchgate.net/publication/2587111_Economic_Growth_Civil_Wars_and_Spatial_Spillovers)

- The Global Concessional Finance Facility: Helping Middle-income, [https://www.worldbank.org/en/results/2024/06/24/the-global-concessional-finance-facility-helping-middle-income-countries-address-global-refugee-challenges](https://www.worldbank.org/en/results/2024/06/24/the-global-concessional-finance-facility-helping-middle-income-countries-address-global-refugee-challenges)

- Refugee hosting metrics - UNHCR, [https://www.unhcr.org/refugee-statistics/insights/explainers/refugee-hosting-metrics.html](https://www.unhcr.org/refugee-statistics/insights/explainers/refugee-hosting-metrics.html)

- Responsibility Sharing and the Economic Participation of Refugees, [https://documents1.worldbank.org/curated/en/099061224082027796/pdf/P1773951043b5a0b18af418def77f7112d.pdf](https://documents1.worldbank.org/curated/en/099061224082027796/pdf/P1773951043b5a0b18af418def77f7112d.pdf)

- The Global Cost Of Refugee Inclusion in Host Countries' Health, [https://documents1.worldbank.org/curated/en/099071725113511867/pdf/P500639-f5b84d0d-0938-4eb3-86e9-d8c9e1674223.pdf](https://documents1.worldbank.org/curated/en/099071725113511867/pdf/P500639-f5b84d0d-0938-4eb3-86e9-d8c9e1674223.pdf)

- The economic case for welcoming refugees – fact sheet - UNHCR, [https://www.unhcr.org/sites/default/files/2025-03/the-economic-case-for-welcoming-refugees-fact-sheet.pdf](https://www.unhcr.org/sites/default/files/2025-03/the-economic-case-for-welcoming-refugees-fact-sheet.pdf)

- Spillovers from Migration and Refugee Policies in - IMF E-Library, [https://www.elibrary.imf.org/display/book/9798400289583/CH003.xml](https://www.elibrary.imf.org/display/book/9798400289583/CH003.xml)

- Reserve management and FX intervention - the BIS, [https://www.bis.org/publications/paper-104-reserve-management-and-fx-intervention.pdf](https://www.bis.org/publications/paper-104-reserve-management-and-fx-intervention.pdf)

- Cost of Holding Foreign Exchange Reserves in India, [http://www.isid.ac.in/~acegd/acegd2026/papers/VidushiBalakrishnan.pdf](http://www.isid.ac.in/~acegd/acegd2026/papers/VidushiBalakrishnan.pdf)

- RBI Bulletin - Reserve Bank of India, [https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=20941](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=20941)

- Assessing Reserve Adequacy; IMF Policy Papers; February 14, 2011, [https://www.imf.org/external/np/pp/eng/2011/021411b.pdf](https://www.imf.org/external/np/pp/eng/2011/021411b.pdf)

- Assessing Reserve Adequacy in - IMF E-Library, [https://www.elibrary.imf.org/view/journals/007/2011/008/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/007/2011/008/article-A001-en.xml)

- Mapped: Natural Resource Income as a Share of GDP, [https://www.visualcapitalist.com/mapped-natural-resource-income-as-a-share-of-gdp/](https://www.visualcapitalist.com/mapped-natural-resource-income-as-a-share-of-gdp/)

- Natural Resource Rents By Country 2026 - Rankings & Map, [https://statspanda.com/natural-resources-by-country](https://statspanda.com/natural-resources-by-country)

- Revenue Gains from Strengthening Tax Administration - IMF E-Library, [https://www.elibrary.imf.org/downloadpdf/view/journals/001/2025/219/article-A001-en.pdf](https://www.elibrary.imf.org/downloadpdf/view/journals/001/2025/219/article-A001-en.pdf)

- Taxing for Growth: Revisiting the 15 Percent Threshold, [https://documents1.worldbank.org/curated/en/099062724151523023/pdf/P1778861e0c40b081186a61ced16cac6cde.pdf](https://documents1.worldbank.org/curated/en/099062724151523023/pdf/P1778861e0c40b081186a61ced16cac6cde.pdf)
