import { DECREE } from '../engine/content/levers.ts';
import type { DriverKey, Series } from '../engine/explain.ts';
import type { TermKey } from '../engine/systems/groups.ts';
import type { Archetype, ColonyType, CrisisId, Currency, DecreeId, EventKind, GameEvent, GroupId, LeverId } from '../engine/types.ts';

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
export const n2 = (v: number) => fmt(v, 2);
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
    case 'decree': return `${country}: entra em vigor o decreto “${DECREE[e.decree!].label}”.`;
  }
}

// Fase 2c: indicadores, causas, alavancas e decretos

/** Número com sinal (menos tipográfico, como nos botões). */
export const signed = (v: number, digits = 0) => `${v < 0 ? '−' : '+'}${fmt(Math.abs(v), digits)}`;

export const INDICATOR: Record<Series, { label: string; value: (v: number) => string; digits: number; unit: string }> = {
  gdp: { label: 'PIB per capita', value: (v) => `US$ ${fmt(v)}`, digits: 0, unit: 'US$' },
  wage: { label: 'Salário / cesta básica', value: (v) => `${n2(v)}×`, digits: 2, unit: 'cesta' },
  revenue: { label: 'Receita do Tesouro', value: (v) => `${fmt(v, 1)}% do PIB`, digits: 2, unit: 'p.p. do PIB' },
  debt: { label: 'Dívida pública', value: (v) => `${fmt(v)}% do PIB`, digits: 0, unit: 'p.p. do PIB' },
  psi: { label: 'Stress político (Ψ)', value: n2, digits: 2, unit: '' },
  pop: { label: 'População', value: (v) => `${fmt(v, 1)} mi`, digits: 1, unit: 'mi' },
};

/** Causas da variação de um indicador (engine/explain.ts). */
export const DRIVER: Record<DriverKey, string> = {
  harvest: 'Safra',
  subsidy: 'Subsídio do pão',
  pop: 'População na mesma terra',
  tech: 'Produtividade (técnica e governante)',
  crafts: 'Ofícios e guildas',
  trade: 'Capital mercantil e proteção',
  land: 'Alíquota da terra',
  customs: 'Alíquota da alfândega (com contrabando)',
  excise: 'Alíquota da excise',
  legibility: 'Legibilidade administrativa',
  privilege: 'Privilégio estamental',
  structure: 'Composição da economia',
  boycott: 'Boicote da elite agrária',
  institutions: 'Instituições do Estado',
  wages: 'Salários das massas',
  elites: 'Disputa das elites por cargos',
  service: 'Peso dos juros na receita',
  trust: 'Lealdade dos grupos',
  shock: 'Choques de crises e revoltas',
  other: 'Outros',
};

/** Termos da meta de lealdade (engine/systems/groups.ts). */
export const TERM: Record<TermKey, string> = {
  coalition: 'Está na coalizão no poder',
  base: 'Fora da coalizão',
  army: 'Tamanho do exército',
  default: 'Calote recente',
  service: 'Juros acima de 45% da receita',
  arrears: 'Soldos atrasados',
  protection: 'Proteção comercial',
  centralBank: 'Banco central',
  privilege: 'Privilégio estamental',
  guilds: 'Guildas',
  subsidy: 'Subsídio do pão',
  excise: 'Excise sobre o consumo',
  wage: 'Salário abaixo da cesta básica',
  land: 'Imposto sobre a terra',
  revenue: 'Receita do Tesouro',
  cadastre: 'Obra do cadastro',
  tithe: 'Dízimo',
  clergy: 'Tutela clerical',
  liberty: 'Liberdades',
};

export const LEVER_HINT: Record<LeverId, string> = {
  land: 'Subir irrita a elite agrária. O privilégio estamental encolhe a base.',
  tithe: 'Não entra no Tesouro. Baixar irrita a Igreja.',
  customs: 'Quanto mais alta, mais contrabando: a receita para de crescer perto de 40%.',
  excise: 'Subir irrita os trabalhadores urbanos.',
  army: 'Baixar irrita as Forças Armadas. Com lealdade abaixo de 0,45, a repressão falha.',
  cadastre: 'Agrada a burocracia e melhora a arrecadação aos poucos. Acima de 0,40 de cadastro, a terra passa de 5%.',
};

export const DECREE_EFFECT: Record<DecreeId, string> = {
  consolidateDebt: 'Legislativo +0,20 e juro de dívida nova 2 p.p. menor.',
  centralBank: 'Mais crédito bancário, que sustenta a credibilidade.',
  abolishGuilds: 'Guildas −0,50: a indústria avança mais rápido.',
  protectGuilds: 'Guildas +0,20: mais ofícios, menos inovação.',
  navigationActs: 'Proteção +0,30 e monopólio da companhia +0,20: mais alfândega, com risco de quebra da companhia.',
  taxPrivileged: 'Privilégio −0,40: a base do imposto sobre a terra cresce.',
  breadSubsidy: 'Agrada os trabalhadores urbanos, amortece a quebra de safra e reduz a fome.',
};

/** Acontecimentos do país do jogador que viram aviso na tela, sem pausar. As crises já abrem um card. */
export const NEWS: EventKind[] = ['death', 'abdication', 'coup', 'revolt', 'assassination', 'rotation', 'consolidated', 'decree'];
