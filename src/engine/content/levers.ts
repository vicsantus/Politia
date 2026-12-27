// Alavancas e decretos das Eras 0 a 2 (doc 9 A1, B1, B2, B3, A3; Anexo 1; doc 3). Números de design:
// docs/pesquisa/equacoes/fiscal-a1.md e sociedade-3b.md.
import type { AdaptId, Archetype, Archetype1771, DecreeId, GroupId, LeverId, ModernSpend, ModernTax, Rule, Tax, WayLever } from '../types.ts';
import { ADAPT, ADAPTS } from './eras.ts';

/** Impostos das Eras 3 e 4 (doc 1). */
export const MODERN_TAXES: ModernTax[] = ['payroll', 'corp', 'lvt', 'wealth', 'vat'];
export const TAXES: Tax[] = ['land', 'tithe', 'customs', 'excise', 'income', ...MODERN_TAXES];
/** Gasto social e econômico moderno. `jobless` é a parte do salário que o seguro repõe, e não um gasto direto. */
export const MODERN_SPENDS: ModernSpend[] = ['health', 'transfers', 'jobless', 'admin', 'subsidies', 'energy', 'audit'];
export const SPENDS: LeverId[] = ['army', 'cadastre', 'canals', 'schools', ...MODERN_SPENDS];
/** Regras da moeda e do trabalho. */
export const RULES: Rule[] = ['policyRate', 'capControl', 'minWage', 'epl', 'unions'];
/** Alavancas do Tesouro que mudam o orçamento. A censura fica na aba Política. */
export const FISCAL_LEVERS: LeverId[] = [...TAXES, ...SPENDS];
/** Alavancas da transição socialista, na aba Indústria. A cota do campo não passa pelo orçamento. */
export const WAY_LEVERS: WayLever[] = ['farmQuota', 'planNet'];
/** Todas as alavancas modernas em zero: como nascem os países de 1771 e os saves antigos. */
export const noModern = () => Object.fromEntries([...MODERN_TAXES, ...MODERN_SPENDS, ...RULES, ...WAY_LEVERS].map((k) => [k, 0])) as Record<ModernTax | ModernSpend | Rule | WayLever, number>;

export const LEVER: Record<LeverId, { label: string; max: number; step: number }> = {
  land: { label: 'Imposto sobre a terra', max: 20, step: 1 },
  tithe: { label: 'Dízimo (vai para a Igreja)', max: 10, step: 1 },
  customs: { label: 'Alfândega', max: 40, step: 1 },
  excise: { label: 'Excise (consumo)', max: 20, step: 1 },
  income: { label: 'Imposto de renda', max: 50, step: 1 },
  payroll: { label: 'Encargos na folha (seguro social)', max: 35, step: 1 },
  corp: { label: 'Imposto sobre o lucro', max: 45, step: 1 },
  lvt: { label: 'Valor da terra', max: 5, step: 0.5 },
  wealth: { label: 'Grandes fortunas', max: 3, step: 0.5 },
  vat: { label: 'IVA (consumo)', max: 27, step: 1 },
  army: { label: 'Gasto militar (% do PIB)', max: 10, step: 0.5 },
  cadastre: { label: 'Levantamento cadastral (% do PIB)', max: 1, step: 0.1 },
  canals: { label: 'Canais, estradas e prospecção (% do PIB)', max: 3, step: 0.5 },
  schools: { label: 'Escolas (% do PIB)', max: 7, step: 0.1 },
  health: { label: 'Saúde (% do PIB)', max: 10, step: 0.5 },
  transfers: { label: 'Aposentadorias e transferências (% do PIB)', max: 18, step: 0.5 },
  jobless: { label: 'Seguro-desemprego (% do salário)', max: 80, step: 10 },
  admin: { label: 'Serviços públicos (% do PIB)', max: 12, step: 0.5 },
  subsidies: { label: 'Subsídio à indústria (% do PIB)', max: 3, step: 0.5 },
  energy: { label: 'Subsídio à energia (% do PIB)', max: 3, step: 0.5 },
  audit: { label: 'Fiscalização digital (% do PIB)', max: 0.5, step: 0.1 },
  policyRate: { label: 'Juro básico (% ao ano)', max: 40, step: 0.5 },
  capControl: { label: 'Controle de capitais (%)', max: 100, step: 10 },
  minWage: { label: 'Salário mínimo (% do salário mediano)', max: 80, step: 5 },
  epl: { label: 'Proteção contra demissão (%)', max: 100, step: 10 },
  unions: { label: 'Direitos dos sindicatos (%)', max: 100, step: 10 },
  censorship: { label: 'Censura da imprensa (%)', max: 100, step: 10 }, // anda 1 passo por trimestre (policy.ts)
  propaganda: { label: 'Propaganda externa (% do PIB)', max: 0.6, step: 0.2 },
  farmQuota: { label: 'Cota do campo', max: 100, step: 10 },
  planNet: { label: 'Rede do plano (% do PIB)', max: 3, step: 0.5 },
};

const fromAdapts = <T,>(f: (id: AdaptId) => T) => Object.fromEntries(ADAPTS.map((id) => [id, f(id)])) as Record<AdaptId, T>;

/** Prazo em meses até o efeito. */
export const DECREE: Record<DecreeId, { label: string; delay: number }> = {
  consolidateDebt: { label: 'Consolidar a dívida com controle parlamentar', delay: 12 },
  centralBank: { label: 'Fundar banco central', delay: 24 },
  abolishGuilds: { label: 'Abolir privilégios das guildas', delay: 0 },
  protectGuilds: { label: 'Proteger as guildas', delay: 0 },
  navigationActs: { label: 'Atos de Navegação e companhia privilegiada', delay: 6 },
  taxPrivileged: { label: 'Tributar nobreza e clero', delay: 0 },
  breadSubsidy: { label: 'Subsídio do pão (liga/desliga)', delay: 0 },
  patents: { label: 'Lei de patentes e sociedades técnicas', delay: 12 },
  infantIndustry: { label: 'Indústria nascente e banco de fomento', delay: 6 },
  promoteEnclosures: { label: 'Promover cercamentos', delay: 12 },
  banEnclosures: { label: 'Proibir cercamentos', delay: 0 },
  autonomy: { label: 'Autonomia regional', delay: 6 },
  lolr: { label: 'Emprestador de última instância', delay: 12 },
  adoptGold: { label: 'Adotar o Padrão-Ouro', delay: 12 },
  leaveGold: { label: 'Suspender o Padrão-Ouro', delay: 0 },
  abolishTaxFarming: { label: 'Abolir o arrendamento fiscal', delay: 12 },
  civilService: { label: 'Serviço civil por mérito', delay: 24 },
  bigBangReform: { label: 'Pacote anticorrupção (Big Bang)', delay: 12 },
  abolishSerfdom: { label: 'Abolir a servidão', delay: 12 },
  revokeAutonomy: { label: 'Revogar a autonomia regional', delay: 6 },
  grantConstitution: { label: 'Outorgar constituição', delay: 12 },
  expandSuffrage: { label: 'Ampliar o sufrágio', delay: 12 },
  formalizeSuccession: { label: 'Tornar a coroa hereditária', delay: 12 },
  groomSuccessor: { label: 'Preparar um sucessor', delay: 12 },
  purgeCircle: { label: 'Purgar o círculo do poder', delay: 0 },
  centralPlanning: { label: 'Planificação central', delay: 12 },
  marketReform: { label: 'Transição de mercado', delay: 12 },
  nationalize: { label: 'Estatizar bancos, energia e grandes fábricas', delay: 12 },
  labourVouchers: { label: 'Trocar o dinheiro por vales-trabalho', delay: 12 },
  abolishMoney: { label: 'Abolir os vales: a cada um conforme a necessidade', delay: 12 },
  selfManagement: { label: 'Autogestão: as fábricas aos operários', delay: 12 },
  dualTrack: { label: 'Preço duplo: cota do plano, sobra ao mercado', delay: 12 },
  recentralize: { label: 'Voltar ao plano com moeda', delay: 12 },
  councils: { label: 'Conselhos e auditoria pública do plano', delay: 6 },
  endCouncils: { label: 'Dissolver os conselhos', delay: 6 },
  joinComecon: { label: 'Entrar no COMECON', delay: 6 },
  leaveComecon: { label: 'Sair do COMECON', delay: 0 },
  askComecon: { label: 'Pedir empréstimo ao COMECON', delay: 0 },
  closePorts: { label: 'Fechar os portos', delay: 6 },
  openPorts: { label: 'Abrir os portos', delay: 6 },
  conscription: { label: 'Decretar a conscrição', delay: 0 },
  endConscription: { label: 'Encerrar a conscrição', delay: 0 },
  abolitionCompensated: { label: 'Abolir a escravidão com indenização', delay: 12 },
  abolitionGradual: { label: 'Lei do ventre livre (abolição gradual)', delay: 6 },
  abolitionImmediate: { label: 'Abolir a escravidão já, sem indenização', delay: 0 },
  issueFiat: { label: 'Adotar o papel-moeda', delay: 6 },
  joinBretton: { label: 'Aderir a Bretton Woods', delay: 6 },
  floatCurrency: { label: 'Deixar o câmbio flutuar', delay: 0 },
  bankIndependence: { label: 'Dar autonomia ao banco central', delay: 12 },
  endIndependence: { label: 'Tirar a autonomia do banco central', delay: 0 },
  nuclearProgram: { label: 'Programa nuclear', delay: 0 },
  dismantle: { label: 'Desarmar o arsenal nuclear', delay: 6 },
  joinFund: { label: 'Aderir ao FMI', delay: 6 },
  leaveFund: { label: 'Sair do FMI', delay: 0 },
  askFund: { label: 'Pedir empréstimo ao FMI', delay: 0 },
  restructure: { label: 'Renegociar a dívida com os credores', delay: 12 },
  oilFund: { label: 'Criar um fundo soberano do petróleo', delay: 12 },
  spendFund: { label: 'Gastar o fundo soberano', delay: 0 },
  oilEmbargo: { label: 'Embargo do petróleo', delay: 0 },
  voteDistrict: { label: 'Voto distrital em um turno', delay: 12 },
  voteTwoRound: { label: 'Voto distrital em dois turnos', delay: 12 },
  voteProportional: { label: 'Voto proporcional', delay: 12 },
  snapElection: { label: 'Antecipar a eleição', delay: 0 },
  ...fromAdapts((id) => ({ label: ADAPT[id].label, delay: 12 })),
};

/** Decretos que mudam o próprio regime. */
export const REGIME_DECREES: DecreeId[] = ['grantConstitution', 'expandSuffrage', 'formalizeSuccession', 'groomSuccessor', 'purgeCircle'];
/** Decretos que, no fim do prazo, só valem se os pré-requisitos ainda existirem. */
export const LAPSING: DecreeId[] = [...REGIME_DECREES, ...ADAPTS, 'centralPlanning', 'marketReform', 'nationalize', 'labourVouchers', 'abolishMoney', 'selfManagement', 'dualTrack', 'recentralize', 'councils', 'endCouncils', 'joinComecon', 'askComecon', 'closePorts', 'abolitionCompensated', 'abolitionGradual', 'askFund', 'restructure'];
/** A transição socialista, na aba Indústria. */
export const WAY_DECREES: DecreeId[] = ['nationalize', 'centralPlanning', 'labourVouchers', 'abolishMoney', 'councils', 'endCouncils', 'dualTrack', 'selfManagement', 'recentralize', 'marketReform'];
/** COMECON, no painel de blocos. */
export const COMECON_DECREES: DecreeId[] = ['joinComecon', 'askComecon', 'leaveComecon'];
/** Regras do voto e o calendário, na aba Política. */
export const ELECTION_DECREES: DecreeId[] = ['snapElection', 'voteDistrict', 'voteTwoRound', 'voteProportional'];
/** O que se faz com a renda do petróleo, na aba Tesouro. */
export const OIL_DECREES: DecreeId[] = ['oilFund', 'spendFund', 'oilEmbargo'];
/** FMI, no painel de blocos. */
export const FUND_DECREES: DecreeId[] = ['joinFund', 'askFund', 'leaveFund'];
/** Decretos da aba Mundo. */
export const WORLD_DECREES: DecreeId[] = ['closePorts', 'openPorts'];
/** Decretos da aba Indústria: as adaptações das eras. */
export const INDUSTRY_DECREES: DecreeId[] = ADAPTS;
/** Decretos do painel de guerras. */
export const WAR_DECREES: DecreeId[] = ['conscription', 'endConscription', 'nuclearProgram', 'dismantle'];
/** Decretos do painel do império. */
export const EMPIRE_DECREES: DecreeId[] = ['abolitionCompensated', 'abolitionGradual', 'abolitionImmediate'];
/** Decretos da aba Política; os outros ficam no Tesouro. */
export const POLITICAL_DECREES: DecreeId[] = [...REGIME_DECREES, 'civilService', 'bigBangReform', 'abolishSerfdom', 'autonomy', 'revokeAutonomy'];
/** Custo de um decreto quando entra em vigor, em p.p. do PIB somados à dívida (design). */
export const DECREE_DEBT: Partial<Record<DecreeId, number>> = { abolishTaxFarming: 2, bigBangReform: 2, ...Object.fromEntries(ADAPTS.flatMap((id) => (ADAPT[id].debt ? [[id, ADAPT[id].debt]] : []))) };

/** Decretos opostos: ordenar um tira o outro da fila e do prazo. */
export const RIVAL: Partial<Record<DecreeId, DecreeId>> = { promoteEnclosures: 'banEnclosures', banEnclosures: 'promoteEnclosures', adoptGold: 'leaveGold', leaveGold: 'adoptGold', autonomy: 'revokeAutonomy', revokeAutonomy: 'autonomy', closePorts: 'openPorts', openPorts: 'closePorts', conscription: 'endConscription', endConscription: 'conscription', bankIndependence: 'endIndependence', endIndependence: 'bankIndependence', nuclearProgram: 'dismantle', dismantle: 'nuclearProgram', joinFund: 'leaveFund', leaveFund: 'joinFund', oilFund: 'spendFund', spendFund: 'oilFund', councils: 'endCouncils', endCouncils: 'councils', joinComecon: 'leaveComecon', leaveComecon: 'joinComecon', selfManagement: 'dualTrack', dualTrack: 'selfManagement', issueFiat: 'adoptGold', joinBretton: 'floatCurrency', floatCurrency: 'joinBretton', ...Object.fromEntries(ADAPTS.flatMap((id) => (ADAPT[id].rival ? [[id, ADAPT[id].rival]] : []))) };

/** Choque imediato na lealdade dos grupos quando o decreto vale (B3: "−35 pontos" = −0,35; o resto é design). */
export const DECREE_SHOCK: Partial<Record<DecreeId, Partial<Record<GroupId, number>>>> = {
  taxPrivileged: { EA: -0.35, IR: -0.35 },
  abolishGuilds: { SIN: -0.25 },
  protectGuilds: { SIN: 0.1, GC: -0.08 },
  navigationActs: { GC: 0.1 },
  consolidateDebt: { GC: 0.1, EA: -0.05 },
  patents: { SIN: -0.05, GC: 0.05, IE: 0.1 },
  infantIndustry: { SIN: -0.05, GC: 0.1 },
  promoteEnclosures: { EA: 0.1, SIN: -0.1, IR: -0.05 },
  // O doc 9 dá apoio da elite agrária à proibição; fica neutro, porque foi ela quem cercou a terra na Inglaterra
  banEnclosures: { IR: 0.05, SIN: 0.05 },
  autonomy: { GER: 0.25, BUR: -0.05, EA: -0.05 },
  lolr: { GC: 0.1, BUR: 0.05 },
  adoptGold: { GC: 0.1, SIN: -0.05 },
  leaveGold: { GC: -0.15, BUR: -0.05 },
  abolishTaxFarming: { EA: -0.15, GC: -0.1, BUR: 0.15 },
  civilService: { BUR: 0.1, IE: 0.1, EA: -0.15 },
  bigBangReform: { EA: -0.2, GC: -0.15, BUR: -0.1, IE: 0.15, SIN: 0.1 },
  abolishSerfdom: { EA: -0.3, SIN: 0.15, IE: 0.1 },
  revokeAutonomy: { GER: -0.35, BUR: 0.05, EA: 0.05 },
  grantConstitution: { EA: -0.2, IR: -0.15, GC: 0.15, IE: 0.2, SIN: 0.1 },
  expandSuffrage: { EA: -0.12, SIN: 0.15, IE: 0.12 },
  formalizeSuccession: { EA: -0.15, GER: -0.1, BUR: 0.1 },
  groomSuccessor: { EA: -0.12, GC: -0.08, BUR: 0.08, FA: 0.05 },
  purgeCircle: { BUR: -0.15, EA: -0.1, IE: -0.15, FA: 0.1 }, // com o exército desleal, FA −0,10 (policy.ts)
  // A ruptura leva o choque da propriedade; o plano, que vem depois, o da gestão
  nationalize: { GC: -0.35, EA: -0.3, IR: -0.05, SIN: 0.15, IE: 0.05 },
  centralPlanning: { GC: -0.15, EA: -0.15, BUR: 0.15, SIN: 0.05 },
  labourVouchers: { GC: -0.1, BUR: -0.15, SIN: 0.12, IE: 0.08 },
  abolishMoney: { BUR: -0.1, SIN: 0.1, IE: 0.1 },
  selfManagement: { SIN: 0.15, BUR: -0.2, IE: 0.05 },
  dualTrack: { GC: 0.1, EA: 0.1, BUR: -0.05, SIN: -0.08 },
  recentralize: { BUR: 0.12, GC: -0.15, SIN: -0.05, EA: -0.08 },
  councils: { BUR: -0.15, SIN: 0.1, IE: 0.1 },
  endCouncils: { BUR: 0.12, SIN: -0.12, IE: -0.12 },
  joinComecon: { BUR: 0.05, GC: -0.05 },
  leaveComecon: { BUR: -0.05, IE: 0.05 },
  askComecon: { IE: -0.05, FA: 0.03 },
  marketReform: { GC: 0.15, BUR: -0.2, SIN: -0.15 },
  closePorts: { EA: 0.1, IR: 0.1, GC: -0.15 },
  openPorts: { GC: 0.12, EA: -0.08, IR: -0.08 },
  conscription: { FA: 0.1, SIN: -0.08, EA: -0.05 },
  endConscription: { SIN: 0.05, FA: -0.05 },
  // B4: sem indenização, "−60 pontos" da elite agrária; o resto é design
  abolitionCompensated: { EA: -0.05, IE: 0.1, GC: 0.04 },
  abolitionGradual: { EA: -0.1, IE: 0.04 },
  abolitionImmediate: { EA: -0.6, IE: 0.15, SIN: 0.1 },
  issueFiat: { GC: -0.1, SIN: 0.05 },
  joinBretton: { GC: 0.08, BUR: 0.05 },
  floatCurrency: { GC: 0.03 },
  bankIndependence: { GC: 0.12, SIN: -0.08 },
  endIndependence: { GC: -0.15, SIN: 0.05 },
  nuclearProgram: { FA: 0.12, IE: -0.05 },
  dismantle: { FA: -0.2, IE: 0.1 },
  joinFund: { GC: 0.06, SIN: -0.03 },
  leaveFund: { GC: -0.08, SIN: 0.05 },
  askFund: { SIN: -0.15, GC: 0.05 },
  restructure: { GC: -0.1 },
  oilFund: { SIN: -0.08, BUR: 0.05, IE: 0.05 },
  spendFund: { SIN: 0.12, GC: -0.05 },
  oilEmbargo: { FA: 0.05, GC: -0.05 },
  voteDistrict: { EA: 0.05, IE: -0.04 },
  voteTwoRound: { IE: 0.03 },
  voteProportional: { SIN: 0.06, IE: 0.05, EA: -0.05 },
  ...fromAdapts((id) => ADAPT[id].shock),
};

/** Alíquotas de partida (p.p.) por arquétipo: o gerador escala os impostos até a receita-alvo. Também é o alvo da IA mínima. */
export const DEFAULT_RATES: Record<Archetype1771, Record<'land' | 'tithe' | 'customs' | 'excise' | 'income', number>> = {
  maritimo: { land: 4, tithe: 5, customs: 20, excise: 8, income: 0 },
  cidade: { land: 2, tithe: 4, customs: 15, excise: 10, income: 0 },
  continental: { land: 8, tithe: 8, customs: 12, excise: 5, income: 0 },
  agrario: { land: 7, tithe: 9, customs: 10, excise: 4, income: 0 },
  colonia: { land: 4, tithe: 6, customs: 15, excise: 3, income: 0 },
  fronteira: { land: 0, tithe: 0, customs: 0, excise: 0, income: 0 },
};

/** Receita-alvo (% do PIB) e faixa do exército (% do PIB) no gerador. Âncora: D1.1, avançados 1771 = 8–12% [6–15%]; em 1950, C3.1 e a corrida do C1. */
export const FISCAL_START: Record<Archetype, { revenue: [number, number]; army: [number, number] }> = {
  maritimo: { revenue: [10, 13], army: [2, 5] },
  cidade: { revenue: [10, 14], army: [1, 3] },
  continental: { revenue: [6, 9], army: [2, 6] },
  agrario: { revenue: [5, 8], army: [1, 4] },
  colonia: { revenue: [3, 5], army: [0.5, 2] },
  fronteira: { revenue: [0, 0], army: [0, 0] },
  superCapital: { revenue: [22, 28], army: [3, 4] },
  superPlano: { revenue: [45, 60], army: [5, 7] },
  ocidental: { revenue: [22, 32], army: [2.5, 4.5] },
  satelite: { revenue: [45, 60], army: [3, 4.5] },
  semiperiferia: { revenue: [12, 22], army: [1.5, 2.5] },
  asiatico: { revenue: [12, 22], army: [2, 4] },
  oligarquia: { revenue: [8, 16], army: [1.5, 3] },
  recente: { revenue: [5, 12], army: [1, 2] },
};
