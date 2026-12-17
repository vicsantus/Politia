# Politia — Plano de desenvolvimento (v4)

Simulador político procedural, sem construção de prédios. O jogador controla um país por meio de leis, orçamento, decretos e respostas a crises. O mapa é um painel de leitura e de fronteiras, não um canteiro de obras.

Este plano **consolida e substitui** `PLANO.md` (v1), `PLANO2.md` (v2) e `PLANO3.md` (v3). Na Fase 0, vira o único `docs/PLANO.md` do repositório.

## Base teórica

Os 9 documentos originais ficam em `docs/game-politica/` (fora do Git) e são convertidos para Markdown em `docs/pesquisa/`:

| Doc | Tema | Usado em |
|---|---|---|
| 1 | Macroeconomia SFC: 19 variáveis, 19 alavancas, 4 classes, 6 ciclos viciosos, atraso Erlang-2 | núcleo econômico |
| 2 | Sistemas políticos: vetor de regime, 8 grupos de interesse, veto players, capacidade estatal, rupturas, ciclo de turno | política |
| 3 | Sociedade: coortes etárias (CCMPP em 5 compartimentos), polarização, capital social, migração, cultura, estado observado | sociedade |
| 4 | Geopolítica procedural: geografia, recursos, complexos regionais de segurança, gravidade, sanções, FMI | mundo e diplomacia |
| 5 | Cliodinâmica: Ψ de Turchin, 26 arquétipos de crise, policrise, eras de Perez | crises e eras |
| 6 | Hegemonia: tríade LP/LC/LF, gargalos, freios em 3 escalas de tempo | caminho hegemônico |
| 7 | Estado mínimo: eficiência dinâmica × falhas de mercado, Corredor Estreito | caminho liberal radical |
| 8 | Transição socialista: 4 fases + 2 ramificações, cálculo físico, EROI, DLS | caminho socialista e economia planificada profunda |
| 9 | Especificação histórica: instrumentos por era, regimes monetários, classes híbridas, 13 ideologias, guerra, líderes, cenários 1771 e 1950, validação D1 | eras, cenários, ideologias, guerra, líderes |

> **Atenção sobre fórmulas nos `.docx`:** os 8 arquivos `.docx` somam **575 imagens** sem `oMath` nem alt-text (`docPr` = 0). Só o Doc 9 tem 391 imagens (345 símbolos inline < 3 KB, 40 equações de 3–20 KB e 6 gráficos grandes de 262–688 KB); o Doc 8 tem 70; o Doc 1 tem 37. Por isso o conversor da Fase 0 **não pode descartar imagens silenciosamente** — ele deve preservar marcadores inline exatos `[IMG:docX/imageNNN.png]` no Markdown.

---

## O que muda em relação ao PLANO3

| Ponto | PLANO3 | PLANO4 |
|---|---|---|
| Simulação da IA (LOD) | País do jogador completo; outros 33–37 países em "modo leve" separado | **Núcleo matemático único** para todos os 34–38 países (~4.000 floats no total). A IA pula apenas custos exclusivos do jogador (`CausalDriver[]`, estado observado com ruído, cards de UI e árvore de skills profunda). Evita dois motores, viabiliza a validação D1 e permite trocar de país após anexação sem remendo. |
| Países `PLAN` em 1950 | `world1950.ts` cria Superpotência Socialista e Satélites na Fase 1–3, mas `planned.ts` só entrava na Fase 8 | Explícito: nas Fases 2–7, países `PLAN` rodam na **parametrização `PLAN` do `sfc.ts`** (Doc 9 C3: CES 0,30–0,40, razão capital-produto crescente, Gini baixo). Na Fase 8, `planned.ts` (Doc 8) aprofunda a transição pós-monetária (cálculo físico, vales, Harmony, EROI, DLS). |
| Conversão Markdown (Fase 0) | Converter texto para Markdown e transcrever equações por fase | O conversor preserva **marcadores inline `[IMG:docX/imageNNN.png]`** em toda lacuna de imagem, ligando cada fórmula diretamente ao PNG no `.docx` local. |
| Fase 7 (Cenário 1771) | 8 subsistemas pesados numa única fase | Dividida em **7a** (mundo 1771, núcleo orgânico B1, decolagem B2, regimes monetários A2 e Eras 0–3) e **7b** (Antigo Regime B3, colônias/escravidão B4 e validação D1 completa). |
| Pendências da §7 e higiene | 3 questões abertas + 3 arquivos de plano concorrentes | Todas as 3 decisões fechadas abaixo; na Fase 0 este arquivo vira o único `docs/PLANO.md`. |

---

## 1. Decisões fechadas

| Tema | Decisão |
|---|---|
| Plataforma | PWA instalável no celular e no navegador desktop. Layout responsivo de 360 px a 4K. |
| Hospedagem | GitHub Pages neste repo: `https://vicsantus.github.io/Politia/`. |
| UI | React + TypeScript (Vite), sem framework de UI e sem biblioteca de gráficos no início. |
| Motor | TypeScript puro num Web Worker, sem DOM. O mesmo motor roda no Node (`tools/sim.ts`). |
| Tempo | Tempo real com pausa e velocidades 1×, 2× e 4× (eventual 8× na campanha de 1771). Ritmo inicial de 1 mês ≈ 2 s em 1×, a calibrar na Fase 2. |
| População | Grupos agregados. Classes e coortes (5 compartimentos CCMPP) no nível nacional; províncias guardam só o que o mapa e as fronteiras usam. |
| Papel do jogador | O jogador é o **país**. Líderes são personagens que caem; o jogo nunca termina por deposição. |
| Entidades jogáveis | Qualquer entidade soberana é jogável; colônias (em 1771 e 1950) são jogáveis em **"modo independência"**; Fronteiras sem Estado não são jogáveis. |
| País dissolvido ou anexado | Em secessão ou dissolução, o jogador assume o **maior Estado sucessor**. Em anexação total, assume o anexador ou escolhe outro país restante do mapa. Antes de 1945 isso é frequente (66 entidades / 32% desapareceram desde 1816, doc 9 A5). |
| Título | Sai do vetor de regime de 9 eixos + ideologia. |
| Skills | Uma árvore por família ideológica. A árvore de outra família fica **dormente**. Os pontos vêm de tempo no poder + metas da ideologia cumpridas. |
| Cenários e ordem | **1950 — Guerra Fria** (construído primeiro, Fases 1–6) e **1771 — Campanha Completa** (Fases 7a–7b, calibrado contra 1950 via D1). Ambos seguem até o presente e além. |
| Mundo | Procedural, com 34 a 38 países fictícios e **fronteiras dinâmicas**. A história real é âncora de calibração, nunca roteiro. |
| Docs no Git | Texto convertido em Markdown em `docs/pesquisa/` (com `[IMG:...]`) + equações em LaTeX em `docs/pesquisa/equacoes/`. Originais `.docx`/`.pdf` (33 MB) e gráficos grandes ficam em `docs/game-politica/` no `.gitignore`. |
| Objetivo | **Sandbox + legado**, sem fim forçado. |

---

## 2. Arquitetura técnica

```
┌──────────────── Thread principal ────────────────┐      ┌──────────── Web Worker ─────────────────┐
│ React UI                                         │      │ Motor (TS puro, sem DOM)                │
│  - novo jogo: cenário (1771/1950), semente, país │      │  - estado unificado (34–38 países)      │
│  - mapa SVG (lentes), painéis, feed de eventos   │◄─────│  - fila de comandos por tickIndex       │
│  - "por quê?" (CausalDriver) e sinais precoces   │ snap │  - relógio multi-escala (1m / 3m / 1a)  │
│  - tempo, leis, orçamento, skills                │─────►│  - PolicyUnlockGraph                    │
│ IndexedDB (saves com schemaVersion)              │ cmd  │  - EconomicAdapter (orgânico/SFC/plano) │
└──────────────────────────────────────────────────┘      │  - generateWorld1771 / generateWorld1950│
                                                          └─────────────────────────────────────────┘
                                                          O mesmo motor roda no Node: tools/sim.ts
```

### Stack (o mínimo de dependências)

- `vite`, `react`, `react-dom`, `typescript`
- `vite-plugin-pwa` (offline), `d3-delaunay` (Voronoi), `vitest` (testes)
- Código próprio: PRNG `mulberry32` (mesmo do Doc 9 Anexo 2), ruído, sparklines em SVG, store simples.
- CI no GitHub Actions: testes + simulação curta a cada push; publica no Pages com `base: '/Politia/'`.

### Estrutura de pastas

```
src/
  engine/
    rng.ts  types.ts  commands.ts  tick.ts  explain.ts  save.ts
    unlock.ts              # PolicyUnlockGraph: alavanca × era × pré-requisitos (doc 9 A1, Anexo 1)
    economy/
      adapter.ts           # contrato MacroSignals (0–100) lido pelo resto do motor
      organic.ts           # Era 0: malthusiano + mercantil + proto-indústria (doc 9 B1)
      sfc.ts               # mercado/misto (doc 1) + regimes monetários (A2) + 5 modelos de 1950 incl. PLAN (C3)
      planned.ts           # transição socialista profunda em 4 fases + ramificações (doc 8, Fase 8)
    systems/
      demography.ts  classes.ts  society.ts      # docs 3 e 9 A3
      regime.ts  groups.ts  state.ts             # doc 2 + doc 9 B3
      leaders.ts  succession.ts                  # doc 9 A6
      ideology.ts                                # doc 9 A4
      crises.ts  eras.ts                         # doc 5 + doc 9 B2, D1
      diplomacy.ts  war.ts  colonies.ts  blocs.ts# docs 4, 6 + doc 9 A5, B4, C1, C2
      ai.ts                                      # heurísticas de decisão dos países não controlados
    gen/
      geography.ts                               # comum aos dois cenários (doc 4)
      world1771.ts  world1950.ts                 # doc 9 Anexo 2
    content/               # dados: alavancas, skills, eventos, eras, títulos, ideologias, arquétipos
  worker/engine.worker.ts
  ui/
  main.tsx
tools/
  convert-docs.ts          # extrai Markdown dos 9 docs preservando marcadores [IMG:docX/imageNNN.png]
  sim.ts                   # Monte Carlo sem UI + faixas do doc 9 D1
docs/
  PLANO.md                 # este arquivo, consolidado na Fase 0
  pesquisa/                # Markdown dos 9 docs + equacoes/<subsistema>.md em LaTeX
  game-politica/           # originais .docx/.pdf (fora do Git)
```

### Princípios do motor

1. **Determinismo.** Todo comando recebe um `tickIndex`. O motor nunca lê relógio nem timer. A mesma semente com a mesma lista `(tickIndex, comando)` produz exatamente o mesmo estado.
2. **Relógio multi-escala** (tick base = 1 mês):
   - **Mensal (`tick % 1 === 0`):** eventos, agitação, desgaste e cansaço de guerra (A5), riscos de saída do líder (A6), reação rápida de mercado de títulos (Doc 6).
   - **Trimestral (`tick % 3 === 0`):** macroeconomia (Doc 1, dt = 1 trimestre), regime monetário (A2), decolagem industrial (B2), Guerra Fria (C1), ciclo político (Doc 2 §6).
   - **Anual (`tick % 12 === 0`):** Markov de classes (A3), coortes CCMPP (Doc 3), ideologias (A4), cadastro e legibilidade (A1), checagem de era.
3. **Ordem fixa das 5 fases por tick** (Doc 2 §6): economia e demografia → decisões (jogador + IA) e veto players → execução estatal → reação dos grupos e eleições → rupturas e transições (líder, regime, era, fronteira).
4. **EconomicAdapter.** Sociedade, política, crises e geopolítica leem apenas `MacroSignals` normalizados (0–100), nunca variáveis específicas de um único núcleo. Um país transita de `organic.ts` para `sfc.ts` gradualmente conforme o peso industrial (Doc 9 B1). Países `PLAN` de 1950 rodam inicialmente na parametrização `PLAN` de `sfc.ts` (Doc 9 C3) e passam para `planned.ts` (Doc 8, Fase 8) ao iniciar a transição pós-monetária.
5. **Núcleo matemático único (sem motor "leve" duplicado).** Todos os 34–38 países usam a mesma estrutura de estado e as mesmas equações (~100 floats/país ≈ 4.000 floats no mundo). Países controlados pela IA pulam apenas o trabalho exclusivo do jogador: gravação de `CausalDriver[]`, camada de estado observado com ruído, geração de cards de UI e busca profunda em árvores de skills (trocada por `ai.ts`). Isso elimina calibração duplicada, faz a validação D1 refletir o motor real e permite trocar de país após anexação sem perder estado.
6. **PolicyUnlockGraph.** Uma alavanca aparece quando a era mínima e os pré-requisitos são cumpridos (cadastro, profundidade bancária, formalização, legibilidade, alfabetização), sem depender da data. Alavancas obsoletas podem ser abolidas.
7. **Explicabilidade.** No país do jogador, cada variável-chave grava até 3 `CausalDriver`s e os sinais precoces de políticas em atraso (Erlang-2, coortes).
8. **Estado verdadeiro × observado** (Doc 3). Todos os gatilhos usam o estado verdadeiro; a UI do jogador mostra o observado, indicando explicitamente a faixa de incerteza quando censura alta ou estatística fraca degradam a medição.
9. **Unidade monetária única:** US$ PPC 2021 de 1771 em diante (Doc 9 A3). Índices internos vão de 0 a 100; na tela aparecem unidades naturais.
10. **Saves** em IndexedDB com `schemaVersion`. Histórico mensal nos últimos 10 anos e anual antes disso, abaixo de 1 MB.

### Orçamento de desempenho (celular médio)

- Tick completo dos 34–38 países: menos de 2 ms. Snapshot para a UI no máximo 4×/s, enviando apenas diffs. Save menor que 1 MB.
- A validação D1 completa (100 sementes de 1771 a 2025, ~3.050 ticks cada) roda à noite ou sob demanda; em todo push roda uma verificação curta (5 sementes × 50 anos).

---

## 3. Modelo de jogo

### 3.1 Cenários e geração do mundo

**Novo jogo:** escolher o cenário, a semente e depois o país.

| | 1771 — Campanha Completa | 1950 — Guerra Fria |
|---|---|---|
| Era global inicial | 0 (economia orgânica + capitalismo mercantil) | 4 (petróleo, produção em massa, nuclear) |
| Arquétipos (Doc 9 B5 / C4) | 6: Império Marítimo, Império Continental, Reino Agrário, Cidade-Estado Comercial, Colônia, Fronteira sem Estado | 8: Superpotência Capitalista, Superpotência Socialista, Potência Industrial Ocidental, Satélite Planificado, Semiperiferia ISI, Desenvolvimentista Emergente, Oligarquia Agroexportadora/Petroleira, Colônia Tardia/Recém-Independente |
| Fronteira de PIB/cap | US$ 4.300 (PPC 2021) | US$ 18.600 |
| Norma de integridade territorial | 0,15 (conquista comum) | 0,85 (Carta da ONU) |
| Moeda | MET/BIM; banco central só em 2 a 3 países | Bretton Woods; FMI e Banco Mundial ativos |
| Ideologias | Conservadorismo dominante; Liberalismo emergente onde as condições permitem | 7 ativas; Neoliberalismo e Ecologismo latentes |
| Invariante especial | Pelo menos 1 candidato viável à industrialização, sem decidir quem vence | Das 6 a 8 colônias tardias, 2 a 3 nascem independentes e 4 a 5 sob metrópole (1 a 2 candidatas a guerra colonial) |

- A **geografia é comum**: heightmap → províncias Voronoi fixas → rios, biomas, carvão, metais, petróleo, mortalidade de colonos. Os passos seguintes seguem o Anexo 2 do Doc 9.
- **Fronteira dinâmica** é apenas transferência de propriedade de províncias; o mapa nunca é regerado.
- **Lentes do mapa:** regime, ideologia, renda, agitação, blocos, colônias (mundo); urbanização, identidade, agitação (país do jogador).

### 3.2 Economia por era

- **Era 0 (orgânica, Doc 9 B1):** terra fixa e dinâmica malthusiana, proto-indústria, guildas, companhias privilegiadas, Estado fiscal-militar, dívida consolidada.
- **Decolagem industrial (B2):** combinação multiplicativa de salário alto e energia barata (Allen), conhecimento útil (Mokyr), carvão e "acres fantasmas", com três armadilhas endógenas que explicam atraso sem roteiro.
- **Eras 1 a 6 (`sfc.ts`):** núcleo SFC do Doc 1 assume conforme o peso industrial. Regimes monetários do A2 (MET → BIM → GOLD → INTW → BW → FLOAT) seguem o trilema, com rupturas endógenas.
- **1950 (C3):** cada país inicia num de 5 modelos parametrizados no `sfc.ts` (Idade de Ouro, ISI, Desenvolvimentista Asiático, Planificação `PLAN`, Agroexportador), cada qual com suas elasticidades CES e gargalos.
- **Transição socialista profunda (`planned.ts`, Fase 8):** substitui/aprofunda o modo `PLAN` quando o país avança pelas 4 fases + 2 ramificações do Doc 8 (balanços materiais, vales-trabalho, Harmony, EROI, DLS, Tempo Livre).
- **Instrumentos:** `PolicyUnlockGraph` (A1 + Anexo 1). Exemplos: IR a partir da Era 1; IVA a partir da Era 4; LOLR depende de profundidade bancária.

### 3.3 Sociedade e grupos

- **4 classes híbridas** (A3): C1 Subsistência, C2 Vulnerável/Operária, C3 Respeitável/Média, C4 Elite. Limiares em US$ PPC 2021 relativos à fronteira global; Markov anual; Gini limitado pela IPF.
- **Coortes** (Doc 3, CCMPP com 5 compartimentos: 0–14, 15–24, 25–44, 45–64, 65+), migração e urbanização. Na Era 0, TFR de 4,5 a 7,5 e expectativa de vida de 24 a 40 anos (A3.1).
- **Províncias enxutas:** população total, urbanização, composição identitária (1–3 grupos), renda relativa, agitação/separatismo e recursos.
- **8 grupos de interesse** (Doc 2 e Doc 9): Forças Armadas (FA), Grande Capital (GC), Sindicatos (SIN), Elite Agrária (EA), Burocracia (BUR), Instituições Religiosas (IR), Intelectuais/Estudantes (IE), Grupos Étnico-Regionais (GER).
  - Em 1771, os **estamentos** mapeiam-se nesses grupos (B3): Clero → IR; Nobreza → EA e oficiais de FA; Terceiro Estado → GC, SIN (artesãos e corporações), IE.

### 3.4 Regime, título e líderes

- **Vetor de 9 eixos:** Pol, Lib, Leg, Pers, Mil, Part, Cler, Olig, Her. Tipos do Antigo Regime na Tabela B3.1; tipos de 1950 na Tabela C4.1.
- **Título** (exemplos):

| Condição | Título |
|---|---|
| Her alto, Pol baixa | Rei / Imperador (Imperador se houver colônias ou império multiétnico) |
| Her alto, Pol > 0,5, Leg alto | Primeiro-Ministro (monarquia constitucional) |
| Pol > 0,5, Leg alto | Primeiro-Ministro |
| Pol > 0,5, Leg baixo | Presidente |
| Mil > 0,8 | Junta / General |
| Part alto + família comunista | Secretário-Geral |
| Cler > 0,75 | Líder Supremo |
| Pers alto, Pol < 0,2 | Ditador / Caudilho |

- **Líderes** (A6):
  - 6 traços: competência econômica, experiência militar, formação democrática externa, carisma, personalismo, legitimidade dinástica.
  - Mortalidade de Gompertz ajustada por era; riscos de saída avaliados todo mês (golpe, revolta, assassinato, intervenção estrangeira, eleição, perda de confiança).
  - Status do herdeiro: 0 = sem herdeiro (crise sucessória); 1 = colateral (risco 4–6× maior); 2 = filho.
- **Rupturas** (Doc 2 §5 + B3): golpe, impeachment, revolução (tipos 1789 e 1848), autogolpe, guerra civil, secessão, guerra de sucessão. A coalizão vencedora impõe o novo líder.
- **Agência sem exploit:** uma ação pode ser **alinhada** (custo normal), **atritosa** (custo alto e perda de base) ou **bloqueada** (incompatível com o líder ou o regime). Sabotar o próprio líder cobra histerese longa sobre confiança e capital.

### 3.5 Ideologias e skills

- **13 famílias** (A4.1): Liberalismo Clássico, Conservadorismo, Nacionalismo, Socialismo, Anarquismo, Social-Democracia, Democracia Cristã, Comunismo Leninista, Fascismo/Corporativismo, Desenvolvimentismo, Neoliberalismo, Ecologismo, Populismos.
- Cada família tem **viabilidade estrutural** e **difusão** horizontal (vizinhos, comércio, imprensa) e vertical (hegemon, bloco, FMI), evoluindo de `LATENTE` → `EMERGENTE` → `ATIVA`. Só ideologias ativas geram líderes e partidos.
- Ondas revolucionárias: revolução num país-âncora aplica pulso de 12 meses nos vizinhos.
- **Árvores de skills** derivam do repertório histórico de cada família (A4.1). Trocar de família deixa a árvore anterior dormente; leis já promulgadas permanecem até revogação.

### 3.6 Crises, eras e legado

- **Ψ** (Doc 5): massas × elites × fragilidade fiscal. **26 arquétipos de crise** com opções, matriz de policrise e reformas adaptativas com sinais precoces.
- Gatilhos adicionais do Doc 9: revolta fiscal, crise de subsistência, quebra de companhia privilegiada, agitação ludista, vácuo sucessório, colapso da retaguarda, barreira inflacionária da ISI, choque energético, crise nuclear.
- **Eras 0 a 6 por país.** O pioneiro entra sozinho na nova era; quando um segundo país cruza o limiar, as máquinas barateiam para todos, viabilizando o catch-up. Cada era passa pelas fases de Perez.
- **Legado:** marcos por caminho (primeira industrialização, abolição, hegemonia sustentável, Fase 4 comunista, Estado mínimo no Corredor Estreito, democracia plena por 80 anos, sobreviver a uma policrise).

### 3.7 Geopolítica, guerra e colônias

- **Diplomacia** (Doc 4): gravidade comercial, tarifas, sanções, FMI, alianças, operações encobertas, choques externos, sobre o estado unificado dos 34–38 países com decisões da IA em `ai.ts`.
- **Guerra** (A5): macro, fiscal e logística, sem unidades no mapa.
  - 4 eras militares: Profissional, Levée en Masse, Guerra Total, Dissuasão Nuclear.
  - Teto de mobilização dependente do PIB per capita; desgaste e cansaço de guerra mensais.
  - Pontuação de guerra → anexação de províncias, indenização ou extinção do Estado (modulada pela norma de integridade territorial). Derrota pesa mais sobre autocracias.
- **Colônias** (B4): 4 tipos (povoamento, plantation, extrativa, entreposto) definidos por mortalidade de colonos e bioma; escravidão tratada como mecânica factual com 3 rotas de abolição; independências com gatilhos próprios.
- **Descolonização** (C2): via negociada × guerra conforme colonos e autocracia na metrópole; herança de fronteiras artificiais e partição étnica.
- **Guerra Fria** (C1): blocos OESTE/LESTE/NAM, Plano Marshall condicional, Stand-By do FMI, guerras por procuração, MAD.
- **Hegemonia** (Doc 6): sobrepõe-se ao C1 em 1950 e emerge endogenamente em 1771.

---

## 4. Interface responsiva e leitura causal

- **Celular (retrato):** mapa em tela cheia; barra superior com data, velocidade, pausa e alertas; abas inferiores (Economia, Sociedade, Política, Mundo, Líder/Skills); painéis em *bottom sheet*; crises como cards.
- **Tablet e desktop:** mapa ao centro, gestão à esquerda, feed de eventos e sinais precoces à direita.
- **Novo jogo:** cartões dos dois cenários (1950 / 1771), semente e escolha de país (soberanos + colônias em modo independência).
- **"Por quê?":** tocar em qualquer indicador principal mostra os 3 principais `CausalDriver`s, as políticas em atraso (Erlang-2 / coortes) e, quando houver ruído de estado observado, o selo/faixa de confiabilidade dos dados.
- **Desbloqueios:** alavancas travadas mostram explicitamente o que falta ("exige cadastro ≥ 0,6 e Era 1").
- CSS Grid + container queries, alvos de toque ≥ 44 px, atalhos no desktop (espaço; `1`–`3`), textos em PT-BR centralizados.

---

## 5. Fases de entrega

O cenário **1950** vem primeiro: o Doc 1 aplica-se quase direto, as faixas empíricas modernas são as mais sólidas e ele serve de **alvo de calibração** para o 1771 na validação D1. (Se preferir, as Fases 6 e 7a/7b podem trocar de ordem.)

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto e higiene** | Corrigir `.gitignore` (ignorar só `docs/game-politica/`); promover este plano a único `docs/PLANO.md` (removendo v1–v3); criar `tools/convert-docs.ts` e gerar Markdown dos 9 docs em `docs/pesquisa/` **com marcadores `[IMG:docX/imageNNN.png]`**; Vite + React + TS + PWA; Worker com fila por `tickIndex`; IndexedDB com `schemaVersion`; CI + Pages | Instala no celular, abre offline, relógio corre, pausa, salva e carrega; Markdown dos 9 docs versionado sem binários no Git |
| **1. Mundo e mapa** | `geography.ts` comum + `world1950.ts` (arquétipos C4.1), mapa SVG Voronoi com zoom/pan por toque, lentes, semente, tela de novo jogo | Mesma semente → mesmo mundo; mapa fluido em 360 px e 1920 px |
| **2. Vertical slice (1950)** | `EconomicAdapter` + `sfc.ts` enxuto (6–8 alavancas), `PolicyUnlockGraph` básico, 4 classes híbridas, 1 líder com riscos de saída, 4–8 grupos, 1 eleição/ruptura, 6–8 crises, `CausalDriver`, `ai.ts` mínimo, `tools/sim.ts` | Partida de 30–50 anos jogável no celular; 50 sementes × 50 anos sem NaN; causa de cada crise legível na UI |
| **3. Macro completa + sociedade** | Doc 1 inteiro + regimes BW → FLOAT (A2) + 5 modelos de 1950 incl. `PLAN` parametrizado (C3); coortes CCMPP (5 compartimentos), migração, cultura, estado observado (Doc 3) | Invariantes SFC passam; países `PLAN` de 1950 jogáveis; transição demográfica emerge; 4 arquétipos de 50 anos do Doc 3 validados |
| **4. Política, líderes, ideologias e skills** | 9 eixos e títulos; 8 grupos; veto players; capacidade e corrupção; catálogo de rupturas; A6 completo; 13 ideologias (A4); árvores de skills; dormência | Uma ruptura troca líder, título, alavancas e árvore sem exploit de sabotagem; ideologias surgem e se difundem sem script |
| **5. Crises e eras** | Ψ, 26 arquétipos, policrise, gatilhos do Doc 9, Eras 4 → 6 por país, fases de Perez, legado | Crises cascateiam dos números; país atrasado pode convergir ou ficar preso |
| **6. Geopolítica, guerra, Guerra Fria e descolonização** | Doc 4 + `ai.ts` diplomática/bélica sobre o núcleo unificado; guerra (A5); blocos (C1); descolonização (C2); fronteiras dinâmicas; regra do sucessor (troca de país nativa); hegemonia (Doc 6) | Colônias se libertam sozinhas; fronteiras mudam; choques se propagam; trocar de país após anexação funciona sem perda de estado |
| **7a. Cenário 1771 — Economia e Moeda** | `world1771.ts` (B5.1); `organic.ts` (B1); decolagem industrial (B2); instrumentos das Eras 0–3 (A1); regimes MET/BIM/GOLD/INTW (A2); Eras 0 → 4 | 50 sementes de 1771 → 1950 rodam headless sem NaN, com industrialização emergindo sem script e divergência regional coerente |
| **7b. Cenário 1771 — Antigo Regime, Colônias e D1** | Estamentos, monarquias e crises dinásticas (B3); colônias, escravidão e independências (B4); calibração final da ponte 1771 → 1950 → 2025 | Suíte noturna D1 (100 sementes de 1771 a 2025) atinge aprovação ≥ 80% nas faixas da Tabela D1.1 |
| **8. Caminhos profundos** | Estado mínimo / Corredor Estreito (Doc 7), `planned.ts` em 4 fases + 2 ramificações no `EconomicAdapter` (Doc 8), aprofundamento da hegemonia (Doc 6) | Cada caminho opera gargalos, regressões e métricas próprias sem quebrar os demais subsistemas |

### Testes e balanceamento

- **Vitest:** conservação SFC, determinismo de replay `(seed + comandos)`, limites das variáveis, contrato do `EconomicAdapter`, `PolicyUnlockGraph`, migração de `schemaVersion`, IPF respeitada, soma das linhas de Markov = 1, troca de país sem perda de estado.
- **`tools/sim.ts`:** Monte Carlo sem UI com exportação CSV/JSON. Valida faixas dos Docs 1, 3 e 5 e a Tabela D1.1 do Doc 9 (marcos por década de 1771 a 2025); gatilhos de recalibração do D1 geram alertas no CI.
- **CI:** no push, Vitest + simulação curta (5 sementes × 50 anos); à noite, a suíte D1 completa.

---

## 6. Mini-specs just-in-time

Notas curtas (1–2 páginas), produzidas apenas ao abrir a fase respectiva:

1. **Transcrição das equações** (no início de cada fase): ler os PNGs referenciados pelos marcadores `[IMG:docX/imageNNN.png]` dos subsistemas daquela fase, deduplicar símbolos inline repetidos e salvar em LaTeX em `docs/pesquisa/equacoes/<subsistema>.md`, conferidos contra o texto.
2. **Árvores de skills** (antes da Fase 4): 8–12 nós por família a partir da Tabela A4.1, com custos, metas de geração de pontos e pré-requisitos.
3. **Ritmo do tempo real** (fim da Fase 2): segundos por mês, auto-pausa em crises, frequência de eventos e eventual velocidade 8× para 1771.

---

## 7. Divergências entre docs (já resolvidas)

Não restam decisões arquiteturais em aberto bloqueando a Fase 0. As divergências entre os 9 documentos ficam fechadas assim:

- **Numeração das eras:** Doc 5 usa I–VI; Doc 9 usa 0–6. **Adotado:** 0 a 6.
- **Datas das eras:** Era 6 começa por volta de 2020 no Doc 5 e 2010 no Doc 9. **Irrelevante:** eras avançam por gatilho estrutural, não por ano.
- **Classes:** Doc 1 usa linhas absolutas do Banco Mundial; Doc 9 usa limiares híbridos. **Adotado:** híbridos (coincidem com o Doc 1 no presente e funcionam desde 1771).
- **Markov de classes:** Doc 1 admite anual ou 4 passos trimestrais; Doc 9 usa anual. **Adotado:** anual.
- **Abertura de era:** Doc 9 B2 permite abertura por 1 país pioneiro; D1 exige ≥ 2 países. **Adotado:** o pioneiro entra na nova era sozinho (era por país), e o barateamento global de máquinas para retardatários começa quando o segundo país cruza o limiar.
