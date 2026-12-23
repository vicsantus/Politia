<!-- Gerado por tools/convert-docs.mjs a partir de "1- Modelagem Macroeconômica para Simulador Político.docx". Não editar à mão. -->
<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\dots" no fim: cortada no original. [123] é citação. -->

# Especificação Sistêmica de Macroeconomia e Economia Política para Simulação Procedural em Navegador

Para simular um país ou cidade-estado de forma realista sem depender de um mapa urbano gráfico, o motor do jogo precisa substituir a abstração espacial por consistência contábil estrita e dinâmica não linear de atrasos. A arquitetura recomendada combina a transparência causal de um grafo direcionado (como o motor de equações e inércia de Democracy 4[1]) e a estratificação por classes sociais de Citystate II[2] com dois pilares da macroeconomia aplicada: a modelagem Stock-Flow Consistent (SFC) de Godley e Lavoie[4] e a Dinâmica de Sistemas (SD)[6]. Essa fusão impõe leis de conservação (todo fluxo altera estoques patrimoniais e cada ativo financeiro tem contrapartida em um passivo[5]) e evita falhas recorrentes em simuladores comerciais do gênero — como a ausência de restrição orçamentária intertemporal ou a desconexão entre carga tributária, intervenções cambiais e inflação frequentemente relatada por jogadores nos fóruns da comunidade de Citystate II[2].

Esta especificação operacionaliza o sistema em quatro módulos diretamente traduzíveis para código: (1) o núcleo mínimo de 19 variáveis fundamentais (estoques, fluxos e variáveis latentes) com filtros matemáticos de atraso e histerese; (2) 19 alavancas de política econômica (6 tributárias, 6 de gasto público com multiplicadores dependentes de regime e 7 regulatórias, monetárias, cambiais e de fiscalização) com efeitos de 1ª e 2ª ordem, curvas de Laffer assimétricas e vazamentos para sonegação e fuga de capitais; (3) a dinâmica de 4 classes sociais governada por matrizes de transição de Markov e heterogeneidade da Propensão Marginal a Consumir (MPC); e (4) 6 ciclos viciosos clássicos com gatilhos quantitativos extraídos da literatura empírica do FMI, Banco Mundial, BIS e OCDE. Onde os parâmetros variam por nível de desenvolvimento (economias avançadas emissoras de reserva versus mercados emergentes com alta informalidade), ambas as calibrações são fornecidas para sustentar a geração procedural de países.

## Arquitetura do Motor e as 19 Variáveis Fundamentais

Simuladores políticos baseados apenas em variáveis normalizadas entre 0 e 1 com somas lineares a cada turno permitem estratégias dominantes irreais — como expandir gastos públicos indefinidamente sem elevar o risco soberano[1]. Para impedir distorções, o motor deve rodar em passos trimestrais (dt = 1 trimestre, 4 turnos por ano fiscal), estruturando 19 variáveis fundamentais em quatro subsistemas acoplados por matrizes de balanços (estoques) e transações (fluxos)[5].

Na topologia do motor, as decisões do jogador entram por três grupos de alavancas (Tributos e Fiscalização, Gastos Públicos e Juros, Câmbio e Regulação) e atravessam tubulações de atraso temporal antes de modificar quatro blocos interconectados em torno de um Núcleo Estoque-Fluxo (SFC) central[5]: o Setor Real e Trabalho (PIB real, hiato do produto, PTF, capital fixo, desemprego e NAIRU), o bloco Monetário e Externo (inflação, expectativas, juros reais, crédito, câmbio real e reservas), o bloco Fiscal e Soberano (receita efetiva, resultado primário, dívida pública e spread soberano) e o bloco Social e Institucional (informalidade, distribuição de classes, Gini, capital humano, confiança institucional e agitação social). Enquanto o núcleo SFC garante a conservação contábil de impostos, renda disponível por classe, crédito, déficit e divisas, os elos comportamentais com atraso propagam desequilíbrios até os grandes pontos de ruptura de regime — Espiral Inflacionária, Crise da Dívida, Parada Súbita e Colapso Social.

A tabela a seguir especifica as 19 variáveis mínimas necessárias para gerar emergência sistêmica sem comprometer o desempenho no navegador. Variáveis de Estoque acumulam fluxos e dão memória histórica ao país[5]; variáveis Latentes (como a NAIRU e a credibilidade monetária) podem ser exibidas ao jogador com margem de erro crescente quando a informalidade é alta, refletindo a perda de precisão estatística documentada em economias subterrâneas extensas[13].

| # | Bloco | Variável (Símbolo) | Natureza | Faixa do Simulador / Referência Empírica | Mecânica Principal no Motor |
| --- | --- | --- | --- | --- | --- |
| 1 | Real | PIB Real (Y) e Crescimento (g) | Fluxo | Simulador: g entre -15% e +12% a.a. | Curto prazo: demanda agregada $Y=C+I+G+X-\dots$[11]. Médio prazo: converge para Y* via utilização de capacidade. |
| 2 | Real | PIB Potencial (Y) e Hiato (ŷ)* | Estoque / Razão | Simulador: ŷ entre -12% e +8% do PIB potencial | Função de produção $Y^*=A\cdot K_P^{\alpha}\cdot K_G^{\phi}\cdot(H\cdot\dots$[16]. Governa pressão inflacionária e tamanho do multiplicador fiscal[17]. |
| 3 | Real | Produtividade Total dos Fatores (A) | Estoque | Índice base 100; variação anual típica -2% a +4% | Cresce por difusão tecnológica (infusion), inovação, competição e instituições sólidas[19]; cai com tarifas sobre insumos e captura regulatória[21]. |
| 4 | Real | Formação Bruta de Capital Fixo (I/Y; KP, KG) | Fluxo / Estoque | Empírico (2024): 22,2–26,1% PIB (Tailândia, Austrália, Japão), 29–30% (Vietnã, Coreia), 39,9% (China)[23] | Acumulação $K_t=(1-\delta)K_{t-1}+\dots$[25]. Elasticidade de produto do capital público (KG): média 0,08–0,106, subindo até 0,268 no longo prazo com transbordamentos regionais[26]. |
| 5 | Real | Desemprego Total (u) vs. NAIRU (u)* | Taxa / Latente | Simulador: u de 2% a 35%; u* de 3% a 15% | Lei de Okun: $u-u^*=\dots$ (média β = -0,4 em avançadas e -0,2 em emergentes)[29]. Histerese: u* absorve 16–25% de desvios persistentes de u[31]. |
| 6 | Monet. | Inflação ao Consumidor (π: Núcleo vs. Alimentos/Energia) | Taxa a.a. | Regime baixo < 5%; alto > 5% (média 5 anos)[33]; hiperinflação > 50%/mês[34] | Curva de Phillips com troca de regime: acima de 5%, cerca de 60% da variância setorial se sincroniza e repasses cambial e salarial disparam[33]. |
| 7 | Monet. | Expectativas de Inflação (πᵉ) e Credibilidade do BC (θCB) | Latente | θCB entre 0 e 1 | $\pi^e_t=\theta_{CB}\bar\pi+(1-\dots$. Desancora quando π fica acima da meta de forma persistente ou sob risco de dominância fiscal[35]. |
| 8 | Monet. | Taxa Básica Nominal (i) e Juros Reais (r) | Alavanca / Taxa | Simulador: r entre -10% e +20% a.a. | $r=i-\dots$. Pico de queda nos preços ocorre em 29 meses na média (25–50 meses em desenvolvidas; 10–20 em economias pós-transição)[38]. |
| 9 | Monet. | Crédito Privado/PIB e Hiato de Crédito (CRgap) | Estoque / Razão | Basileia III: alerta > +2 pp; teto de risco bancário > +10 pp[40] | Expande com juros reais baixos e desregulação; hiato excessivo infla preços imobiliários e sinaliza crises bancárias (poder preditivo maior em economias de alta renda)[41]. |
| 10 | Externo | Câmbio Real (REER) e Prêmio Paralelo (PFX) | Preço / Spread | Base 100; PFX de 0% (livre) a > 100% sob controle rígido | Aprecia com juros altos, termos de troca (+1% ToT aprecia câmbio real em 0,67% no Brasil[44]) e tarifas[45]. Controles cambiais sobre moeda valorizada criam PFX e contrabando[46]. |
| 11 | Externo | Conta Corrente (CA/Y) e Reservas (RES / ARA) | Fluxo / Estoque | Adequado: 100–150% ARA FMI; ≥ 3 meses de importações; ≥ 100% dívida externa de CP[48] | Grandes déficits em conta corrente combinados a reservas < 100% ARA amplificam a vulnerabilidade a Paradas Súbitas (reversões financeiras > 4–5% PIB)[48]. |
| 12 | Fiscal | Receita Tributária Efetiva (T/Y) | Fluxo | Ponto de virada estatal: 12,75–15% PIB[53]; referência histórica: ~26,5% (EUA) a ~39% (OCDE europeia)[55] | Produto de alíquota × base endógena × conformidade × fator Olivera-Tanzi. Abaixo de 12,75%, o Estado não financia bens públicos básicos e trava o crescimento[53]. |
| 13 | Fiscal | Resultado Primário (PB/Y) e NBF (GFN/Y) | Fluxo | Alerta FMI GFN: > 15% PIB (EM) / > 20% (AE); escrutínio elevado em > 10% / > 15%[56] | $PB=(T-\dots$. A Necessidade Bruta de Financiamento (GFN) soma déficit primário, juros e rolagem de vencimentos, capturando risco imediato de liquidez[58]. |
| 14 | Fiscal | Dívida Pública Bruta (D/Y) e Parcela Externa (αFX) | Estoque | αFX média: 6% (OCDE) vs. 20% (EMDEs sem China/Índia) e ~40% (EMDEs menores)[59] | $d_t=\frac{1+r_t}{1+\dots}d_{t-1}+\alpha_{FX}\frac{\Delta e_t}{\dots}d_{t-1}-\dots$[60]. Prazos curtos aceleram a contaminação do orçamento por choques de juros[59]. |
| 15 | Fiscal | Spread Soberano (Ssov) e Juros/Receita (Int/T) | Preço / Razão | Base: +2 a 7 bps por +1 pp de dívida[63]; Int/T baixo estresse ~6%[64], estresse crescente com compressão fiscal[65] | Sobe logisticamente ao cruzar o limite de intolerância à dívida[66]. Alta razão Int/T comprime investimento público e dispara fadiga fiscal[65]. |
| 16 | Social | Informalidade / Economia Subterrânea (INF) | Estoque | Empírico: 10–15% PIB (desenvolvidas), 22–23% (UE), 25–35%+ (em desenvolvimento)[69] | Cresce com impostos indiretos, cunha trabalhista, burocracia, corrupção e desemprego[71]. Contracíclica (+1–2% PIB em recessões)[71] e corrói T/Y. |
| 17 | Social | Índice de Gini Líquido e Vetor de Classes (P) | Distribuição | Linha de alerta internacional ONU-Habitat: Gini > 0,40[74] | Vetor de 4 classes atualizado por cadeia de Markov anual. Determina a MPC agregada da economia e o risco de instabilidade política[76]. |
| 18 | Social | Capital Humano Cognitivo e Saúde (H) | Estoque | Habilidades cognitivas (estilo PISA) e expectativa de vida | Habilidades cognitivas explicam até 75% da variância do crescimento de longo prazo[79]; saúde eleva diretamente a produtividade laboral[81]. |
| 19 | Instit. | Qualidade Institucional (IQ) e Agitação Social (RSUI) | Estoque / Risco | IQ entre 0 e 1 (estado de direito, controle de corrupção, moral tributária) | IQ modula multiplicadores fiscais[82], evasão[71] e spreads. Choque de 1 DP no RSUI reduz PIB em 0,2–0,25 pp após 6 trimestres (3× pior em EMs)[84]. |

### Engenharia de Atrasos Temporais e Histerese Assimétrica

Uma limitação conhecida de simuladores baseados em médias móveis simples (inertia = N turnos, como em Democracy 4[1]) é produzir respostas imediatas e perfeitamente reversíveis: desfazer uma medida ruim restaura o indicador na mesma velocidade com que ele se degradou. Na macroeconomia empírica, os efeitos de política monetária, obras públicas e educação seguem curvas em "S" ou em corcova[86], enquanto a destruição de confiança, credibilidade e emprego estrutural exibe histerese assimétrica — colapsos são muito mais rápidos que reconstruções[31].

Para o código em JavaScript/TypeScript, toda transmissão de política deve usar dois blocos leves de baixo custo computacional:

- Pipeline de Atraso Erlang de 2ª Ordem (Curva em S): substitui o degrau brusco de 1ª ordem por dois estágios encadeados com constante de tempo média $\tau$ (em trimestres), reproduzindo a maturação real de choques monetários e investimentos[87]:$s_{1,t}=s_{1,t-1}+\frac{u_t-s_{1,t-1}}{\tau/2},\quad y_t=y_{t-1}+\frac{s_{1,t}-y_{t-1}}{\tau/2}$

- Filtro de Histerese Assimétrica: aplicado à Credibilidade do Banco Central (θCB), Qualidade Institucional (IQ), Moral Tributária e NAIRU (u*), adotando velocidade de deterioração $k_{queda}$ de 3× a 4× maior que a velocidade de recuperação $k_{alta}$[90]:$X_t=X_{t-1}+k\,(X_t^*-X_{t-1}),\ k=k_{queda}\text{ se }X_t^*<X_{t-1},\ k_{alta}\text{ se }X_t^*\ge X_{t-1}$

[Figura doc1/image15: Atrasos em curva S (Erlang-2) e histerese assimétrica impedem reversões instantâneas]

Em termos de game design, o atraso Erlang-2 reproduz o clássico "problema do chuveiro" da Dinâmica de Sistemas[91]: quando o jogador eleva juros ou realiza um corte fiscal e não observa queda imediata da inflação nos dois primeiros trimestres, tende a superdosar o ajuste — induzindo oscilações cíclicas e recessões severas 4 a 8 trimestres adiante[7]. A histerese assimétrica complementa esse mecanismo ao assegurar que episódios de interferência no Banco Central, corrupção ou calote deixem penalidades persistentes nos prêmios de risco e na credibilidade por vários anos fiscais, mesmo após a correção da política[31].

## Alavancas de Política Econômica, Trade-offs e Efeitos de 2ª Ordem

Para eliminar "almoços grátis" fiscais ou regulatórios, o módulo tributário deve acoplar cada alíquota nominal a dois mecanismos estruturais de erosão endógena da base arrecadatória.

O primeiro mecanismo é a Curva de Laffer Assimétrica Deslocada pela Informalidade. Em economias avançadas fechadas e de alta conformidade, o modelo neoclássico de Trabandt e Uhlig estima picos arrecadatórios de 60–68% nos EUA e 52–61% na UE-15 para impostos sobre o trabalho (e 59% nos EUA / 42% na UE-15 para renda do capital), sem pico teórico para impostos sobre consumo em economia sem setor informal[92]. No entanto, quando se introduzem economia subterrânea e custos de fiscalização (típicos de mercados emergentes), a migração de agentes do setor formal para o informal empurra a curva de Laffer para baixo e para a esquerda[94]. Na calibração aberta do motor (comparando uma economia avançada com 12% de informalidade e fiscalização 0,85 contra uma emergente com 35% de informalidade e fiscalização 0,40), o pico do imposto sobre trabalho cai de 63,3% para 38,1%, e o do IVA recua de 33,7% para 26,4%[90] (próximo à estimativa empírica de 22,5% em painel da Zona do Euro[95]). No imposto corporativo em economia aberta, a mobilidade de capital e o deslocamento de lucros reduzem o teto arrecadatório para a faixa de 21–30%: estudos empíricos na OCDE documentaram queda do pico corporativo de cerca de 34% no fim dos anos 1980 para 26% no início dos anos 2000 (com Clausing estimando 33% no período 1979–2002[96]), calibrado no motor em 22,2% (AE) e 21,1% (EM)[90].

O segundo mecanismo é o Efeito Olivera-Tanzi, pelo qual uma defasagem média $L$ (em meses) entre o fato gerador e o recolhimento do tributo reduz a receita real segundo $T_{real}=T_0/(1+\pi)^{L/12}$[98]. Em economias com inflação crônica (como Argentina e Brasil nos anos 1970–1980), essa defasagem chegou a corroer mais de 20% da arrecadação real[100]. Na parametrização do motor com atraso de 6 meses, uma inflação anual de 25% destrói 10,6% da receita real; a 50%, destrói 18,4%; e a 100%, destrói 29,3% — ampliando justamente o déficit que o governo tentava monetizar[90]. Como contrapeso realista, o motor pode incluir parcialmente o Efeito Patinkin (erosão real das despesas públicas fixadas em termos nominais), que suaviza o déficit sob inflação moderada, mas perde eficácia quando salários públicos e benefícios são indexados[101].

[Figura doc1/image14: Informalidade reduz o pico de Laffer em até 25 pp e inflação corrói até metade da receita real]

### Matriz de Tributos: Causa, Efeito e Colaterais de 2ª Ordem

A modelagem fiscal ganha realismo ao incorporar três achados empíricos contraintuitivos. Primeiro, no Imposto Corporativo (CIT), evidência microeconômica com dados administrativos alemães (Fuest, Peichl e Siegloch, AER 2018) mostra que trabalhadores arcam com 40% a 51% da carga via menor crescimento salarial (elasticidade salarial entre -0,18 e -0,35), penalizando mais jovens, mulheres e baixa qualificação, enquanto grandes multinacionais desviam a carga por profit shifting (semielasticidade de 1,0 a 1,5% de queda no lucro declarado por +1 pp de diferencial tributário, segundo meta-análise do FMI[102]). Segundo, no IVA, o repasse de alíquotas para preços é fortemente assimétrico: empresas repassam cerca do dobro em aumentos comparado a reduções (em reformas estudadas na Europa, 61% dos preços não caíram após cortes, enquanto 48% subiram 80–120% do aumento, com assimetria durando mais de 3,5 anos; além disso, setores pouco concentrados exibem 50% de repasse contemporâneo contra quase zero em oligopólios concentrados[107]). Terceiro, a incidência distributiva do IVA em países em desenvolvimento é objeto de debate ativo: estudos que medem compras informais no varejo encontram efeito progressivo porque os mais pobres compram fora da rede fiscal[110], mas análises recentes de cadeia produtiva no Peru mostram que o repasse do IVA cobrado sobre insumos formais para o varejo informal torna o tributo sobre alimentos levemente regressivo[111].

| Ação / Política | Variáveis Afetadas (+ / -) | Atraso Temporal | Risco / Efeito Colateral |
| --- | --- | --- | --- |
| Elevar Imposto de Renda Progressivo (PIT — alíquotas marginais no topo) | 1ª Ordem: T/Y (+), PB/Y (+), Gini Líquido (-), consumo da elite (- leve). 2ª Ordem: Base tributável do top 1% (-; elasticidade ETI de longo prazo ~0,7[112]; baixa para assalariados gerais ~0,05[112]), INF (+; explica 13% da economia subterrânea OCDE[72]), I/Y (- leve). | Curto (1–2 trim.) para arrecadação e Gini; Médio/Longo (4–16 trim.) para reorganização societária, elisão e emigração. | Pejotização e fuga de talentos: se PIT supera muito o CIT, altas rendas convertem salários em lucros empresariais[113]; talentos estrangeiros exibem alta elasticidade migratória (1,5–2,0), muito acima da de nativos[114]. Acima do pico de Laffer (38,1% EM / 63,3% AE na calibração[90]), a receita encolhe. |
| Elevar Imposto sobre Consumo / IVA (VAT) | 1ª Ordem: T/Y (++), PB/Y (++), π (+ choque pontual de preços), C (-). 2ª Ordem: INF (++ impostos indiretos explicam 29,4% da economia subterrânea na OCDE[72]), eficiência de arrecadação C-efficiency (- sob fiscalização fraca[115]), Gini (+ em países formais; levemente regressivo ou neutro em países muito informais[110]). | Curto (1 trim.) para preços e receita; Médio (3–8 trim.) para migração ao varejo informal e compressão do consumo. | Efeito catraca nos preços e evasão: subir e depois cortar o IVA deixa o nível de preços permanentemente mais alto devido ao repasse assimétrico[107]. Efeito cruzado positivo: sobre bens intermediários B2B, a cadeia de notas fiscais reduz subfaturamento de importações em 3,1% por +1 pp (mas eleva a lacuna em 4,6% em bens finais de consumo[117]). |
| Elevar Imposto Corporativo (CIT) acima da média global (21,2% em 2025[118]) | 1ª Ordem: T/Y (+ temporário sobre capital já instalado[92]), lucro retido (-). 2ª Ordem: IED/FDI (-0,5% do PIB acumulado em 3 anos por +1 pp[119]), I/Y (-), salários reais (- trabalhadores arcam com 40–51% do ônus[105]), Y* (-). | Curto (1–2 trim.) para receita; Médio/Longo (4–12 trim.) para fuga de capitais, desinvestimento e queda salarial. | Profit shifting e competição fiscal: cada +1 pp acima dos pares reduz lucros declarados de afiliadas em 1,0–1,5% via preços de transferência e dívida intragrupo[102]. Cortar CIT estimula reação dos vizinhos (-1 pp fora gera -0,4 pp em casa na média recente[119]). |
| Instituir Imposto sobre Valor da Terra (LVT puro) vs. Imposto Predial Comum | 1ª Ordem: T/Y (+ estável), preços imobiliários (- saltos tributários reduzem alta de preços em ~2 pp[121]), especulação fundiária (-[122]). 2ª Ordem: Menor dano ao crescimento entre todos os tributos (OCDE[123]); sem distorção à oferta de trabalho se LVT puro[124]. | Curto (1–4 trim.) para capitalização no preço da terra e receita; Longo (8–20 trim.) para uso mais produtivo do solo. | Atrito político e repasse a aluguéis: proprietários "ricos em ativos, pobres em liquidez" (como aposentados) sofrem choque de caixa e reagem politicamente[125]; estudo empírico na Dinamarca (2024) indica repasse parcial a inquilinos[124]. Tributar edificações (e não só terra) reduz investimento construtivo[126]. |
| Instituir Imposto sobre Grandes Fortunas (Patrimônio Líquido) | 1ª Ordem: Gini de riqueza (- leve), aprovação na base (+), T/Y (+ modesto). 2ª Ordem: Fuga de capitais financeiros (+), patrimônio declarado (- elasticidades de 0,10–0,27% por 1 pp na Suécia e 0,23–0,39 em 8 anos na Europa[128]). | Curto (1–2 trim.) para impacto político; Médio/Longo (4–16 trim.) para reestruturação em offshores e mudança de residência fiscal. | Erosão administrativa e elisão: apenas 3 países da OCDE mantêm imposto sobre riqueza[128]. Sem cooperação internacional e alta IQ, bilionários usam empresas de fachada (shell companies) reduzindo alíquotas efetivas a 0–0,5% do patrimônio[130]. |
| Elevar Tarifas de Importação (Protecionismo) | 1ª Ordem: Receita aduaneira (+), proteção temporária à indústria local, π (+0,78 pp no pico em 11 trim. em estimação VAR para os EUA[131]), REER (+ apreciação cambial[21]). 2ª Ordem: Y (-0,4% em 5 anos por +3,6 pp de tarifa; até -1,23% no 6º trim.[131]), A/PTF (-0,9%[21]), u (+), Gini (+ a partir do ano 2[132]). | Curto (1–4 trim.) para antecipação de compras pré-tarifa e choque de preços[133]; Médio/Longo (6–20 trim.) para queda de PTF e retaliação. | Tarifas sobre insumos e retaliação: tributar insumos intermediários derruba o produto setorial em -6,4% e a produtividade em -3,9% em 5 anos[21]. Apreciação cambial neutraliza o ganho comercial[21]; perdas pioram em -1% adicional durante expansões[132] e disparam contrabando e guerras comerciais[21]. (Nota: parte da literatura recente observa efeitos deflacionários em amostras específicas[131].) |

### Matriz de Gastos Públicos e Multiplicadores Dependentes de Regime

No motor do jogo, o multiplicador fiscal ($\mu_k$) nunca deve ser fixo. Meta-análises (Gechert 2015; Gechert e Rannenberg 2018) e estudos do FMI (Ilzetzki, Mendoza e Végh 2013; Batini et al. 2014) demonstram que o impacto de cada unidade monetária gasta varia multiplicativamente com o estado macroeconômico[17]:

$\mu_{k,t}=(\mu_{k,base}+\Delta\mu_{ciclo}(\hat y_t)+\Delta\mu_{ZLB}(i_t))\cdot f_{abertura}(M/Y)\cdot f_{dívida}(d_{t-1})\cdot f_{inst}(IQ_t,INF_t)$

Os moduladores empíricos que governam essa equação evitam distorções em qualquer fase do ciclo. Durante recessões ($\hat y<-2\%$), os multiplicadores de gasto sobem entre +0,6 e +0,8 unidades, enquanto em expansões aquecidas ($\hat y>+2\%$) tornam-se pequenos ou negativos devido a crowding-out e reação monetária[17]. Quando a política monetária permanece acomodatícia ou próxima ao limite inferior zero de juros (ZLB), o estímulo fiscal atinge multiplicadores próximos de 1,5 porque o aumento da inflação esperada reduz o juro real[82]. Por outro lado, o teto fiscal age de forma severa: quando a dívida pública excede 60% do PIB, o multiplicador de impacto aproxima-se de zero e torna-se negativo no longo prazo[135]. Da mesma forma, alta abertura comercial (comércio superior a 60% do PIB) e câmbio flutuante vazam parte do estímulo para importações[82], enquanto baixa qualidade institucional e alta informalidade derrubam multiplicadores em países de baixa renda para 0,1–0,4 no impacto (e cerca de 0,7 acumulados em 3 anos[82]). Por comparação, multiplicadores de tributos têm média de -0,4 na meta-análise de Gechert e Rannenberg e são menos sensíveis ao ciclo, embora estudos narrativos encontrem efeitos de -2 a -3 quando a carga inicial já é elevada[82].

| Ação / Política | Variáveis Afetadas (+ / -) | Atraso Temporal | Risco / Efeito Colateral |
| --- | --- | --- | --- |
| Aumentar Investimento Público / Infraestrutura (Ginv) | 1ª Ordem: Y (++ maior multiplicador: +0,5 acima do gasto corrente[137]; média linear 1,4 quando firmas têm baixa alavancagem[145]), PB/Y (-), u (-). 2ª Ordem: KG (+), Y* (+ elasticidade 0,08–0,106, até 0,268 no longo prazo[26]), I/Y privado (+ crowding-in[145]), π (- no longo prazo por redução de gargalos[147]). | Curto/Médio (2–6 trim. devido a licitações e projetos[138]) para demanda; Longo (8–24 trim.) para ganho de oferta e PTF. | Corrupção, alavancagem e saturação: com IQ baixa, superfaturamento e má seleção zeram o ganho de capital efetivo[16]. Se D/Y > 60% ou firmas estão superalavancadas, o multiplicador cai até -0,1 (crowding-out[135]). Acima da parcela ótima igual à elasticidade φ, há congestionamento e retorno marginal nulo[16]. |
| Expandir Educação e Saúde (Gedu, Ghealth) | 1ª Ordem: Y (+ "duplo dividendo": multiplicador de curto prazo ~2,0 em países em desenvolvimento com baixa cobertura inicial, condicionado ao controle de corrupção[83]), PB/Y (-), aprovação (+). 2ª Ordem: H (+), A/PTF (++), mobilidade social ascendente (++), Y* (++). | Curto (1–4 trim.) para demanda e emprego; Muito Longo (16–40 trim.) para impacto produtivo de novas coortes qualificadas. | Quantidade sem qualidade: ampliar gasto e anos escolares sem elevar competências cognitivas não gera retorno mensurável no crescimento (Hanushek e Woessmann[79]). Em países pré-transição demográfica, queda de mortalidade sem queda de natalidade pode diluir renda per capita inicialmente[149]. |
| Transferências Diretas Focalizadas vs. Seguro-Desemprego Generoso (Gtrans, UI) | 1ª Ordem: Pobreza Extrema P0 (--), Gini Líquido (--), C (+ estímulo 2–3× maior quando focado nos 50% mais pobres[76]), instabilidade de renda (-40% na OCDE[151]). 2ª Ordem: PB/Y (-), RSUI (- amortece conflitos[152]). | Imediato / Curto (1–2 trim.) para consumo e pobreza; Médio (4–12 trim.) para efeitos no mercado de trabalho. | Assimetria comportamental crucial: transferências diretas básicas não causam evasão laboral relevante (-0,4 pp na margem extensiva em 7 RCTs[153]), mas seguro-desemprego muito longo/alto eleva a duração do desemprego (elasticidade 0,41–0,60, elevando o custo fiscal em 35–60% acima da transferência mecânica[155]) e incentiva trabalho informal paralelo[14]. |
| Subsídios Industriais Seletivos e Crédito Subsidiado (Gsub,ind) | 1ª Ordem: Produção no setor-alvo (+ modesto[156]), emprego setorial (+), PB/Y (-). 2ª Ordem: Ganho de escala/learning-by-doing apenas se houver metas de desempenho, disciplina competitiva e cláusula de encerramento (sunset clause)[22]. | Curto (1–4 trim.) para custo fiscal; Médio/Longo (8–20 trim.) para efeitos de PTF ou captura política. | Rent-seeking, zumbificação e retaliação: sob IQ fraca, subsídios sustentam incumbentes ineficientes, reduzem entrada de novas firmas, distorcem preços relativos, drenam recursos de outros setores e provocam corridas retaliatórias de subsídios externos[22]. |
| Subsídios Generalizados a Combustíveis e Energia (Gsub,ene) | 1ª Ordem: π represada (-), RSUI (- temporário), PB/Y (-- elevado custo fiscal[158]). 2ª Ordem: Gini (+ subsídios amplos de energia são regressivos[158]), CA/Y (- aumenta importação ou reduz excedente exportável[159]), rigidez fiscal (++). | Imediato (1 trim.) para preços e déficit; Médio/Longo (4–16 trim.) para aprisionamento orçamentário. | Armadilha de remoção explosiva: fáceis de instituir e dificílimos de desmontar[158]. Quando o déficit força o corte súbito, o salto no preço de diesel/gasolina dispara manifestações de massa — amplificadas por alta corrupção ou instabilidade cambial[152]. |
| Expandir Consumo Público / Funcionalismo (Gcons) | 1ª Ordem: Y (+ multiplicador típico 0,6–1,0 em tempos normais[139]), u (- no setor formal), PB/Y (-). 2ª Ordem: A/PTF (neutro ou negativo no longo prazo[147]), rigidez orçamentária (++), Ssov (+). | Curto (1–2 trim.) para demanda e emprego; Médio/Longo (4–20 trim.) para rigidez fiscal e crowding-out. | Fadiga fiscal e custo político do ajuste: não expande o PIB potencial[147], mas cria coalizão resistente a cortes; quando uma crise obriga cortes na folha pública ou em compras governamentais, o impacto recessivo é severo (multiplicadores SAM de 1,40–1,55[161]) e cortes de gastos inflamam protestos muito mais que altas de tributos[152]. |

### Matriz de Regulações Trabalhistas, Monetárias, Cambiais e de Fiscalização

| Ação / Política | Variáveis Afetadas (+ / -) | Atraso Temporal | Risco / Efeito Colateral |
| --- | --- | --- | --- |
| Elevar Salário Mínimo (Índice de Kaitz = SM / Salário Mediano) | 1ª Ordem: Salários na base (+), Gini salarial (-[162]), efeito farol em salários informais (~66% do ganho formal no Brasil[163]), π (+ leve via custos[164]). 2ª Ordem: Abaixo de Kaitz 0,45–0,50, impacto agregado no emprego quase nulo (elasticidades -0,01 a -0,07[165]); acima de 0,55–0,65, INF (++ elasticidade de realocação -0,28[163]), desemprego jovem 16–24 (+[166]) e saída de firmas formais[167]. | Curto (1–2 trim.) para massa salarial e preços; Médio (3–8 trim.) para migração formal → informal e fechamento de firmas[166]. | Ruptura acima de Kaitz > 0,60: no choque de +33% nominal na Turquia em 2016 (Kaitz de 0,74 vs. média OCDE 0,53), a destruição de empresas formais elevou desemprego e inatividade em vez de expandir o emprego informal[167]. |
| Endurecer Proteção ao Emprego — EPL (Custos de Demissão) | 1ª Ordem: Demissões em recessões (-), estabilidade dos empregados formais (+[168]), multiplicador fiscal (+ maior rigidez salarial[82]). 2ª Ordem: Contratações em expansões (-), INF (+ em firmas de alta rotatividade[168]), A/PTF (- menor realocação produtiva[171]), u* (+ duração do desemprego). | Curto (1–3 trim.) para retenção de postos; Médio/Longo (4–16 trim.) para segmentação laboral e PTF. | Dualismo insiders vs. outsiders: protege trabalhadores estáveis, mas empurra jovens e trabalhadores de menor escolaridade para contratos temporários precários ou informalidade[172], travando a recuperação do emprego formal[168]. |
| Elevar Cunha Fiscal sobre Folha (Encargos Patronais) | 1ª Ordem: T/Y (+ previdência), custo unitário do trabalho (+). 2ª Ordem: Emprego formal (-- elasticidade -0,45 a -0,71 em reformas na Colômbia e Brasil; +1% na cunha OCDE reduz emprego em -0,33%[174]), INF (++[177]), desemprego jovem (+ explica 12% da variação[174]), salários líquidos (-). | Curto/Médio (2–6 trim.) para contratações e formalização; Longo (8–16 trim.) para consolidação da informalidade. | Círculo vicioso previdenciário: encargos patronais muito altos (como > 60% do salário médio na Colômbia pré-2012, com 56–67% de informalidade[177]) esvaziam a base formal e forçam novas altas de alíquotas sobre quem permanece registrado. |
| Fortalecer Poder Sindical / Negociação Coletiva | 1ª Ordem: Parcela do trabalho na renda (+), Gini líquido (-), parcela do top 10% (-- queda na sindicalização explicou metade do aumento do top 10% e do Gini líquido nas AEs[178]). 2ª Ordem: Demanda política por redistribuição (+[178]), rigidez salarial nominal (+), inércia inflacionária sob choque de oferta (+). | Médio (4–12 trim.) para compressão salarial e desigualdade; Longo (8–20 trim.) para rigidez estrutural. | Histerese de insiders e indexação: em regime de inflação alta (> 5%), sindicatos fortes sem coordenação nacional amplificam a inércia de reajustes e retardam a queda do desemprego estrutural (u*) após recessões[33]. |
| Aumentar Taxa Básica de Juros (i) | 1ª Ordem: REER (+ apreciação), CRgap (-), custo da dívida nova (+), Ssov (ambíguo: fortalece θCB, piora Int/T). 2ª Ordem: Y (- vale de -0,3% a -1,0% em 18–24 meses por +100 bps em VARs modernos; até -2% em reconciliações narrativas[181]), u (+), π (- queda de 0,9% no pico em 29 meses[39]), Gini (+[182]). | Curto (1–2 trim.) para câmbio e crédito; Médio (4–8 trim.) para PIB e emprego; Longo (8–14 trim. em AEs; 4–7 trim. em pós-transição[38]) para preços. | Assimetria distributiva e dominância fiscal: apertos monetários atingem desproporcionalmente trabalhadores informais e devedores enquanto elevam ganhos financeiros de credores[183]; com dívida alta e curta, subir juros pode acelerar a dívida mais rápido que a desinflação[36]. |
| Impor Controles Cambiais e de Capitais | 1ª Ordem: Saída financeira de curto prazo (-), exigência de reservas ARA (- peso sobre M2 cai pela metade[49]), autonomia monetária (+ temporária). 2ª Ordem: PFX / dólar paralelo (++), comércio bilateral (-[184]), IED e difusão tecnológica (-[184]), IQ (- corrupção na alocação de divisas[184]). | Imediato (1 trim.) para estancar perda de reservas; Curto/Médio (2–8 trim.) para explosão do ágio paralelo e desvios comerciais. | Perda de controle via mercado paralelo: usados para defender câmbio oficial sobrevalorizado, induzem subfaturamento de exportações e contrabando, secando as divisas do BC e receitas aduaneiras (em Gana, a economia paralela atingiu 32,4% do PIB oficial[46]). |
| Expandir Fiscalização Tributária, Pagamentos Digitais e Cadastro Único | 1ª Ordem: Custo administrativo (+), conformidade fiscal (+), T/Y (+ ganhos cruzados de até ~1,3% do PIB combinando redução dos hiatos de IVA e CIT[116]). 2ª Ordem: INF (-- reduz uso de dinheiro físico[71]), A/PTF (+[110]), moral tributária (+ se vinculada a serviços visíveis[186]). | Curto/Médio (2–6 trim.) para receita e queda da evasão offshore (troca automática reduziu evasão externa por fator de 3× em < 10 anos[130]); Longo para cultura fiscal. | Custo distributivo e vazamento lateral: formalizar varejo informal sem compensação encarece o consumo dos mais pobres[110]; auditar apenas um imposto (ex.: IVA) pode deslocar sonegação para a folha salarial sob orçamento de fiscalização limitado[117]. |

## Dinâmica de Classes Sociais e Mobilidade no Motor

Em vez de criar dezenas de grupos eleitorais desconectados da macroeconomia, a população total deve ser segmentada em 4 estratos socioeconômicos acoplados à renda real e à riqueza, alinhados às linhas atualizadas do Banco Mundial (revisão de junho de 2025 em PPC 2021) e à tipologia de vulnerabilidade de López-Calva e Ferreira[188]:

- Pobreza Extrema (P0, abaixo de US$ 3,00–US$ 4,20/dia em PPC 2021)[188]: exibe forte persistência crônica (91% na pobreza extrema latino-americana sem proteção robusta[193]), destina 50–70% do orçamento a alimentos (chegando a cerca de três quartos nos estratos mais pobres[194]) e apresenta MPC elevada (cerca de 0,65 na média da cauda inferior italiana, com 40% das famílias exibindo MPC = 1[196]).

- Classe Trabalhadora / Vulnerável (P1, de US$ 4,20 a US$ 17,00/dia em PPC 2021, englobando a linha de renda média-alta de US$ 8,30 e a faixa vulnerável de US$ 8,30–US$ 17,00)[189]: absorve quem sai da pobreza extrema, mas permanece "a um choque de distância" da recaída — na América Latina (linhas PPC 2005 de US$ 4–US$ 10), 65% dos vulneráveis sofreram ao menos um episódio de pobreza em 10 anos[191]. Concentra emprego formal de baixa qualificação e informalidade; MPC intermediária-alta (0,45–0,65).

- Classe Média Consolidada (P2, acima de US$ 17,00/dia até o teto superior de US$ 50,00/dia; padrão global de prosperidade de US$ 28,00/dia)[189]: exibe risco decenal de pobreza muito menor (~14% na América Latina[193]), mas inclui famílias "wealthy hand-to-mouth" (alta riqueza ilíquida em imóveis hipotecados, baixa liquidez imediata e forte sensibilidade a juros e impostos[76]). Sua participação na renda sustenta o "Consenso da Classe Média" (Easterly 2001): maior classe média associa-se empiricamente a melhores instituições, educação, infraestrutura e menor risco de guerra civil[78].

- Elite / Capitalistas (P3, acima de US$ 50,00/dia ou Top 5–10%)[191]: concentra a propriedade de capital — o top 10% detém 50% da riqueza na OCDE e 76% globalmente, e o Gini da renda de capital é 0,84 contra 0,36 para salários[162]. Apresenta forte "teto pegajoso" (sticky ceiling: 70% de persistência em 4 anos na OCDE[200]) e MPC baixa (~0,10–0,30 sobre renda[76]; apenas 0,4 centavo por euro de riqueza adicional na Zona do Euro, contra 3,1–5,5 centavos na classe média[201]). (Nota empírica: estudos recentes com microdados dos EUA indicam que traços latentes geram subgrupos de "ricos gastadores" com MPC elevada, o que pode ser modelado como variância intraestrato se desejado[202].)

### Mecânica de Transição: Cadeia de Markov Dependente de Estado

A cada ano fiscal (ou distribuída em 4 subpassos trimestrais), o vetor populacional evolui por $\mathbf P_{t+1}=\mathbf P_t\cdot\mathbf M(\mathbf X_t)$, modulando as taxas fora da diagonal pelos indicadores macroeconômicos. Para respeitar a Curva do Grande Gatsby, a matriz base deve incorporar pisos e tetos pegajosos proporcionais ao Gini inicial: na média da OCDE, filhos de pais sem ensino médio têm apenas 15% de chance de cursar ensino superior (contra 60% para filhos de graduados), exigindo em média 5 gerações para o decil mais pobre atingir a renda média nacional — e até 300 anos em economias altamente desiguais como a Colômbia[200].

[Figura doc1/image16: Matriz de mobilidade social (Markov 4×4) e compressão da classe média sob estagflação]

Na geração procedural de países emergentes com elite mais restrita (próxima de 8% da população), basta ajustar a taxa anual de ascensão da Classe Média para a Elite para 1,3% e a queda para a Classe Trabalhadora para 6,8%: nessa calibração alternativa validada, a distribuição estacionária converge para 10,5% Pobreza Extrema, 39,7% Trabalhadora/Vulnerável, 41,5% Classe Média e 8,3% Elite, com risco acumulado de 24,1% em 10 anos de um trabalhador vulnerável cair na pobreza extrema (mantendo persistência quadrienal de 57,0% na base e 75,3% no topo, alinhada à OCDE[90]).

### Matriz de Gatilhos de Mobilidade Social

Na decomposição empírica de Datt-Ravallion, o crescimento sustentado da renda média explica a maior parcela da saída da pobreza (chegando a 99% da redução na Europa Oriental e Ásia Central entre 2000 e 2008[204]), enquanto educação, proteção social e estabilidade de preços definem a consolidação da classe média e a blindagem contra recessões[151]. A distribuição de classes também retroalimenta diretamente o PIB: evidência das Contas Financeiras Distribucionais do Federal Reserve (2025) mostra que a maior concentração de riqueza nas últimas duas décadas reduziu a propensão agregada a consumir a partir da riqueza, amortecendo a potência de estímulos e explicando boa parte da recuperação lenta após a crise de 2008[77].

| Ação / Política | Variáveis Afetadas (+ / -) | Atraso Temporal | Risco / Efeito Colateral |
| --- | --- | --- | --- |
| Sustentar Crescimento Real (g > 3%) com Criação de Emprego Formal | Fluxo: P0 → P1 (+++), P1 → P2 (++), P2 → P3 (+). Macro: Consumo agregado (+), T/Y (+), INF (-). | Curto/Médio (2–8 trim.) para absorção laboral; Longo (8–20 trim.) para formação de patrimônio. | Se concentrado em enclaves de commodities ou setores "vencedor leva tudo" (winner-takes-all) sem educação ampla, o Gini sobe mesmo com queda da pobreza[205]. |
| Choque de Inflação de Alimentos e Energia (π saliente ≫ π núcleo) | Fluxo: P1 → P0 (+++; simulação do Banco Mundial em economia em desenvolvimento estima +0,8 pp na pobreza para +5% em alimentos[206]), P2 → P1 (++), P3 (imune ou ganha em commodities). Macro: Gini (+), insegurança alimentar (+3,5% por +10% em alimentos em LICs[207]), RSUI (+++[160]). | Imediato (1–2 trim.) sobre poder de compra real dos consumidores líquidos urbanos. | Efeito cicatriz intergeracional: famílias pobres cortam nutrição e escolaridade dos filhos, travando a mobilidade futura[199]. (Nuance: pequenos agricultores vendedores líquidos de alimentos podem ganhar no campo, mas consumidores urbanos concentram o risco de protestos[210].) |
| Afrouxamento Monetário (Corte de Juros i / Estímulo ao Crédito) | Fluxo: P0 → P1 (+ via emprego e salário na base[212]), mas P3 dispara via valorização de ações e imóveis (+40 pp de renda disponível em ativos para o top 1% vs. mediana em 2 anos[212]). | Curto (1–4 trim.) para alta de ativos financeiros/imobiliários; Médio (4–8 trim.) para emprego na base. | Paradoxo redistributivo: tende a reduzir a desigualdade de consumo no curto prazo, mas amplifica a desigualdade de riqueza e preços de habitação, bloqueando o acesso da Classe Trabalhadora à moradia[212]. |
| Aperto Monetário (Alta de Juros i contra Inflação) | Fluxo: P1 → P0 (++), P2 → P1 (++ via hipotecas e perda de emprego[182]), P3 (+ credores e bancos lucram com juros reais altos[183]). Macro: Gini (+ efeito assimétrico mais forte em emergentes com baixa redistribuição fiscal[183]). | Curto/Médio (2–6 trim.) para queda de consumo na cauda inferior e renda laboral (pico no 18º mês[215]). | Dilema intertemporal: apertos elevam a desigualdade no curto prazo, mas tolerar inflação alta é ainda pior no médio prazo — historicamente, a conquista da estabilidade de preços reduziu o Gini em mercados emergentes[205]. |
| Transferências Condicionadas (CCT) + Ensino Básico/Técnico de Qualidade | Fluxo: P0 → P1 (++) no curto prazo; rompe o piso pegajoso P1 → P2 (+++) no longo prazo[209]. Macro: MPC agregada (+ estímulo ao consumo[76]), H (++), A (++). | Curto (1–2 trim.) para alívio de renda; Longo (12–32 trim.) para retorno educacional e mobilidade entre gerações. | Armadilha de corte abrupto (notch): perder 100% do benefício ao cruzar uma linha rígida desincentiva formalização; o benefício deve decrescer em rampa progressiva (phase-out[154]). |
| Erosão da Classe Média (Fluxo Líquido P2 → P1) | Fluxo: Polarização em "ampulheta" (incha P0 + P1 e concentra capital em P3). Macro: IQ (-), polarização política (++), demanda por serviços sofisticados (-), propensão agregada a consumir da riqueza (-[77]). | Médio/Longo (8–24 trim.) para desgaste institucional e radicalização eleitoral. | Quebra do Consenso da Classe Média (Easterly[78]): cai o apoio político a bens públicos universais (educação, infraestrutura) e alternam-se ciclos voláteis de populismo fiscal e austeridade brusca. |

## Loops de Retroalimentação, Pontos de Ruptura e Gatilhos Quantitativos

O diferencial sistêmico do jogo nasce dos pontos de inflexão (tipping points): limiares onde loops estabilizadores (B) perdem força e loops de reforço (R) assumem o controle, alterando as próprias equações comportamentais da economia[7].

### Crise da Dívida Soberana, Intolerância à Dívida e Fadiga Fiscal

A sustentabilidade fiscal não obedece a um número único global, mas à interação entre o diferencial juros reais menos crescimento ($r-g$), a intolerância à dívida (histórico de calotes, inflação pregressa e parcela em moeda estrangeira[66]) e a fadiga fiscal (o teto econômico e político para o superávit primário que o Estado consegue sustentar[68]). Reinhart, Rogoff e Savastano documentaram que mais de 50% dos calotes e reestruturações em países de renda média desde 1970 ocorreram com dívida externa abaixo de 60% do PNB (19,4% abaixo de 40% e 32,3% entre 41% e 60%[66]). No framework MAC DSA/SRDSF do FMI, os limites de alto risco situam-se em 70% do PIB (e GFN > 15%) para mercados emergentes contra 85% do PIB (e GFN > 20%) para economias avançadas[56].

Quando a dívida cruza a zona de intolerância, o prêmio de risco soberano abandona a inclinação linear (2–7 bps por +1 pp de dívida[63]) e entra numa rampa logística abrupta. Essa elevação de $r$ amplia $r-g$, dispara o superávit primário estabilizador $PB^*=\frac{r-g}{1+g}d$ para além da capacidade política do governo (a curva cúbica de Fadiga Fiscal de Ghosh et al., observada na UE já na faixa de 80–90% do PIB por Medeiros[68]) e fecha o acesso à rolagem de títulos.

[Figura doc1/image19: Intolerância à dívida dispara spreads e torna o ajuste primário inviável em emergentes acima de 70% do PIB]

### Especificação dos 6 Ciclos Viciosos Clássicos

A tabela a seguir sintetiza os 6 ciclos viciosos centrais que devem operar continuamente em segundo plano no motor, disparando alertas antecipados ("sinais amarelos") antes da transição abrupta de regime ("sinal vermelho"). Note uma nuance empírica crucial no Loop 1: um estudo do FMI sobre 79 episódios históricos (Alvarez et al. 2022) mostra que acelerações salariais nominais raramente geram espirais descontroladas sozinhas — a espiral só se autoalimenta no jogo quando combinada a expectativas desancoradas (baixa θCB), indexação generalizada ou acomodação monetária de déficits[219].

| Ciclo Vicioso / Ruptura | Gatilhos Quantitativos / Históricos | Cadeia de Retroalimentação (Loop R) e Variáveis Afetadas | Atraso até Ruptura | Condição de Escape / Custo Político |
| --- | --- | --- | --- | --- |
| 1. Espiral Inflacionária, Troca de Regime e Dominância Fiscal | • Média móvel de 5 anos > 5% (regime alto BIS[33]) ou inflação YoY > +2 pp acima da média 5 anos (e ≥ 2 pp) por 5 trimestres (eleva chance de recessão em +10 pp[222]); atenção salarial desperta perto de 4% nos EUA[223]. • Dano ao crescimento acima de 7–11% (EM) / 1–3% (AE)[224]; crise aguda em 40% a.a.[225]; muito alta > 100% a.a.[226]; Hiperinflação (Cagan): > 50%/mês[34]. • Espiral salários-preços: ambos acelerando em ≥ 3 de 4 trimestres junto com queda de θCB[220]. | Choque de oferta ou monetização fiscal → π cruza 5% → fim da "desatenção racional" e sincronização de 60% dos preços setoriais[33] → θCB (-), πᵉ (++), indexação (+) → Olivera-Tanzi corrói T/Y real[98] → déficit sobe → emissão monetária cruza o pico de senhoriagem de Cagan (11,5–43,5%/mês nas hiperinflações europeias clássicas[227]) → fuga da moeda local → explosão de π. | Curto/Médio (4–12 trim. de regime moderado a crise; 2–6 trim. em dominância fiscal). | Âncora fiscal e monetária crível: encerrar financiamento monetário do déficit, restaurar autonomia do BC e sustentar juros reais positivos sem "celebração prematura" (que fez 40% das desinflações históricas fracassarem em 5 anos[228]). |
| 2. Crise da Dívida Soberana e Fadiga Fiscal | • EM: D/Y > 50–70%, GFN/Y > 15%, histórico de calotes externos majoritariamente < 60% PNB[56]. • AE: D/Y > 85–100%, GFN/Y > 20%[56]. • Multiplicador fiscal vira nulo/negativo em D/Y > 60%[135]. • Exposição externa: dívida com não residentes > 45%[57]; estresse crescente na razão Int/T (alerta de calibração sugerido no motor em > 15–20%, dado o avanço global de juros sobre receitas sem limiar universal fixo na literatura[65]). | Déficit primário ou recessão → D/Y cruza limiar de intolerância → Ssov (+++) → r > g → Int/T (++) comprime Ginv → g (-) → PB* exigido ultrapassa teto de Fadiga Fiscal (calibrado em > 4% PIB[68]) → fechamento do mercado de rolagem → calote ou monetização (Loop 1). | Médio (4–16 trim. de acúmulo; Imediato 1–2 trim. após bloqueio de rolagem). | Regras fiscais críveis (comprimem spreads mesmo em crises[230]), alongamento da dívida em moeda local[59], ajuste gradual combinado a reformas pró-crescimento, ou reestruturação (haircut) com perda duradoura de reputação[231]. |
| 3. Armadilha da Renda Média (Middle-Income Trap) | • Desacelerações estruturais concentradas em US$ 10.000–11.000 e US$ 15.000–16.000 per capita (PPC 2005)[233], ou platô perto de 10–11% da renda per capita dos EUA (~US$ 8.000 RNB; faixa média US$ 1.136–US$ 13.845[20]). • Apenas 34 países avançaram para alta renda desde 1990; 108 permanecem presos[19]. | Retornos decrescentes da acumulação bruta de capital (estratégia 1i — "dirigir só em 1ª marcha"[20]) → g desacelera enquanto salários sobem → perda de competitividade manufatureira sem avanço de PTF (A) → captura política por incumbentes/estatais trava destruição criativa[19] → estagnação crônica. | Longo (20–40 trim. de perda gradual de dinamismo e PTF). | Sequenciamento 1i → 2i → 3i (WDR 2024): avançar primeiro para Infusão (2i) (abertura contestável, absorção de tecnologia externa, disciplina antitruste e restrição orçamentária dura em estatais) e só depois para Inovação (3i) (mercado de capitais/equity, P&D, propriedade intelectual e talento STEM)[20]. Pular a fase 2i fracassa[20]. |
| 4. Estagflação e Armadilha da Taxa de Sacrifício | • Choque de oferta negativo (energia, alimentos, tarifas sobre insumos[21]) atingindo economia com πᵉ fragilizada ou indexada. • Estagnação (g < 0,5%) simultânea a inflação elevada (π > 6–8%) e u > u*. | Choque de oferta desloca a Curva de Phillips para cima → π (+) e u (+) juntos[238] → afrouxar juros desancora πᵉ (Loop 1); apertar juros impõe a Taxa de Sacrifício (mediana OCDE 1,5% do PIB perdido por -1 pp de inflação, chegando a 3,0% no ajuste Volcker[238]) → recessão eleva u* por histerese[31]. | Curto/Médio (2–10 trim. para instalação; 8–16 trim. para desinflação completa). | Mix cirúrgico: firmeza monetária para reancorar πᵉ (alta credibilidade derruba a taxa de sacrifício[239]), remoção de entraves de oferta (cortar tarifas de insumos, destravar energia) e transferências estritamente focalizadas em P0 sem reaquecer a demanda geral[228]. |
| 5. Parada Súbita (Sudden Stop), Crise Cambial e Doença Holandesa | • Grande déficit em Conta Corrente + reversão abrupta da conta financeira (> 4–5% PIB ou ≥ 2 desvios-padrão[50]). • Reservas < 100% ARA FMI, < 3 meses de importações ou < 100% dívida externa de CP (regra Guidotti-Greenspan[48]). • Agravante bancário: Hiato de Crédito CRgap > +10 pp[40]. | Boom de commodities ou capitais aprecia REER (Doença Holandesa — dobrar mineração causou 15% de apreciação e -20% no setor transacionável em simulação do Banco Mundial para a Mongólia[240]) → déficit externo e dívida em dólar crescem → reversão súbita de fluxos → colapso cambial (overshooting[241]) → αFX·D explode em moeda local → falências, crise bancária e queda média do PIB de ~7%[243]. | Abrupto / Curto (1–3 trim. após reversão de capitais ou ataque especulativo). | Colchão macroprudencial: manter reservas em 100–150% ARA[49], câmbio flexível com fundo soberano/esterilização contra Doença Holandesa, baixa αFX e colchão contracíclico bancário (CCB ativado quando CRgap > +2 pp[41]). |
| 6. Espiral de Informalidade, Erosão Estatal e Agitação Social | • Capacidade fiscal abaixo do ponto de virada T/Y < 12,75–15% PIB[53] ou INF > 35–40% PIB[70]. • Gini Líquido > 0,40 (linha de alerta ONU-Habitat[74]) + alto desemprego jovem (15–24)[245]. • Detonadores imediatos de protestos: alta no nível de preços de alimentos[208], saltos em diesel/gasolina com corrupção WGI < -1,0 ou instabilidade cambial > 8,0[160], ou cortes abruptos de gastos sociais[152]. | Alta carga/burocracia + corrupção → migração para INF ("equilíbrio ruim"[14]) → T/Y cai → Estado corta serviços ou sobrecarga os formais restantes → IQ e moral tributária desabam → custos do crime sobem (3–11% PIB em custos diretos na América Latina, até 14,2% incluindo intangíveis[246]) e RSUI explode → PIB contrai (-0,25 pp média; 3× pior em EMs e 2× maior em crises mistas econômicas/políticas[84]) → insolvência estatal. | Médio/Longo (8–24 trim.) para erosão fiscal; Imediato (1–2 trim.) para explosão de protestos. | Pacto fiscal e formalização: alargar a base cortando isenções distorcivas[71], reduzir cunha sobre salários baixos[177], unificar cadastro e digitalizar pagamentos[71], combater corrupção e entregar serviços públicos visíveis (moral tributária forte reduz INF em 5–10%[70]). |

### Referência Operacional: Métrica ARA do FMI no Módulo Externo

Para avaliar a adequação das reservas internacionais (RES) sem regras arbitrárias, o motor deve aplicar os pesos oficiais da métrica ARA (Assessing Reserve Adequacy) do FMI[48]:

$ARA_{Fixo}=0,30\,D_{ext,CP}+0,20\,OPL+w_{M2}M_2+0,10\,X$

$ARA_{Flutuante}=0,30\,D_{ext,CP}+0,15\,OPL+w_{M2}M_2+0,05\,X$

Aqui, $D_{ext,CP}$ é a dívida externa de curto prazo, $OPL$ representa outros passivos externos líquidos (como capital de portfólio), $M_2$ é a oferta monetária ampla (com peso $w_{M2}=0,10$ em câmbio fixo sem controle de capitais ou $0,05$ com controle; e $0,05$ em câmbio flutuante sem controle ou $0,025$ com controle[49]) e $X$ são as exportações anuais. Uma cobertura $RES/ARA$ entre 100% e 150% caracteriza zona prudencial segura; abaixo de 100%, o motor adiciona penalidades crescentes ao spread soberano e à probabilidade trimestral de Sudden Stop[48].

## Guia de Engenharia do Loop de Simulação e Balanceamento Anti-Exploit

Para rodar essa arquitetura no navegador com estabilidade numérica e baixo uso de CPU, cada tick trimestral deve seguir uma ordem de resolução que respeite a causalidade macroeconômica e feche as identidades contábeis SFC[5]:

- Fase 1 — Pipelines de Atraso e Estoques Lentos: avançar todos os filtros Erlang-2 das políticas fiscais, monetárias e regulatórias anteriores; depreciar e atualizar estoques de capital físico (KP, KG), Capital Humano (H), PTF (A) e PIB Potencial (Y*).

- Fase 2 — Setor Externo, Câmbio e Preços Relativos: calcular saldo comercial (X - M) em função do REER anterior e das tarifas; computar fluxos financeiros em função de (r - r* - Ssov) e controles de capital; atualizar REER, prêmio paralelo (PFX) e Reservas (RES), testando o gatilho de Parada Súbita.

- Fase 3 — Bloco Monetário, Inflação e Expectativas: atualizar o regime inflacionário (média móvel de 5 anos vs. 5%), calcular a inflação trimestral (núcleo via hiato anterior e πᵉ, somado a choques de alimentos/energia, tarifas e repasse cambial), aplicar histerese assimétrica em θCB e πᵉ e atualizar o hiato de crédito (CRgap).

- Fase 4 — Demanda Agregada, Trabalho e Equilíbrio SFC (Gauss-Seidel): resolver simultaneamente (em 5 a 10 iterações até convergência < 10⁻⁵[247]) o consumo ponderado pela MPC de cada classe, o investimento privado, os multiplicadores fiscais dependentes de regime, o PIB Real (Y), o desemprego via Lei de Okun (u) e a Informalidade (INF).

- Fase 5 — Orçamento Público, Olivera-Tanzi e Dívida Soberana: computar a receita tributária efetiva (T) com curvas de Laffer endógenas, fuga de lucros e erosão Olivera-Tanzi (e eventual contrapeso Patinkin); apurar PB e GFN; atualizar D/Y incluindo reavaliação cambial da parcela externa (αFX) e recalcular Ssov e Int/T.

- Fase 6 — Matriz de Classes, Gini e Termômetro Político: aplicar a matriz de transição de Markov modulada ao vetor de classes, recalcular o Gini Líquido, atualizar IQ com histerese assimétrica e computar RSUI (agitação social) e aprovação política por estrato.

### Travas Sistêmicas contra Estratégias Dominantes

Quatro contrapesos estruturais eliminam exploits clássicos de jogos de simulação econômica:

- Contra o "Paraíso Fiscal Infinito" (zerar CIT e PIT): cruzar para baixo do piso de Capacidade Fiscal (T/Y < 12,75%)[53] degrada infraestrutura (KG), segurança, saúde e instituições (IQ), disparando custos de criminalidade e destruindo a própria PTF que atrairia capital — além de provocar retaliação tributária de países pares[119].

- Contra o "Keynesianismo Infinito" (gastar sem teto para zerar desemprego): acima de D/Y > 60% o multiplicador fiscal zera ou inverte[135], o hiato positivo empurra a inflação para o regime alto (> 5%), os spreads soberanos explodem logisticamente[90] e o efeito Olivera-Tanzi seca a arrecadação real[98].

- Contra o "Protecionismo Indolor" (tarifas altas para zerar déficit externo): tarifas apreciam o câmbio real (anulando o ganho comercial[21]), comprimem PTF e produto setorial via insumos encarecidos (-3,9% a -6,4%[21]), elevam preços ao consumidor e alimentam contrabando[46].

- Contra a "Alternância Populista sem Custo" (ligar/desligar medidas extremas a cada eleição): atrasos Erlang-2 impedem colher retornos instantâneos de reformas estruturais, enquanto a histerese assimétrica faz com que perdas de credibilidade monetária (θCB), fechamento de firmas formais (Kaitz extremo) e aumento da NAIRU (u*) persistam por vários mandatos[31].

### Limitações Empíricas e Parâmetros de Perfil Procedural

Diversas magnitudes desta especificação refletem debates empíricos ainda em evolução e devem ser expostas em arquivos JSON de configuração de cenário para maximizar a rejogabilidade procedural. As elasticidades do imposto sobre grandes fortunas variam fortemente conforme o grau de coordenação internacional contra paraísos fiscais[128]; a evidência sobre histerese inflacionária da NAIRU enfrenta contrapontos recentes que questionam o papel do desemprego de longo prazo como barreira inflacionária rígida[248]; o multiplicador elevado de curto prazo (~2,0) em saúde e educação deriva de evidência recente em economias em desenvolvimento com forte demanda reprimida e tende a ser menor em países maduros[83]; e as matrizes de transição de 4 classes para países emergentes apoiam-se em painéis sintéticos (metodologia Dang-Lanjouw) calibrados em conjunto com a persistência quadrienal oficial da OCDE[90]. Ao parametrizar apenas seis atributos iniciais por país — informalidade de base, parcela da dívida em moeda estrangeira (αFX), abertura comercial, qualidade institucional inicial, regime cambial e reserva de commodities — o mesmo núcleo matemático consegue simular com fidelidade tanto uma cidade-estado financeira hiperaberta quanto uma economia emergente exportadora de commodities sob estresse fiscal.

#### Referências citadas

- Democracy 4 - Modding - Positech Games, [https://www.positech.co.uk/democracy4/modding.html](https://www.positech.co.uk/democracy4/modding.html)

- Housing and Advanced manufaturing demand :: Citystate II General, [https://steamcommunity.com/app/1352850/discussions/0/3416559828446256074/](https://steamcommunity.com/app/1352850/discussions/0/3416559828446256074/)

- Why I love it and the "buts": Suggestions after 8 hours in :: Citystate II, [https://steamcommunity.com/app/1352850/discussions/0/2957166487932701193/](https://steamcommunity.com/app/1352850/discussions/0/2957166487932701193/)

- Stock-flow Consistent Modeling through the Ages, [https://www.levyinstitute.org/pubs/wp_745.pdf](https://www.levyinstitute.org/pubs/wp_745.pdf)

- 23 A Stock-Flow Consistent Model of the Monetary Circuit, [https://macrosimulation.org/an_sfc_model](https://macrosimulation.org/an_sfc_model)

- System dynamics - Wikipedia, [https://en.wikipedia.org/wiki/System_dynamics](https://en.wikipedia.org/wiki/System_dynamics)

- (PDF) System Dynamics and Its Contribution to Economics and, [https://www.researchgate.net/publication/338926554_System_Dynamics_and_Its_Contribution_to_Economics_and_Economic_Modeling](https://www.researchgate.net/publication/338926554_System_Dynamics_and_Its_Contribution_to_Economics_and_Economic_Modeling)

- Stock-flow Consistent Macroeconomic Models: a Survey, [https://www.levyinstitute.org/pubs/wp_891.pdf](https://www.levyinstitute.org/pubs/wp_891.pdf)

- How do i lower inflation? :: Citystate II General Discussions, [https://steamcommunity.com/app/1352850/discussions/0/3416559828457780256/](https://steamcommunity.com/app/1352850/discussions/0/3416559828457780256/)

- BUg in Buying/selling dollars and inflation :: Citystate II 综合讨论, [https://steamcommunity.com/app/1352850/discussions/0/3416559391441746960/?l=schinese](https://steamcommunity.com/app/1352850/discussions/0/3416559391441746960/?l=schinese)

- Stock-flow consistent modelling and ecological macroeconomics, [https://www.imk-boeckler.de/data/downloads/OEA/Veranstaltungen/2024/2024_07_29_dafermos_nicolaidi.pdf](https://www.imk-boeckler.de/data/downloads/OEA/Veranstaltungen/2024/2024_07_29_dafermos_nicolaidi.pdf)

- Systems Thinking Part 2 — Stocks, Flows, and Feedback Loops, [https://medium.com/better-systems/systems-thinking-part-2-stocks-flows-and-feedback-loops-b27eadfc200](https://medium.com/better-systems/systems-thinking-part-2-stocks-flows-and-feedback-loops-b27eadfc200)

- Shadow Economies Around the World: Size, Causes, and, [https://www.imf.org/external/pubs/ft/wp/2000/wp0026.pdf](https://www.imf.org/external/pubs/ft/wp/2000/wp0026.pdf)

- Shadow Economies - IMF E-Library, [https://www.elibrary.imf.org/downloadpdf/book/9781589060968/ch01.xml](https://www.elibrary.imf.org/downloadpdf/book/9781589060968/ch01.xml)

- Short and Long-Run Effects of Public Investment - SciRP.org, [https://www.scirp.net/journal/paperinformation?paperid=102091](https://www.scirp.net/journal/paperinformation?paperid=102091)

- Revisiting Public Capital Need - Open Knowledge Repository, [https://openknowledge.worldbank.org/bitstreams/bcc9d0bb-2089-4f08-9ad7-7675ebdda9f3/download](https://openknowledge.worldbank.org/bitstreams/bcc9d0bb-2089-4f08-9ad7-7675ebdda9f3/download)

- Are Fiscal Multipliers Regime-Dependent? A Meta Regression, [https://d-nb.info/1062521366/34](https://d-nb.info/1062521366/34)

- Okun's Law: GDP and Unemployment, [https://ryanoconnellfinance.com/okuns-law/](https://ryanoconnellfinance.com/okuns-law/)

- World Development Report 2024: The Middle-Income Trap, [https://www.worldbank.org/en/publication/wdr2024](https://www.worldbank.org/en/publication/wdr2024)

- World Development Report 2024: The Middle-Income Trap, [https://www.growthacademy.world/reports/2024-middle-income-trap](https://www.growthacademy.world/reports/2024-middle-income-trap)

- The Macroeconomy After Tariffs - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/631111637243460329/pdf/The-Macroeconomy-After-Tariffs.pdf](https://documents1.worldbank.org/curated/en/631111637243460329/pdf/The-Macroeconomy-After-Tariffs.pdf)

- Industrial Policy and Economic Growth, [https://documents1.worldbank.org/curated/en/099835103022630360/pdf/IDU-1207b7ec-acf0-4277-8a3a-e722da76d355.pdf](https://documents1.worldbank.org/curated/en/099835103022630360/pdf/IDU-1207b7ec-acf0-4277-8a3a-e722da76d355.pdf)

- China Gross fixed capital formation (% of GDP), 1952–2024, [https://www.globalmacrodata.com/china/finv_gdp/](https://www.globalmacrodata.com/china/finv_gdp/)

- China Gross Fixed Capital Formation Share from 2015 to 2024, [https://www.nextmsc.com/compass/mei/china-gross-fixed-capital-formation](https://www.nextmsc.com/compass/mei/china-gross-fixed-capital-formation)

- How Does Tax-Progressivity Affect OECD Laffer Curves?, [https://events.bse.eu/live/files/240-mpt14-holterpdf](https://events.bse.eu/live/files/240-mpt14-holterpdf)

- What Have We Learned From Three Decades Of Research On The P, [https://ideas.repec.org/a/bla/jecsur/v28y2014i5p889-916.html](https://ideas.repec.org/a/bla/jecsur/v28y2014i5p889-916.html)

- (PDF) How Productive is Public Capital? A Meta-Analysis, [https://www.researchgate.net/publication/4867375_How_Productive_is_Public_Capital_A_Meta-Analysis](https://www.researchgate.net/publication/4867375_How_Productive_is_Public_Capital_A_Meta-Analysis)

- (PDF) What Have We Learned From the Three Decades of, [https://www.researchgate.net/publication/228767313_What_Have_We_Learned_From_the_Three_Decades_of_Research_on_the_Productivity_of_Public_Capital](https://www.researchgate.net/publication/228767313_What_Have_We_Learned_From_the_Three_Decades_of_Research_on_the_Productivity_of_Public_Capital)

- Okun's Law: Fit at 50? - International Monetary Fund, [https://www.imf.org/external/pubs/ft/wp/2013/wp1310.pdf](https://www.imf.org/external/pubs/ft/wp/2013/wp1310.pdf)

- Does One Law Fit All? Cross-Country Evidence on Okun's Law, [https://fairmodel.econ.yale.edu/ec439/graham.pdf](https://fairmodel.econ.yale.edu/ec439/graham.pdf)

- Hysteresis in unemployment: evidence from OECD estimates of the, [https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2625~f013b1096b.en.pdf](https://www.ecb.europa.eu/pub/pdf/scpwps/ecb.wp2625~f013b1096b.en.pdf)

- The longer the weaker? Incorporating long-term unemployment in a, [https://www.boeckler.de/pdf/v_2021_39_romaniello.pdf](https://www.boeckler.de/pdf/v_2021_39_romaniello.pdf)

- [https://quantitative.cz/wp-content/uploads/2023/03/bispap133.pdf](https://quantitative.cz/wp-content/uploads/2023/03/bispap133.pdf)

- and High Inflations - IMF e-Library, [https://www.elibrary.imf.org/doc/IMF001/04655-9781451860023/04655-9781451860023/Other_formats/ePub/04655-9781452725963.epub](https://www.elibrary.imf.org/doc/IMF001/04655-9781451860023/04655-9781451860023/Other_formats/ePub/04655-9781452725963.epub)

- Expectations' Anchoring and Inflation Persistence, WP/18/280, [https://www.imf.org/-/media/files/publications/wp/2018/wp18280.pdf](https://www.imf.org/-/media/files/publications/wp/2018/wp18280.pdf)

- Inflation Expectations - Open Knowledge Repository, [https://openknowledge.worldbank.org/bitstreams/23ad4eee-da88-594e-8e2e-8a80415b5030/download](https://openknowledge.worldbank.org/bitstreams/23ad4eee-da88-594e-8e2e-8a80415b5030/download)

- How well-anchored are long-term inflation expectations? - the BIS, [https://www.bis.org/publications/working-paper-869-how-well-anchored-are-long-term-inflation-expectations.pdf](https://www.bis.org/publications/working-paper-869-how-well-anchored-are-long-term-inflation-expectations.pdf)

- Transmission Lags of Monetary Policy: A Meta-Analysis, [https://www.ijcb.org/journal/v9n4/transmission-lags-monetary-policy-meta-analysis](https://www.ijcb.org/journal/v9n4/transmission-lags-monetary-policy-meta-analysis)

- Transmission lags of monetary policy: A meta-analysis - EconStor, [https://www.econstor.eu/handle/10419/83468](https://www.econstor.eu/handle/10419/83468)

- Early warning indicators of banking crises: expanding the family, [https://www.bis.org/publications/qr-201803/early-warning-indicators-banking-crises-expanding-family](https://www.bis.org/publications/qr-201803/early-warning-indicators-banking-crises-expanding-family)

- Credit gaps as banking crisis predictors, [https://erudite-upec.univ-gustave-eiffel.fr/fileadmin/public/ERUDITE/erudwp/ERU-15-21-vb-seo.pdf](https://erudite-upec.univ-gustave-eiffel.fr/fileadmin/public/ERUDITE/erudwp/ERU-15-21-vb-seo.pdf)

- exploring leading indicators of banking crisis in case of albania, [https://www.bankofalbania.org/rc/doc/Paper_KOCILLARI_9342.pdf](https://www.bankofalbania.org/rc/doc/Paper_KOCILLARI_9342.pdf)

- The credit-to-GDP gap and countercyclical capital buffers - the BIS, [https://www.bis.org/publications/qr-201403/credit-to-gdp-gap-and-countercyclical-capital-buffers-questions-and-answers](https://www.bis.org/publications/qr-201403/credit-to-gdp-gap-and-countercyclical-capital-buffers-questions-and-answers)

- Why did Brazil deindustrialize so much? Testing the Dutch disease, [https://iepecdg.com.br/wp-content/uploads/2025/04/1-e072025-main.pdf](https://iepecdg.com.br/wp-content/uploads/2025/04/1-e072025-main.pdf)

- The Macroeconomic Consequences of Tariffs, [https://www.aeaweb.org/conference/2020/preliminary/powerpoint/nRZrrK4D](https://www.aeaweb.org/conference/2020/preliminary/powerpoint/nRZrrK4D)

- Parallel Currency Markets in Developing Countries, [https://ies.princeton.edu/pdf/E188.pdf](https://ies.princeton.edu/pdf/E188.pdf)

- The Use of the Parallel Market Rate as a Guide to Setting the Official, [https://www.federalreserve.gov/pubs/ifdp/1996/564/ifdp564.pdf](https://www.federalreserve.gov/pubs/ifdp/1996/564/ifdp564.pdf)

- Reserve management and FX intervention - the BIS, [https://www.bis.org/publications/paper-104-reserve-management-and-fx-intervention.pdf](https://www.bis.org/publications/paper-104-reserve-management-and-fx-intervention.pdf)

- Measuring Reserves and Assessing Reserves Adequacy in, [https://www.elibrary.imf.org/view/journals/002/2023/129/article-A003-en.xml](https://www.elibrary.imf.org/view/journals/002/2023/129/article-A003-en.xml)

- The Relevance of Balance-Sheet Effects and Financial Integration, [https://publications.iadb.org/publications/english/document/Systemic-Sudden-Stops-The-Relevance-of-Balance-Sheet-Effects-and-Financial-Integration.pdf](https://publications.iadb.org/publications/english/document/Systemic-Sudden-Stops-The-Relevance-of-Balance-Sheet-Effects-and-Financial-Integration.pdf)

- WPS5569 - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/904121468325166299/pdf/WPS5569.pdf](https://documents1.worldbank.org/curated/en/904121468325166299/pdf/WPS5569.pdf)

- (PDF) Sudden stops and currency crises - ResearchGate, [https://www.researchgate.net/publication/241675531_Sudden_Stops_and_Currency_Crises](https://www.researchgate.net/publication/241675531_Sudden_Stops_and_Currency_Crises)

- Impacts of tax capacity on development outcomes | GSDRC, [https://gsdrc.org/wp-content/uploads/2017/10/Tax-Capacity-and-development-outcomes.pdf](https://gsdrc.org/wp-content/uploads/2017/10/Tax-Capacity-and-development-outcomes.pdf)

- Tax and Development: New Frontiers of Research and Action, [https://www.cgdev.org/sites/default/files/tax-and-development-new-frontiers-research-and-action.pdf](https://www.cgdev.org/sites/default/files/tax-and-development-new-frontiers-research-and-action.pdf)

- (PDF) VAT attacks! - ResearchGate, [https://www.researchgate.net/publication/5148349_VAT_attacks](https://www.researchgate.net/publication/5148349_VAT_attacks)

- Staff Guidance Note for Public Debt Sustainability Analysis in Market, [https://www.imf.org/external/np/pp/eng/2013/050913.pdf](https://www.imf.org/external/np/pp/eng/2013/050913.pdf)

- The IMF's New Approach - World Bank, [https://www.worldbank.org/content/dam/Worldbank/document/Debt/RBaqir%20The%20IMF's%20New%20Approach%20MAC_DSA.pdf](https://www.worldbank.org/content/dam/Worldbank/document/Debt/RBaqir%20The%20IMF's%20New%20Approach%20MAC_DSA.pdf)

- A Guide and Tool for Projecting Public Gross Financing Needs - IMF, [https://www.imf.org/-/media/files/publications/tnm/2025/english/tnmea2025001.pdf](https://www.imf.org/-/media/files/publications/tnm/2025/english/tnmea2025001.pdf)

- Sovereign debt markets in emerging market and developing ... - OECD, [https://www.oecd.org/en/publications/global-debt-report-2025_8ee42b13-en/full-report/sovereign-debt-markets-in-emerging-market-and-developing-economies_08ce7ef7.html](https://www.oecd.org/en/publications/global-debt-report-2025_8ee42b13-en/full-report/sovereign-debt-markets-in-emerging-market-and-developing-economies_08ce7ef7.html)

- (PDF) How Sustainable Are Public Debt Levels in Emerging Europe?, [https://www.researchgate.net/publication/280233268_How_Sustainable_Are_Public_Debt_Levels_in_Emerging_Europe](https://www.researchgate.net/publication/280233268_How_Sustainable_Are_Public_Debt_Levels_in_Emerging_Europe)

- Public Debt Sustainability and Fiscal Fatigue - FGV Ibre, [https://portalibre.fgv.br/sites/default/files/2026-08/public-debt-sustainability-and.pdf](https://portalibre.fgv.br/sites/default/files/2026-08/public-debt-sustainability-and.pdf)

- STRUCTURAL CHANGES IN EMERGING SOVEREIGN DEBT AND, [https://www.elibrary.imf.org/downloadpdf/book/9781589065048/ch003.xml](https://www.elibrary.imf.org/downloadpdf/book/9781589065048/ch003.xml)

- Fiscal Deficits, Public Debt, and Sovereign Bond Yields, [https://www.imf.org/external/pubs/ft/wp/2010/wp10184.pdf](https://www.imf.org/external/pubs/ft/wp/2010/wp10184.pdf)

- Wayfinding in troubled waters - Agence Française de Développement, [https://www.afd.fr/sites/default/files/2025-07/md66_va_web.pdf](https://www.afd.fr/sites/default/files/2025-07/md66_va_web.pdf)

- Global Financial Stability Report, April 2023, [https://www.imf.org/-/media/files/publications/gfsr/2023/april/english/text.pdf](https://www.imf.org/-/media/files/publications/gfsr/2023/april/english/text.pdf)

- Debt Intolerance Carmen M. Reinhart, Kenneth S. Rogoff ... - NBER, [https://www.nber.org/system/files/working_papers/w9908/w9908.pdf](https://www.nber.org/system/files/working_papers/w9908/w9908.pdf)

- Debt Intolerance - Threshold Level and Composition, [https://documents1.worldbank.org/curated/en/634991591901999238/pdf/Debt-Intolerance-Threshold-Level-and-Composition.pdf](https://documents1.worldbank.org/curated/en/634991591901999238/pdf/Debt-Intolerance-Threshold-Level-and-Composition.pdf)

- Fiscal Fatigue, Fiscal Space and Debt Sustainability in Advanced, [https://www.nber.org/system/files/working_papers/w16782/w16782.pdf](https://www.nber.org/system/files/working_papers/w16782/w16782.pdf)

- Seventh IMF Statistical Forum - Medina-Schneider - Presentation, [https://www.imf.org/-/media/files/conferences/2019/7th-statistics-forum/seventh-imf-statistical-forum-medina-schneider-presentation.pdf](https://www.imf.org/-/media/files/conferences/2019/7th-statistics-forum/seventh-imf-statistical-forum-medina-schneider-presentation.pdf)

- Theoretical Basis of The Shadow Economy and its Relationship with, [https://www.researchgate.net/publication/394235053_Theoretical_Basis_of_The_Shadow_Economy_and_its_Relationship_with_Fiscal_Policy](https://www.researchgate.net/publication/394235053_Theoretical_Basis_of_The_Shadow_Economy_and_its_Relationship_with_Fiscal_Policy)

- Chapter 2 Europe's Shadow Economies: Estimating Size and, [https://www.elibrary.imf.org/display/book/9781513575919/ch003.xml](https://www.elibrary.imf.org/display/book/9781513575919/ch003.xml)

- Tax Evasion and the Shadow Economy, [https://www.ifo.de/DocDL/dicereport414-db4.pdf](https://www.ifo.de/DocDL/dicereport414-db4.pdf)

- Chapter 1 The Evolution of Shadow Economies through the 21st, [https://www.elibrary.imf.org/display/book/9781513575919/ch002.xml](https://www.elibrary.imf.org/display/book/9781513575919/ch002.xml)

- STATE OF THE - UN-Habitat, [https://unhabitat.org/sites/default/files/download-manager-files/State%20of%20the%20World%E2%80%99s%20Cities%2020082009%20-%20Harmonious%20Cities.pdf](https://unhabitat.org/sites/default/files/download-manager-files/State%20of%20the%20World%E2%80%99s%20Cities%2020082009%20-%20Harmonious%20Cities.pdf)

- Agglomeration of Inequality and Pressures for Democratization in, [https://kyotoreview.org/issue-17/agglomeration-of-inequality-and-pressures-for-democratization-in-vietnam-2/](https://kyotoreview.org/issue-17/agglomeration-of-inequality-and-pressures-for-democratization-in-vietnam-2/)

- Estimating the Marginal Propensity to Consume Using the, [https://www.bostonfed.org/-/media/Documents/Workingpapers/PDF/2019/wp1904.pdf](https://www.bostonfed.org/-/media/Documents/Workingpapers/PDF/2019/wp1904.pdf)

- The Fed - Wealth Heterogeneity and Consumer Spending, [https://www.federalreserve.gov/econres/notes/feds-notes/wealth-heterogeneity-and-consumer-spending-20250805.html](https://www.federalreserve.gov/econres/notes/feds-notes/wealth-heterogeneity-and-consumer-spending-20250805.html)

- World Bank Document, [https://documents1.worldbank.org/curated/en/494881468767106577/pdf/multi-page.pdf](https://documents1.worldbank.org/curated/en/494881468767106577/pdf/multi-page.pdf)

- Education and Economic Growth - Eric A. Hanushek, [https://hanushek.stanford.edu/sites/default/files/publications/Hanushek%2BWoessmann%202021%20OxfResEncEcoFin.pdf](https://hanushek.stanford.edu/sites/default/files/publications/Hanushek%2BWoessmann%202021%20OxfResEncEcoFin.pdf)

- Do Better Schools Lead to More Growth? Cognitive Skills, Economic, [https://docs.iza.org/dp4575.pdf](https://docs.iza.org/dp4575.pdf)

- The Effect of Health on Economic Growth: A Production Function, [https://www.gtac.gov.za/wp-content/uploads/2022/02/The-Effect-of-Health-on-Economic-Growth-A-Production-Function-Approach.pdf](https://www.gtac.gov.za/wp-content/uploads/2022/02/The-Effect-of-Health-on-Economic-Growth-A-Production-Function-Approach.pdf)

- PFR Fundamentals: Fiscal Multipliers, [https://documents1.worldbank.org/curated/en/099020426122037419/pdf/P506801-8137cefb-746a-4484-8aff-c659cc50d8af.pdf](https://documents1.worldbank.org/curated/en/099020426122037419/pdf/P506801-8137cefb-746a-4484-8aff-c659cc50d8af.pdf)

- On the Use of Transparent Formulae to Allocate Federal Education, [https://openknowledge.worldbank.org/entities/publication/8127a0c8-176d-5db0-86ca-2f13b69f78d2](https://openknowledge.worldbank.org/entities/publication/8127a0c8-176d-5db0-86ca-2f13b69f78d2)

- The Macroeconomic Effects of Social Unrest - World Bank, [https://thedocs.worldbank.org/en/doc/5f7763d4ef9cf022d2637d73779af303-0370012020/original/Macroeconomic-Impacts-of-Social-Unrest-20201123.pdf](https://thedocs.worldbank.org/en/doc/5f7763d4ef9cf022d2637d73779af303-0370012020/original/Macroeconomic-Impacts-of-Social-Unrest-20201123.pdf)

- THE EFFECTS OF CIVIL UNREST ON ECONOMIC MOBILITY, [https://digitalcommons.spu.edu/cgi/viewcontent.cgi?article=1243&context=honorsprojects](https://digitalcommons.spu.edu/cgi/viewcontent.cgi?article=1243&context=honorsprojects)

- Transmission Lags of Monetary Policy: A Meta-Analysis, [https://meta-analysis.cz/lags/lags2.pdf](https://meta-analysis.cz/lags/lags2.pdf)

- Designing supply chains resilient to nonlinear system dynamics, [https://orca.cardiff.ac.uk/id/eprint/59228/1/2014%20Spiegler%20V%20M.pdf](https://orca.cardiff.ac.uk/id/eprint/59228/1/2014%20Spiegler%20V%20M.pdf)

- Are Hysteresis Effects Nonlinear?, [https://www.oru.se/contentassets/84372fcaa4784b22b5bd7d15e645a560/carnevale---updated.pdf](https://www.oru.se/contentassets/84372fcaa4784b22b5bd7d15e645a560/carnevale---updated.pdf)

- Debt intolerance - Munich Personal RePEc Archive, [https://mpra.ub.uni-muenchen.de/13932/1/MPRA_paper_13932.pdf](https://mpra.ub.uni-muenchen.de/13932/1/MPRA_paper_13932.pdf)

- [unknown_url](http://docs.google.com/unknown_url)

- What is system dynamics? Stocks, flows, and feedback loops, [https://analytica.com/decision-software-comparisons/system-dynamics/](https://analytica.com/decision-software-comparisons/system-dynamics/)

- How Far Are We From The Slippery Slope? The Laffer Curve Revisited, [https://www.nber.org/system/files/working_papers/w15343/w15343.pdf](https://www.nber.org/system/files/working_papers/w15343/w15343.pdf)

- How Far Are We From The Slippery Slope? The Laffer Curve Revisited, [https://www.bportugal.pt/sites/default/files/2008cme_trabandt_uhlig.pdf](https://www.bportugal.pt/sites/default/files/2008cme_trabandt_uhlig.pdf)

- the Laffer Tax Curve in Developing and Emerging Economies - HAL, [https://hal.science/hal-04141686/file/WP_EcoX_2018-44.pdf](https://hal.science/hal-04141686/file/WP_EcoX_2018-44.pdf)

- THE LAFFER CURVE - AN EMPIRICAL ESTIMATION FOR, [https://repositorio.iscte-iul.pt/bitstreams/4b565cba-3970-4042-ae02-cde791775bcc/download](https://repositorio.iscte-iul.pt/bitstreams/4b565cba-3970-4042-ae02-cde791775bcc/download)

- Revenue-Maximizing Corporate Income Taxes: The Laffer Curve in, [https://www.aei.org/wp-content/uploads/2011/10/20070731_Corplaffer7_31_07.pdf?x92559](https://www.aei.org/wp-content/uploads/2011/10/20070731_Corplaffer7_31_07.pdf?x92559)

- How Tax Reform Can Boost Economic Growth Kevin A. Hassett Joh, [https://www.jec.senate.gov/public/_cache/files/f1344462-7537-47b9-bee9-5367fc2e3e44/hassett-tax-reform-testimony.pdf](https://www.jec.senate.gov/public/_cache/files/f1344462-7537-47b9-bee9-5367fc2e3e44/hassett-tax-reform-testimony.pdf)

- Fiscal Revenue and Inflationary Finance in - IMF E-Library, [https://www.elibrary.imf.org/view/journals/001/1990/048/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/001/1990/048/article-A001-en.xml)

- BULLETIN OF ECONOMIC THEORY AND ANALYSIS - DergiPark, [https://dergipark.org.tr/en/download/article-file/4232767](https://dergipark.org.tr/en/download/article-file/4232767)

- An Empirical Test of the Validity of the Olivera– Tanzi and Patinkin, [https://ijcsacademia.com/index.php/journal/article/download/449/404/1415](https://ijcsacademia.com/index.php/journal/article/download/449/404/1415)

- IMF Working Paper, [https://www.elibrary.imf.org/downloadpdf/journals/001/1998/041/001.1998.issue-041-en.pdf](https://www.elibrary.imf.org/downloadpdf/journals/001/1998/041/001.1998.issue-041-en.pdf)

- WP/18/168 - IMF eLibrary, [https://www.elibrary.imf.org/downloadpdf/journals/001/2018/168/article-A000-en.xml](https://www.elibrary.imf.org/downloadpdf/journals/001/2018/168/article-A000-en.xml)

- International Corporate Tax Avoidance: A Review of the Channels, [https://www.researchgate.net/publication/326606978_International_Corporate_Tax_Avoidance_A_Review_of_the_Channels_Magnitudes_and_Blind_Spots](https://www.researchgate.net/publication/326606978_International_Corporate_Tax_Avoidance_A_Review_of_the_Channels_Magnitudes_and_Blind_Spots)

- Do Higher Corporate Taxes Reduce Wages? Micro Evidence from, [https://www.aeaweb.org/articles?id=10.1257/aer.20130570](https://www.aeaweb.org/articles?id=10.1257/aer.20130570)

- Do Higher Corporate Taxes Reduce Wages? Micro Evidence from, [https://www.econstor.eu/bitstream/10419/171163/1/wp-2017-241-fuest-peichl-siegloch-corporate-taxes.pdf](https://www.econstor.eu/bitstream/10419/171163/1/wp-2017-241-fuest-peichl-siegloch-corporate-taxes.pdf)

- Which Workers Bear the Burden of Corporate Taxation and Which, [https://oxfordtax.sbs.ox.ac.uk/which-workers-bear-the-burden-of-corporate-taxation-and-which-firms-can-pass-it-on-micro-evidence-fr](https://oxfordtax.sbs.ox.ac.uk/which-workers-bear-the-burden-of-corporate-taxation-and-which-firms-can-pass-it-on-micro-evidence-fr)

- Can VAT Cuts and Anti-Profiteering Measures Dampen the Effects of, [https://dtortarolo.github.io/WebPage/VAT_inflation.pdf](https://dtortarolo.github.io/WebPage/VAT_inflation.pdf)

- Why VAT Pass-Through Varies Across Countries - AWS, [https://sdaro.s3.eu-central-1.amazonaws.com/public/vat_market_countries/vat_market_countries.pdf](https://sdaro.s3.eu-central-1.amazonaws.com/public/vat_market_countries/vat_market_countries.pdf)

- Asymmetric Incidence of Value-Added Taxes - NBER, [https://www.nber.org/system/files/working_papers/w23849/w23849.pdf](https://www.nber.org/system/files/working_papers/w23849/w23849.pdf)

- Informality, Consumption Taxes and Redistribution - IFS, [https://ifs.org.uk/sites/default/files/output_url_files/WP202014-Informality-Consumption-Taxes-and-Redistribution-1.pdf](https://ifs.org.uk/sites/default/files/output_url_files/WP202014-Informality-Consumption-Taxes-and-Redistribution-1.pdf)

- Does the VAT Reach Informal Prices? - Ana Paula Franco, [https://www.apfrancocarruitero.com/hi/vat.pdf](https://www.apfrancocarruitero.com/hi/vat.pdf)

- Responses of Taxable Income - Dario Tortarolo, [https://dtortarolo.com.ar/teaching/3080/taxableincome_new.pdf](https://dtortarolo.com.ar/teaching/3080/taxableincome_new.pdf)

- Estimating Taxable Income Responses Using Danish Tax Reforms, [https://kraka.dk/wp-content/uploads/kleven-schultz_aej-pol_aug2013.pdf](https://kraka.dk/wp-content/uploads/kleven-schultz_aej-pol_aug2013.pdf)

- migration and wage effects of taxing top earners: evidence from the, [https://eml.berkeley.edu/~saez/kleven-landais-saez-schultzQJE13danishscheme.pdf](https://eml.berkeley.edu/~saez/kleven-landais-saez-schultzQJE13danishscheme.pdf)

- VAT Compliance, Trade, and Institutions*, [https://www.sbs.ox.ac.uk/sites/default/files/2020-06/Smart_M_vatcompliancetradeandinstitutions.pdf](https://www.sbs.ox.ac.uk/sites/default/files/2020-06/Smart_M_vatcompliancetradeandinstitutions.pdf)

- Closing the Gap: How Tax Administration Performance Shapes, [https://www.elibrary.imf.org/view/journals/001/2025/209/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/001/2025/209/article-A001-en.xml)

- The Double Dividend of a Joint Tariff and VAT Reform, [https://openknowledge.worldbank.org/bitstreams/09a066ca-ae8b-4f3b-9409-7096929c47e4/download](https://openknowledge.worldbank.org/bitstreams/09a066ca-ae8b-4f3b-9409-7096929c47e4/download)

- Corporate Tax Statistics 2025 - OECD, [https://www.oecd.org/en/publications/corporate-tax-statistics-2025_6a915941-en.html](https://www.oecd.org/en/publications/corporate-tax-statistics-2025_6a915941-en.html)

- Intangible Yet Real: Spillovers from Corporate Income Taxation in, [https://www.elibrary.imf.org/display/book/9798229055079/CH003.xml](https://www.elibrary.imf.org/display/book/9798229055079/CH003.xml)

- Do Higher Corporate Taxes Reduce Wages? - iza@liser, [https://www.iza.org/publications/dp/9606/do-higher-corporate-taxes-reduce-wages](https://www.iza.org/publications/dp/9606/do-higher-corporate-taxes-reduce-wages)

- House Prices and Immovable Property Taxes: Evidence from OECD, [https://www.csef.it/WP/wp444.pdf](https://www.csef.it/WP/wp444.pdf)

- The dynamic of a tax on land value : concepts, models and impact, [https://arxiv.org/html/2511.21766v1](https://arxiv.org/html/2511.21766v1)

- Reforming the Tax on Immovable Property - OECD, [https://www.oecd.org/en/publications/reforming-the-tax-on-immovable-property_5js30tw0n7kg-en.html](https://www.oecd.org/en/publications/reforming-the-tax-on-immovable-property_5js30tw0n7kg-en.html)

- The Incidence and Efficiency of Land Value Taxation*, [https://ckwroblewski.github.io/research/LVT_draft.pdf](https://ckwroblewski.github.io/research/LVT_draft.pdf)

- What would a land value tax actually do? - Tax Policy Associates, [https://taxpolicy.org.uk/2026/07/12/what-would-a-land-value-tax-actually-do/](https://taxpolicy.org.uk/2026/07/12/what-would-a-land-value-tax-actually-do/)

- THE PROPERTY TAX AS A TAX ON VALUE: DEADWEIGHT LOSS, [http://fmwww.bc.edu/ec-p/wp532.pdf](http://fmwww.bc.edu/ec-p/wp532.pdf)

- (PDF) The Property Tax as a Tax on Value: Deadweight Loss, [https://www.researchgate.net/publication/5148307_The_Property_Tax_as_a_Tax_on_Value_Deadweight_Loss](https://www.researchgate.net/publication/5148307_The_Property_Tax_as_a_Tax_on_Value_Deadweight_Loss)

- Taxing Our WealthFlorian Scheuer is the UBS Professor of ... - NBER, [https://www.nber.org/system/files/working_papers/w28150/w28150.pdf](https://www.nber.org/system/files/working_papers/w28150/w28150.pdf)

- Should Europe introduce a progressive wealth tax? - Aaltodoc, [https://aaltodoc.aalto.fi/bitstreams/554c4c05-63ac-477b-9d4a-f548c8126b8b/download](https://aaltodoc.aalto.fi/bitstreams/554c4c05-63ac-477b-9d4a-f548c8126b8b/download)

- GLOBAL TAX EVASION, [https://taxobservatory.world/www-site/uploads/2023/10/global_tax_evasion_report_24.pdf](https://taxobservatory.world/www-site/uploads/2023/10/global_tax_evasion_report_24.pdf)

- Import Tariffs and the Systematic Response of Monetary Policy, [http://lukashack.com/files/tariffmp/TariffsMP.pdf](http://lukashack.com/files/tariffmp/TariffsMP.pdf)

- Macroeconomic Consequences of Tariffs, WP/19/9, January 2019, [https://www.imf.org/-/media/files/publications/wp/2019/wp1909.pdf](https://www.imf.org/-/media/files/publications/wp/2019/wp1909.pdf)

- Macroeconomic effects of increased import tariffs, [https://www.riksbank.se/globalassets/media/rapporter/staff-memo/engelska/2025/macroeconomic-effects-of-increased-import-tariffs.pdf](https://www.riksbank.se/globalassets/media/rapporter/staff-memo/engelska/2025/macroeconomic-effects-of-increased-import-tariffs.pdf)

- The Macroeconomic Effects of Trade Tariffs: Revisiting the Lerner, [https://circabc.europa.eu/d/d/workspace/SpacesStore/89ab27a6-9994-49c0-aeb7-643a33f139ee/Section3_Pescatori20180208.pdf](https://circabc.europa.eu/d/d/workspace/SpacesStore/89ab27a6-9994-49c0-aeb7-643a33f139ee/Section3_Pescatori20180208.pdf)

- (PDF) How Big (Small?) Are Fiscal Multipliers? - ResearchGate, [https://www.researchgate.net/publication/228300362_How_Big_Small_Are_Fiscal_Multipliers](https://www.researchgate.net/publication/228300362_How_Big_Small_Are_Fiscal_Multipliers)

- Fiscal Multipliers : Size, Determinants, and Use in Macroeconomic, [https://www.imf.org/external/pubs/ft/tnm/2014/tnm1404.pdf](https://www.imf.org/external/pubs/ft/tnm/2014/tnm1404.pdf)

- What fiscal policy is most effective? A Meta Regression Analysis, [https://www.econstor.eu/bitstream/10419/105983/1/imk-wp_117_2013.pdf](https://www.econstor.eu/bitstream/10419/105983/1/imk-wp_117_2013.pdf)

- The effectiveness of infrastructure investment as a fiscal stimulus, [https://blogs.worldbank.org/en/ppps/effectiveness-infrastructure-investment-fiscal-stimulus-what-weve-learned](https://blogs.worldbank.org/en/ppps/effectiveness-infrastructure-investment-fiscal-stimulus-what-weve-learned)

- Fiscal multipliers: a review | Talouspolitiikan arviointineuvosto, [https://talouspolitiikanarviointineuvosto.fi/wp-content/uploads/2020/05/fiscal_multiplier_review.pdf](https://talouspolitiikanarviointineuvosto.fi/wp-content/uploads/2020/05/fiscal_multiplier_review.pdf)

- How Big (Small?) are Fiscal Multipliers? - International Monetary Fund, [https://www.imf.org/external/pubs/ft/wp/2011/wp1152.pdf](https://www.imf.org/external/pubs/ft/wp/2011/wp1152.pdf)

- A REVIEW OF FISCAL STIMULUS OPTIONS AND IMPACT ON, [https://set.odi.org/wp-content/uploads/2022/01/Fiscal-multipliers-review.pdf](https://set.odi.org/wp-content/uploads/2022/01/Fiscal-multipliers-review.pdf)

- Fiscal multipliers and structural economic characteristics, [http://publicatio.bibl.u-szeged.hu/27226/3/33770357_megjelent.pdf](http://publicatio.bibl.u-szeged.hu/27226/3/33770357_megjelent.pdf)

- Which Fiscal Multipliers Are Regime‐Dependent? A Meta, [https://ideas.repec.org/a/bla/jecsur/v32y2018i4p1160-1182.html](https://ideas.repec.org/a/bla/jecsur/v32y2018i4p1160-1182.html)

- What fiscal policy is most effective? A meta-regression analysis, [https://ideas.repec.org/a/oup/oxecpp/v67y2015i3p553-580..html](https://ideas.repec.org/a/oup/oxecpp/v67y2015i3p553-580..html)

- The Fiscal Multiplier of Public Investment: The Role of Corporate, [https://www.elibrary.imf.org/view/journals/001/2020/199/article-A001-en.xml](https://www.elibrary.imf.org/view/journals/001/2020/199/article-A001-en.xml)

- The effects of income distribution and fiscal policy on growth, [https://www.postkeynesian.net/downloads/working-papers/PKWP1703.pdf](https://www.postkeynesian.net/downloads/working-papers/PKWP1703.pdf)

- What fiscal policy is most effective? A meta-regression analysis, [https://www.researchgate.net/publication/277616082_What_fiscal_policy_is_most_effective_A_meta-regression_analysis](https://www.researchgate.net/publication/277616082_What_fiscal_policy_is_most_effective_A_meta-regression_analysis)

- The Role of Cognitive Skills in Economic Development, [https://hanushek.stanford.edu/sites/default/files/publications/Hanushek%2BWoessmann%202008%20JEL%2046%283%29.pdf](https://hanushek.stanford.edu/sites/default/files/publications/Hanushek%2BWoessmann%202008%20JEL%2046%283%29.pdf)

- Life Expectancy and Economic Growth, [https://docs.iza.org/dp4160.pdf](https://docs.iza.org/dp4160.pdf)

- The distribution of wealth and the marginal propensity to consume, [https://www.econstor.eu/bitstream/10419/195559/1/1015527167.pdf](https://www.econstor.eu/bitstream/10419/195559/1/1015527167.pdf)

- On Shaky Ground? Income Instability and Economic Insecurity in, [https://unece.org/sites/default/files/2024-11/Social%20policies_OECD_paper.pdf](https://unece.org/sites/default/files/2024-11/Social%20policies_OECD_paper.pdf)

- Social Unrests and Fuel Prices: The Role of Macroeconomic, Social, [https://www.researchgate.net/publication/375093732_Social_Unrests_and_Fuel_Prices_The_Role_of_Macroeconomic_Social_and_Institutional_Factors](https://www.researchgate.net/publication/375093732_Social_Unrests_and_Fuel_Prices_The_Role_of_Macroeconomic_Social_and_Institutional_Factors)

- Evidence from Cash Transfer Programs1 - MIT Economics, [https://economics.mit.edu/sites/default/files/publications/Labor%20Supply%20-%20Manuscript.pdf](https://economics.mit.edu/sites/default/files/publications/Labor%20Supply%20-%20Manuscript.pdf)

- Labor Supply Responses and the Value of Welfare Transfers, [https://www.unicreditgroup.eu/content/dam/unicreditgroup-eu/ucfoundation/WorkingPapers/2019/wp-124-EEA-Young-Econ-BPA-Giupponi.pdf](https://www.unicreditgroup.eu/content/dam/unicreditgroup-eu/ucfoundation/WorkingPapers/2019/wp-124-EEA-Young-Econ-BPA-Giupponi.pdf)

- Lecture 9: Unemployment Insurance - Paris School of Economics, [https://www.parisschoolofeconomics.com/bozio-antoine/fr/documents/Welfare-lecture9.pdf](https://www.parisschoolofeconomics.com/bozio-antoine/fr/documents/Welfare-lecture9.pdf)

- industrial policy: managing trade-offs to promote growth and resilience, [https://www.imf.org/-/media/files/publications/weo/2025/october/english/ch3.pdf](https://www.imf.org/-/media/files/publications/weo/2025/october/english/ch3.pdf)

- Industrial Policy Effects and the Case for Competition, [https://documents1.worldbank.org/curated/en/548701601014977452/pdf/Equitable-Growth-Finance-and-Institutions-Insight-Industrial-Policy-Effects-and-the-Case-for-Competition.pdf](https://documents1.worldbank.org/curated/en/548701601014977452/pdf/Equitable-Growth-Finance-and-Institutions-Insight-Industrial-Policy-Effects-and-the-Case-for-Competition.pdf)

- IMF Fiscal Monitor, April 2026. Fiscal Policy under Pressure: High, [https://www.imf.org/-/media/files/publications/fiscal-monitor/2026/april/english/text.pdf](https://www.imf.org/-/media/files/publications/fiscal-monitor/2026/april/english/text.pdf)

- MACRO POVERTY OUTLOOK - World Bank, [https://thedocs.worldbank.org/en/doc/65cf93926fdb3ea23b72f277fc249a72-0500042021/related/mpo-menaap.pdf](https://thedocs.worldbank.org/en/doc/65cf93926fdb3ea23b72f277fc249a72-0500042021/related/mpo-menaap.pdf)

- Social Unrests and Fuel Prices - International Monetary Fund, [https://www.imf.org/-/media/files/publications/wp/2023/english/wpiea2023228-print-pdf.pdf](https://www.imf.org/-/media/files/publications/wp/2023/english/wpiea2023228-print-pdf.pdf)

- Why Fiscal Multipliers Matter for Central Banks? - Suara SEACEN, [https://suara.seacen.org/not-all-fiscal-cuts-are-created-equal-why-fiscal-multipliers-matter-for-central-banks/](https://suara.seacen.org/not-all-fiscal-cuts-are-created-equal-why-fiscal-multipliers-matter-for-central-banks/)

- Inequality and Labor Market Institutions - IMF E-Library, [https://www.elibrary.imf.org/downloadpdf/view/journals/006/2015/014/006.2015.issue-014-en.pdf](https://www.elibrary.imf.org/downloadpdf/view/journals/006/2015/014/006.2015.issue-014-en.pdf)

- Minimum Wages and Informality - NBER, [https://www.nber.org/system/files/working_papers/w34445/w34445.pdf](https://www.nber.org/system/files/working_papers/w34445/w34445.pdf)

- Inflation mechanisms, expectations and monetary policy - the BIS, [https://www.bis.org/publications/paper-89-inflation-mechanisms-expectations-and-monetary-policy.pdf](https://www.bis.org/publications/paper-89-inflation-mechanisms-expectations-and-monetary-policy.pdf)

- (PDF) The employment effect of minimum wage using 77, [https://www.researchgate.net/publication/378071500_The_employment_effect_of_minimum_wage_using_77_international_studies_since_1992_A_meta-analysis](https://www.researchgate.net/publication/378071500_The_employment_effect_of_minimum_wage_using_77_international_studies_since_1992_A_meta-analysis)

- minimum wages, unemployment and informality, [https://www.aeaweb.org/conference/2014/retrieve.php?pdfid=818](https://www.aeaweb.org/conference/2014/retrieve.php?pdfid=818)

- The Impact of the Minimum Wage on Firm Destruction, Employment, [https://documents1.worldbank.org/curated/en/922261550256034160/pdf/WPS8749.pdf](https://documents1.worldbank.org/curated/en/922261550256034160/pdf/WPS8749.pdf)

- The Impact of Employment Protection Legislation on the, [https://mpra.ub.uni-muenchen.de/63329/1/MPRA_paper_63329.pdf](https://mpra.ub.uni-muenchen.de/63329/1/MPRA_paper_63329.pdf)

- Employment protection and labour market adjustment in OECD, [https://www.ilo.org/media/307601/download](https://www.ilo.org/media/307601/download)

- Does Formal Work Pay? The Role of Labor Taxation and Social, [https://repec.iza.org/dp6313.pdf](https://repec.iza.org/dp6313.pdf)

- Job Protection Legislation and Productivity Growth in OECD Countries, [https://d-nb.info/138507776X/34](https://d-nb.info/138507776X/34)

- Full Report: Recent trends in employment protection legislation, [https://www.oecd.org/en/publications/recent-trends-in-employment-protection-legislation_9be9d121-en/full-report.html](https://www.oecd.org/en/publications/recent-trends-in-employment-protection-legislation_9be9d121-en/full-report.html)

- Labor Institutions and Their Impact on Shadow Economies in Europe, [https://openknowledge.worldbank.org/bitstreams/ce1a8237-56f7-5afc-9ff1-eae4d3609981/download](https://openknowledge.worldbank.org/bitstreams/ce1a8237-56f7-5afc-9ff1-eae4d3609981/download)

- Tax Wedge and its Impact on Employment in OECD Countries, [https://www.researchgate.net/publication/393612924_Tax_Wedge_and_its_Impact_on_Employment_in_OECD_Countries](https://www.researchgate.net/publication/393612924_Tax_Wedge_and_its_Impact_on_Employment_in_OECD_Countries)

- The Unequal Incidence of Payroll Taxes with Imperfect Competition, [https://arxiv.org/pdf/2210.15776](https://arxiv.org/pdf/2210.15776)

- Effects of Payroll Taxes on Employment and Wages: Evidence from, [https://kingcenter.stanford.edu/sites/g/files/sbiybj16611/files/media/file/134wp_0.pdf](https://kingcenter.stanford.edu/sites/g/files/sbiybj16611/files/media/file/134wp_0.pdf)

- The effect of payroll taxes on employment and wages under high, [https://www.econstor.eu/bitstream/10419/152395/1/815900228.pdf](https://www.econstor.eu/bitstream/10419/152395/1/815900228.pdf)

- POWER from the PEOPLE - International Monetary Fund, [https://www.imf.org/external/pubs/ft/fandd/2015/03/pdf/jaumotte.pdf](https://www.imf.org/external/pubs/ft/fandd/2015/03/pdf/jaumotte.pdf)

- Hysteresis in Unemployment - NBER, [https://www.nber.org/system/files/working_papers/w2035/w2035.pdf](https://www.nber.org/system/files/working_papers/w2035/w2035.pdf)

- Working paper, [https://ife.eco/ofce/pdf/dtravail/WP2016-24.pdf](https://ife.eco/ofce/pdf/dtravail/WP2016-24.pdf)

- Changes in monetary regimes and the identification of ... - EconStor, [https://www.econstor.eu/bitstream/10419/197845/1/1011052482.pdf](https://www.econstor.eu/bitstream/10419/197845/1/1011052482.pdf)

- On the Distributional Effects of Conventional Monetary Policy and, [https://www.banque-france.fr/system/files/2025-07/WP996.pdf](https://www.banque-france.fr/system/files/2025-07/WP996.pdf)

- monetary policy, inflation, and income inequality in developing, [https://www.researchgate.net/publication/393362153_MONETARY_POLICY_INFLATION_AND_INCOME_INEQUALITY_IN_DEVELOPING_COUNTRIES](https://www.researchgate.net/publication/393362153_MONETARY_POLICY_INFLATION_AND_INCOME_INEQUALITY_IN_DEVELOPING_COUNTRIES)

- Exchange and Capital Controls as Barriers to Trade - WP/98/81, [https://www.imf.org/external/pubs/ft/wp/wp9881.pdf](https://www.imf.org/external/pubs/ft/wp/wp9881.pdf)

- Exchange Controls and Parallel Market Economies in Sub-Saharan, [https://documents1.worldbank.org/curated/en/377061468749381424/pdf/multi0page.pdf](https://documents1.worldbank.org/curated/en/377061468749381424/pdf/multi0page.pdf)

- Shadow Economy and Tax Evasion - MDPI, [https://mdpi-res.com/bookfiles/book/10566/Shadow_Economy_and_Tax_Evasion.pdf?v=1788138693](https://mdpi-res.com/bookfiles/book/10566/Shadow_Economy_and_Tax_Evasion.pdf?v=1788138693)

- Socio-economic Factors of Tax Compliance: An Empirical Study of, [https://mpra.ub.uni-muenchen.de/108278/1/MPRA_paper_108278.pdf](https://mpra.ub.uni-muenchen.de/108278/1/MPRA_paper_108278.pdf)

- June 2025 Update to Global Poverty Lines - World Bank, [https://www.worldbank.org/en/news/factsheet/2025/06/05/june-2025-update-to-global-poverty-lines](https://www.worldbank.org/en/news/factsheet/2025/06/05/june-2025-update-to-global-poverty-lines)

- Regional Poverty and Inequality Update Latin America and the, [https://documents1.worldbank.org/curated/en/099102225164046802/pdf/P506095-c44a6c5f-7f81-4351-a4f9-2d7bb81895c7.pdf](https://documents1.worldbank.org/curated/en/099102225164046802/pdf/P506095-c44a6c5f-7f81-4351-a4f9-2d7bb81895c7.pdf)

- Jobs at the Center of Poverty Eradication: Overview, [https://openknowledge.worldbank.org/bitstreams/f3b5fcaa-ad60-46c9-ae4f-32e6ecbcd980/download](https://openknowledge.worldbank.org/bitstreams/f3b5fcaa-ad60-46c9-ae4f-32e6ecbcd980/download)

- Poverty, vulnerability, and the middle class in Latin America, [https://www.researchgate.net/publication/306340380_Poverty_vulnerability_and_the_middle_class_in_Latin_America](https://www.researchgate.net/publication/306340380_Poverty_vulnerability_and_the_middle_class_in_Latin_America)

- Reclaiming Momentum Towards Prosperity - World Bank Document, [https://documents1.worldbank.org/curated/en/099091525013042836/pdf/P175093-d60dd368-43f0-48b3-abd3-eb0e4af49ef9.pdf](https://documents1.worldbank.org/curated/en/099091525013042836/pdf/P175093-d60dd368-43f0-48b3-abd3-eb0e4af49ef9.pdf)

- [https://repositorio-digital.cide.edu/bitstream/handle/11651/3239/Stampini2016_Article_PovertyVulnerabilityAndTheMidd.pdf?sequence=1](https://repositorio-digital.cide.edu/bitstream/handle/11651/3239/Stampini2016_Article_PovertyVulnerabilityAndTheMidd.pdf?sequence=1)

- World Bank Document, [https://openknowledge.worldbank.org/bitstreams/522c2cc2-93f6-56bb-bc8a-32cc85ed2604/download](https://openknowledge.worldbank.org/bitstreams/522c2cc2-93f6-56bb-bc8a-32cc85ed2604/download)

- WPS4594 - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/253001468150585777/pdf/wps4594.pdf](https://documents1.worldbank.org/curated/en/253001468150585777/pdf/wps4594.pdf)

- Fiscal Policy and MPC Heterogeneity - Stanford University, [https://web.stanford.edu/~pista/MPC.pdf](https://web.stanford.edu/~pista/MPC.pdf)

- Estimating the Marginal Propensity to Consume using the, [https://equitablegrowth.org/wp-content/uploads/2018/05/04192018-WP-marginal-propensity-consume.pdf](https://equitablegrowth.org/wp-content/uploads/2018/05/04192018-WP-marginal-propensity-consume.pdf)

- The Middle Class Consensus and Economic Development, [https://openknowledge.worldbank.org/entities/publication/5120532b-169a-5b20-920c-5962350d27af](https://openknowledge.worldbank.org/entities/publication/5120532b-169a-5b20-920c-5962350d27af)

- The G20 and the promotion of equal opportunities - Portal Gov.br, [http://www.gov.br/g20/pt-br/trilhas/trilha-de-sherpas/desenvolvimento/the-g20-and-the-promotion-of-equal-opportunities-oecd.pdf/@@download/file](http://www.gov.br/g20/pt-br/trilhas/trilha-de-sherpas/desenvolvimento/the-g20-and-the-promotion-of-equal-opportunities-oecd.pdf/@@download/file)

- A Broken Social Elevator? How to Promote Social Mobility, [https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2018/09/OECD_Social-mobility-2018-Overview-MainFindings.pdf](https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2018/09/OECD_Social-mobility-2018-Overview-MainFindings.pdf)

- Wealth Heterogeneity and the Marginal Propensity to Consume out, [https://crest.science/RePEc/wpstorage/2022-02.pdf](https://crest.science/RePEc/wpstorage/2022-02.pdf)

- Latent Heterogeneity in the Marginal Propensity to Consume - NBER, [https://www.nber.org/system/files/working_papers/w32523/w32523.pdf](https://www.nber.org/system/files/working_papers/w32523/w32523.pdf)

- ECONOMIC AND SOCIAL MOBILITY, [https://www.citiwarrants.com/home/upload/citi_research/rsch_pdf_30163941.pdf](https://www.citiwarrants.com/home/upload/citi_research/rsch_pdf_30163941.pdf)

- Economic Mobility in Europe and Central Asia - World Bank Document, [https://openknowledge.worldbank.org/server/api/core/bitstreams/a7b3abb1-d6f4-5e50-a02f-f734008c861f/content](https://openknowledge.worldbank.org/server/api/core/bitstreams/a7b3abb1-d6f4-5e50-a02f-f734008c861f/content)

- II. The distributional footprint of monetary policy - the BIS, [https://www.bis.org/publications/aer-2021/distributional-footprint-monetary-policy](https://www.bis.org/publications/aer-2021/distributional-footprint-monetary-policy)

- 04/2026 - MACRO POVERTY OUTLOOK - World Bank, [https://thedocs.worldbank.org/en/doc/77351105a334213c64122e44c2efe523-0500072021/related/mpo-sm26.pdf](https://thedocs.worldbank.org/en/doc/77351105a334213c64122e44c2efe523-0500072021/related/mpo-sm26.pdf)

- Low-income countries hit hardest by global food price inflation, [https://www.fao.org/statistics/highlights-archive/highlights-detail/low-income-countries-hit-hardest-by-global-food-price-inflation/en](https://www.fao.org/statistics/highlights-archive/highlights-detail/low-income-countries-hit-hardest-by-global-food-price-inflation/en)

- RISING FOOD PRICES, FOOD PRICE VOLATILITY, AND SOCIAL, [https://academic.oup.com/ajae/article-pdf/97/1/1/16648732/aau038.pdf](https://academic.oup.com/ajae/article-pdf/97/1/1/16648732/aau038.pdf)

- SOCIAL MOBILITY AS A KEY TO SUCCESS FOR ECONOMIC, [https://blog.oecd-berlin.de/wp-content/uploads/2023/03/Presentation_Romina-Boarini_Observatory-on-Social-Mobility.pdf](https://blog.oecd-berlin.de/wp-content/uploads/2023/03/Presentation_Romina-Boarini_Observatory-on-Social-Mobility.pdf)

- Rising Food Prices, Food Price Volatility, and Social Unrest, [http://marcfbellemare.com/wordpress/wp-content/uploads/2012/08/BellemareFoodRiotsAugust2012.pdf](http://marcfbellemare.com/wordpress/wp-content/uploads/2012/08/BellemareFoodRiotsAugust2012.pdf)

- Poverty Impact of Food Price Shocks and Policies, [https://openknowledge.worldbank.org/bitstreams/24f64d80-ec56-5f38-971f-c07cae374505/download](https://openknowledge.worldbank.org/bitstreams/24f64d80-ec56-5f38-971f-c07cae374505/download)

- Monetary Policy and Inequality, [https://ora.ox.ac.uk/objects/uuid:742c582e-9b4f-44b0-be01-76289f505816/files/swm117r113](https://ora.ox.ac.uk/objects/uuid:742c582e-9b4f-44b0-be01-76289f505816/files/swm117r113)

- Monetary Policy and Inequality, [https://www.econ.ku.dk/cebi/publikationer/journals/AJJP2022_MPandInequality-FINAL.pdf](https://www.econ.ku.dk/cebi/publikationer/journals/AJJP2022_MPandInequality-FINAL.pdf)

- Monetary Policy's Distributional Effects – IMF F&D, [https://www.imf.org/external/pubs/ft/fandd/2021/06/distributional-effects-of-monetary-policy-budina-fratto-igan-poirson.htm](https://www.imf.org/external/pubs/ft/fandd/2021/06/distributional-effects-of-monetary-policy-budina-fratto-igan-poirson.htm)

- Monetary policy and earnings inequality: inflation dependencies, [https://www.bis.org/publications/working-paper-1271-monetary-policy-and-earnings-inequality-inflation-dependencies.pdf](https://www.bis.org/publications/working-paper-1271-monetary-policy-and-earnings-inequality-inflation-dependencies.pdf)

- [https://documents1.worldbank.org/curated/en/647651468053711367/pdf/Economic-mobility-and-the-rise-of-the-Latin-American-middle-class.pdf](https://documents1.worldbank.org/curated/en/647651468053711367/pdf/Economic-mobility-and-the-rise-of-the-Latin-American-middle-class.pdf)

- Debt intolerance - Wikipedia, [https://en.wikipedia.org/wiki/Debt_intolerance](https://en.wikipedia.org/wiki/Debt_intolerance)

- PUBLIC DEBT SUSTAINABILITY AND FISCAL SPACE IN, [https://www.bank.lv/images/pielikumi/fails/3_Varek_Elerin.pdf](https://www.bank.lv/images/pielikumi/fails/3_Varek_Elerin.pdf)

- Wage-Price Spirals: What is the Historical Evidence? - IMF, [https://www.imf.org/-/media/files/publications/wp/2022/english/wpiea2022221-print-pdf.pdf](https://www.imf.org/-/media/files/publications/wp/2022/english/wpiea2022221-print-pdf.pdf)

- Wage-Price Spirals: What is the Historical Evidence?, [https://www.rba.gov.au/publications/confs/2023/pdf/rba-conference-2023-alvarez-bluedorn-hansen-huang-pugacheva-sollaci-presentation.pdf](https://www.rba.gov.au/publications/confs/2023/pdf/rba-conference-2023-alvarez-bluedorn-hansen-huang-pugacheva-sollaci-presentation.pdf)

- Wage-Price Spirals: What is the Historical Evidence? - ResearchGate, [https://www.researchgate.net/publication/365679734_Wage-Price_Spirals_What_is_the_Historical_Evidence](https://www.researchgate.net/publication/365679734_Wage-Price_Spirals_What_is_the_Historical_Evidence)

- [https://www.suerf.org/publications/suerf-policy-notes-and-briefs/the-two-faces-of-inflation-classifying-high-and-low-inflation-regimes-based-on-a-century-of-data/](https://www.suerf.org/publications/suerf-policy-notes-and-briefs/the-two-faces-of-inflation-classifying-high-and-low-inflation-regimes-based-on-a-century-of-data/)

- A New Framework for Targeting Inflation: Aiming for a Range of 2 to, [https://rooseveltinstitute.org/wp-content/uploads/2022/11/FINAL_A-New-Framework-for-Targeting-Inflation-2.pdf](https://rooseveltinstitute.org/wp-content/uploads/2022/11/FINAL_A-New-Framework-for-Targeting-Inflation-2.pdf)

- itical e con omy se arc h institute - PERI UMASS, [https://peri.umass.edu/wp-content/uploads/joomla/images/publication/WP609b.pdf](https://peri.umass.edu/wp-content/uploads/joomla/images/publication/WP609b.pdf)

- (PDF) Inflation Thresholds and Growth - ResearchGate, [https://www.researchgate.net/publication/228304770_Inflation_Thresholds_and_Growth](https://www.researchgate.net/publication/228304770_Inflation_Thresholds_and_Growth)

- DOCUMENTOS DE TRABAJO - UCEMA, [https://ucema.edu.ar/publicaciones/download/documentos/787.pdf](https://ucema.edu.ar/publicaciones/download/documentos/787.pdf)

- Money Demand and Seignorage Maximization before the End of the, [https://www.mercatus.org/media/69436/download?attachment](https://www.mercatus.org/media/69436/download?attachment)

- Insights, [https://www.ot.gr/wp-content/uploads/2024/04/%CE%94%CE%99%CE%91%CE%92%CE%91%CE%A3%CE%A4%CE%95-%CE%91%CE%9D%CE%91%CE%9B%CE%A5%CE%A4%CE%99%CE%9A%CE%91-%CE%A4%CE%97%CE%9D-%CE%9C%CE%95%CE%9B%CE%95%CE%A4%CE%97.pdf](https://www.ot.gr/wp-content/uploads/2024/04/%CE%94%CE%99%CE%91%CE%92%CE%91%CE%A3%CE%A4%CE%95-%CE%91%CE%9D%CE%91%CE%9B%CE%A5%CE%A4%CE%99%CE%9A%CE%91-%CE%A4%CE%97%CE%9D-%CE%9C%CE%95%CE%9B%CE%95%CE%A4%CE%97.pdf)

- High Debt, Rising Risks. IMF Fiscal Monitor, April 2026., [https://www.imf.org/-/media/files/publications/fiscal-monitor/2026/april/english/ch1.pdf](https://www.imf.org/-/media/files/publications/fiscal-monitor/2026/april/english/ch1.pdf)

- The Sovereign Spread Compressing Effect of Fiscal Rules during, [https://openknowledge.worldbank.org/bitstreams/292b6551-c494-461f-9563-3a11a803b8f2/download](https://openknowledge.worldbank.org/bitstreams/292b6551-c494-461f-9563-3a11a803b8f2/download)

- imf policy paper - review of the debt sustainability framework for, [https://www.imf.org/-/media/files/publications/pp/2021/english/ppea2021003.pdf](https://www.imf.org/-/media/files/publications/pp/2021/english/ppea2021003.pdf)

- Sovereign debt default risk, [https://www.mv.helsinki.fi/home/ammikkol/finance/KantolaKomsi.pdf](https://www.mv.helsinki.fi/home/ammikkol/finance/KantolaKomsi.pdf)

- CHAPTER 19 PRODUCTIVITY AND THE MIDDLE INCOME TRAP, [https://repositorio.ipea.gov.br/bitstreams/583409de-e7f9-498b-98f0-fb06e0aae443/download](https://repositorio.ipea.gov.br/bitstreams/583409de-e7f9-498b-98f0-fb06e0aae443/download)

- Middle-income transitions: trap or myth? - Jesus Felipe, [https://jesusfelipe.net/wp-content/uploads/2022/07/Middle-Income-Trap.pdf](https://jesusfelipe.net/wp-content/uploads/2022/07/Middle-Income-Trap.pdf)

- The Middle-Income Trap - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/099080824150528673/pdf/P180745-f929acbc-c4fa-4233-b730-871381f5e3ef.pdf](https://documents1.worldbank.org/curated/en/099080824150528673/pdf/P180745-f929acbc-c4fa-4233-b730-871381f5e3ef.pdf)

- World development report 2024 : the middle-income trap, [https://digitallibrary.un.org/record/4060754](https://digitallibrary.un.org/record/4060754)

- World Development Report 2024: Main Messages - World Bank, [https://www.worldbank.org/en/publication/wdr2024/brief/world-development-report-2024-main-messages](https://www.worldbank.org/en/publication/wdr2024/brief/world-development-report-2024-main-messages)

- The Phillips Curve: Inflation, Unemployment, and the Expectations, [https://econtutorials.com/phillips-curve-inflation-unemployment-expectations/](https://econtutorials.com/phillips-curve-inflation-unemployment-expectations/)

- The Sacrifice Ratio Explained - MASEconomics, [https://maseconomics.com/sacrifice-ratio-output-cost-of-disinflation/](https://maseconomics.com/sacrifice-ratio-output-cost-of-disinflation/)

- WPS8183 - World Bank Documents and Reports, [https://documents1.worldbank.org/curated/en/360391504722434946/pdf/WPS8183.pdf](https://documents1.worldbank.org/curated/en/360391504722434946/pdf/WPS8183.pdf)

- Is Brazilian premature deindustrialization a case of Dutch disease?, [http://www.scielo.br/j/rep/a/mzYtTjj8bTZVDzvLFvSPqxc/?lang=en](http://www.scielo.br/j/rep/a/mzYtTjj8bTZVDzvLFvSPqxc/?lang=en)

- The Macroeconomics of a Financial Dutch Disease, [https://www.levyinstitute.org/pubs/wp_850.pdf](https://www.levyinstitute.org/pubs/wp_850.pdf)

- Systemic Sudden Stops in Emerging Economies, [https://mpra.ub.uni-muenchen.de/113693/1/MPRA_paper_113693.pdf](https://mpra.ub.uni-muenchen.de/113693/1/MPRA_paper_113693.pdf)

- The Simple Economics of Sudden Stops - Guillermo A. Calvo, [http://www.columbia.edu/~gc2286/documents/ciecpp5.pdf](http://www.columbia.edu/~gc2286/documents/ciecpp5.pdf)

- Working Paper 171 - Youth Unemployment and Political Instability in, [https://www.afdb.org/fileadmin/uploads/afdb/Documents/Publications/Working_Paper_171_-_Youth_Unemployment_and_Political_Instability_in_Selected_Developing_Countries.pdf](https://www.afdb.org/fileadmin/uploads/afdb/Documents/Publications/Working_Paper_171_-_Youth_Unemployment_and_Political_Instability_in_Selected_Developing_Countries.pdf)

- Crime and Victimization:Comments An Economic Perspective, [https://agaviria.co/wp-content/uploads/2019/11/Crime_and_Victimization_An_Economic_Perspective_Comments.pdf](https://agaviria.co/wp-content/uploads/2019/11/Crime_and_Victimization_An_Economic_Perspective_Comments.pdf)

- godley - Stock-Flow-Consistent Model Simulator, [https://gamrot.github.io/godley/](https://gamrot.github.io/godley/)

- Inflation and the NAIRU: assessing the role of long-term, [https://ideas.repec.org/a/eee/ecmode/v113y2022ics0264999322001468.html](https://ideas.repec.org/a/eee/ecmode/v113y2022ics0264999322001468.html)

- Dang-Lanjouw-Measuring-poverty-dynamics-with-synthetic-panels, [http://www.ecineq.org/wp-content/uploads/Dang-Lanjouw-Measuring-poverty-dynamics-with-synthetic-panels-based-on-cross-sections_forthcoming.pdf](http://www.ecineq.org/wp-content/uploads/Dang-Lanjouw-Measuring-poverty-dynamics-with-synthetic-panels-based-on-cross-sections_forthcoming.pdf)
