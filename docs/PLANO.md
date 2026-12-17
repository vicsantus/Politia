# Politia — Plano de desenvolvimento

Simulador político procedural, sem construção de prédios. O jogador controla um país ao longo dos séculos, de 1771 em diante, por meio de leis, orçamento, decretos e reações a crises. O mapa serve como painel de leitura, não como canteiro de obras.

Base teórica: os 8 documentos em `~/Documentos/game-politica/` (macroeconomia, sistemas políticos, sociedade, geopolítica, cliodinâmica, Estado mínimo, hegemonia, transição socialista).

---

## 1. Decisões já fechadas

| Tema | Decisão |
|---|---|
| Plataforma | PWA instalável no celular, também roda no navegador desktop. Layout responsivo de 360 px a 4K. |
| Hospedagem | GitHub Pages neste repo: `https://vicsantus.github.io/Politia/`. |
| UI | React + TypeScript (Vite). |
| Motor | TypeScript dentro de um Web Worker. Python não entra: Pages é estático e Pyodide é pesado e lento no celular. |
| Tempo | Tempo real com pausa e controle de velocidade. |
| População | Grupos agregados (pops) que crescem, encolhem e migram. Sem agentes individuais. |
| Papel do jogador | O jogador é o **país**. Os líderes são personagens que caem por golpe, revolução, eleição, impeachment, morte ou sucessão. O jogo nunca termina por deposição. |
| Título | Sai do vetor de regime: Rei, Imperador, Presidente, Primeiro-Ministro, Ditador, Junta, Secretário-Geral, Líder Supremo… |
| Skills | Cada família ideológica tem sua árvore. Quando entra um líder de outra ideologia, a árvore ativa muda e a anterior fica **dormente**. As leis e instituições já criadas continuam até alguém revogar. Se a ideologia voltar ao poder, a árvore volta junto. |
| Época | Começa em **1771 (Era I, Revolução Industrial)** e atravessa as Eras I→VI. |
| Mundo | Mundo procedural com **fronteiras dinâmicas**: independências, secessões, anexações, fragmentação de impérios. |
| Objetivo | **Sandbox + legado**: sem fim forçado. Marcos por ideologia viram conquistas. |
| Ordem de conteúdo | Começa pelo capitalismo nascente e pelas monarquias da Era I. Liberalismo radical, socialismo, comunismo etc. surgem ao longo das eras. |

---

## 2. Arquitetura técnica

```
┌──────────────── Thread principal ────────────────┐      ┌──────────── Web Worker ────────────┐
│ React UI                                         │      │ Motor (TS puro, sem DOM)           │
│  - mapa SVG (lentes), painéis, feed de eventos   │◄─────│  - estado do mundo                 │
│  - controles de tempo, leis, orçamento, skills   │ snap │  - loop de ticks                   │
│                                                  │─────►│  - sistemas por fase               │
│ IndexedDB (saves)                                │ cmd  │  - gerador procedural              │
└──────────────────────────────────────────────────┘      └────────────────────────────────────┘
                                                          O mesmo motor roda no Node: tools/sim.ts
```

### Stack (o mínimo de dependências)

- `vite`, `react`, `react-dom`, `typescript`
- `vite-plugin-pwa`: manifest e service worker para rodar offline
- `d3-delaunay`: Voronoi das províncias do mapa
- `vitest`: testes do motor
- Gráficos: sparklines em SVG feitas à mão. Biblioteca de gráficos só entra se fizer falta.
- PRNG com semente (mulberry32), ruído e estado global: código próprio, poucas linhas.
- Deploy: GitHub Actions faz build e publica no Pages, com `base: '/Politia/'`.

### Estrutura de pastas

```
src/
  engine/              # TS puro. Roda no Worker e no Node. Nunca importa React/DOM.
    rng.ts             # PRNG com semente
    types.ts           # tipos do estado do mundo
    tick.ts            # ordem das fases por tick
    systems/           # economia, demografia, sociedade, regime, estado, eventos, geopolítica, eras
    gen/               # gerador procedural do mundo
    content/           # dados: alavancas, skills, eventos, eras, títulos, ideologias
  worker/engine.worker.ts
  ui/                  # componentes React
  main.tsx
tools/sim.ts           # roda N sementes × M anos sem UI → CSV/JSON para balanceamento
docs/                  # este plano e notas de design
```

### Princípios do motor

1. **Determinístico.** A mesma semente com os mesmos comandos dá o mesmo resultado. Isso permite testar, reproduzir bugs e salvar de forma compacta.
2. **Tick base de 1 mês.** Cada sistema declara a frequência em que roda (a fonte de cada uma está nos docs):
   - Mensal: eventos, tempo real, agitação.
   - Trimestral: macroeconomia (doc 1: dt = 1 trimestre).
   - Anual: classes (Markov), demografia por coortes, cultura, eras (docs 1, 3 e 5).
3. **Ordem fixa das fases por tick** (doc 2 §6 + doc 8 §6):
   1. Economia e demografia
   2. Decisões (do jogador e da IA) e veto players
   3. Execução estatal: capacidade, perdas de implementação, corrupção
   4. Reação dos grupos, mercado eleitoral, contestação
   5. Checagem de rupturas e transições (troca de líder, regime, fronteira)
4. **Estado verdadeiro × estado observado** (doc 3). Com censura alta ou estatística fraca, o jogador vê números com ruído e viés.
5. **Normalização.** Por dentro, índices de 0 a 100 entre módulos. Na tela, unidades naturais (anos, %, $ PPC). Pontos de virada usam sigmoides e clamp suave (doc 3).
6. **Nível de detalhe (LOD).** O país do jogador roda todas as camadas. Os outros países rodam em **modo leve**: PIB, vetor de regime, estabilidade, poder militar, comércio e um líder simplificado. Um país vizinho pode ganhar detalhe quando o jogo precisar.
7. **Conteúdo como dados.** Alavancas, eventos, skills, eras e títulos ficam em `engine/content/`. Equações ficam em `systems/`. Assim dá para crescer o conteúdo sem mexer no loop.

### Orçamento de desempenho (celular médio)

- Tick com o jogador + ~40 países leves: menos de 2 ms.
- Snapshot para a UI no máximo 4×/s, só com o que mudou.
- Save menor que 1 MB. O histórico é comprimido: mensal nos últimos 10 anos, anual antes disso.

---

## 3. Modelo de jogo

### 3.1 Mundo e mapa

- O mapa é dividido em **províncias fixas** (células Voronoi sobre um heightmap). Um país é um conjunto de províncias. Fronteira dinâmica é só transferir províncias, então o mapa nunca precisa ser regerado.
- Ordem do gerador (doc 4 §6, adaptada para 1771):
  1. Heightmap → terra/mar → províncias → rios, biomas, clima, risco de desastre.
  2. Recursos naturais com distribuição de cauda longa.
  3. Países a partir de sementes: impérios, reinos, cidades-estado, além de **colônias** ligadas a impérios.
  4. Estado interno inicial: economia agrária, capacidade fiscal, IQ, fragmentação, regime (quase todos monárquicos).
  5. Poder nacional, arquétipos (potência, tampão, dependente…), complexos regionais de segurança.
  6. Comércio por gravidade, ameaças, alianças.
  7. Travas anti-soft-lock antes de entregar a partida ao jogador.
- **Lentes do mapa:** regime, ideologia, renda, agitação, apoio ao líder, poder (mundo); classes, migração, urbanização (país do jogador).
- Mapa em SVG com zoom e pan por toque. Só troca para Canvas se ficar lento no celular.

### 3.2 País do jogador

- **Províncias** do país são as regiões do painel.
- **Pops** = província × classe (4 classes, doc 1) × grupo identitário (1 a 3 por país). Cada pop tem tamanho, renda, ideologia, satisfação e coortes de idade agregadas.
- **Grupos de interesse** (8 arquétipos, doc 2): Grande Capital, sindicatos, militares, clero, burocracia, latifúndio etc. São atores políticos derivados dos pops e das elites.
- **Núcleo econômico** (doc 1): 19 variáveis, contabilidade estoque-fluxo (SFC), 19 alavancas com atrasos e histerese, 6 ciclos viciosos.
- **Regime** = vetor contínuo (doc 2): Poliarquia, Liberal, C_leg, I_pers, M_gov, P_heg, T_cler, O_riq. É preciso **acrescentar H_her (hereditariedade)**, porque o jogo começa cheio de monarquias.

### 3.3 Líderes, título e rupturas

- **Líder** = personagem com idade, ideologia (vetor no espaço ideológico, doc 2 §3), traços (competência, carisma, personalismo), base de apoio e mandato.
- O jogador age **através** do líder. Ações alinhadas à ideologia dele são baratas. Ações contra a ideologia custam mais capital político e irritam a base.
- **Sucessão normal** depende do regime: herdeiro, eleição, escolha do partido ou da junta.
- **Rupturas** (catálogo do doc 2 §5): golpe, impeachment, revolução, autogolpe, guerra civil, secessão. Quem vence impõe um líder com a ideologia da coalizão vencedora, e o vetor de regime se ajusta (por exemplo, um golpe aumenta M_gov). Daí mudam o título, as alavancas permitidas e a árvore de skills ativa.
- **Título** = função do vetor de regime + ideologia. Exemplos:

| Condição | Título |
|---|---|
| H_her alto, Poliarquia baixa | Rei / Imperador (Imperador se houver colônias ou império multiétnico) |
| H_her alto, Poliarquia alta, C_leg alto | Primeiro-Ministro (sob monarca constitucional) |
| Poliarquia > 0,5, C_leg alto | Primeiro-Ministro |
| Poliarquia > 0,5, C_leg baixo | Presidente |
| M_gov > 0,8 | Junta / General |
| P_heg alto + ideologia comunista | Secretário-Geral |
| T_cler > 0,75 | Líder Supremo |
| I_pers alto, Poliarquia < 0,2 | Ditador / Caudilho |

### 3.4 Skills por ideologia

- Cada família ideológica tem uma árvore: Absolutismo, Liberalismo, Conservadorismo, Nacionalismo, Socialismo, Comunismo, Corporativismo/Fascismo, Social-democracia, Teocracia… As famílias **destravam por era**: o socialismo aparece por volta de 1840, por exemplo.
- Skills destravam alavancas, decretos e modificadores.
- Troca de líder com a **mesma** família: a árvore continua. Troca com família **diferente**: a árvore atual fica dormente e a outra é ativada.

### 3.5 Instabilidade e eventos

- **Ψ (PSI)** de Turchin (doc 5): massas × elites × fragilidade fiscal. É multiplicativo, então a crise só explode quando os três estão sob estresse.
- Os **26 arquétipos de crise** (doc 5 §2) viram eventos com opções. Cada um tem gatilho quantitativo, opções de resposta e consequências imediatas e de longo prazo.
- Policrise: crises entrelaçadas se amplificam.
- **Reformas adaptativas** (doc 5 §4): sinais precoces avisam o jogador e reformas preventivas são possíveis, mas contrariam as elites.

### 3.6 Eras

- As Eras I→VI (doc 5 §3) são marcos que reescrevem as regras: função de produção, labor share, matriz setorial, ideologias disponíveis.
- A era é **por país**. A tecnologia se difunde a partir dos líderes, então um país pode ficar para trás.
- Cada era tem as fases de Perez: instalação → bolha → ponto de virada → desdobramento.

### 3.7 Geopolítica

- Os países de IA rodam em modo leve, com líder e ideologia simplificados.
- Comércio, tarifas, sanções, FMI, alianças, operações encobertas, choques externos (doc 4 §4-5).
- Hegemonia (doc 6): controle de gargalos, moeda de reserva, freios em três escalas de tempo.
- Guerra, independência de colônias, secessão e anexação mudam fronteiras.

### 3.8 Legado

Marcos por caminho viram conquistas, por exemplo: industrializar antes dos vizinhos, hegemonia sustentável, Fase 4 comunista estável, Estado mínimo dentro do "corredor estreito", democracia plena por 100 anos. Nada disso encerra a partida.

---

## 4. Interface responsiva

- **Celular (retrato):** mapa em tela cheia; barra superior com data, velocidade e pausa; barra inferior com abas (Economia, Sociedade, Política, Mundo, Líder/Skills); painéis em *bottom sheet*; eventos como cards.
- **Tablet e desktop:** mapa no centro, painel lateral à esquerda, feed de eventos à direita.
- CSS Grid + container queries, sem framework de UI. Alvos de toque com no mínimo 44 px. Teclado no desktop: espaço pausa, 1-4 trocam a velocidade.
- Texto em PT-BR, com as strings centralizadas para facilitar traduzir depois.

---

## 5. Fases de entrega

Cada fase termina jogável ou testável. A ordem segue a decisão de começar pelo capitalismo da Era I.

| Fase | Entrega | Pronto quando |
|---|---|---|
| **0. Esqueleto** | Vite + React + TS, PWA, Worker com loop real (pausa, 1×/2×/4×), save/load em IndexedDB, deploy no Pages via Actions | Instala no celular, abre offline, relógio corre e salva |
| **1. Mundo** | Gerador procedural, mapa SVG com zoom/pan e lentes, campo de semente | Mesma semente → mesmo mundo; mapa usável em 360 px e 1920 px |
| **2. Economia Era I** | Núcleo do doc 1 calibrado para economia agrária/industrial nascente, alavancas, orçamento, 4 classes, `tools/sim.ts` | 100 sementes × 100 anos sem NaN nem explosão; métricas nas faixas dos docs. **Primeira versão jogável.** |
| **3. Sociedade** | Pops por província, demografia por coortes, migração/urbanização, cultura, estado observado com ruído | Transição demográfica emerge sem script |
| **4. Política** | Vetor de regime + H_her, títulos, líderes personagens, grupos de interesse, veto players, implementação, corrupção, eleições, rupturas, skills dormentes | Uma revolução troca líder, título e árvore em partida real |
| **5. Crises** | Ψ, 26 arquétipos de crise com opções, policrise, sinais precoces, legado | Crises surgem dos números, não de sorteio puro |
| **6. Eras** | Eras I→VI, difusão tecnológica, ideologias por era | Partida de 1771 chega a 2026 coerente |
| **7. Geopolítica** | IA em modo leve, comércio, sanções, alianças, guerra, fronteiras dinâmicas, colônias | Um império se fragmenta sozinho numa partida longa |
| **8. Caminhos profundos** | Estado mínimo (doc 7), hegemonia (doc 6), transição socialista em 4 fases + ramificações (doc 8) | Cada caminho tem seus gargalos e regressões |

### Testes e balanceamento

- Vitest no motor: invariantes SFC (todo fluxo tem contrapartida), determinismo, limites das variáveis.
- `tools/sim.ts`: Monte Carlo sem UI, com várias sementes e décadas. Valida os quatro arquétipos de 50 anos do doc 3 e as faixas empíricas dos docs 1 e 5.
- O CI roda testes + uma simulação curta em cada push. O deploy só acontece se passar.

---

## 6. Questões ainda em aberto

Nenhuma delas trava as Fases 0-2.

1. **Docs que faltam.** Os 8 docs não cobrem:
   - monarquias (absoluta e constitucional) e sucessão hereditária;
   - colonialismo e independência de colônias;
   - guerra e resolução de conflito militar;
   - linha do tempo de surgimento das ideologias de 1771 em diante;
   - conteúdo das árvores de skills de cada ideologia.
   
   Precisam de docs novos, no mesmo formato, antes das Fases 4 e 7.
2. **País do jogador anexado ou dissolvido.** O jogador segue com o maior Estado sucessor? Vira governo no exílio? Assume o anexador?
3. **Como se ganham pontos de skill.** Tempo no poder? Capital político? Metas da ideologia cumpridas?
4. **Ritmo do tempo real.** Proposta inicial: 1 mês ≈ 2 s em 1×. Com isso, 1771→2026 leva cerca de 1h45 em 1× e cerca de 25 min em 4×, sem contar pausas. Ajustar nos testes.
5. **Docs no repo.** Converter os 8 docs para Markdown em `docs/pesquisa/`, para consultar durante o desenvolvimento? São só texto, cerca de 1 MB; o original tem 30 MB com imagens.
