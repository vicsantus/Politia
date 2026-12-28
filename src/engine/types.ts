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
// v15: Eras 3 a 6, adaptações, educação das meninas e conferência mundial (Fase 6a)
// v16: inflação, câmbio, Bretton Woods, impostos modernos, gasto social e regulação do trabalho (Fase 6b)
// v19: transição socialista, COMECON e o que cada país aprende com as próprias decisões (Fase 8a)
export const SCHEMA_VERSION = 20;

/** Cenário de partida: a campanha de 1771 e o mundo de 1950. */
export type Scenario = '1771' | '1950';
export type Archetype1771 = 'maritimo' | 'continental' | 'agrario' | 'cidade' | 'colonia' | 'fronteira';
/** Tabela C4.1 (doc 9). A colônia tardia é a `colonia` de sempre. */
export type Archetype1950 = 'superCapital' | 'superPlano' | 'ocidental' | 'satelite' | 'semiperiferia' | 'asiatico' | 'oligarquia' | 'recente';
export type Archetype = Archetype1771 | Archetype1950;
export type ColonyType = 'povoamento' | 'plantation' | 'extrativa' | 'entreposto';
/** Metal (MET, BIM, GOLD), a da metrópole, escambo, papel-moeda (FIAT), Bretton Woods (BW) e flutuante com meta de inflação (FLOAT). */
export type Currency = 'MET' | 'BIM' | 'GOLD' | 'METROPOLE' | 'ESCAMBO' | 'FIAT' | 'BW' | 'FLOAT';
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
  oil: number; // 0–1, jazida (economy/oil.ts); sorteio à parte do mapa
  settlerMortality: number; // mortes por 1.000 colonos/ano (B4)
  pop: number; // milhões
  people: number; // povo do lugar; -1 no mar (sociedade-3b.md)
  urb: number; // fração urbana 0–1, refeita em janeiro
}

/** Instrumentos fiscais (A1, doc 1). O dízimo vai para a Igreja, não para o Tesouro; `income` é o IR, cedular até 15% e progressivo acima. */
export type Tax = 'land' | 'tithe' | 'customs' | 'excise' | 'income' | ModernTax;
/** Consumo (IVA), lucro das empresas, folha (seguro social), valor da terra e grandes fortunas. */
export type ModernTax = 'vat' | 'corp' | 'payroll' | 'lvt' | 'wealth';
/** Gasto social e econômico da Era 3 em diante; `jobless` é quanto do salário o seguro-desemprego repõe. */
export type ModernSpend = 'health' | 'transfers' | 'jobless' | 'admin' | 'subsidies' | 'energy' | 'audit';
/** Regras do trabalho e da moeda: salário mínimo (% da mediana), proteção ao emprego, sindicatos, juro básico e controle de capitais. */
export type Rule = 'minWage' | 'epl' | 'unions' | 'policyRate' | 'capControl';
/** Transição socialista: a parte da safra que o Estado toma a preço baixo (%), e a rede de dados do plano (% do PIB). */
export type WayLever = 'farmQuota' | 'planNet';
/** Alavancas −/+ (alíquotas e gastos, em p.p. do PIB ou da base; a censura vai de 0 a 100%). */
export type LeverId = Tax | ModernSpend | Rule | WayLever | 'army' | 'cadastre' | 'canals' | 'schools' | 'censorship' | 'propaganda';
/** Respostas à bolha de cada era (content/eras.ts). */
export type AdaptId = 'progressiveReform' | 'cartels' | 'publicPower' | 'fordistPact' | 'orthodoxy' | 'corporatism' | 'deregulation' | 'techAntitrust' | 'digitalState' | 'openAi' | 'justTransition' | 'fossilShield';
export type DecreeId = AdaptId | 'consolidateDebt' | 'centralBank' | 'abolishGuilds' | 'protectGuilds' | 'navigationActs' | 'taxPrivileged' | 'breadSubsidy' | 'patents' | 'infantIndustry' | 'promoteEnclosures' | 'banEnclosures' | 'autonomy' | 'lolr' | 'adoptGold' | 'leaveGold'
  | 'abolishTaxFarming' | 'civilService' | 'bigBangReform' | 'abolishSerfdom' | 'revokeAutonomy'
  | 'grantConstitution' | 'expandSuffrage' | 'formalizeSuccession' | 'groomSuccessor' | 'purgeCircle'
  | 'centralPlanning' | 'marketReform'
  | 'nationalize' | 'labourVouchers' | 'abolishMoney' | 'selfManagement' | 'dualTrack' | 'recentralize' | 'councils' | 'endCouncils'
  | 'joinComecon' | 'leaveComecon' | 'askComecon'
  | 'closePorts' | 'openPorts'
  | 'conscription' | 'endConscription'
  | 'abolitionCompensated' | 'abolitionGradual' | 'abolitionImmediate'
  | 'issueFiat' | 'joinBretton' | 'floatCurrency' | 'bankIndependence' | 'endIndependence'
  | 'nuclearProgram' | 'dismantle' | 'joinFund' | 'leaveFund' | 'askFund' | 'restructure'
  | 'oilFund' | 'spendFund' | 'oilEmbargo' | 'voteDistrict' | 'voteTwoRound' | 'voteProportional' | 'snapElection';

/** 8 grupos de interesse (doc 2 §2, doc 9 B3). O GER (regiões) pesa 0 sem minorias. */
export type GroupId = 'FA' | 'GC' | 'SIN' | 'EA' | 'BUR' | 'IR' | 'IE' | 'GER';
/** Quem veta um decreto: um grupo ou o Congresso (LEG), só na República Presidencial. */
export type VetoBy = GroupId | 'LEG';
export type CrisisId = 'fiscalRevolt' | 'subsistence' | 'company' | 'crownFiscal' | 'vacuum' | 'riot' | 'gresham' | 'luddite' | 'regional' | 'bankingCrisis' | 'suddenStop' | 'youthRevolt' | 'corruptionScandal' | 'ethnicCivilWar' | 'cascade' | 'wave1848' | 'impeachment' | 'autogolpe' | 'juntaExit' | 'planStagnation' | 'revolution' | 'bonaparte' | 'militaryCoup' | 'tradeWar' | 'refugeeWave'
  | 'callToArms' | 'rearCollapse' | 'peaceOffer' | 'warDebtSpiral' | 'successor'
  | 'colonialRevolt' | 'slaveRevolt' | 'slaveUprising' | 'protectorateDemand' | 'bondVigilantes' | 'imperialFatigue' | 'coalitionWarning'
  | 'turnSteel' | 'turnOil' | 'turnInfo' | 'turnGreen'
  | 'hyperinflation' | 'stagflation' | 'balanceSheet' | 'middleIncome' | 'informalSpiral'
  | 'brink' | 'blocInvite' | 'pactOffer'
  | 'energyShock' | 'chokepoint' | 'constitutionalImpasse' | 'contestedElection' | 'generalStrike' | 'pandemic' | 'housingCrisis' | 'diversionaryWar' | 'ecoCatastrophe' | 'demographicWinter' | 'pensionLock'
  | 'warCommunism' | 'scissors' | 'planRetreat';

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
/** Distrital de um turno, distrital de dois turnos e proporcional. */
export type ElectionRule = 'smd' | 'twoRound' | 'pr';
/** Modelos de desenvolvimento do doc 9 C3. O rótulo sai das leis (systems/modern.ts). */
export type ModelId = 'welfare' | 'isi' | 'asian' | 'plan' | 'agro' | 'market';
export type LegacyId = 'industry' | 'abolition' | 'hegemony' | 'democracy' | 'storm' | 'communism';
/** Marcos do país do jogador, e o que é preciso lembrar para dá-los. */
export interface Legacy { got: { id: LegacyId; year: number }[]; slaves: boolean; demSince: number; storm: number; comSince: number }

export interface Group {
  w: number; // peso (soma 1)
  loy: number; // lealdade 0–1
  calm: number; // mágoa a que já se acostumou, 0–0,45
  sore: number; // mágoa do mês anterior: o que passa dela é golpe novo
}
export interface Politics {
  leader: Leader;
  groups: Record<GroupId, Group>;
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
  rule: ElectionRule;
  nextVote: number; // tickIndex da próxima eleição; −1 = sem calendário
  popYears: number; // anos de governo populista que ainda pesam no crescimento
  recent: number[]; // tickIndex das crises dos últimos 24 meses (policrise)
  ideo: IdeologyState;
}

export type EventKind = 'death' | 'abdication' | 'coup' | 'revolt' | 'assassination' | 'rotation' | 'crisis' | 'revolution' | 'bonaparte' | 'consolidated' | 'decree' | 'era' | 'regime' | 'coupFailed' | 'junta' | 'wave' | 'veto' | 'ideology' | 'ban' | 'skill' | 'pact' | 'sanction' | 'rival' | 'covert'
  | 'war' | 'peace' | 'annexed' | 'secession' | 'externalRemoval'
  | 'colonized' | 'protectorate' | 'dominion' | 'independence' | 'abolition' | 'hegemon'
  | 'conference' | 'bretton'
  | 'bloc' | 'align' | 'proxy' | 'nuke' | 'strike' | 'arms' | 'aid'
  | 'oil' | 'plague' | 'election' | 'legacy'
  | 'way' | 'comecon';
/** Era de Perez do país: 0 orgânica, 1 mecanização, 2 vapor e ferrovias, 3 aço e eletricidade, 4 petróleo e produção em massa, 5 informação, 6 energia limpa e IA. */
export type Era = 0 | 1 | 2 | 3 | 4 | 5 | 6;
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
  ended?: boolean; // o pacto, a sanção ou a rivalidade acabou; num decreto, a adaptação foi revogada
  ok?: boolean; // operação secreta bem-sucedida; false num pacto = o outro país recusou
  exposed?: boolean; // operação secreta descoberta
  warKind?: WarKind;
  allied?: boolean; // entrou numa guerra em curso para honrar uma aliança
  provs?: number; // províncias que mudaram de dono
  rep?: number; // indenização total, % do PIB de quem paga
  colony?: number; // colônia que mudou de metrópole pela paz
  route?: AbolitionRoute;
  phase?: HegemonyPhase; // sem ela, o evento é a posse do hegêmona
  legacy?: LegacyId;
  way?: WayPhase | WayExit; // fase ou saída da transição socialista; ausente com `ended` = voltou ao mercado
  cut?: number; // indústria perdida num salto de fase, 0–1
}
/** As três rotas da abolição (doc 9 B4) e a dos próprios escravizados. */
export type AbolitionRoute = 'compensated' | 'gradual' | 'immediate' | 'revolt';

/** Doutrina militar (doc 9 A5). */
export type WarDoctrine = 'PROF' | 'LEVEE' | 'TOTAL' | 'NUC';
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
  nukes: number; // ogivas prontas
  nukeProg: number; // meses que faltam ao programa nuclear; −1 = nenhum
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
/** Milhões de US$ por ano. `aid`: ajuda externa, e não indenização. */
export interface Reparation { from: number; to: number; annualUsd: number; until: number; aid?: true }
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
  fem: number; // escola das meninas, 0–1
  housing: number; // aperto da moradia, 0–1
  nativism: number; // 0–1
  net: number; // parte do povo na internet, 0–1
  lowTfr: number; // anos seguidos com menos de 1,65 filho por mulher
  urb0: number; // urbanização do janeiro passado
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

/** Moeda, preços e regulação (doc 1, doc 9 A2). Taxas em fração por ano. Parado em quem ainda usa metal: docs/pesquisa/equacoes/moeda-6b.md. */
export interface Money {
  pi: number; // inflação
  trend: number; // inflação média de ~5 anos
  cred: number; // credibilidade do banco central θCB, 0–1
  nairu: number; // desemprego de equilíbrio, com histerese
  reer: number; // câmbio real, 1 = equilíbrio; acima, moeda cara
  pfx: number; // ágio do dólar paralelo
  fx: number; // parte da dívida em moeda estrangeira
  informal: number; // economia que não paga imposto, fração do PIB
  unrest: number; // agitação social, 0–1
  stance: number; // déficit médio recente, % do PIB: o estímulo é o que passa dele
  independent: boolean; // banco central autônomo
  kg: [number, number]; // capital público e capital humano, 1 = o normal da era; atraso Erlang-2: [etapa, efeito]
  hc: [number, number];
  tight: [number, number]; // juro real acima do neutro, já com o atraso até a demanda
  fund: boolean; // membro do FMI
  program: number; // tickIndex do fim do empréstimo com metas; −1 = nenhum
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

/** Fases da transição socialista (doc 8): ruptura, plano, vales-trabalho e economia sem dinheiro. */
export type WayPhase = 1 | 2 | 3 | 4;
/** Saídas: autogestão (Iugoslávia) e preço duplo (NEP, China de 1978). */
export type WayExit = 'self' | 'dual';
/** Transição socialista. Da fase 2 em diante `econ.plan` existe, menos na autogestão. docs/pesquisa/equacoes/transicao-8a.md. */
export interface SocialistWay {
  phase: WayPhase;
  exit: WayExit | null;
  since: number; // ano em que a fase ou a saída começou
  heights: number; // crédito e setores-chave com o Estado, 0–1
  techs: number; // quadros técnicos, 0–1; 0,8 é o neutro
  scissors: number; // preço da fábrica sobre o do campo; 1 = equilíbrio
  net: number; // rede de dados do plano, 0–1
  nomen: number; // poder da nomenklatura, 0–1
  ratchet: number; // capacidade que as fábricas escondem do plano
  short: number; // escassez
  short0: number; // a do dia em que o plano começou (neutra no produto)
  overhang: number; // dinheiro sem o que comprar, 0–1; na autogestão, o quanto os vícios dela amadureceram
  market: number; // parte vendida a preço livre, no preço duplo
  councils: boolean; // conselhos e auditoria pública do plano
  shelf?: Partial<Record<LeverId, number>>; // impostos e transferências de antes de o dinheiro acabar: voltam com ele
  comecon: boolean;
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
  way: SocialistWay | null; // null = fora da transição socialista
  // Eras 2 a 6 (economy/eras.ts)
  inst: number; // parte da tecnologia da era já instalada, 0–1; a virada é em 0,5
  energy: number; // energia importada, que faz as vezes do carvão
  adapt: Partial<Record<AdaptId, number>>; // adaptações em vigor e o ano de cada uma
  adaptYear: number[]; // último ano em que as adaptações das Eras 3 a 6 mudaram; −1 = a bolha ainda não estourou
  rent: number; // renda do petróleo, % do PIB
  fund: number; // fundo soberano, % do PIB
  saving: boolean; // a renda do petróleo vai para o fundo
  thrift: number; // quanto o país já se livrou do petróleo importado, 0–1
}

/** Tesouro (A1 + B1). Valores em % do PIB por ano. */
export interface Fiscal {
  revenue: Record<Tax, number>;
  spending: { court: number; army: number; cadastre: number; canals: number; schools: number; subsidy: number; debt: number; war: number; plan: number; propaganda: number; campaign: number; reparations: number; empire: number; nukes: number; planNet: number } & Record<ModernSpend, number>; // war: a civil; nukes: programa e arsenal; campaign: contra outro Estado; reparations: + paga, − recebe; empire: defesa e administração das colônias
  colonialRev: number; // tributo recebido das colônias
  oilRev: number; // renda do petróleo e saque do fundo soberano
  coupon: number; // juro médio da dívida existente
  rSov: number; // juro marginal (B1)
  lAdm: number; // legibilidade administrativa (A1)
  consolidated: boolean;
  lastDefault: number; // ano do último calote; -1 = nunca
  rationUntil?: number; // ano até o qual a renegociação da dívida raciona o crédito; ausente = livre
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

/** Atributos de partida das Tabelas B5.1 e C4.1 (doc 9). */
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
  mon: Money;
  econ: Econ;
  fiscal: Fiscal;
  classes: { pi: number[]; z: number[] }; // C1–C4 (A3) e limiares z1–z3
  policy: Policy;
  pol: Politics | null;
  mil: MilState;
  col: ColonyState | null;
  freeing: boolean; // abolição gradual em curso (ventre livre)
  lessons: Lessons | null; // só em soberanos da IA. O campo existe em todos: com países de formas diferentes, o tick ficava 10% mais lento
}

/** O que um país aprendeu com as próprias decisões (systems/lessons.ts). Nunca guarda nada de outro país. */
export interface Lessons {
  at: number; // último ano anotado
  past: number[]; // log da renda, sem safra nem ciclo, nos 6 últimos janeiros
  score: Record<string, number>; // nota de cada decisão, −1 a 1
  pending: { key: string; due: number; y: number; was: number; psi: number }[]; // decisões ainda sem nota: renda e Ψ do dia, e quanto a renda crescera nos 5 anos antes
  last: Partial<Record<CrisisId, { opt: number; t: number }>>; // última resposta a cada crise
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
  front: number; // o líder tecnológico: era + parte instalada dela
  ideas: number; // estoque mundial de invenções desde 1771 (economy/eras.ts)
  conference: number; // ano da conferência mundial; −1 = ainda não houve
  bretton: number; // ano em que Bretton Woods começou; −1 = ainda não, −2 = já ruiu
  anchor: number; // país da moeda-âncora; −1 = nenhum
  indus: number; // parte da população do mundo em países da Era 2 em diante, 0–1
  oil: number; // preço do petróleo, 1 = normal
}

/** 0 e 1 seguem o líder de mesmo índice; 2 é não alinhado. Quem não tem posição não aparece. */
export type BlocSide = 0 | 1 | 2;
/** Guerra Fria e o que veio com ela. docs/pesquisa/equacoes/blocos-6c.md. */
export interface BlocState {
  lead: [number, number]; // líderes dos dois blocos; −1 = mundo sem blocos
  since: number; // ano em que começou
  ended: number; // ano em que a última acabou; −1 = nunca houve
  tension: number; // 0–1
  side: Record<number, BlocSide>;
  arms: { from: number; to: number; until: number }[]; // remessas a quem está em guerra
  slump: [number, number]; // anos de estagnação de cada líder
  last: [number, number]; // PIB por pessoa deles no janeiro passado
}

/** COMECON: quem o lidera. Os membros são os planificados com `econ.way.comecon`. */
export interface ComeconState { lead: number; since: number }

export interface World {
  global: Global;
  countries: Country[];
  provinces: Province[];
  dip: DiplomacyState;
  war: WarState;
  hegemony: HegemonyState;
  bloc: BlocState;
  comecon: ComeconState;
}

export interface GameState {
  schemaVersion: number;
  scenario: Scenario;
  seed: number;
  tickIndex: number; // meses desde janeiro de 1771, nos dois cenários
  rng: number; // estado do mulberry32 do motor
  year: number;
  month: number; // 1–12
  playerId: number; // -1 enquanto o jogador não escolheu
  world: World;
  events: GameEvent[]; // ring buffer dos últimos 50
  // Só do país do jogador (explain.ts)
  history: number[][]; // linhas [tick, ...SERIES]: mensais nos últimos 120 meses, só janeiros antes disso
  quarters: Country[]; // cópias do país nos últimos 5 fechamentos trimestrais, da mais antiga à atual
  legacy: Legacy;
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
