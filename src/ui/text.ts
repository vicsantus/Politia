import type { Archetype, ColonyType, CrisisId, Currency, GameEvent, GroupId } from '../engine/types.ts';

export const ARCH: Record<Archetype, string> = {
  maritimo: 'Império Marítimo',
  continental: 'Império Continental',
  agrario: 'Reino Agrário',
  cidade: 'Cidade-Estado Comercial',
  colonia: 'Colônia',
  fronteira: 'Fronteira sem Estado',
};
export const COLONY: Record<ColonyType, string> = {
  povoamento: 'Povoamento',
  plantation: 'Plantation',
  extrativa: 'Extrativa',
  entreposto: 'Entreposto',
};
export const CURRENCY: Record<Currency, string> = {
  MET: 'Metálica (MET)',
  BIM: 'Bimetálica (BIM)',
  METROPOLE: 'Moeda da metrópole',
  ESCAMBO: 'Escambo',
};
const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
export const fmtDate = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`;
export const fmt = (v: number, digits = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits });

// Fase 2b: líderes, grupos, crises e eventos

export const TITLE: Record<string, string> = {
  'Monarquia Absoluta': 'Rei',
  'Monarquia Absoluta Mercantil': 'Rei',
  'Monarquia Limitada': 'Rei',
  'República Oligárquica': 'Doge',
  'Monarquia Eletiva': 'Rei Eleito',
  'Império Patrimonial': 'Imperador',
  'República Revolucionária': 'Presidente',
  'Império Bonapartista': 'Imperador',
};
export const HEIR = ['sem herdeiro', 'herdeiro contestado', 'herdeiro claro'] as const;
export const GROUP: Record<GroupId, string> = {
  FA: 'Forças Armadas',
  GC: 'Grande capital',
  SIN: 'Trabalhadores urbanos',
  EA: 'Elite agrária',
  BUR: 'Burocracia',
  IR: 'Igreja',
  IE: 'Intelectuais e imprensa',
};

const pct = (v: number) => `${fmt(v)}%`;
const n2 = (v: number) => fmt(v, 2);
type Trigger = Record<string, number>;

/** Nome, causa (com os valores do gatilho) e rótulo de cada opção, na ordem de content/crises.ts. */
export const CRISIS: Record<CrisisId, { name: string; cause: (t: Trigger) => string; options: string[]; locked?: Record<number, string> }> = {
  fiscalRevolt: {
    name: 'Revolta fiscal',
    cause: (t) => `A receita subiu ${fmt(t.rise, 1)} p.p. do PIB em 2 anos, com legibilidade administrativa ${n2(t.lAdm)} e sem consentimento do Legislativo (${n2(t.leg)}).`,
    options: ['Recuar as alíquotas ao nível de 2 anos atrás', 'Reprimir (falha se o exército for desleal)', 'Negociar com os estamentos (+Legislativo, +elite agrária, +privilégio)'],
  },
  subsistence: {
    name: 'Crise de subsistência',
    cause: (t) => `Safra a ${pct(100 * t.harvest)} do normal e salário de ${fmt(t.wr, 2)}× a cesta básica: há motins do pão.`,
    options: ['Ligar o subsídio do pão', 'Abrir os celeiros (dívida +1 p.p. do PIB)', 'Reprimir os motins (Ψ sobe)', 'Não fazer nada'],
  },
  company: {
    name: 'Quebra da companhia de comércio',
    cause: (t) => `Monopólio ${n2(t.comp)} e custo militar das colônias acima do lucro da companhia há ${t.years} anos.`,
    options: ['Estatizar a administração (dívida +3 p.p.)', 'Deixar quebrar (o grande capital perde)', 'Resgatar a companhia (dívida +5 p.p., credibilidade −0,05)'],
  },
  crownFiscal: {
    name: 'Crise fiscal da Coroa',
    cause: (t) => `O serviço da dívida come ${pct(t.svc)} da receita, com credibilidade soberana ${n2(t.phi)}.`,
    options: [
      'Calote parcial (dívida pela metade, credibilidade −0,45, crédito cortado pela metade por 10 anos)',
      'Tributar nobreza e clero (privilégio −0,40)',
      'Convocar os estamentos (+Legislativo, Ψ −0,20)',
      'Antecipações e venda de ofícios (juro +1 p.p.)',
    ],
    locked: { 0: 'calote há menos de 10 anos', 1: 'não há privilégio a tributar' },
  },
  vacuum: {
    name: 'Vácuo sucessório',
    cause: (t) => `O monarca morreu ${HEIR[t.heir]}; a chance de disputa era de ${pct(t.p)}. Golpes ficam 3× mais prováveis por 12 meses.`,
    options: ['Reconhecer o pretendente da nobreza (janela cai para 6 meses)', 'Regência do conselho (+burocracia, +Legislativo)', 'Eleição pela nobreza (+oligarquia, −hereditariedade)'],
  },
  riot: {
    name: 'Motim',
    cause: (t) => `Stress político Ψ em ${n2(t.psi)} (massas ${n2(t.mass)}, elites ${n2(t.elite)}, Estado ${n2(t.state)}).`,
    options: ['Reprimir (falha se o exército for desleal)', 'Concessões (subsídio do pão, excise −2 p.p.)', 'Reforma limitada (+Legislativo, +liberdades)'],
  },
  gresham: {
    name: 'Lei de Gresham',
    cause: (t) => `A prata vale ${fmt(t.mkt, 2)}:1 no mercado contra ${fmt(t.legal, 2)}:1 na lei: a moeda boa some de circulação.`,
    options: ['Recunhar à razão de mercado (dívida +0,5 p.p.)', 'Adotar o padrão de um só metal', 'Ignorar (bancos e crédito sofrem)'],
  },
  revolution: {
    name: 'Revolução',
    cause: (t) => `Serviço da dívida em ${pct(t.svc)} da receita, privilégio ${n2(t.priv)}, Ψ ${n2(t.psi)} e exército desleal (${n2(t.fa)}): o Antigo Regime caiu. Privilégios e guildas foram abolidos.`,
    options: ['Continuar'],
  },
  bonaparte: {
    name: 'Golpe bonapartista',
    cause: (t) => `Três anos de caos (${n2(t.chaos)}): um general tomou o poder e fundou um império.`,
    options: ['Continuar'],
  },
};

/** Data de um tick (tick 0 = jan. 1771). */
export const tickDate = (t: number) => fmtDate(1771 + Math.floor(t / 12), (t % 12) + 1);

export function eventText(e: GameEvent, country: string): string {
  switch (e.kind) {
    case 'death': return `${country}: morre ${e.old}; assume ${e.leader}.`;
    case 'abdication': return `${country}: ${e.old} abdica; assume ${e.leader}.`;
    case 'coup': return `${country}: golpe derruba ${e.old}; assume ${e.leader}.`;
    case 'revolt': return `${country}: revolta derruba ${e.old}; assume ${e.leader}.`;
    case 'assassination': return `${country}: ${e.old} é assassinado; assume ${e.leader}.`;
    case 'rotation': return `${country}: ${e.leader} sucede ${e.old}.`;
    case 'crisis': {
      const c = CRISIS[e.crisis!];
      return `${country}: ${c.name}${e.option === undefined ? ' — aguarda decisão' : ` — ${c.options[e.option]}`}.`;
    }
    case 'revolution': return `${country}: revolução! ${e.leader} lidera a nova república.`;
    case 'bonaparte': return `${country}: golpe bonapartista; ${e.leader} se faz imperador.`;
    case 'consolidated': return `${country}: a república revolucionária se consolida.`;
  }
}
