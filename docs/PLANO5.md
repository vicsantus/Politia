# Politia — Plano de desenvolvimento (v5)

Simulador político procedural, sem construção de prédios. O jogador controla um país por meio de leis, orçamento, decretos e respostas a crises. O mapa é um painel de leitura e de fronteiras, não um canteiro de obras.

Este plano **consolida e substitui** os planos v1 a v4. Na Fase 0 ele vira o único `docs/PLANO.md` do repositório (ver Fase 0).

## Base teórica

Os 9 documentos originais ficam em `docs/game-politica/`, fora do Git. O texto deles é convertido para Markdown em `docs/pesquisa/`.

| Doc | Tema | Usado em |
|---|---|---|
| 1 | Macroeconomia SFC: 19 variáveis, 19 alavancas, 4 classes, 6 ciclos viciosos, atraso Erlang-2 | núcleo econômico de mercado |
| 2 | Sistemas políticos: vetor de regime, 8 grupos de interesse, veto players, capacidade estatal, rupturas, ciclo de turno | política |
| 3 | Sociedade: coortes etárias (CCMPP: 0–14, 15–24, 25–44, 45–64, 65+), polarização, capital social, migração, cultura, estado observado | sociedade |
| 4 | Geopolítica procedural: geografia, recursos, complexos regionais de segurança, gravidade, sanções, FMI | mundo e diplomacia |
| 5 | Cliodinâmica: Ψ de Turchin, 26 arquétipos de crise, policrise, eras de Perez | crises e eras |
| 6 | Hegemonia: tríade LP/LC/LF, gargalos, freios em 3 escalas de tempo | caminho hegemônico |
| 7 | Estado mínimo: eficiência dinâmica × falhas de mercado, Corredor Estreito | caminho liberal radical |
| 8 | Transição socialista: 4 fases + 2 ramificações, cálculo físico, EROI, DLS | economia planificada profunda |
| 9 | Especificação histórica: instrumentos por era, regimes monetários, classes híbridas, 13 ideologias, guerra, líderes, cenários 1771 e 1950, validação D1 | eras, cenários, ideologias, guerra, líderes |

> **Fórmulas são imagens.** Os 8 `.docx` têm **575 imagens**, sem equação editável (`oMath` = 0) e sem texto alternativo. O doc 9 sozinho tem 391: 345 símbolos de menos de 3 KB, 40 equações de 3 a 20 KB e 6 gráficos de 262 a 688 KB. O doc 8 tem 70 e o doc 1 tem 37. Extrair só o texto perde todas as fórmulas, por isso o conversor deixa um marcador no lugar de cada imagem (Fase 0).

---

## O que muda em relação ao PLANO4

| Ponto | PLANO4 | PLANO5 |
|---|---|---|
| Ordem dos cenários | 1950 primeiro; 1771 nas Fases 7a/7b | **1771 primeiro** (decisão sua). As fases seguem a história: Era 0 → industrialização → política moderna → guerra e colônias → eras até o presente. O **1950 vem por último**, como um gerador sobre sistemas já prontos. |
| Jogáveis por fase | Soberanos + colônias | Soberanos a partir da Fase 1. **Colônias só a partir da Fase 5**, quando a mecânica de independência (B4) existir. |
| Tamanho do estado | ~100 floats/país, ~4.000 no mundo | **~250 floats/país + ~8 por província**, cerca de 10 a 15 mil no mundo. Continua leve; o número real será medido na Fase 2. |
| Aprovação do D1 | "≥ 80% nas faixas" | **Regra exata** (doc 9 D1): em cada década-marco, uma rodada passa se tiver **no máximo 2 indicadores fora da faixa**, e **pelo menos 80% das rodadas** precisam passar. |
| Conversor dos docs | `tools/convert-docs.ts` sem dizer como abre `.docx`/`.pdf` | `tools/convert-docs.mjs` em Node **sem dependência nova**: chama `unzip -p` e `pdftotext`, que já existem no sistema, e mapeia cada imagem pelo `document.xml.rels`. Só roda localmente, porque os originais não estão no Git. |
| IA dos países | `ai.ts` sem base nos docs | **Mini-spec de IA** obrigatória: versão mínima antes da Fase 2 e completa antes da Fase 5. Os docs descrevem como o sistema reage, mas não como a IA decide. |
| Planos antigos | Apagar v1–v3 na Fase 0 | Commitar os planos **uma vez** antes de apagar, para que fiquem no histórico. Até hoje o `.gitignore` ignora `docs/` inteiro, então nada disso foi commitado ainda. |

---

## 1. Decisões fechadas

| Tema | Decisão |
|---|---|
| Plataforma | PWA instalável no celular e no navegador desktop. Layout responsivo de 360 px a 4K. |
| Hospedagem | GitHub Pages neste repo: `https://vicsantus.github.io/Politia/`. |
| UI | React + TypeScript (Vite), sem framework de UI e sem biblioteca de gráficos no início. |
| Motor | TypeScript puro num Web Worker, sem DOM. O mesmo motor roda no Node (`tools/sim.ts`). |
| Tempo | Tempo real com pausa e velocidades 1×, 2× e 4×, mais uma provável 8× para a campanha de 1771. Ritmo inicial de 1 mês ≈ 2 s em 1×, ou seja, 1771 → 2025 leva cerca de 1h40 em 1×. Calibrar na Fase 2. |
| População | Grupos agregados. Classes e coortes CCMPP no nível nacional; as províncias guardam só o que o mapa e as fronteiras usam. |
| Papel do jogador | O jogador é o **país**. Líderes são personagens que caem; o jogo nunca termina por deposição. |
| Entidades jogáveis | Qualquer Estado soberano. Colônias jogáveis em **"modo independência"** (a partir da Fase 5). Fronteiras sem Estado nunca são jogáveis. |
| País dissolvido ou anexado | Em secessão ou dissolução, o jogador assume o **maior Estado sucessor**. Em anexação total, assume o anexador ou escolhe outro país. Antes de 1945 isso é frequente: 66 entidades (32%) desapareceram desde 1816 (doc 9 A5). |
| Título | Sai do vetor de regime de 9 eixos + ideologia. |
| Skills | Uma árvore por família ideológica. A de outra família fica **dormente**. Os pontos vêm de tempo no poder + metas da ideologia cumpridas. |
| Cenários e ordem | **1771 — Campanha Completa** é construído primeiro (Fases 1 a 6). **1950 — Guerra Fria** vem na Fase 7. Os dois seguem até o presente e além. |
| Mundo | Procedural, com 34 a 38 países fictícios e **fronteiras dinâmicas**. A história real é só âncora de calibração, nunca roteiro. |
| Docs no Git | Só texto em Markdown (`docs/pesquisa/`) e equações transcritas em LaTeX (`docs/pesquisa/equacoes/`). Originais `.docx`/`.pdf` (33 MB) e todas as imagens ficam em `docs/game-politica/`, no `.gitignore`. |
| Planos | Um único `docs/PLANO.md`. As versões antigas ficam só no histórico do Git. |
| Objetivo | **Sandbox + legado**, sem fim forçado. |

---

## 2. Arquitetura técnica

```
┌──────────────── Thread principal ────────────────┐      ┌──────────── Web Worker ─────────────────┐
│ React UI                                         │      │ Motor (TS puro, sem DOM)                │
│  - novo jogo: cenário, semente, país             │      │  - estado unificado (34–38 países)      │
│  - mapa SVG (lentes), painéis, feed de eventos   │◄─────│  - fila de comandos por tickIndex       │
│  - "por quê?" (CausalDriver) e sinais precoces   │ snap │  - relógio multi-escala (1m / 3m / 1a)  │
│  - tempo, leis, orçamento, skills                │─────►│  - PolicyUnlockGraph                    │
│ IndexedDB (saves com schemaVersion)              │ cmd  │  - EconomicAdapter (orgânico/SFC/plano) │
└──────────────────────────────────────────────────┘      │  - IA dos países (ai.ts)                │
                                                          │  - generateWorld1771 / generateWorld1950│
                                                          └─────────────────────────────────────────┘
                                                          O mesmo motor roda no Node: tools/sim.ts
```

### Stack (o mínimo de dependências)

- `vite`, `react`, `react-dom`, `typescript`
- `vite-plugin-pwa` (offline), `d3-delaunay` (Voronoi), `vitest` (testes)
- Código próprio: PRNG `mulberry32` (o mesmo do doc 9 Anexo 2), ruído, sparklines em SVG, store simples.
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
      sfc.ts               # mercado/misto (doc 1) + regimes monetários (A2) + 5 modelos de C3, incl. PLAN
      planned.ts           # transição socialista profunda, 4 fases + ramificações (doc 8, Fase 8)
    systems/
      demography.ts  classes.ts  society.ts      # docs 3 e 9 A3
      regime.ts  groups.ts  state.ts             # doc 2 + doc 9 B3
      leaders.ts  succession.ts                  # doc 9 A6
      ideology.ts                                # doc 9 A4
      crises.ts  eras.ts                         # doc 5 + doc 9 B2, D1
      diplomacy.ts  war.ts  colonies.ts  blocs.ts# docs 4, 6 + doc 9 A5, B4, C1, C2
      ai.ts                                      # decisões dos países não controlados (mini-spec §6.2)
    gen/
      geography.ts                               # comum aos dois cenários (doc 4)
      world1771.ts  world1950.ts                 # doc 9 Anexo 2
    content/               # dados: alavancas, skills, eventos, eras, títulos, ideologias, arquétipos
  worker/engine.worker.ts
  ui/
  main.tsx
tools/
  convert-docs.mjs         # Markdown dos 9 docs via `unzip -p` + `pdftotext`, com marcadores [IMG:...]
  sim.ts                   # Monte Carlo sem UI + faixas do doc 9 D1
docs/
  PLANO.md                 # este plano, depois da Fase 0
  pesquisa/                # Markdown dos 9 docs + equacoes/<subsistema>.md em LaTeX
  game-politica/           # originais .docx/.pdf (fora do Git)
```

### Princípios do motor

1. **Determinismo.** Todo comando recebe um `tickIndex`. O motor nunca lê relógio nem timer. A mesma semente com a mesma lista `(tickIndex, comando)` dá exatamente o mesmo estado.
2. **Relógio multi-escala** (tick base = 1 mês):
   - **Mensal:** eventos, agitação, desgaste e cansaço de guerra (A5), riscos de saída do líder (A6), reação do mercado de títulos (doc 6).
   - **Trimestral:** macroeconomia (doc 1, dt = 1 trimestre), regime monetário (A2), decolagem industrial (B2), blocos (C1), ciclo político (doc 2 §6).
   - **Anual:** Markov de classes (A3), coortes CCMPP (doc 3), ideologias (A4), cadastro e legibilidade (A1), checagem de era.
3. **Ordem fixa das 5 fases por tick** (doc 2 §6): economia e demografia → decisões (jogador + IA) e veto players → execução estatal → reação dos grupos e eleições → rupturas e transições (líder, regime, era, fronteira).
4. **EconomicAdapter.** Sociedade, política, crises e geopolítica leem só `MacroSignals` normalizados (0–100), nunca variáveis de um núcleo específico.
   - Um país passa de `organic.ts` para `sfc.ts` aos poucos, conforme o peso industrial (doc 9 B1).
   - Uma economia planificada roda primeiro na parametrização `PLAN` do `sfc.ts` (doc 9 C3: elasticidade CES 0,30–0,40, tributos de 45 a 60% do PIB, repressão financeira 1,00).
   - Passa para o `planned.ts` (doc 8) quando começa a transição pós-monetária.
5. **Núcleo matemático único.** Os 34 a 38 países usam as mesmas equações e a mesma estrutura de estado: ~250 floats por país + ~8 por província, cerca de 10 a 15 mil no mundo. Os países da IA só pulam o que é exclusivo do jogador: `CausalDriver[]`, camada de estado observado com ruído, cards de UI e busca nas árvores de skills (trocada pelo `ai.ts`). Isso evita calibrar dois motores, faz o D1 testar o motor real e permite trocar de país sem perder estado.
6. **PolicyUnlockGraph.** Uma alavanca aparece quando a era mínima e os pré-requisitos são cumpridos (cadastro, profundidade bancária, formalização, legibilidade, alfabetização), sem depender da data. Alavancas obsoletas podem ser abolidas.
7. **Explicabilidade.** No país do jogador, cada variável-chave grava até 3 `CausalDriver`s e os sinais precoces de políticas em atraso (Erlang-2, coortes).
8. **Estado verdadeiro × observado** (doc 3). Os gatilhos usam o verdadeiro. A UI do jogador mostra o observado, com a faixa de incerteza quando houver censura alta ou estatística fraca.
9. **Unidade monetária única:** US$ PPC 2021 de 1771 em diante (doc 9 A3). Índices internos vão de 0 a 100; na tela aparecem unidades naturais.
10. **Saves** em IndexedDB com `schemaVersion`. Histórico mensal nos últimos 10 anos e anual antes disso, abaixo de 1 MB.

### Orçamento de desempenho (celular médio)

- Tick completo dos 34 a 38 países: menos de 2 ms. Snapshot para a UI no máximo 4×/s, só com o que mudou. Save menor que 1 MB.
- **D1 completo** (100 sementes de 1771 a 2025, ~3.050 ticks cada): à noite ou sob demanda. **A cada push**: 5 sementes × 50 anos.

---

## 3. Modelo de jogo

### 3.1 Cenários e geração do mundo

**Novo jogo:** escolher cenário, semente e país. O 1950 só aparece a partir da Fase 7.

| | 1771 — Campanha Completa | 1950 — Guerra Fria |
|---|---|---|
| Era global inicial | 0 (economia orgânica + capitalismo mercantil) | 4 (petróleo, produção em massa, nuclear) |
| Arquétipos (doc 9 B5 / C4) | 6: Império Marítimo, Império Continental, Reino Agrário, Cidade-Estado Comercial, Colônia, Fronteira sem Estado | 8: Superpotência Capitalista, Superpotência Socialista, Potência Industrial Ocidental, Satélite Planificado, Semiperiferia ISI, Desenvolvimentista Emergente, Oligarquia Agroexportadora/Petroleira, Colônia Tardia/Recém-Independente |
| Contagem (doc 9 Anexo 2) | 34–38: 2–3 Impérios Marítimos, 4–5 Continentais, 8–10 Reinos Agrários, 3–4 Cidades-Estado, 10–12 Colônias, 3–4 Fronteiras | 34–38, distribuídos como na tabela C4.1 |
| Fronteira de PIB/cap | US$ 4.300 (PPC 2021) | US$ 18.600 |
| Norma de integridade territorial | 0,15 (conquista comum) | 0,85 (Carta da ONU) |
| Moeda | MET/BIM; banco central só em 2 a 3 países | Bretton Woods; FMI e Banco Mundial ativos |
| Ideologias | Conservadorismo dominante; Liberalismo emergente onde as condições permitem | 7 ativas; Neoliberalismo e Ecologismo latentes |
| Invariante especial | Pelo menos 1 candidato viável à industrialização, sem decidir quem vence | Das 6 a 8 colônias tardias, 2 a 3 nascem independentes e 4 a 5 sob metrópole (1 a 2 candidatas a guerra colonial) |

- A **geografia é comum**: heightmap → províncias Voronoi fixas → rios, biomas, carvão, metais, petróleo, mortalidade de colonos. Os passos seguintes seguem o doc 9 Anexo 2.
- **Fronteira dinâmica** é só transferir a posse de províncias; o mapa nunca é regerado.
- **Lentes do mapa:** regime, ideologia, renda, agitação, blocos, colônias (mundo); urbanização, identidade, agitação (país do jogador).

### 3.2 Economia por era

- **Era 0** (orgânica, doc 9 B1): terra fixa e dinâmica malthusiana, proto-indústria, guildas, companhias privilegiadas, Estado fiscal-militar, dívida consolidada.
- **Decolagem industrial** (B2): combinação multiplicativa de salário alto e energia barata (Allen), conhecimento útil (Mokyr), carvão e "acres fantasmas". Tem três armadilhas que explicam o atraso sem roteiro. O jogador pode acelerar ou bloquear.
- **Eras 1 a 6** (`sfc.ts`): o SFC do doc 1 assume conforme o peso industrial. Os regimes monetários do A2 (MET → BIM → GOLD → INTW → BW → FLOAT) seguem o trilema, com rupturas endógenas.
- **Modelos de C3:** Idade de Ouro, ISI, Desenvolvimentista Asiático, Planificação (`PLAN`) e Agroexportador.
  - No 1950, cada país começa num deles.
  - No 1771, eles surgem como configurações a que o país chega pelas próprias decisões e rupturas.
- **Transição socialista profunda** (`planned.ts`, Fase 8): aprofunda o modo `PLAN` pelas 4 fases + 2 ramificações do doc 8.
- **Instrumentos:** `PolicyUnlockGraph` (A1 + Anexo 1). Exemplos: IR a partir da Era 1, de guerra ou cedular; IVA a partir da Era 4; o LOLR depende da profundidade bancária.

### 3.3 Sociedade e grupos

- **4 classes híbridas** (A3): C1 Subsistência, C2 Vulnerável/Operária, C3 Respeitável/Média, C4 Elite. Limiares em US$ PPC 2021 relativos à fronteira global; Markov anual; Gini limitado pela IPF.
- **Coortes CCMPP** (doc 3), migração e urbanização. Na Era 0, TFR de 4,5 a 7,5 e expectativa de vida de 24 a 40 anos (A3.1).
- **Províncias enxutas:** população, urbanização, composição identitária (1 a 3 grupos), renda relativa, agitação/separatismo, recursos.
- **8 grupos de interesse** (doc 2 e doc 9): Forças Armadas (FA), Grande Capital (GC), Sindicatos (SIN), Elite Agrária (EA), Burocracia (BUR), Instituições Religiosas (IR), Intelectuais/Estudantes (IE), Grupos Étnico-Regionais (GER).
  - Em 1771 os **estamentos** se mapeiam assim (B3): Clero → IR; Nobreza → EA e oficiais de FA; Terceiro Estado → GC, SIN (artesãos e corporações) e IE.

### 3.4 Regime, título e líderes

- **Vetor de 9 eixos:** Pol, Lib, Leg, Pers, Mil, Part, Cler, Olig, Her. Os tipos do Antigo Regime estão na tabela B3.1; os de 1950, na C4.1.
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
  - Mortalidade de Gompertz ajustada por era. Riscos de saída avaliados todo mês: golpe, revolta, assassinato, intervenção estrangeira, eleição, perda de confiança.
  - Status do herdeiro: 0 = sem herdeiro, crise sucessória; 1 = colateral, risco 4 a 6× maior; 2 = filho.
- **Rupturas** (doc 2 §5 + B3): golpe, impeachment, revolução (tipos 1789 e 1848), autogolpe, guerra civil, secessão, guerra de sucessão. A coalizão vencedora impõe o novo líder.
- **Agência sem exploit:** uma ação pode ser **alinhada** (custo normal), **atritosa** (custo alto e perda de base) ou **bloqueada** (incompatível com o líder ou o regime). Sabotar o próprio líder custa histerese longa sobre confiança e capital.

### 3.5 Ideologias e skills

- **13 famílias** (A4.1): Liberalismo Clássico, Conservadorismo, Nacionalismo, Socialismo, Anarquismo, Social-Democracia, Democracia Cristã, Comunismo Leninista, Fascismo/Corporativismo, Desenvolvimentismo, Neoliberalismo, Ecologismo, Populismos.
- Cada uma tem **viabilidade estrutural** e **difusão** horizontal (vizinhos, comércio, imprensa) e vertical (hegemon, bloco, FMI). O status vai de `LATENTE` a `EMERGENTE` a `ATIVA`, e só uma ideologia ativa gera líderes e partidos.
- Ondas revolucionárias: uma revolução num país-âncora dá um pulso de 12 meses nos vizinhos.
- **Árvores de skills** saem do repertório histórico de cada família (A4.1). Trocar de família deixa a árvore anterior dormente; as leis já promulgadas continuam até serem revogadas.

### 3.6 Crises, eras e legado

- **Ψ** (doc 5): massas × elites × fragilidade fiscal. **26 arquétipos de crise** com opções, policrise e reformas adaptativas com sinais precoces.
- Gatilhos extras do doc 9: revolta fiscal, crise de subsistência, quebra de companhia privilegiada, agitação ludista, vácuo sucessório, colapso da retaguarda, barreira inflacionária da ISI, choque energético, crise nuclear.
- **Eras 0 a 6 por país.** O pioneiro entra sozinho na nova era. Quando um segundo país cruza o limiar, as máquinas barateiam para todos e o catch-up fica possível (ver §7). Cada era passa pelas fases de Perez.
- **Legado:** marcos por caminho, como primeira industrialização, abolição, hegemonia sustentável, Fase 4 comunista, Estado mínimo no Corredor Estreito, democracia plena por 80 anos, sobreviver a uma policrise.

### 3.7 Geopolítica, guerra e colônias

- **Diplomacia** (doc 4): gravidade comercial, tarifas, sanções, FMI, alianças, operações encobertas e choques externos. Roda sobre o estado unificado, com as decisões da IA no `ai.ts`.
- **Guerra** (A5): macro, fiscal e logística, sem unidades no mapa.
  - 4 eras militares: Profissional, Levée en Masse, Guerra Total, Dissuasão Nuclear.
  - O teto de mobilização depende do PIB per capita. Desgaste e cansaço de guerra são mensais.
  - A pontuação de guerra leva a anexação de províncias, indenização ou morte do Estado, conforme a norma de integridade territorial. A derrota pesa mais sobre autocracias.
- **Colônias** (B4): 4 tipos (povoamento, plantation, extrativa, entreposto), definidos pela mortalidade de colonos e pelo bioma. A escravidão é tratada como mecânica factual, com 3 rotas de abolição. As independências têm gatilhos próprios.
- **Descolonização** (C2): via negociada × guerra, conforme a presença de colonos e o grau de autocracia na metrópole. Deixa de herança fronteiras artificiais e partição étnica.
- **Blocos e Guerra Fria** (C1): OESTE/LESTE/NAM, Plano Marshall condicional, Stand-By do FMI, guerras por procuração, MAD.
  - No 1950, a ordem bipolar já começa dada.
  - No 1771, as regras de bloco só se ativam quando a bipolaridade surge de dentro da simulação (D1), nunca por roteiro.
- **Hegemonia** (doc 6): surge de forma endógena no 1771 e se sobrepõe ao C1 no 1950.

---

## 4. Interface responsiva e leitura causal

- **Celular (retrato):** mapa em tela cheia; barra superior com data, velocidade, pausa e alertas; abas embaixo (Economia, Sociedade, Política, Mundo, Líder/Skills); painéis em *bottom sheet*; crises como cards.
- **Tablet e desktop:** mapa no centro, gestão à esquerda, feed de eventos e sinais precoces à direita.
- **Novo jogo:** cartões dos cenários (o 1950 só a partir da Fase 7), semente e escolha do país (soberanos; colônias em modo independência a partir da Fase 5).
- **"Por quê?":** tocar num indicador mostra os 3 principais `CausalDriver`s, as políticas em atraso e, quando houver ruído, a faixa de confiabilidade dos dados.
- **Desbloqueios:** uma alavanca travada mostra o que falta ("exige cadastro ≥ 0,6 e Era 1").
- CSS Grid + container queries, alvos de toque ≥ 44 px, atalhos no desktop (espaço; `1` a `4`), textos em PT-BR centralizados.

---

## 5. Fases de entrega

A ordem segue a história do 1771. Cada fase acrescenta o que o mundo precisa para avançar mais algumas décadas sem quebrar. O cenário 1950 entra no fim, quando todos os sistemas já existem.

**Custo dessa ordem, para ficar registrado:**
- A primeira versão jogável é uma economia de Era 0, mais simples e com menos alavancas. Isso é bom como tutorial, mas mostra menos do jogo.
- O doc 1, que é a base mais detalhada, só entra na Fase 3.
- A calibração usa dados históricos menos precisos que os modernos.
- A tabela D1.1 do doc 9 compensa isso em parte: ela dá faixas de controle por década desde 1771.

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto e higiene** | (1) `.gitignore` passa a ignorar só `docs/game-politica/`. (2) Commit dos planos v1–v5 para ficarem no histórico. (3) Este plano vira `docs/PLANO.md`, e os demais são apagados. (4) `tools/convert-docs.mjs` gera o Markdown dos 9 docs em `docs/pesquisa/` com marcadores `[IMG:docX/imageNNN.png]`. (5) Vite + React + TS + PWA; Worker com fila por `tickIndex`; IndexedDB com `schemaVersion`; CI + Pages. | Instala no celular, abre offline, relógio corre, pausa, salva e carrega. Markdown dos 9 docs versionado, sem binários no Git. |
| **1. Mundo 1771 e mapa** | `geography.ts` + `world1771.ts` (B5.1 e Anexo 2: arquétipos, colônias ligadas à metrópole, invariante industrial), mapa SVG com zoom/pan, lentes, semente, tela de novo jogo | Mesma semente → mesmo mundo; 34 a 38 entidades; mapa fluido em 360 px e 1920 px |
| **2. Vertical slice (1771, Era 0)** | `organic.ts` enxuto (B1); instrumentos da Era 0 no `PolicyUnlockGraph` (imposto sobre a terra, dízimo, alfândega, excise, dívida consolidada, guildas, Atos de Navegação); MET/BIM básico (A2); 4 classes híbridas; monarca com sucessão e herdeiro (A6 + B3 básico); estamentos → 4 a 8 grupos; 1 ruptura (revolução tipo 1789 ou guerra de sucessão); 6 a 8 crises (revolta fiscal, crise de subsistência, quebra de companhia, vácuo sucessório, Ψ simplificado); `CausalDriver`; `ai.ts` mínimo; `tools/sim.ts` | Partida de 1771 a ~1820 jogável no celular; 50 sementes × 50 anos sem NaN; causa de cada crise legível; faixas do D1.1 para 1771 a 1820 aprovadas |
| **3. Industrialização, SFC e sociedade** | Decolagem (B2) e Eras 0 → 2; transição gradual `organic.ts` → `sfc.ts` (doc 1 inteiro); padrão-ouro (A2); coortes CCMPP, migração (Todaro), urbanização, cultura, estado observado (doc 3); agitação ludista | Em 100 sementes de 1771 a 1870, a industrialização surge sem script e com divergência entre países; invariantes SFC passam; faixas do D1.1 até 1870 aprovadas |
| **4. Política, líderes, ideologias e skills** | 9 eixos e títulos; 8 grupos; veto players; capacidade e corrupção; cadastro e legibilidade (A1); rupturas (1789, 1848, constituição outorgada, abolição da servidão); A6 completo; 13 ideologias (A4); árvores de skills; dormência; parametrização `PLAN` do `sfc.ts` (para quando o Comunismo Leninista tomar o poder) | Uma ruptura troca líder, título, alavancas e árvore sem exploit; Liberalismo, Nacionalismo e Socialismo surgem e se difundem sem script |
| **5. Geopolítica, guerra e colônias** | Doc 4 + `ai.ts` completo (diplomacia e guerra); guerra (A5: Profissional → Levée en Masse → Guerra Total); colônias, escravidão, abolição e independências (B4); fronteiras dinâmicas; regra do sucessor; hegemonia endógena (doc 6); **colônias jogáveis** | Colônias se libertam sozinhas; fronteiras mudam; Estados morrem e nascem; trocar de país após anexação funciona sem perder estado |
| **6. Crises e eras até o presente** | Ψ completo, 26 arquétipos, policrise, gatilhos do doc 9; Eras 2 → 6 com fases de Perez; INTW → BW → FLOAT (A2); dissuasão nuclear; regras de bloco (C1) e de descolonização (C2) ativadas por condição; modelos de C3 alcançáveis; legado | **D1 completo**: 100 sementes de 1771 a 2025; em cada década-marco, ≥ 80% das rodadas com no máximo 2 indicadores fora da faixa (tabela D1.1) |
| **7. Cenário 1950** | `world1950.ts` (C4.1 e Anexo 2): ordem bipolar, Bretton Woods, colônias tardias, os 5 modelos de C3 como estado inicial; card do 1950 no novo jogo | 1950 → 2025 dentro das faixas do D1.1; partida de 1950 jogável no celular |
| **8. Caminhos profundos** | Estado mínimo / Corredor Estreito (doc 7), `planned.ts` em 4 fases + 2 ramificações no `EconomicAdapter` (doc 8), aprofundamento da hegemonia (doc 6) | Cada caminho tem gargalos, regressões e métricas próprios sem quebrar os demais |

### Testes e balanceamento

- **Vitest:** conservação SFC, determinismo de replay `(seed + comandos)`, limites das variáveis, contrato do `EconomicAdapter`, `PolicyUnlockGraph`, migração de `schemaVersion`, IPF respeitada, soma das linhas de Markov = 1, troca de país sem perda de estado.
- **`tools/sim.ts`:** Monte Carlo sem UI, com exportação CSV/JSON. Valida as faixas dos docs 1, 3 e 5 e a tabela D1.1 com a regra exata (§5, Fase 6). Os gatilhos de recalibração do D1 viram alertas no CI.
- **CI:** no push, Vitest + 5 sementes × 50 anos; à noite, o D1 até a década alcançada pela fase atual.

---

## 6. Mini-specs just-in-time

Notas curtas (1 a 2 páginas), escritas só ao abrir a fase correspondente:

1. **Transcrição das equações** (no início de cada fase): ler os PNGs dos marcadores `[IMG:...]` dos subsistemas da fase, juntar os símbolos repetidos e salvar em LaTeX em `docs/pesquisa/equacoes/<subsistema>.md`, conferindo contra o texto.
2. **IA dos países** (`ai.ts`). Os docs não dizem como a IA decide, então isso precisa ser especificado:
   - **Mínima, antes da Fase 2:** cada país mira um vetor de alavancas por arquétipo e ideologia (doc 9 B5.1, A4.1), corrige quando há crise fiscal ou de subsistência e reage à pressão dos grupos.
   - **Completa, antes da Fase 5:** alianças e rivalidades pela ameaça de Walt (doc 4), gasto militar pela corrida armamentista de Collier–Hoeffler (doc 4), decisão de guerra e paz pela pontuação de guerra (A5), resposta a colônias (B4) e, depois, alinhamento de bloco (C1).
   - Toda decisão da IA usa o mesmo PRNG com semente, para manter o determinismo.
3. **Árvores de skills** (antes da Fase 4): 8 a 12 nós por família, a partir da tabela A4.1, com custos, metas de geração de pontos e pré-requisitos.
4. **Ritmo do tempo real** (fim da Fase 2): segundos por mês, auto-pausa em crises, frequência de eventos e a velocidade 8× para a campanha de 1771.

---

## 7. Divergências entre os docs (já resolvidas)

Nenhuma decisão de arquitetura bloqueia a Fase 0. As divergências entre os docs ficaram assim:

- **Numeração das eras:** o doc 5 usa I a VI; o doc 9, 0 a 6. Adotado: 0 a 6.
- **Datas das eras:** a Era 6 começa por volta de 2020 no doc 5 e por volta de 2010 no doc 9. Não importa, porque as eras avançam por gatilho estrutural, não por ano.
- **Classes:** o doc 1 usa linhas absolutas do Banco Mundial; o doc 9, limiares híbridos. Adotados os híbridos, que coincidem com o doc 1 no presente e funcionam desde 1771.
- **Markov de classes:** o doc 1 admite anual ou 4 passos trimestrais; o doc 9 usa anual. Adotado: anual.
- **Abertura de era:** no doc 9, o B2 permite que 1 país pioneiro abra a era, e o D1 exige pelo menos 2. Adotado: o pioneiro entra sozinho na nova era (era por país), e o barateamento das máquinas para os retardatários começa quando o segundo país cruza o limiar.
