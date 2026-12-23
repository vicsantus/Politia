// v2: geografia com margem de mar; saves v1 apontam para polígonos que não existem mais
// v3: economia orgânica, tesouro, classes e eixos de regime (Fase 2a)
// v4: líder, grupos, Ψ, crises e eventos (Fase 2b)
// v5: histórico e fechamentos trimestrais do país do jogador (Fase 2c)
// v6: decolagem industrial e eras por país (Fase 3a)
// v7: coortes, escola, cidades, povos e GER (Fase 3b)
// v8: crédito, desemprego, conta externa, reservas e Padrão-Ouro (Fase 3c)
// v9: integridade, valores por coorte, confiança, crime, servidão e censura (Fase 4a)
// v10: traços do líder, golpes, janela de reforma, junta e sufrágio (Fase 4b)
// v11: ideologias, árvores de habilidades e modo PLAN (Fase 4c)
// v12: comércio bilateral, diplomacia, migração internacional e SFC das colônias (Fase 5a)
// v13: guerra, fronteiras que mudam, Estados que morrem e nascem (Fase 5b)
// v14: colônias que se libertam, protetorados, abolição e hegemonia (Fase 5c)
export const SCHEMA_VERSION = 14;

export type Archetype = 'maritimo' | 'continental' | 'agrario' | 'cidade' | 'colonia' | 'fronteira';
export type ColonyType = 'povoamento' | 'plantation' | 'extrativa' | 'entreposto';
export type Currency = 'MET' | 'BIM' | 'GOLD' | 'METROPOLE' | 'ESCAMBO';
/** 0 temperado, 1 subtropical, 2 tropical */
export type Biome = 0 | 1 | 2;

/** Dados por província (doc 4). Mar tem owner = -1 e land = false. */
export interface Province {
  land: boolean;
  owner: number;
  continent: number;
  elevation: number; // 0–1
  biome: Biome;
  coastal: boolean;
  river: number; // 0–1, fluxo acumulado normalizado
  arable: number; // 0–1
  coal: number; // 0–1, bacia carbonífera
  metals: number; // 0–1, prata/ouro
  plantation: number; // 0–1, aptidão
  settlerMortality: number; // mortes por 1.000 colonos/ano (B4)
  pop: number; // milhões
  people: number; // povo do lugar; -1 no mar (sociedade-3b.md)
  urb: number; // fração urbana 0–1, refeita em janeiro
}

/** Instrumentos fiscais das Eras 0 a 2 (A1). O dízimo vai para a Igreja, não para o Tesouro; `income` é o IR cedular. */
export type Tax = 'land' | 'tithe' | 'customs' | 'excise' | 'income';
/** Alavancas −/+ (alíquotas e gastos, em p.p. do PIB ou da base; a censura vai de 0 a 100%). */
export type LeverId = Tax | 'army' | 'cadastre' | 'canals' | 'schools' | 'censorship' | 'propaganda';
export type DecreeId = 'consolidateDebt' | 'centralBank' | 'abolishGuilds' | 'protectGuilds' | 'navigationActs' | 'taxPrivileged' | 'breadSubsidy' | 'patents' | 'infantIndustry' | 'promoteEnclosures' | 'banEnclosures' | 'autonomy' | 'lolr' | 'adoptGold' | 'leaveGold'
  | 'abolishTaxFarming' | 'civilService' | 'bigBangReform' | 'abolishSerfdom' | 'revokeAutonomy'
  | 'grantConstitution' | 'expandSuffrage' | 'formalizeSuccession' | 'groomSuccessor' | 'purgeCircle'
  | 'centralPlanning' | 'marketReform'
  | 'closePorts' | 'openPorts'
  | 'conscription' | 'endConscription'
  | 'abolitionCompensated' | 'abolitionGradual' | 'abolitionImmediate';

/** 8 grupos de interesse (doc 2 §2, doc 9 B3). O GER (regiões) pesa 0 sem minorias. */
export type GroupId = 'FA' | 'GC' | 'SIN' | 'EA' | 'BUR' | 'IR' | 'IE' | 'GER';
/** Quem veta um decreto: um grupo ou o Congresso (LEG), só na República Presidencial. */
export type VetoBy = GroupId | 'LEG';
export type CrisisId = 'fiscalRevolt' | 'subsistence' | 'company' | 'crownFiscal' | 'vacuum' | 'riot' | 'gresham' | 'luddite' | 'regional' | 'bankingCrisis' | 'suddenStop' | 'youthRevolt' | 'corruptionScandal' | 'ethnicCivilWar' | 'cascade' | 'wave1848' | 'impeachment' | 'autogolpe' | 'juntaExit' | 'planStagnation' | 'revolution' | 'bonaparte' | 'militaryCoup' | 'tradeWar' | 'refugeeWave'
  | 'callToArms' | 'rearCollapse' | 'peaceOffer' | 'warDebtSpiral' | 'successor'
  | 'colonialRevolt' | 'slaveRevolt' | 'slaveUprising' | 'protectorateDemand' | 'bondVigilantes' | 'imperialFatigue' | 'coalitionWarning';

/** As 13 famílias da Tabela A4.1 (doc 9). */
export type IdeologyId =
  | 'liberalism' | 'conservatism' | 'nationalism' | 'socialism' | 'anarchism' | 'socialDemocracy' | 'christianDemocracy'
  | 'leninism' | 'fascism' | 'developmentalism' | 'neoliberalism' | 'ecologism' | 'populism';

/** Campo ideológico do país e árvores de habilidades (4c). "Emergente" e "dormente" são derivados, não guardados. */
export interface IdeologyState {
  share: Record<IdeologyId, number>; // força de cada família; somam 1
  active: IdeologyId[]; // podem chegar ao poder; a do governante está sempre aqui
  banned: IdeologyId[];
  pulse: number; // tickIndex da última revolução; −1 = nunca
  pts: Partial<Record<IdeologyId, number>>; // pontos de habilidade por família
  owned: string[]; // nós comprados (content/skills.ts); só valem com a família no poder
}

/** Líder (doc 9 A6). */
export interface Leader {
  name: string;
  age: number; // anos
  health: number; // H_L, 0–1
  heir: 0 | 1 | 2; // 0 sem herdeiro, 1 colateral, 2 filho
  tEdu: number; // competência econômica, −1 a 1
  since: number; // tickIndex da posse
  tMil: number; // carreira militar, 0–1
  tWest: number; // formação ocidental, 0–1
  tChar: number; // carisma, −1 a 1
  tPers: number; // vontade de concentrar poder, 0–1
  tDyn: number; // legitimidade dinástica, 0–1
  gain: number; // quanto do eixo `pers` é deste líder: sai com ele
  ideology: IdeologyId;
}

/** Crise aberta. `trigger` guarda os valores que a dispararam. */
export interface Crisis { id: CrisisId; opened: number; trigger: Record<string, number> }

/**
 * Dependência de uma metrópole (doc 9 B4): colônia ou protetorado. Soberanos e fronteiras têm `col = null`. docs/pesquisa/equacoes/colonias-b4.md.
 */
export interface ColonyState {
  indep: number; // desejo de independência, 0–1
  repImp: number; // representação no império, 0–1
  taxRate: number; // tributo cobrado pela metrópole, % do PIB da colônia
  prevTax: number; // o de janeiro passado: é a alta que revolta
  dominion: boolean; // Estatuto de Domínio
  agitate: number; // agitação e boicote, 0–1
  contagion: number; // exemplo de colônias que se libertaram, 0–1
  shockUntil: number; // tickIndex até o qual o colapso da metrópole ainda pesa; −1 = nenhum
  crisis: Crisis | null; // só no país do jogador
  cooldown: Partial<Record<CrisisId, number>>;
}

/** Política dos soberanos (Fase 2b). Dependências e fronteiras têm `pol = null`. */
export interface Politics {
  leader: Leader;
  groups: Record<GroupId, { w: number; loy: number }>; // peso (soma 1) e lealdade 0–1
  coalition: GroupId[]; // coalizão dominante (B3.1)
  psi: { v: number; mass: number; elite: number; state: number; shock: number }; // Ψ e componentes; shock decai
  crisis: Crisis | null; // só fica pendente no país do jogador
  cooldown: Partial<Record<CrisisId, number>>; // tickIndex até o qual a crise não reabre
  vacuumUntil: number; // janela de vácuo sucessório; −1 = nenhuma
  revSince: number; // tickIndex da 1789; −1 = nenhuma janela bonapartista
  lastCoup: number; // tickIndex do último golpe vitorioso; −1 = nenhum
  reformWindowUntil: number; // janela de reforma depois da morte do autocrata; −1 = fechada
  juntaSince: number; // tickIndex em que os militares assumiram; −1 = governo civil
  suffrageUntil: number; // até quando o sufrágio não volta a crescer; −1 = livre
  groomed: boolean; // sucessor preparado
  ideo: IdeologyState;
}

export type EventKind = 'death' | 'abdication' | 'coup' | 'revolt' | 'assassination' | 'rotation' | 'crisis' | 'revolution' | 'bonaparte' | 'consolidated' | 'decree' | 'era' | 'regime' | 'coupFailed' | 'junta' | 'wave' | 'veto' | 'ideology' | 'ban' | 'skill' | 'pact' | 'sanction' | 'rival' | 'covert'
  | 'war' | 'peace' | 'annexed' | 'secession' | 'externalRemoval'
  | 'colonized' | 'protectorate' | 'dominion' | 'independence' | 'abolition' | 'hegemon';
/** Era de Perez do país (B2): 0 orgânica, 1 mecanização, 2 vapor e ferrovias. */
export type Era = 0 | 1 | 2;
export type PactKind = 'ally' | 'fta';
export interface Pact { a: number; b: number; kind: PactKind; since: number } // a < b; since = tickIndex
export interface Sanction { from: number; to: number; since: number; reason: 'rival' | 'tariff' | 'ideology' }
/** Relações entre países, esparsas: só guarda o que existe. docs/pesquisa/equacoes/geopolitica-doc4.md. */
export interface DiplomacyState {
  pacts: Pact[];
  sanctions: Sanction[];
  rivals: [number, number][]; // o menor id primeiro
  hostility: Record<string, number>; // "de>para", −1 a 1; some abaixo de 0,02
  diaspora: Record<string, number>; // "origem>destino", milhões; some abaixo de 0,01
  covertCd: Record<string, number>; // "de>para": tickIndex em que outra operação é possível
}
export interface GameEvent {
  t: number; c: number; kind: EventKind;
  decree?: DecreeId; crisis?: CrisisId; option?: number;
  leader?: string; old?: string; reign?: number;
  era?: Era; first?: boolean; // first: pioneiro do mundo
  debt?: number; // p.p. do PIB que o decreto somou à dívida
  regime?: string; // rótulo novo
  by?: VetoBy[]; // quem vetou; ausente = o governante recusou; vazio = o decreto caducou
  ideology?: IdeologyId;
  banned?: boolean; // proscrita ou legalizada
  skill?: string;
  other?: number; // o segundo país das relações bilaterais
  pact?: PactKind | 'unequal';
  ended?: boolean; // o pacto, a sanção ou a rivalidade acabou
  ok?: boolean; // operação secreta bem-sucedida; false num pacto = o outro país recusou
  exposed?: boolean; // operação secreta descoberta
  warKind?: WarKind;
  allied?: boolean; // entrou numa guerra em curso para honrar uma aliança
  provs?: number; // províncias que mudaram de dono
  rep?: number; // indenização total, % do PIB de quem paga
  colony?: number; // colônia que mudou de metrópole pela paz
  route?: AbolitionRoute;
  phase?: HegemonyPhase; // sem ela, o evento é a posse do hegêmona
}
/** As três rotas da abolição (doc 9 B4) e a dos próprios escravizados. */
export type AbolitionRoute = 'compensated' | 'gradual' | 'immediate' | 'revolt';

/** Doutrina militar (doc 9 A5). A nuclear entra na Fase 6. */
export type WarDoctrine = 'PROF' | 'LEVEE' | 'TOTAL';
export type WarFinance = 'bonds' | 'tax' | 'fiat';
/** Forças de um país. docs/pesquisa/equacoes/guerra-a5.md. */
export interface MilState {
  doctrine: WarDoctrine;
  conscription: boolean;
  finance: WarFinance;
  mob: number; // fração da população em armas pela guerra, 0–0,14; em paz vale o exército do orçamento
  ww: number; // cansaço de guerra WW, 0–1
  warDmg: number; // produção destruída no palco de combate, 0–0,32
  defeatUntil: number; // tickIndex do fim da janela pós-derrota (Chiozza–Goemans); −1 = nenhuma
  ws: number | null; // placar da pior guerra visto pelo país, −100 a 100; null = fora de guerra. Sai de World.war (syncWarState)
}

export type WarKind = 'conquest' | 'openPorts' | 'colonial' | 'independence' | 'coalition';
export type PeaceDemand = 'white' | 'openPorts' | 'moderate' | 'changeRegime' | 'harsh' | 'annex' | 'takeColony' | 'subjugate' | 'independence';
export interface War {
  id: number;
  kind: WarKind;
  started: number; // tickIndex
  attackers: number[]; // o primeiro lidera
  defenders: number[];
  score: number; // WS, −100 a 100; positivo = vantagem de quem atacou
  occupied: number[]; // províncias ocupadas, todas do lado que está perdendo
  casualties: Record<number, number>; // mortos por país, milhões
  theater: number[]; // países com combate no próprio território
  called: number[]; // aliados que ainda não responderam ao chamado (só o jogador demora)
}
export interface Truce { a: number; b: number; until: number } // a < b
export interface Reparation { from: number; to: number; annualUsd: number; until: number } // milhões de US$ por ano
export interface WarState { nextId: number; active: War[]; truces: Truce[]; reparations: Reparation[] }

/** Ciclo de Arrighi (doc 6): 0 sem hegêmona, 1 expansão material, 2 crise sinalizadora, 3 belle époque financeira, 4 crise terminal. */
export type HegemonyPhase = 0 | 1 | 2 | 3 | 4;
/** Hegemonia mundial (doc 6). docs/pesquisa/equacoes/hegemonia-doc6.md. */
export interface HegemonyState {
  id: number; // −1 = nenhum
  phase: HegemonyPhase;
  since: number; // tickIndex da posse
  peak: number; // maior fatia da indústria mundial que ele já teve com um concorrente industrial, 0–1
  weaponized: number; // desgaste por usar o poder para coagir, 0–1
  overstretch: number; // compromissos acima da base econômica (Kennedy), 0–1
  unequal: number[]; // países sob tratado desigual
  triad: Record<number, [lp: number, lc: number, lf: number]>; // lideranças produtiva, comercial e financeira; só quem passa de 0,05
}

/** Vetor contínuo de 9 eixos (doc 2, Tabela B3.1), todos 0–1. */
export interface Axes { pol: number; lib: number; leg: number; pers: number; mil: number; part: number; cler: number; olig: number; her: number }

/** Tabela A3.1 na partida; depois movidos por society.ts e classes.ts (Gini). */
export interface Demo { urban: number; literacy: number; tfr: number; e0: number; gini: number }

/** Coortes, escola, cidades e povos (doc 3). Calibrado para nascer em equilíbrio: docs/pesquisa/equacoes/sociedade-3b.md. */
export interface Society {
  ages: number[]; // milhões em 0–14, 15–24, 25–44, 45–64 e 65+; somam `pop`
  lit: number[]; // alfabetização por coorte; a primeira é a escola de hoje
  school0: number; // parte da escola que não vem de cidade nem de gasto
  kTfr: number;
  kE0: number;
  j0: number; // empregos urbanos formais anteriores à indústria, por habitante
  jobs: number; // empregos urbanos formais, por habitante
  rho0: number; // retorno da cidade sobre o campo na partida
  minority: number; // fração fora do povo da capital
  rq: number; // polarização étnica (image13)
  ineq: number; // quanto a renda das minorias fica abaixo da do núcleo, 0–1
  autonomy: boolean;
  g0: number; // parte do Gini que não vem de salário, indústria, cercamento, IR nem privilégio
  // Cultura e coesão (doc 3 §2, §3 e §5): docs/pesquisa/equacoes/instituicoes-4a.md
  sec: number[]; // valores seculares por coorte, 0–1
  evi: number[]; // autoexpressão por coorte, 0–1
  ancSec: number; // âncora cultural de cada um
  ancEvi: number;
  trustGen: number; // confiança generalizada, 0–1
  trust0: number; // a de partida (neutra na PTF)
  crime: number; // 0–1
  crime0: number; // o de partida (neutro na PTF e na e0)
  cc: number; // clivagens cruzadas, 0–1
  civilWarUntil: number; // tickIndex do fim da guerra civil; −1 = em paz
  civilWarSince: number; // tickIndex em que ela começou; só vale com civilWarUntil >= 0
  migRate: number; // taxa líquida anual de migração internacional
  brainDrain: number; // perda líquida de qualificados, 0–1
}

/** Crédito, demanda e setor externo (doc 1 + A2), em % do PIB. Tudo 0 nas fronteiras: docs/pesquisa/equacoes/sfc-3c.md. */
export interface Sfc {
  gap: number; // hiato do produto, fração do potencial
  norm: number; // demanda normal
  credit: number;
  trend: number; // tendência do crédito
  stress: number; // estresse bancário
  cash: number; // caixa do Tesouro
  res: number; // reservas metálicas
  prev: [number, number]; // reservas nos 2 fechamentos anteriores, do mais antigo ao último
  ext: number; // dívida externa líquida; negativa em quem empresta
  nx: number; // saldo comercial
  ca: number; // conta corrente
  u: number; // desemprego aberto na cidade, 0–0,45
  lolr: boolean; // emprestador de última instância
  remit: number; // remessas líquidas, % do PIB/ano
  access: number; // multiplicador de acesso comercial gravitacional (1 na partida)
}

/** Economia planificada (doc 9 C3): CES normalizada no dia da entrada. docs/pesquisa/equacoes/sfc-3c.md. */
export interface PlanState {
  k: number; // capital, milhões de US$
  k0: number; // capital, trabalho na indústria e produto industrial na entrada
  l0: number;
  y0: number;
  a: number; // produtividade; 1 na entrada
  ky0: number; // K/Y na entrada
  sigma: number; // elasticidade de substituição
  low: number; // anos seguidos com produtividade parada
}

/** Economia orgânica (B1). Y em milhões de US$ PPC 2021 por ano. */
export interface Econ {
  x: number; // terra arável efetiva X_eff
  aAgr: number;
  aMan: number;
  agrLabor: number; // fração do trabalho no campo
  kMerc: number; // capital mercantil, milhões de US$
  hArt: number; // capital humano artesanal
  kappa: number; // calibra WR = κ·salário agrário/730
  yAgr: number;
  yMan: number;
  yMerc: number;
  harvest: number; // choque de safra do ano, 1 = normal
  merc: number; // índice mercantilista 0–1
  comp: number; // companhias privilegiadas 0–1
  bFin: number; // profundidade bancária 0–1
  open: number; // comércio exterior / PIB
  enclosure: number; // terra comum já cercada, 0–1
  enclosing: 'free' | 'promoted' | 'banned';
  companyLoss: number; // anos seguidos com custo colonial > lucro da companhia (B1)
  // Decolagem industrial (B2)
  theta: number; // θ_ind, fração do trabalho na indústria, 0–0,55
  aInd: number; // produto industrial por pessoa
  yInd: number;
  canals: number; // malha de canais e ferrovias 0–1
  ga: number; // acres fantasmas
  ga0: number; // acres fantasmas de partida (neutros)
  patents: boolean;
  infant: boolean; // indústria nascente e banco de fomento
  hist: [theta: number, wage: number][]; // θ e salário sem safra nos 4 últimos janeiros, do mais antigo ao atual
  serfdom: boolean; // servidão: prende gente no campo
  closedPorts: boolean; // portos fechados (B2)
  plan: PlanState | null; // null = economia de mercado
}

/** Tesouro (A1 + B1). Valores em % do PIB por ano. */
export interface Fiscal {
  revenue: Record<Tax, number>;
  spending: { court: number; army: number; cadastre: number; canals: number; schools: number; subsidy: number; debt: number; war: number; plan: number; propaganda: number; campaign: number; reparations: number; empire: number }; // war: a civil; campaign: contra outro Estado; reparations: + paga, − recebe; empire: defesa e administração das colônias
  colonialRev: number; // tributo recebido das colônias
  coupon: number; // juro médio da dívida existente
  rSov: number; // juro marginal (B1)
  lAdm: number; // legibilidade administrativa (A1)
  consolidated: boolean;
  lastDefault: number; // ano do último calote; -1 = nunca
  legalRatio: number; // razão prata/ouro legal (BIM)
  revHist: number[]; // receita do Tesouro (% do PIB) nos 3 últimos janeiros, do mais antigo ao atual
  ratesHist: Record<Tax, number>[]; // alíquotas nos 3 últimos janeiros
  // Integridade (doc 1, doc 2 §4)
  iq: number; // controle da corrupção, 0–1
  iq0: number; // o de partida (neutro no vazamento e na eficiência do gasto)
  taxFarming: boolean; // arrendamento fiscal
  civilService: boolean; // serviço civil por mérito
  bigBangUntil: number; // tickIndex do fim do pacote anticorrupção; −1 = sem pacote
}

export interface Policy {
  rates: Record<LeverId, number>; // p.p.
  subsidy: boolean;
  // Decretos com prazo (tickIndex de efeito). `friction`: contra a vontade do governante; `veto*`: preço da negociação
  pending: { id: DecreeId; due: number; friction?: true; vetoDebt?: number; vetoIq?: number }[];
  target: Record<LeverId, number>; // alíquotas iniciais: alvo da IA e referência da FA
}

/** Atributos de partida da Tabela B5.1 (doc 9). */
export interface Country {
  id: number; // índice em World.countries; nunca muda nem é reaproveitado
  alive: boolean; // false = Estado extinto: sem província, sem povo e sem política
  name: string;
  archetype: Archetype;
  capital: number;
  metropole: number; // -1 se não for colônia nem protetorado
  colonyType: ColonyType | null; // null num protetorado; a de povoamento o guarda depois de livre
  pop: number; // milhões
  gdpPerCap: number; // US$ PPC 2021
  cest: number;
  kcad: number;
  coal: number;
  uknow: number;
  era: Era;
  gguild: number;
  privest: number;
  wageRatio: number; // WR_bb (Allen)
  phiCred: number; // credibilidade soberana Φ_cred
  forcedLabor: number; // s_forced, fração da força de trabalho
  regime: string; // rótulo da Tabela B3.1
  currency: Currency;
  centralBank: boolean;
  debtPct: number; // % do PIB
  axes: Axes;
  demo: Demo;
  soc: Society;
  sfc: Sfc;
  econ: Econ;
  fiscal: Fiscal;
  classes: { pi: number[]; z: number[] }; // C1–C4 (A3) e limiares z1–z3
  policy: Policy;
  pol: Politics | null;
  mil: MilState;
  col: ColonyState | null;
  freeing: boolean; // abolição gradual em curso (ventre livre)
}

export interface Global {
  perezEra: number; // maior era alcançada por pelo menos 2 países
  yFrontier: number; // maior PIB/cap já visto entre os soberanos grandes
  mach: number; // barateamento das máquinas para os retardatários, 0–2
  normTerritorialIntegrity: number;
  normDecolonization: number;
  globalMetallicRatio: number;
  globalWaveRev: number;
  borderVersion: number; // soma 1 quando uma província troca de dono ou uma fronteira entra no comércio (systems/geo.ts)
  abolitionPressure: number; // pressão abolicionista, 0–1 (doc 9 B4)
}

export interface World {
  global: Global;
  countries: Country[];
  provinces: Province[];
  dip: DiplomacyState;
  war: WarState;
  hegemony: HegemonyState;
}

export interface GameState {
  schemaVersion: number;
  scenario: '1771';
  seed: number;
  tickIndex: number; // meses desde o início
  rng: number; // estado do mulberry32 do motor
  year: number;
  month: number; // 1–12
  playerId: number; // -1 enquanto o jogador não escolheu
  world: World;
  events: GameEvent[]; // ring buffer dos últimos 50
  // Só do país do jogador (explain.ts)
  history: number[][]; // linhas [tick, ...SERIES]: mensais nos últimos 120 meses, só janeiros antes disso
  quarters: Country[]; // cópias do país nos últimos 5 fechamentos trimestrais, da mais antiga à atual
  handover: { lostName: string; annexerId: number } | null; // o país do jogador foi anexado e ele ainda não escolheu outro
}

/** Geometria fixa do mapa. Recalculada pela semente; não vai para o save. */
export interface Geometry {
  width: number;
  height: number;
  paths: string[];
  centroids: [number, number][];
  neighbors: number[][];
  /** Arestas Voronoi compartilhadas: [i, j, x1, y1, x2, y2] em sequência. */
  edges: number[];
}
