# Politia — Plano de desenvolvimento (v3)

Simulador político procedural, sem construção de prédios. O jogador controla um país por meio de leis, orçamento, decretos e respostas a crises. O mapa é um painel de leitura e de fronteiras, não um canteiro de obras.

Este plano **substitui** o `PLANO.md` (v1) e o `PLANO2.md` (v2). Ele junta o que os dois acertaram e acrescenta o Documento 9, que dá base teórica para dois cenários de início: **1771** e **1950**.

## Base teórica

Os 9 documentos ficam em `docs/game-politica/`:

| Doc | Tema | Usado em |
|---|---|---|
| 1 | Macroeconomia SFC: 19 variáveis, 19 alavancas, 4 classes, 6 ciclos viciosos, atraso Erlang-2 | núcleo econômico |
| 2 | Sistemas políticos: vetor de regime, 8 grupos de interesse, veto players, capacidade estatal, rupturas, ciclo de turno | política |
| 3 | Sociedade: coortes etárias (CCMPP), polarização, capital social, migração, cultura, estado observado | sociedade |
| 4 | Geopolítica procedural: geografia, recursos, complexos regionais de segurança, gravidade, sanções, FMI | mundo e diplomacia |
| 5 | Cliodinâmica: Ψ de Turchin, 26 arquétipos de crise, policrise, eras de Perez | crises e eras |
| 6 | Hegemonia: tríade LP/LC/LF, gargalos, freios em 3 escalas de tempo | caminho hegemônico |
| 7 | Estado mínimo: eficiência dinâmica × falhas de mercado, Corredor Estreito | caminho liberal radical |
| 8 | Transição socialista: 4 fases + 2 ramificações, cálculo físico, EROI, DLS | caminho socialista e economia planificada |
| 9 | Especificação histórica: instrumentos por era, regimes monetários, classes híbridas, 13 ideologias, guerra, líderes, cenários 1771 e 1950, validação | eras, cenários, ideologias, guerra, líderes |

> **Atenção:** nos `.docx`, as equações e os símbolos estão em **imagens**. O doc 9 tem 391 imagens; o doc 1, 37. Ao extrair só o texto, as fórmulas se perdem. Ver Fase 0.

---

## O que muda em relação ao PLANO2

| Ponto | PLANO2 | PLANO3 |
|---|---|---|
| Início | Só 1950; 1771 como apêndice | **Dois cenários** na tela de novo jogo: **1771 — Campanha Completa** e **1950 — Guerra Fria**. O 1950 é construído primeiro. |
| Eras | II a VI, numeração romana do doc 5 | **Eras 0 a 6** (doc 9): a Era 0 é o Antigo Regime pré-industrial. A era é **por país** e muda por gatilho, não por data. |
| Instrumentos | Alavancas do doc 1 | **PolicyUnlockGraph**: cada alavanca depende da era e de pré-requisitos institucionais, como cadastro, profundidade bancária e formalização (doc 9 A1 e Anexo 1). |
| Classes | Linhas do Banco Mundial (doc 1) | **Limiares híbridos absoluto-relativos** em US$ PPC 2021, com teto de Gini pela IPF (doc 9 A3). Valem de 1771 em diante. |
| Grupos de interesse | Lista com erro ("classe média urbana") | Lista exata do doc 2 e do doc 9 (ver §3.3). |
| Ideologias | 7 famílias iniciais | **13 famílias** com status LATENTE/EMERGENTE/ATIVA, viabilidade estrutural e difusão (doc 9 A4). |
| Guerra | Mini-spec a escrever | Coberta pelo doc 9 A5: guerra macro, fiscal e logística, **sem unidades no mapa**. |
| Monarquias e colônias | Mini-spec a escrever | Cobertas pelo doc 9: B3, A6, B4 e C2. |
| Economia | Adapter com SFC (doc 1) e planificado (doc 8) | O adapter ganha um terceiro núcleo, **orgânico-mercantil** (doc 9 B1), para países na Era 0. |
| Validação | Monte Carlo genérico | Faixas de controle por década de 1771 a 2025 (doc 9 D1). |

---

## 1. Decisões fechadas

| Tema | Decisão |
|---|---|
| Plataforma | PWA instalável no celular e no navegador desktop. Layout responsivo de 360 px a 4K. |
| Hospedagem | GitHub Pages neste repo: `https://vicsantus.github.io/Politia/`. |
| UI | React + TypeScript (Vite), sem framework de UI e sem biblioteca de gráficos no início. |
| Motor | TypeScript puro num Web Worker, sem DOM. O mesmo motor roda no Node (`tools/sim.ts`). |
| Tempo | Tempo real com pausa e velocidades 1×, 2× e 4×. Ritmo inicial de 1 mês ≈ 2 s em 1×, a calibrar na Fase 2. |
| População | Grupos agregados. Classes e coortes no nível nacional; províncias guardam só o que o mapa e as fronteiras usam. |
| Papel do jogador | O jogador é o **país**. Líderes são personagens que caem; o jogo nunca termina por deposição. |
| País dissolvido ou anexado | Em secessão ou dissolução, o jogador assume o **maior Estado sucessor**. Em anexação total, assume o anexador ou escolhe outro país. Antes de 1945 isso é frequente: 66 entidades (32%) deixaram de existir desde 1816, cerca de 1 a cada 3 anos até 1945 (doc 9 A5). |
| Título | Sai do vetor de regime de 9 eixos + ideologia. |
| Skills | Uma árvore por família ideológica. A árvore de outra família fica **dormente**. Os pontos vêm de tempo no poder + metas da ideologia cumpridas. |
| Cenários | **1771** (Era 0, reinos, impérios, colônias) e **1950** (Era 4, Guerra Fria, Bretton Woods, descolonização). Ambos seguem até o presente e além. |
| Mundo | Procedural, com países fictícios (34 a 38 entidades) e **fronteiras dinâmicas**. A história real é só âncora de calibração, nunca roteiro. |
| Objetivo | **Sandbox + legado**, sem fim forçado. |

---

## 2. Arquitetura técnica

```
┌──────────────── Thread principal ────────────────┐      ┌──────────── Web Worker ─────────────────┐
│ React UI                                         │      │ Motor (TS puro, sem DOM)                │
│  - novo jogo: cenário (1771/1950), semente, país │      │  - estado do mundo                      │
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
- Código próprio: PRNG `mulberry32` (o doc 9 Anexo 2 usa o mesmo), ruído, sparklines em SVG, store simples.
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
      sfc.ts               # economia de mercado (doc 1) + regimes monetários (doc 9 A2)
      planned.ts           # planificação (doc 8 + doc 9 C3)
    systems/
      demography.ts  classes.ts  society.ts      # docs 3 e 9 A3
      regime.ts  groups.ts  state.ts             # doc 2 + doc 9 B3
      leaders.ts  succession.ts                  # doc 9 A6
      ideology.ts                                # doc 9 A4
      crises.ts  eras.ts                         # doc 5 + doc 9 B2, D1
      diplomacy.ts  war.ts  colonies.ts  blocs.ts# docs 4, 6 + doc 9 A5, B4, C1, C2
    gen/
      geography.ts                               # comum aos dois cenários (doc 4)
      world1771.ts  world1950.ts                 # doc 9 Anexo 2
    content/               # dados: alavancas, skills, eventos, eras, títulos, ideologias, arquétipos
  worker/engine.worker.ts
  ui/
  main.tsx
tools/sim.ts               # Monte Carlo sem UI + faixas do doc 9 D1
docs/
  PLANO3.md
  pesquisa/                # texto dos 9 docs em Markdown + equações transcritas
  game-politica/           # originais .docx/.pdf (fora do Git)
```

### Princípios do motor

1. **Determinismo.** Todo comando recebe um `tickIndex`. O motor nunca lê relógio nem timer. A mesma semente com a mesma lista `(tickIndex, comando)` dá o mesmo resultado.
2. **Relógio multi-escala** (tick base = 1 mês):
   - **Mensal:** eventos, agitação, desgaste de guerra e cansaço de guerra (A5), riscos de saída do líder (A6).
   - **Trimestral:** macroeconomia (doc 1, dt = 1 trimestre), regime monetário (A2), decolagem industrial (B2), Guerra Fria (C1), ciclo político (doc 2 §6).
   - **Anual:** Markov de classes (A3), coortes (doc 3), ideologias (A4), cadastro e legibilidade (A1), checagem de era.
3. **Ordem fixa das 5 fases por tick** (doc 2 §6): economia e demografia → decisões e veto players → execução estatal → reação dos grupos e eleições → rupturas e transições (líder, regime, era, fronteira).
4. **EconomicAdapter.** Sociedade, política, crises e geopolítica leem só `MacroSignals` normalizados, nunca variáveis de um núcleo específico. Um país passa do núcleo orgânico para o SFC **gradualmente**, conforme o peso do setor industrial (doc 9 B1). O planificado entra por ruptura ou transição (doc 8).
5. **PolicyUnlockGraph.** Uma alavanca aparece quando a era mínima e os pré-requisitos são cumpridos: cadastro, profundidade bancária, formalização, legibilidade, alfabetização. A data não importa. Alavancas obsoletas podem ser abolidas.
6. **Explicabilidade.** Cada variável-chave grava até 3 `CausalDriver`s e os sinais precoces de políticas em atraso (Erlang-2, coortes).
7. **Estado verdadeiro × observado** (doc 3). Os gatilhos usam o verdadeiro; a UI mostra o observado, com faixa de incerteza.
8. **Unidade monetária única:** US$ PPC 2021 de 1771 em diante (doc 9 A3). Índices internos vão de 0 a 100; na tela aparecem unidades naturais.
9. **Nível de detalhe.** O país do jogador roda o modelo completo; os outros 33 a 37 rodam em modo leve.
10. **Saves** em IndexedDB com `schemaVersion`. Histórico mensal nos últimos 10 anos e anual antes disso, abaixo de 1 MB.

### Orçamento de desempenho (celular médio)

- Tick completo menor que 2 ms. Snapshot para a UI no máximo 4×/s, só com o que mudou. Save menor que 1 MB.
- A validação do D1 (100 sementes de 1771 a 2025, cerca de 3.050 ticks cada) **não cabe em todo push**. Ela roda à noite ou sob demanda. No push roda uma versão curta (5 sementes × 50 anos).

---

## 3. Modelo de jogo

### 3.1 Cenários e geração do mundo

**Novo jogo:** escolher o cenário, a semente e depois o país.

| | 1771 — Campanha Completa | 1950 — Guerra Fria |
|---|---|---|
| Era global inicial | 0 (economia orgânica + capitalismo mercantil) | 4 (petróleo, produção em massa, nuclear) |
| Arquétipos (doc 9 B5 / C4) | 6: Império Marítimo, Império Continental, Reino Agrário, Cidade-Estado Comercial, Colônia, Fronteira sem Estado | 8: Superpotência Capitalista, Superpotência Socialista, Potência Industrial Ocidental, Satélite Planificado, Semiperiferia ISI, Desenvolvimentista Emergente, Oligarquia Agroexportadora/Petroleira, Colônia Tardia/Recém-Independente |
| Fronteira de PIB/cap | US$ 4.300 (PPC 2021) | US$ 18.600 |
| Norma de integridade territorial | 0,15 (conquista comum) | 0,85 (Carta da ONU) |
| Moeda | MET/BIM; banco central só em 2 a 3 países | Bretton Woods; FMI e Banco Mundial ativos |
| Ideologias | Conservadorismo dominante; Liberalismo emergente onde as condições permitem | 7 ativas; Neoliberalismo e Ecologismo latentes |
| Invariante especial | Pelo menos 1 candidato viável à industrialização, sem decidir quem vence | Das 6 a 8 colônias tardias, 2 a 3 nascem independentes e 4 a 5 sob metrópole, das quais 1 a 2 candidatas a guerra colonial |

- A **geografia é comum**: heightmap → províncias Voronoi fixas → rios, biomas, carvão, metais, petróleo, mortalidade de colonos. Os passos seguintes seguem o Anexo 2 do doc 9.
- **Fronteira dinâmica** é só transferência de províncias. O mapa nunca precisa ser regerado.
- **Lentes do mapa:** regime, ideologia, renda, agitação, blocos, colônias (mundo); urbanização, identidade, agitação (país do jogador).

### 3.2 Economia por era

- **Era 0 (orgânica, doc 9 B1):** terra fixa e dinâmica malthusiana, proto-indústria, guildas, companhias privilegiadas, Estado fiscal-militar, dívida consolidada.
- **Decolagem industrial (B2):** combinação multiplicativa de salário alto e energia barata (Allen), conhecimento útil (Mokyr), carvão e "acres fantasmas". Tem três armadilhas que explicam o atraso sem roteiro. O jogador pode acelerar ou bloquear.
- **Eras 1 a 6:** o núcleo SFC do doc 1 assume conforme o peso industrial. Os regimes monetários do A2 (MET → BIM → GOLD → INTW → BW → FLOAT) seguem o trilema, com rupturas endógenas.
- **1950 (C3):** cada país começa num de 5 modelos (Idade de Ouro, ISI, Desenvolvimentista Asiático, Planificação, Agroexportador), com seus gargalos.
- **Planificação:** núcleo `planned.ts` (doc 8 + C3).
- **Instrumentos:** PolicyUnlockGraph (A1 + Anexo 1). Exemplos: IR a partir da Era 1, de guerra ou cedular; IVA a partir da Era 4; LOLR depende de profundidade bancária.

### 3.3 Sociedade e grupos

- **4 classes híbridas** (A3): C1 Subsistência, C2 Vulnerável/Operária, C3 Respeitável/Média, C4 Elite. Limiares em US$ PPC 2021 relativos à fronteira global; Markov anual; Gini limitado pela IPF.
- **Coortes** (doc 3, CCMPP com 5 compartimentos), migração e urbanização. Na Era 0, TFR de 4,5 a 7,5 e expectativa de vida de 24 a 40 anos (A3.1).
- **8 grupos de interesse** (doc 2 e doc 9): Forças Armadas (FA), Grande Capital (GC), Sindicatos (SIN), Elite Agrária (EA), Burocracia (BUR), Instituições Religiosas (IR), Intelectuais/Estudantes (IE), Grupos Étnico-Regionais (GER).
  - Em 1771 os **estamentos** se mapeiam nos grupos (B3): Clero → IR; Nobreza → EA e oficiais de FA; Terceiro Estado → GC, SIN (artesãos e corporações), IE.

### 3.4 Regime, título e líderes

- **Vetor de 9 eixos:** Pol, Lib, Leg, Pers, Mil, Part, Cler, Olig, Her. Os tipos do Antigo Regime vêm da tabela B3.1; os de 1950, da C4.1.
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
  - Mortalidade de Gompertz ajustada por era.
  - Riscos de saída avaliados todo mês (golpe, revolta, assassinato, intervenção estrangeira, eleição, perda de confiança).
  - Status do herdeiro: 0 = sem herdeiro, crise sucessória; 1 = colateral, risco 4 a 6× maior; 2 = filho.
- **Rupturas** (doc 2 §5 + B3): golpe, impeachment, revolução (tipos 1789 e 1848), autogolpe, guerra civil, secessão, guerra de sucessão. Quem vence impõe o líder.
- **Agência sem exploit** (PLANO2): uma ação pode ser alinhada (custo normal), atritosa (custo alto e perda de base) ou bloqueada (incompatível com o líder ou o regime). Sabotar o próprio líder custa caro, com histerese longa.

### 3.5 Ideologias e skills

- **13 famílias** (A4.1): Liberalismo Clássico, Conservadorismo, Nacionalismo, Socialismo, Anarquismo, Social-Democracia, Democracia Cristã, Comunismo Leninista, Fascismo/Corporativismo, Desenvolvimentismo, Neoliberalismo, Ecologismo, Populismos.
- Cada uma tem **viabilidade estrutural** (pré-condições quantificáveis) e **difusão** horizontal (vizinhos, comércio, imprensa) e vertical (hegemon, bloco, FMI). O status vai de LATENTE a EMERGENTE a ATIVA. Só uma ideologia ATIVA gera líderes e partidos.
- Ondas revolucionárias: uma revolução num país-âncora dá um pulso de 12 meses nos vizinhos.
- **Árvores de skills** saem do "repertório histórico de políticas" de cada família (A4.1). Trocar de família deixa a árvore anterior dormente.

### 3.6 Crises, eras e legado

- **Ψ** (doc 5): massas × elites × fragilidade fiscal. **26 arquétipos de crise** com opções, policrise e reformas adaptativas com sinais precoces.
- Gatilhos extras do doc 9: revolta fiscal, crise de subsistência, quebra de companhia privilegiada, agitação ludista, crise de vácuo sucessório, colapso da retaguarda, barreira inflacionária da ISI, choque energético, crise nuclear.
- **Eras 0 a 6 por país.** O pioneiro entra sozinho na nova era. Quando um segundo país cruza o limiar, as máquinas barateiam para todos e isso permite o catch-up (ver §7). Cada era passa pelas fases de Perez.
- **Legado:** marcos por caminho, como primeira industrialização, abolição, hegemonia sustentável, Fase 4 comunista, Estado mínimo no Corredor Estreito, democracia plena por 80 anos, sobreviver a uma policrise.

### 3.7 Geopolítica, guerra e colônias

- **Diplomacia** (doc 4): gravidade, tarifas, sanções, FMI, alianças, operações encobertas, choques externos.
- **Guerra** (A5): macro, fiscal e logística, sem unidades no mapa.
  - 4 eras militares: Profissional, Levée en Masse, Guerra Total, Dissuasão Nuclear.
  - Teto de mobilização depende do PIB per capita.
  - Desgaste e cansaço de guerra mensais.
  - Pontuação de guerra → anexação, indenização ou morte do Estado. Isso depende da norma de integridade territorial.
  - A derrota pesa mais sobre autocracias.
- **Colônias** (B4): 4 tipos (povoamento, plantation, extrativa, entreposto) definidos pela mortalidade de colonos e pelo bioma.
  - Escravidão tratada como mecânica factual, com 3 rotas de abolição.
  - Independências com gatilhos próprios.
- **Descolonização** (C2): via negociada × guerra, conforme colonos e autocracia na metrópole. Herança de fronteiras artificiais e partição étnica.
- **Guerra Fria** (C1): blocos OESTE/LESTE/NAM, Plano Marshall com condicionalidade, Stand-By do FMI, guerras por procuração, MAD.
- **Hegemonia** (doc 6) se sobrepõe ao C1 em 1950 e surge de forma endógena em 1771.

---

## 4. Interface responsiva e leitura causal

- **Celular (retrato):** mapa em tela cheia; barra superior com data, velocidade, pausa e alertas; abas embaixo (Economia, Sociedade, Política, Mundo, Líder/Skills); painéis em *bottom sheet*; crises como cards.
- **Tablet e desktop:** mapa no centro, gestão à esquerda, eventos e sinais à direita.
- **Novo jogo:** cartões dos dois cenários, campo de semente, escolha do país (filtrada pelos arquétipos jogáveis).
- **"Por quê?":** tocar num indicador mostra os 3 principais `CausalDriver`s e as políticas ainda em atraso.
- **Desbloqueios:** uma alavanca bloqueada mostra o que falta ("exige cadastro ≥ 0,6 e Era 1").
- CSS Grid + container queries, alvos de toque ≥ 44 px, atalhos no desktop (espaço; `1`–`3`), textos em PT-BR centralizados.

---

## 5. Fases de entrega

O 1950 vem primeiro por três motivos: o doc 1 se aplica quase direto, as faixas empíricas modernas são as mais sólidas, e o cenário vira o **alvo de calibração** do 1771 (D1 compara o mundo de 1771 ao chegar em 1950). Se você preferir, as Fases 6 e 7 podem trocar de ordem.

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto e higiene** | Corrigir o `.gitignore` (ignorar só `docs/game-politica/`); converter os 9 docs para Markdown em `docs/pesquisa/`; Vite + React + TS + PWA; Worker com fila por `tickIndex`; IndexedDB com `schemaVersion`; CI + Pages | Instala no celular, abre offline, relógio corre, pausa, salva e carrega |
| **1. Mundo e mapa** | `geography.ts` comum + `world1950.ts` (arquétipos C4.1), mapa SVG com zoom/pan, lentes, semente, tela de novo jogo | Mesma semente → mesmo mundo; mapa fluido em 360 px e 1920 px |
| **2. Vertical slice (1950)** | Adapter + SFC enxuto (6 a 8 alavancas), PolicyUnlockGraph básico, 4 classes híbridas, 1 líder com riscos de saída, 4 a 8 grupos, 1 eleição ou ruptura, 6 a 8 crises, `CausalDriver`, `tools/sim.ts` | Partida de 30 a 50 anos jogável no celular; 50 sementes × 50 anos sem NaN; causa de cada crise legível |
| **3. Macro completa + sociedade** | Doc 1 inteiro; regimes BW → FLOAT (A2); 5 modelos de 1950 (C3); coortes, migração, cultura, estado observado (doc 3) | Invariantes SFC passam; transição demográfica emerge; 4 arquétipos de 50 anos do doc 3 validados |
| **4. Política, líderes, ideologias e skills** | 9 eixos e títulos; 8 grupos; veto players; capacidade e corrupção; catálogo de rupturas; A6 completo; 13 ideologias (A4); árvores de skills; dormência | Uma ruptura troca líder, título, alavancas e árvore; ideologias surgem e se difundem sem script |
| **5. Crises e eras** | Ψ, 26 arquétipos, policrise, gatilhos do doc 9, eras 4 → 6 por país, legado | Crises cascateiam dos números; país atrasado pode convergir ou travar |
| **6. Geopolítica, guerra, Guerra Fria e descolonização** | Doc 4 em modo leve; guerra (A5); blocos (C1); descolonização (C2); fronteiras dinâmicas; regra do sucessor; hegemonia (doc 6) | Colônias se libertam sozinhas; fronteiras mudam; choques se propagam |
| **7. Cenário 1771** | `world1771.ts` (B5.1); núcleo orgânico (B1); decolagem (B2); Antigo Regime, estamentos e dinastias (B3); colônias, escravidão e independências (B4); instrumentos das Eras 0 a 3 (A1); MET/BIM/GOLD/INTW (A2); eras 0 → 4 | 100 sementes de 1771 a 1950 dentro das faixas do D1 (teste noturno) |
| **8. Caminhos profundos** | Estado mínimo (doc 7), transição socialista em 4 fases + ramificações no adapter (doc 8), aprofundamento da hegemonia (doc 6) | Cada caminho tem gargalos e regressões próprios sem quebrar o resto |

### Testes e balanceamento

- **Vitest:** conservação SFC, determinismo de replay, limites das variáveis, contrato do adapter, PolicyUnlockGraph, migração de `schemaVersion`, IPF respeitada, soma das linhas de Markov = 1.
- **`tools/sim.ts`:** Monte Carlo sem UI com exportação CSV/JSON. Faixas dos docs 1, 3 e 5 e a tabela D1.1 do doc 9 (marcos por década de 1771 a 2025). Os gatilhos de recalibração do D1 viram alertas no CI.
- **CI:** no push, Vitest + simulação curta; à noite, a suíte D1 completa.

---

## 6. Mini-specs just-in-time

Notas curtas, de 1 a 2 páginas, escritas só quando a fase começar:

1. **Transcrição das equações** (no início de cada fase): passar as fórmulas em imagem dos subsistemas daquela fase para LaTeX em `docs/pesquisa/equacoes/<subsistema>.md`, conferidas contra o texto.
2. **Árvores de skills** (antes da Fase 4): 8 a 12 nós por família, a partir do repertório da tabela A4.1, com custos, metas e pré-requisitos.
3. **Ritmo do tempo real** (fim da Fase 2): segundos por mês, auto-pausa em crises, frequência de eventos e uma possível velocidade 8× para a campanha de 1771.

---

## 7. Questões em aberto

1. **Quem é jogável?** Em 1771 existem Colônias e Fronteiras sem Estado; em 1950, Colônias Tardias. Proposta: qualquer entidade soberana é jogável, e uma colônia é jogável no "modo independência".
2. **Ordem dos cenários:** 1950 antes de 1771 (Fases 2 e 7), pelos motivos da §5. Confirmar.
3. **Imagens dos docs:** os gráficos grandes (até 700 KB cada) não vão para o Git. As equações viram LaTeX (§6.1). Confirmar.

### Diferenças entre os docs (já resolvidas aqui)

- **Numeração das eras:** o doc 5 usa I a VI; o doc 9, 0 a 6. Adotado: 0 a 6.
- **Datas das eras:** a Era 6 começa por volta de 2020 no doc 5 e por volta de 2010 no doc 9. Não importa, porque as eras mudam por gatilho.
- **Classes:** o doc 1 usa linhas absolutas do Banco Mundial; o doc 9 usa limiares híbridos. Adotados os híbridos, que coincidem com o doc 1 no presente.
- **Markov de classes:** o doc 1 admite anual ou 4 passos trimestrais; o doc 9 usa anual. Adotado: anual.
- **Abertura de era:** o doc 9 se contradiz. No B2, um país pioneiro já abre a Era 2; no D1, são precisos pelo menos 2 países. Adotado: o pioneiro entra na nova era sozinho (era por país), e o barateamento global das máquinas para retardatários só começa quando o segundo país cruza o limiar.
