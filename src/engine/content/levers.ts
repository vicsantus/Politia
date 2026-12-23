// Alavancas e decretos das Eras 0 a 2 (doc 9 A1, B1, B2, B3, A3; Anexo 1; doc 3). Números de design:
// docs/pesquisa/equacoes/fiscal-a1.md e sociedade-3b.md.
import type { Archetype, DecreeId, GroupId, LeverId, Tax } from '../types.ts';

export const TAXES: Tax[] = ['land', 'tithe', 'customs', 'excise', 'income'];
/** Alavancas do Tesouro. A censura fica na aba Política. */
export const FISCAL_LEVERS: LeverId[] = [...TAXES, 'army', 'cadastre', 'canals', 'schools'];

export const LEVER: Record<LeverId, { label: string; max: number; step: number }> = {
  land: { label: 'Imposto sobre a terra', max: 20, step: 1 },
  tithe: { label: 'Dízimo (vai para a Igreja)', max: 10, step: 1 },
  customs: { label: 'Alfândega', max: 40, step: 1 },
  excise: { label: 'Excise (consumo)', max: 20, step: 1 },
  income: { label: 'IR cedular (lucros e salários)', max: 15, step: 1 },
  army: { label: 'Gasto militar (% do PIB)', max: 10, step: 0.5 },
  cadastre: { label: 'Levantamento cadastral (% do PIB)', max: 1, step: 0.1 },
  canals: { label: 'Canais, estradas e prospecção (% do PIB)', max: 3, step: 0.5 },
  schools: { label: 'Escolas (% do PIB)', max: 2, step: 0.1 },
  censorship: { label: 'Censura da imprensa (%)', max: 100, step: 10 }, // anda 1 passo por trimestre (policy.ts)
  propaganda: { label: 'Propaganda externa (% do PIB)', max: 0.6, step: 0.2 },
};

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
  closePorts: { label: 'Fechar os portos', delay: 6 },
  openPorts: { label: 'Abrir os portos', delay: 6 },
  conscription: { label: 'Decretar a conscrição', delay: 0 },
  endConscription: { label: 'Encerrar a conscrição', delay: 0 },
  abolitionCompensated: { label: 'Abolir a escravidão com indenização', delay: 12 },
  abolitionGradual: { label: 'Lei do ventre livre (abolição gradual)', delay: 6 },
  abolitionImmediate: { label: 'Abolir a escravidão já, sem indenização', delay: 0 },
};

/** Decretos que mudam o próprio regime. */
export const REGIME_DECREES: DecreeId[] = ['grantConstitution', 'expandSuffrage', 'formalizeSuccession', 'groomSuccessor', 'purgeCircle'];
/** Decretos que, no fim do prazo, só valem se os pré-requisitos ainda existirem. */
export const LAPSING: DecreeId[] = [...REGIME_DECREES, 'centralPlanning', 'marketReform', 'closePorts', 'abolitionCompensated', 'abolitionGradual'];
/** Decretos da aba Mundo. */
export const WORLD_DECREES: DecreeId[] = ['closePorts', 'openPorts'];
/** Decretos do painel de guerras. */
export const WAR_DECREES: DecreeId[] = ['conscription', 'endConscription'];
/** Decretos do painel do império. */
export const EMPIRE_DECREES: DecreeId[] = ['abolitionCompensated', 'abolitionGradual', 'abolitionImmediate'];
/** Decretos da aba Política; os outros ficam no Tesouro. */
export const POLITICAL_DECREES: DecreeId[] = [...REGIME_DECREES, 'civilService', 'bigBangReform', 'abolishSerfdom', 'autonomy', 'revokeAutonomy'];
/** Custo de um decreto quando entra em vigor, em p.p. do PIB somados à dívida (design). */
export const DECREE_DEBT: Partial<Record<DecreeId, number>> = { abolishTaxFarming: 2, bigBangReform: 2 };

/** Decretos opostos: ordenar um tira o outro da fila e do prazo. */
export const RIVAL: Partial<Record<DecreeId, DecreeId>> = { promoteEnclosures: 'banEnclosures', banEnclosures: 'promoteEnclosures', adoptGold: 'leaveGold', leaveGold: 'adoptGold', autonomy: 'revokeAutonomy', revokeAutonomy: 'autonomy', closePorts: 'openPorts', openPorts: 'closePorts', conscription: 'endConscription', endConscription: 'conscription' };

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
  centralPlanning: { GC: -0.35, EA: -0.25, BUR: 0.15, SIN: 0.1 },
  marketReform: { GC: 0.15, BUR: -0.2, SIN: -0.15 },
  closePorts: { EA: 0.1, IR: 0.1, GC: -0.15 },
  openPorts: { GC: 0.12, EA: -0.08, IR: -0.08 },
  conscription: { FA: 0.1, SIN: -0.08, EA: -0.05 },
  endConscription: { SIN: 0.05, FA: -0.05 },
  // B4: sem indenização, "−60 pontos" da elite agrária; o resto é design
  abolitionCompensated: { EA: -0.05, IE: 0.1, GC: 0.04 },
  abolitionGradual: { EA: -0.1, IE: 0.04 },
  abolitionImmediate: { EA: -0.6, IE: 0.15, SIN: 0.1 },
};

/** Alíquotas de partida (p.p.) por arquétipo: o gerador escala os impostos até a receita-alvo. Também é o alvo da IA mínima. */
export const DEFAULT_RATES: Record<Archetype, Record<Tax, number>> = {
  maritimo: { land: 4, tithe: 5, customs: 20, excise: 8, income: 0 },
  cidade: { land: 2, tithe: 4, customs: 15, excise: 10, income: 0 },
  continental: { land: 8, tithe: 8, customs: 12, excise: 5, income: 0 },
  agrario: { land: 7, tithe: 9, customs: 10, excise: 4, income: 0 },
  colonia: { land: 4, tithe: 6, customs: 15, excise: 3, income: 0 },
  fronteira: { land: 0, tithe: 0, customs: 0, excise: 0, income: 0 },
};

/** Receita-alvo (% do PIB) e faixa do exército (% do PIB) no gerador. Âncora: D1.1, avançados 1771 = 8–12% [6–15%]. */
export const FISCAL_START: Record<Archetype, { revenue: [number, number]; army: [number, number] }> = {
  maritimo: { revenue: [10, 13], army: [2, 5] },
  cidade: { revenue: [10, 14], army: [1, 3] },
  continental: { revenue: [6, 9], army: [2, 6] },
  agrario: { revenue: [5, 8], army: [1, 4] },
  colonia: { revenue: [3, 5], army: [0.5, 2] },
  fronteira: { revenue: [0, 0], army: [0, 0] },
};
