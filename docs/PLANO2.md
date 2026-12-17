# Politia — Plano de desenvolvimento (v2)

Simulador político procedural, sem construção de prédios. O jogador controla um país ao longo de décadas, por meio de leis, orçamento, decretos e reações a crises. O mapa serve como painel de leitura e fronteiras, não como canteiro de obras.

Base teórica: os 8 documentos atualmente em `docs/game-politica/` (a serem convertidos para Markdown leve em `docs/pesquisa/`, mantendo os binários fora do Git):
1. Macroeconomia e Economia Política (SFC, 19 variáveis, 19 alavancas, 4 classes)
2. Sistemas Políticos (vetor contínuo de regime, grupos de interesse, capacidade estatal, rupturas)
3. Modelagem Sociopolítica e Demográfica (coortes, polarização, capital social, migração, cultura)
4. Geopolítica Procedural (geografia, recursos, RSCs, comércio por gravidade, sanções, FMI, choques)
5. Cliodinâmica e Arquétipos Históricos (Ψ de Turchin, 26 crises, policrises, eras de Perez)
6. Hegemonia Econômica (Tríade LP/LC/LF, ciclos de Arrighi, freios em 3 escalas de tempo)
7. Estado Mínimo e Liberalismo Radical (privatizações, falhas de mercado, Corredor Estreito)
8. Transição Socialista–Comunista (4 fases + 2 ramificações, cálculo físico, vales-trabalho, EROI, DLS)

---

## O que muda em relação ao `PLANO.md`

| Ponto | `PLANO.md` (v1) | `PLANO2.md` (v2) |
|---|---|---|
| Época inicial | 1771 (Era I) — entra em atrito com Docs 1–4 e 6–8, calibrados para o séc. XXI | **1950** (países em estágios assimétricos de Era II a IV, avançando para V, VI e futuro aberto) — aproveita ~95% dos 8 docs direto. Cenário 1771 fica como modo futuro (ver Apêndice). |
| Motor econômico | Acoplado ao núcleo SFC do Doc 1; Doc 8 entra na última fase | **Contrato agnóstico (`EconomicAdapter`)** desde o início, para o Doc 8 (cálculo físico/vales/Tempo Livre) plugar sem reescrever UI, crises nem geopolítica. |
| Ordem de entrega | Economia 100% → Sociedade 100% → Política → Crises (sem loop jogável até a Fase 4–5) | **Vertical Slice jogável já na Fase 2** (economia enxuta + líder + grupos + 6–8 crises) para validar diversão no celular cedo. |
| Granularidade | Pops por `província × classe × identidade` com coortes etárias em cada pop | **Coortes e classes no nível nacional**; províncias guardam só o que o mapa e fronteiras usam (população, urbanização, identidade, renda relativa, agitação, recursos). |
| Leitura pela UI | Números, sparklines e estado observado com ruído | **Explicabilidade causal nativa** (`CausalDriver[]` com top 3 fatores + sinais precoces de atrasos longos) no snapshot desde a Fase 2. |
| Anti-exploit de líder | Ações desalinhadas apenas custam mais capital político | Ações podem ficar **bloqueadas** pelo líder/regime + rupturas aplicam dano histerético real ao país. |
| Docs no Git | 30 MB de `.docx`/`.pdf` no workspace sem regra de versão | Conversão para Markdown (~1 MB) em `docs/pesquisa/` na Fase 0; binários fora do Git. |

---

## 1. Decisões fechadas

| Tema | Decisão |
|---|---|
| Plataforma | PWA instalável no celular, também roda no navegador desktop. Layout responsivo de 360 px a 4K. |
| Hospedagem | GitHub Pages neste repo: `https://vicsantus.github.io/Politia/`. |
| UI | React + TypeScript (Vite), sem framework de UI nem lib de gráficos inicialmente. |
| Motor | TypeScript puro em um Web Worker (sem DOM). O mesmo motor roda no Node via `tools/sim.ts`. |
| Tempo | Tempo real com pausa e velocidades (1×, 2×, 4×). Ritmo inicial: 1 mês ≈ 2 s em 1× (100 anos ≈ 40 min em 1× ou ~10 min em 4× sem pausas; calibrar na Fase 2). |
| População | Modelo híbrido leve: coortes etárias e 4 classes no nível nacional; agregados enxutos por província. Sem agentes individuais. |
| Papel do jogador | O jogador é o **país**. Líderes são personagens que caem por eleição, golpe, revolução, impeachment, morte ou sucessão. O jogo nunca termina por deposição. |
| País dissolvido / anexado | Em secessão ou dissolução, o jogador assume automaticamente o **maior Estado sucessor**. Em anexação total, pode assumir o anexador ou trocar para qualquer país restante do mapa. |
| Título | Derivado do vetor de regime + ideologia (Rei, Imperador, Presidente, Primeiro-Ministro, Ditador, Junta, Secretário-Geral, Líder Supremo…). |
| Skills | Uma árvore por família ideológica. Troca de líder para outra família deixa a árvore anterior **dormente**; leis e instituições já criadas continuam até revogação. Pontos de skill vêm de **tempo no poder + metas ideológicas cumpridas**. |
| Época | Começa em **1950** em um mundo procedural assimétrico (países periféricos ainda na Era II–III, emergentes na Era IV, potências entrando na Era V), avançando para Era VI (Descarbonização e IA) e horizonte aberto. |
| Mundo | Mundo procedural com **fronteiras dinâmicas**: secessões, anexações, fragmentação de impérios e independências. |
| Objetivo | **Sandbox + legado**: sem fim forçado. Marcos por caminho e ideologia viram conquistas. |

---

## 2. Arquitetura técnica

```
┌──────────────── Thread principal ────────────────┐      ┌──────────── Web Worker ────────────┐
│ React UI                                         │      │ Motor (TS puro, sem DOM)           │
│  - mapa SVG (lentes), painéis, feed de eventos   │◄─────│  - estado do mundo                 │
│  - explicabilidade ("por quê?") e sinais         │ snap │  - fila de comandos por tickIndex  │
│  - controles de tempo, leis, orçamento, skills   │─────►│  - loop multi-escala (1m / 3m / 1a)│
│                                                  │ cmd  │  - EconomicAdapter (Doc 1 / Doc 8) │
│ IndexedDB (saves com schemaVersion)              │      │  - gerador procedural              │
└──────────────────────────────────────────────────┘      └────────────────────────────────────┘
                                                          O mesmo motor roda no Node: tools/sim.ts
```

### Stack (mínimo de dependências)

- `vite`, `react`, `react-dom`, `typescript`
- `vite-plugin-pwa`: manifest e service worker para uso offline
- `d3-delaunay`: Voronoi das províncias do mapa
- `vitest`: testes do motor e invariantes
- Sparklines em SVG feitas à mão; PRNG com semente (`mulberry32`), ruído e store simples em código próprio.
- Deploy: GitHub Actions roda testes + simulação curta de fumaça e publica no Pages (`base: '/Politia/'`).

### Estrutura de pastas

```
src/
  engine/                # TS puro. Roda no Worker e no Node. Nunca importa React/DOM.
    rng.ts               # PRNG com semente
    types.ts             # tipos do estado do mundo e comandos
    commands.ts          # fila determinística carimbada por tickIndex
    tick.ts              # loop mensal com dispatch trimestral (3) e anual (12)
    explain.ts           # registro de CausalDriver[] e sinais precoces
    save.ts              # serialização, compressão de histórico e schemaVersion
    economy/
      adapter.ts         # contrato MacroSignals (0-100) consumido pelo resto do motor
      sfc.ts             # núcleo capitalista/misto (Doc 1)
      planned.ts         # núcleo planificado / pós-monetário (Doc 8, Fase 7)
    systems/             # demografia, províncias, sociedade, regime, estado, crises, geopolítica, eras
    gen/                 # gerador procedural do mundo (Doc 4 §6)
    content/             # dados: alavancas, skills, eventos, eras, títulos, ideologias
  worker/engine.worker.ts
  ui/                    # componentes React
  main.tsx
tools/sim.ts             # roda N sementes × M anos sem UI -> CSV/JSON para balanceamento
docs/
  PLANO.md
  PLANO2.md
  pesquisa/              # os 8 docs convertidos para Markdown (~1 MB, versionados no Git)
```

### Princípios do motor

1. **Determinismo real sob tempo real.** Todo comando vindo da UI recebe um `tickIndex` inteiro e entra na fila do próximo tick. O motor nunca lê `Date.now()` nem timers da UI. Mesma semente + mesma lista de `(tickIndex, comando)` = mesmo resultado exato.
2. **Relógio multi-escala fiel aos docs.** Tick base = **1 mês** (`tickIndex`), sem dividir na mão equações calibradas em outras escalas:
   - **Mensal (`tick % 1 === 0`):** avanço do calendário, agitação, crises/eventos, movimentação militar/guerra, reação rápida de mercado de títulos (Doc 6).
   - **Trimestral (`tick % 3 === 0`):** núcleo econômico (`dt = 1 trimestre` do Doc 1, preservando filtros Erlang-2 e fechamento SFC) e ciclo político/implementação (Doc 2 §6).
   - **Anual (`tick % 12 === 0`):** cadeia de Markov de classes, coortes etárias (Doc 3), migração/urbanização, mudança geracional de valores e checagem de eras (Doc 5).
3. **Ordem fixa das 5 fases por tick** (Doc 2 §6):
   1. Economia e demografia (conforme a cadência do tick)
   2. Decisões (fila do jogador + IA) e veto players
   3. Execução estatal: capacidade infraestrutural, perdas de implementação, corrupção
   4. Reação dos grupos, mercado eleitoral, contestação e sinais precoces
   5. Checagem de rupturas e transições (troca de líder, regime, era, fronteira)
4. **Desacoplamento via `EconomicAdapter`.** Os módulos de Sociedade, Política, Crises e Geopolítica não leem variáveis exclusivas do capitalismo (como taxa de juros ou déficit nominal) diretamente; leem uma projeção normalizada `MacroSignals` (0–100): nível produtivo real, estresse de abastecimento/preços, bem-estar por classe, excedente estatal, vulnerabilidade externa e restrição energética/ecológica. O núcleo SFC (Doc 1) e o núcleo planificado (Doc 8) implementam o mesmo contrato.
5. **Explicabilidade causal nativa.** Durante o cálculo de cada variável-chave, o motor grava até 3 `CausalDriver`s (ex.: `inflação +1,8 pp <- repasse cambial (+1,1), hiato positivo (+0,7)`) e **sinais precoces** de políticas em tubulação Erlang-2 ou coortes (ex.: "matrícula feminina recorde — bônus demográfico em ~15 anos").
6. **Estado verdadeiro × estado observado** (Doc 3). Censura alta ou estatística fraca injeta ruído e viés de falsificação de preferências no snapshot exibido pela UI, mas todas as equações e gatilhos de crise usam o estado verdadeiro.
7. **Nível de detalhe (LOD).** O país do jogador roda o modelo completo. Os demais (~30–40 países) rodam em **modo leve** (PIB, vetor de regime, estabilidade, poder militar, comércio, recursos e líder simplificado).
8. **Saves versionados.** IndexedDB guarda snapshots com `schemaVersion` (não depende de replay para carregar saves antigos entre atualizações do jogo). Histórico mensal nos últimos 10 anos e anual antes disso, mantendo cada save abaixo de 1 MB.

### Orçamento de desempenho (celular médio)

- Tick completo (jogador + ~35 países leves): menos de 2 ms.
- Snapshot para a UI no máximo 4×/s, enviando apenas diff das áreas alteradas.
- Save menor que 1 MB.

---

## 3. Modelo de jogo

### 3.1 Mundo e mapa

- O mapa é dividido em **províncias fixas** (Voronoi via `d3-delaunay` sobre heightmap). Um país é um conjunto de províncias; fronteira dinâmica é apenas transferência de propriedade de províncias, sem regerar geometria.
- Ordem do gerador procedural (Doc 4 §6):
  1. Topologia de Complexos Regionais de Segurança (3–5 RSCs, 1–2 superpotências) + heightmap → terra/mar → províncias, rios navegáveis, relevo, biomas, clima, risco de desastre.
  2. Dotações de recursos naturais com distribuição de cauda longa (hidrocarbonetos, minerais críticos, terra arável/plantation, renováveis).
  3. Países a partir de sementes (potências, emergentes, dependentes, tampões, cidades-estado e, opcionalmente, territórios autônomos/semicoloniais).
  4. Estado interno inicial assimétrico por país (faixa de Era II–III para agrários até Era IV para industriais maduros), capacidade fiscal, IQ, fragmentação etnolinguística e regime.
  5. Poder nacional (PIB, militar, soft power) e arquétipos geopolíticos.
  6. Comércio por gravidade (Head–Mayer), assimetria de Hirschman, ameaças (Walt), blocos e alianças.
  7. Travas anti-soft-lock (nenhum país jogável inicia simultaneamente com IQ < 0,25, ARA < 0,50, guerra civil e bloqueio total).
- **Lentes do mapa:** regime, ideologia, renda, agitação, poder, blocos (mundo); urbanização, renda local, identidade, agitação (país do jogador).
- Mapa em SVG com zoom e pan por toque; só migra para Canvas se o perfil no celular mostrar gargalo.

### 3.2 Nacional vs. Provincial (modelo enxuto)

Para respeitar o escopo nacional do Doc 1 e o orçamento de `< 2 ms/tick`, a simulação divide o estado em duas camadas claras:

- **Nível nacional (simulação profunda):**
  - Núcleo econômico (Doc 1: 19 variáveis SFC, 19 alavancas com atraso/histerese, 6 ciclos viciosos; na Fase 7, também o modo do Doc 8).
  - 4 classes socioeconômicas acopladas à renda (Markov dependente de estado, Doc 1).
  - Coortes etárias (Método de Componentes, Doc 3) governando força de trabalho, fecundidade, youth bulge, envelhecimento e mudança de valores.
  - 8 arquétipos de grupos de interesse (Grande Capital, sindicatos, militares, clero, burocracia, latifúndio/agro, classe média urbana, minorias/movimentos regionais — Doc 2).
  - Vetor de regime contínuo: 8 eixos do Doc 2 (`Poliarquia`, `Liberal`, `C_leg`, `I_pers`, `M_gov`, `P_heg`, `T_cler`, `O_riq`) + `H_her` (hereditariedade, cobrindo monarquias modernas constitucionais e absolutistas).
- **Nível provincial (5 a 25 províncias por país):**
  - População total, taxa de urbanização, distribuição identitária (1–3 grupos), renda relativa frente à média nacional, agitação/separatismo, infraestrutura local básica e dotações de recursos.
  - Mudanças de fronteira (secessão/anexação) recalculam população nacional, recursos, PIB potencial e composição identitária somando/subtraindo províncias.

### 3.3 Líderes, títulos e trava anti-sabotagem

- **Líder** = personagem com idade, vetor ideológico (Doc 2 §3), traços (competência, carisma, personalismo), base de apoio e mandato.
- **Agência do jogador sem exploit:**
  - Alavancas e decretos se dividem em três estados conforme o líder + regime ativo: **alinhados** (custo normal), **atritosos** (custo alto de capital político + perda de apoio na base) e **bloqueados** (incompatíveis com a ideologia do líder ou com o regime — ex.: um regime teocrático ou um líder neoliberal radical não executa estatização total sem mudança de regime/líder).
  - Forçar a queda de um líder indesejado por sabotagem proposital cobra preço real no país: crises de confiança e fuga de capital sofrem histerese longa (Doc 3), e o líder emergente de uma ruptura vem da coalizão vencedora (golpe militar traz junta, revolução traz a facção insurrecta), não de escolha livre do jogador.
- **Sucessão normal** depende do regime (eleição, voto de confiança, partido, junta, herdeiro).
- **Rupturas** (Doc 2 §5): golpe, impeachment, revolução, autogolpe, guerra civil, secessão. Ajustam o vetor de regime, mudam o título, trocam o líder e colocam a árvore de skills anterior em dormência.
- **Títulos** (exemplos do mapeamento `regime + ideologia`):
  - `H_her` alto + `Poliarquia` baixa → Rei / Monarca Absoluto
  - `H_her` alto + `Poliarquia` > 0,5 + `C_leg` alto → Primeiro-Ministro (Monarquia Constitucional)
  - `Poliarquia` > 0,5 + `C_leg` alto → Primeiro-Ministro
  - `Poliarquia` > 0,5 + `C_leg` baixo → Presidente
  - `M_gov` > 0,8 → Junta / General
  - `P_heg` alto + família comunista → Secretário-Geral
  - `T_cler` > 0,75 → Líder Supremo
  - `I_pers` alto + `Poliarquia` < 0,2 → Ditador / Autocrata

### 3.4 Skills por ideologia

- Famílias iniciais centrais (expansíveis em dados): Liberalismo, Conservadorismo, Social-Democracia, Nacionalismo/Autoritarismo, Socialismo/Comunismo, Liberalismo Radical (Estado Mínimo) e Teocracia.
- Skills destravam decretos, modificadores institucionais e caminhos profundos (ex.: reforma do Estado mínimo do Doc 7, estatização/planejamento cibernético do Doc 8).
- Pontos de skill são ganhos por **tempo de permanência da família no poder** + **metas ideológicas cumpridas** (impede tanto estagnação quanto farm infinito).
- Troca de líder para outra família deixa a árvore atual **dormente**; se a família voltar ao poder décadas depois, retoma de onde parou.

### 3.5 Instabilidade, crises e reformas adaptativas

- **Ψ (PSI)** multiplicativo de Turchin (Doc 5): imiseramento das massas × superprodução de elites × fragilidade fiscal.
- Os **26 arquétipos de crise** (Doc 5 §2) viram eventos com gatilhos quantitativos, opções com trade-offs e memória de longo prazo.
- **Policrise:** matriz de transmissão entre crises (ex.: choque de juros externo → crise cambial → motim urbano → queda de governo).
- **Reformas adaptativas** (Doc 5 §4): sinais precoces avisam o jogador antes do ponto de virada; reformas preventivas desarmam a crise, mas geram atrito imediato com elites e veto players.

### 3.6 Eras e difusão tecnológica

- As Eras II–VI+ (Doc 5 §3) são **por país** e alteram regras estruturais (produtividade, `labor share`, matriz energética, exposição a choques cognitivos/IA).
- Em 1950, países periféricos ainda atravessam industrialização básica (Era II–III), emergentes estão na Era IV (petróleo/produção em massa) e líderes globais preparam a Era V (TIC/informática) → Era VI (Descarbonização e IA) → horizonte aberto.
- Cada era passa pelas fases de Carlota Perez: instalação → bolha → ponto de virada → desdobramento.

### 3.7 Geopolítica e caminhos profundos

- **Geopolítica (Doc 4):** países de IA em modo leve; comércio por gravidade, tarifas, sanções, empréstimos e condicionalidades do FMI, alianças, operações encobertas, guerras e transferência de províncias.
- **Hegemonia (Doc 6):** Tríade LP/LC/LF, renda de gargalos (moeda de reserva, PI, rotas, minerais), erosão por coerção excessiva e freios em três escalas (dias no mercado de títulos, meses em contra-reações, décadas em declínio estrutural).
- **Estado Mínimo (Doc 7):** desregulação e eficiência dinâmica vs. falhas de mercado, externalidades, enclavização e manutenção dentro do "Corredor Estreito".
- **Transição Socialista–Comunista (Doc 8):** 4 fases progressivas + 2 ramificações (Socialismo de Mercado Iugoslavo e Dual-Track/NEP), trocando o motor econômico interno no `EconomicAdapter` conforme a transição avança para balanços materiais, vales-trabalho, EROI, DLS e Tempo Livre Disponível.

### 3.8 Legado

Marcos por caminho viram conquistas persistentes sem encerrar a partida: industrialização acelerada, hegemonia sustentável sem colapso fiscal, Estado mínimo estável no Corredor Estreito, Fase 4 pós-monetária estável dentro dos limites ecológicos, democracia plena por 80 anos, sobrevivência a uma policrise.

---

## 4. Interface responsiva e leitura causal

- **Celular (retrato):** mapa em tela cheia; barra superior com data, velocidade, pausa e alertas de crise; barra inferior com abas (Economia, Sociedade, Política, Mundo, Líder/Skills); painéis em *bottom sheet*; crises como cards modais claros.
- **Tablet e desktop:** mapa ao centro, painel de gestão à esquerda, feed de eventos e sinais precoces à direita.
- **Leitura causal obrigatória:**
  - Tocar em qualquer indicador principal abre os **top 3 vetores** (`CausalDriver[]`) e as políticas ainda em atraso (tubulação Erlang-2 / coorte) que vão afetá-lo.
  - Quando censura alta ou estatística fraca degrada o estado observado, a UI mostra explicitamente a **faixa de incerteza** ou selo de baixa confiabilidade (para o ruído ser legível como mecânica, nunca como bug).
- CSS Grid + container queries, alvos de toque ≥ 44 px, atalhos de teclado no desktop (espaço pausa, `1`–`3` velocidades).
- Textos em PT-BR centralizados em dicionário para facilitar tradução futura.

---

## 5. Fases de entrega (Vertical Slice primeiro)

Cada fase termina jogável ou verificável por simulação automatizada. A prioridade das Fases 0–2 é colocar o **loop real de jogo** na tela do celular o quanto antes, antes de multiplicar conteúdo.

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto e higiene** | Converter os 8 docs para Markdown em `docs/pesquisa/` e tirar os 30 MB binários do Git; Vite + React + TS + PWA; Worker com fila por `tickIndex`; IndexedDB com `schemaVersion`; CI + GitHub Pages | Instala no celular, abre offline, relógio corre, pausa e salva/carrega versão 1 |
| **1. Mundo e mapa** | Gerador procedural (Doc 4 §6, estágios assimétricos de 1950), mapa SVG Voronoi com zoom/pan por toque, lentes básicas e campo de semente | Mesma semente → mesmo mundo; mapa fluido em 360 px e 1920 px |
| **2. Vertical Slice jogável** | **Primeiro jogo de verdade:** núcleo econômico enxuto atrás de `EconomicAdapter` (6–8 alavancas, PIB, inflação, dívida, emprego, 4 classes, `CausalDriver[]`) + 1 líder com bloqueio/custo ideológico + 4 grupos de interesse + 1 ciclo eleitoral/ruptura + 6–8 crises com opções + `tools/sim.ts` | Partida de 30–50 anos jogável e interessante no celular; 50 sementes × 50 anos sem NaN/explosão; causa de cada crise é legível na UI |
| **3. Macro completa + Sociedade** | Todas as 19 variáveis SFC, 19 alavancas com atrasos Erlang-2 e 6 ciclos viciosos (Doc 1); coortes etárias nacionais, transição demográfica, províncias leves, cultura geracional e estado observado com ruído (Doc 3) | Transição demográfica emerge sem script; `tools/sim.ts` valida os 4 arquétipos de 50 anos do Doc 3 e invariantes SFC |
| **4. Política completa + Skills** | 9 eixos de regime (Doc 2 + `H_her`), títulos dinâmicos, 8 grupos de interesse, veto players, capacidade estatal/corrupção, catálogo de rupturas, árvores de skills das famílias centrais com dormência | Uma ruptura troca líder, título, alavancas disponíveis e árvore ativa em partida real sem exploit de sabotagem |
| **5. Crises, Policrise e Eras** | Ψ de Turchin completo, todos os 26 arquétipos de crise, matriz de policrises, reformas adaptativas com sinais precoces, Eras por país (II→VI+) com fases de Perez e difusão tecnológica, Legado | Crises cascateiam dos números; país agrário consegue alcançar a fronteira tecnológica (ou ficar preso na armadilha da renda média) |
| **6. Geopolítica e Fronteiras** | IA em modo leve (~35 países), comércio por gravidade, tarifas, sanções, FMI, alianças, operações encobertas, guerra com transferência de províncias, secessão e regra de país sucessor | Fronteiras mudam organicamente e choques externos se propagam pelo comércio/dívida numa partida longa |
| **7. Caminhos profundos** | Estado Mínimo / Corredor Estreito (Doc 7), Hegemonia em 3 escalas de tempo (Doc 6) e Transição Socialista em 4 fases + 2 ramificações plugada no `EconomicAdapter` (Doc 8) | Cada caminho opera seus próprios gargalos, regressões e métricas sem quebrar os demais subsistemas |

### Testes e balanceamento contínuo

- **Vitest (unitário/invariantes):** conservação contábil SFC, determinismo de replay `(seed + comandos)`, limites das variáveis, contrato do `EconomicAdapter`, migração de `schemaVersion`.
- **`tools/sim.ts` (Monte Carlo headless):** roda N sementes × M anos fora do navegador, exportando CSV/JSON e verificando faixas empíricas dos Docs 1, 3 e 5.
- **CI (GitHub Actions):** roda Vitest + simulação curta de fumaça a cada push; só publica no Pages se passar.

---

## 6. Mini-specs just-in-time (em vez de novos tratados)

A base teórica atual (~900 mil caracteres nos 8 docs) já cobre quase todo o jogo. Para evitar paralisia de documentação, as únicas especificações novas são **notas operacionais curtas (1–2 páginas de tabelas e fórmulas)** escritas apenas quando a fase correspondente começar:

1. **Árvores de skills concretas** (antes da Fase 4): definir 8–12 nós por família ideológica inicial, custos, metas de geração de pontos e pré-requisitos.
2. **Resolução de guerra e transferência de províncias** (antes da Fase 6): fórmula enxuta de poder militar/logística, atrito fiscal, ocupação, tratados de paz e custo de absorção de províncias.
3. **Ajuste de ritmo real** (ao fim da Fase 2): calibrar segundos por mês, auto-pausa em crises e frequência de eventos com base em playtest real no celular.

---

## Apêndice: Se você ainda quiser o início em 1771

Caso a travessia histórica completa **1771 → 2026+** seja inegociável para a identidade do jogo, a arquitetura acima continua válida com três adaptações explícitas:

1. **Alavancas destravadas por Era:** na Era I (1771), o núcleo econômico do Doc 1 roda em modo reduzido (tributo fundiário/aduaneiro, gasto militar/infra, dívida metálica, sem IVA, sem Banco Central fiduciário, sem seguro-desemprego nem FMI). Os instrumentos modernos destravam conforme o país entra nas Eras II–V.
2. **Linhas de classe relativas:** em vez de limiares fixos de 2025 em dólares PPC do Banco Mundial, as 4 classes usam limiares relativos à fronteira de renda da Era + cesta de subsistência, evitando que 95% do mundo fique travado em P0 no século XVIII.
3. **Duas mini-specs extras antes das Fases 4 e 6:** (a) estamentos/monarquias e sucessão dinástica + surgimento de ideologias por Era; (b) colonialismo e independência de colônias.
