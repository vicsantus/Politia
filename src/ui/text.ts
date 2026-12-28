import { ADAPT, ADAPT_YEARS, adaptsOf } from '../engine/content/eras.ts';
import { DECREE } from '../engine/content/levers.ts';
import { LOYALTY, SCALE, SKILL, type Skill, type SkillKey } from '../engine/content/skills.ts';
import type { Factor } from '../engine/economy/industry.ts';
import type { DriverKey, Series } from '../engine/explain.ts';
import type { ColonialAction } from '../engine/systems/colonies.ts';
import type { DipAction } from '../engine/systems/diplomacy.ts';
import { DEMANDS } from '../engine/systems/war.ts';
import type { TermKey } from '../engine/systems/groups.ts';
import type { AbolitionRoute, AdaptId, Archetype, Axes, ColonyType, CrisisId, Currency, DecreeId, ElectionRule, Era, EventKind, GameEvent, GroupId, HegemonyPhase, IdeologyId, LegacyId, LeverId, ModelId, PactKind, PeaceDemand, VetoBy, WarDoctrine, WarFinance, WarKind, WayExit, WayPhase } from '../engine/types.ts';

export const ARCH: Record<Archetype, string> = {
  maritimo: 'Império Marítimo',
  continental: 'Império Continental',
  agrario: 'Reino Agrário',
  cidade: 'Cidade-Estado Comercial',
  colonia: 'Colônia',
  fronteira: 'Fronteira sem Estado',
  superCapital: 'Superpotência Capitalista',
  superPlano: 'Superpotência Socialista',
  ocidental: 'Potência Industrial Ocidental',
  satelite: 'Satélite Planificado',
  semiperiferia: 'Semiperiferia Industrial',
  asiatico: 'Desenvolvimentista Emergente',
  oligarquia: 'Oligarquia Exportadora',
  recente: 'Estado Recém-Independente',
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
  GOLD: 'Padrão-Ouro (GOLD)',
  METROPOLE: 'Moeda da metrópole',
  ESCAMBO: 'Escambo',
  FIAT: 'Papel-moeda (FIAT)',
  BW: 'Bretton Woods (câmbio fixo)',
  FLOAT: 'Câmbio flutuante',
};
const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
export const fmtDate = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`;
export const fmt = (v: number, digits = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits });

// Fase 2b: líderes, grupos, crises e eventos

export const ERA: Record<Era, string> = {
  0: 'Era 0 · Economia orgânica',
  1: 'Era 1 · Mecanização',
  2: 'Era 2 · Vapor e ferrovias',
  3: 'Era 3 · Aço e eletricidade',
  4: 'Era 4 · Petróleo e produção em massa',
  5: 'Era 5 · Informação',
  6: 'Era 6 · Energia limpa e IA',
};
/** O que cada adaptação das eras faz (engine/content/eras.ts). A lealdade e a dívida aparecem à parte. */
const ADAPT_EFFECT: Record<AdaptId, string> = {
  progressiveReform: 'Quebra monopólios e regula os bancos: integridade +0,05, desigualdade menor e massas 10% menos mobilizadas.',
  cartels: 'Escala para exportar: a tecnologia da era se espalha 15% mais rápido, com mais desigualdade, corrupção e agitação.',
  publicPower: 'O Estado liga a rede inteira: 12% a mais do ganho de produtividade que falta na era.',
  fordistPact: 'Salário acompanha a produtividade: menos desigualdade e agitação, 8% a mais do ganho que falta na era, e bancos mais contidos.',
  orthodoxy: 'Moeda firme e gasto contido: juro 0,6 p.p. menor e comércio 5% maior, mas 5% a menos do ganho que falta e mais agitação.',
  corporatism: 'O Estado organiza patrões e sindicatos: a tecnologia corre 15% mais rápido e há menos golpes. Liberdades −0,10.',
  deregulation: 'Crédito farto e fusões: a tecnologia corre 10% mais rápido e os bancos crescem, com mais desigualdade e agitação.',
  techAntitrust: 'Divide os gigantes e retreina trabalhadores: menos desigualdade e agitação, e 5% a mais do ganho que falta.',
  digitalState: 'Empresas nacionais protegidas: a tecnologia corre 10% mais rápido e a capacidade do Estado sobe, com menos comércio e integridade.',
  openAi: 'Adoção livre: a tecnologia corre 20% mais rápido, e a desigualdade e a agitação sobem.',
  justTransition: 'Compensa regiões e trabalhadores: confiança +0,03, menos agitação e 10% a mais do ganho que falta.',
  fossilShield: 'Protege minas, poços e bancos expostos: menos agitação hoje, mas a tecnologia corre 10% mais devagar e rende 5% menos.',
};
const turnCard = (name: string, cause: string, era: number) => ({
  name,
  cause: () => `${cause} Metade da tecnologia da era já está instalada, e a bolha estourou: os bancos sentem. Escolha a primeira resposta. As outras duas ficam na aba Indústria, e podem ser promulgadas daqui a ${ADAPT_YEARS} anos.`,
  options: adaptsOf(era).map((id) => `${ADAPT[id].label}. ${ADAPT_EFFECT[id]}${ADAPT[id].debt ? ` Dívida +${ADAPT[id].debt} p.p. do PIB.` : ''}`),
});
export const HEIR = ['sem herdeiro', 'herdeiro contestado', 'herdeiro claro'] as const;
export const GROUP: Record<GroupId, string> = {
  FA: 'Forças Armadas',
  GC: 'Grande capital',
  SIN: 'Trabalhadores urbanos',
  EA: 'Elite agrária',
  BUR: 'Burocracia',
  IR: 'Igreja',
  IE: 'Intelectuais e imprensa',
  GER: 'Regiões e minorias',
};
export const VETO: Record<VetoBy, string> = { ...GROUP, LEG: 'Congresso' };

// Fase 4b: regime e governante

/** Os 9 eixos do regime (doc 2, B3.1). */
export const AXIS: Record<keyof Axes, string> = {
  pol: 'Participação política',
  lib: 'Liberdades',
  leg: 'Força do Legislativo',
  pers: 'Personalismo',
  mil: 'Poder militar',
  part: 'Partido dominante',
  cler: 'Tutela clerical',
  olig: 'Oligarquia',
  her: 'Hereditariedade',
};
/** Traços do governante (doc 9 A6). */
export const TRAIT: Record<'tEdu' | 'tMil' | 'tWest' | 'tChar' | 'tPers' | 'tDyn', string> = {
  tEdu: 'Competência econômica',
  tMil: 'Carreira militar',
  tWest: 'Formação ocidental',
  tChar: 'Carisma',
  tPers: 'Personalismo',
  tDyn: 'Legitimidade dinástica',
};

/** Famílias políticas (4c). */
export const IDEOLOGY: Record<IdeologyId, string> = {
  liberalism: 'Liberalismo',
  conservatism: 'Conservadorismo',
  nationalism: 'Nacionalismo',
  socialism: 'Socialismo',
  anarchism: 'Anarquismo',
  socialDemocracy: 'Social-Democracia',
  christianDemocracy: 'Democracia Cristã',
  leninism: 'Leninismo',
  fascism: 'Fascismo',
  developmentalism: 'Desenvolvimentismo',
  neoliberalism: 'Neoliberalismo',
  ecologism: 'Ecologismo',
  populism: 'Populismo',
};
export const IDEO_STATUS = { active: 'disputa o poder', emergent: 'emergente', latent: 'sem presença' } as const;
/** Efeito de cada chave: texto, multiplicador do número do motor, casas e unidade. */
const SKILL_TEXT: Record<SkillKey, [label: string, mult: number, digits: number, unit: string]> = {
  tfp: ['produtividade', 100, 2, '% ao ano'],
  leak: ['vazamento dos tributos', 100, 0, ' p.p.'],
  trade: ['comércio exterior', 100, 0, '%'],
  rSov: ['juro da dívida nova', 100, 1, ' p.p.'],
  fin: ['profundidade bancária', 1, 2, ''],
  iq: ['integridade', 1, 2, ''],
  cest: ['capacidade do Estado', 1, 2, ''],
  trust: ['confiança', 1, 2, ''],
  school: ['rendimento das escolas', 100, 0, '%'],
  infra: ['rendimento de canais e ferrovias', 100, 0, '%'],
  irr: ['retorno das máquinas', 100, 1, ' p.p.'],
  mass: ['mobilização das massas', 100, 0, '%'],
  coup: ['risco de golpe', 100, 0, '%'],
  veto: ['dívida ao negociar vetos', 100, 0, '%'],
  gini: ['desigualdade (Gini)', 1, 2, ''],
};
/** O que o nó faz, escrito a partir dos números do motor. */
export function skillEffects({ effects, tier }: Skill): string {
  const text = effects.map((e) => {
    const rest = e.slice(1);
    if (e[0] === '>') return `decreto “${DECREE[rest as DecreeId].label}” sem veto${DECREE[rest as DecreeId].delay ? ' e na metade do prazo' : ''}`;
    if (e[0] === '+' || e[0] === '-') return `${GROUP[rest as GroupId]}: lealdade ${signed(e[0] === '+' ? LOYALTY[tier] : -LOYALTY[tier], 2)}`;
    const [label, mult, digits, unit] = SKILL_TEXT[e as SkillKey];
    return `${label} ${signed(mult * SCALE[e as SkillKey][tier], digits)}${unit}`;
  }).join('; ');
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

const pct = (v: number) => `${fmt(v)}%`;
export const n2 = (v: number) => fmt(v, 2);
type Trigger = Record<string, number>;

/** Nome, causa (com os valores do gatilho e os nomes dos países que ele cita) e rótulo de cada opção, na ordem de content/crises.ts. */
export const CRISIS: Record<CrisisId, { name: string; cause: (t: Trigger, name: (id: number) => string) => string; options: string[]; locked?: Record<number, string> }> = {
  hyperinflation: {
    name: 'Hiperinflação',
    cause: (t) => `Os preços sobem ${pct(t.pi)} ao ano, e a credibilidade da moeda é ${n2(t.cred)}. O salário some antes do fim do mês.`,
    options: ['Estabilizar de verdade (banco central autônomo e aperto: a inflação cai a um quarto, com recessão)', 'Trocar a moeda e cortar zeros (alívio que passa se o déficit seguir)', 'Seguir emitindo (credibilidade fiscal −0,10)'],
  },
  stagflation: {
    name: 'Estagflação',
    cause: (t) => `Inflação de ${pct(t.pi)} com desemprego de ${pct(t.unemp)}: estimular alimenta os preços, e frear alimenta as filas de emprego.`,
    options: ['Choque de juros (credibilidade +0,30 e recessão agora)', 'Tabelar os preços (a inflação cai um quarto, e nasce um câmbio paralelo)', 'Estimular (dívida +2 p.p., inflação +2 p.p., menos desemprego)'],
  },
  balanceSheet: {
    name: 'Recessão de balanços',
    cause: (t) => `O crédito passou ${fmt(t.creditGap, 1)} p.p. da tendência, a bolha estourou, e todos querem pagar dívida ao mesmo tempo.`,
    options: ['O Estado gasta no lugar de quem poupa (dívida +6 p.p. do PIB)', 'Austeridade e limpeza (a quebra é maior, credibilidade +0,03)', 'Juro zero e compra de títulos (mais desigualdade)'],
    locked: { 2: 'exige papel-moeda ou câmbio flutuante, com banco central' },
  },
  middleIncome: {
    name: 'Armadilha da renda média',
    cause: (t) => `A renda está em ${pct(t.rel)} da do país mais rico: salário alto demais para copiar e técnica curta demais para inventar (${pct(t.literacy)} sabem ler).`,
    options: ['Apostar em escola e pesquisa (escolas +1 p.p. do PIB, dívida +1 p.p.; rende em 7 anos)', 'Subsidiar campeões nacionais (subsídio +1 p.p. do PIB, menos confiança)', 'Abrir o mercado (alfândega −5 p.p., comércio maior)'],
  },
  informalSpiral: {
    name: 'Economia fora da nota',
    cause: (t) => `Pelo menos ${pct(t.informal)} da economia é informal, e o Tesouro só arrecada ${pct(t.take)} do PIB.`,
    options: ['Simplificar o imposto e o cadastro (dívida +0,5 p.p.)', 'Baixar o encargo da folha em 5 p.p. e anistiar', 'Fiscalizar com a polícia (Ψ sobe)'],
  },
  turnSteel: turnCard('A bolha do aço e da eletricidade', 'Trustes engolem as oficinas, e greves param as usinas.', 3),
  turnOil: turnCard('A quebra da produção em massa', 'As fábricas produzem mais do que se compra, a bolsa cai e o desemprego dispara.', 4),
  turnInfo: turnCard('A bolha da informação', 'Empresas de tecnologia que nunca deram lucro quebram, e quem perdeu o emprego para o computador não volta a ele.', 5),
  turnGreen: turnCard('A virada da energia e da IA', 'Poços e minas valem menos a cada ano, e a inteligência artificial chega aos escritórios.', 6),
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
      'Pedir ao FMI (parte da dívida passa a 4% ao ano; acabam os subsídios, e a rua protesta)',
      'Renegociar com os credores (dívida −20% a −45%, credibilidade −0,12, crédito cortado pela metade por 3 anos)',
      'Pedir ao COMECON (empréstimo do líder do bloco, 2,5% do PIB por ano durante 3 anos)',
    ],
    locked: { 6: 'exige ser membro do COMECON, com o líder em condições de ajudar', 0: 'calote há menos de 10 anos', 1: 'não há privilégio a tributar', 4: 'exige ser membro do FMI, sem empréstimo em curso', 5: 'exige a conferência mundial, paz e crédito sem racionamento' },
  },
  vacuum: {
    name: 'Vácuo sucessório',
    cause: (t) => `O governante morreu ${HEIR[t.heir]}; a chance de disputa era de ${pct(t.p)}. Golpes ficam 3× mais prováveis por 12 meses.`,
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
  luddite: {
    name: 'Agitação ludista',
    cause: (t) => `A indústria avançou ${fmt(t.rise, 1)} p.p. em 12 meses, e o salário real variou ${signed(t.wage, 1)}% em 3 anos: artesãos quebram as máquinas.`,
    options: ['Reprimir (falha se o exército for desleal)', 'Proteger os artesãos (guildas +0,20)', 'Leis fabris e auxílio (dívida +1 p.p. do PIB)'],
    locked: { 1: 'as guildas já têm monopólio pleno' },
  },
  regional: {
    name: 'Revolta regional',
    cause: (t) => `As minorias são ${pct(t.minority)} da população, e a lealdade das regiões caiu a ${n2(t.loy)}: províncias se levantam contra a capital.`,
    options: ['Reprimir (falha se o exército for desleal)', 'Conceder autonomia (vale em 6 meses; as regiões retêm parte do imposto da terra)', 'Baixar o imposto da terra em 2 p.p. (regiões +0,15)'],
    locked: { 1: 'autonomia já concedida ou a caminho', 2: 'o imposto da terra já está abaixo de 2%' },
  },
  bankingCrisis: {
    name: 'Crise bancária',
    cause: (t) => `O crédito está ${fmt(t.creditGap, 1)} p.p. do PIB acima da tendência, e o produto está ${signed(t.gap, 1)}% em relação ao normal: os depositantes correm aos bancos.`,
    options: [
      'Emprestar sem limite aos bancos solventes (dívida +2 p.p., crédito −8%)',
      'Resgatar os bancos com o Tesouro (dívida +5 p.p., crédito −15%)',
      'Deixar quebrar (crédito −20%, e o sistema bancário encolhe)',
    ],
    locked: { 0: 'exige o decreto Emprestador de última instância' },
  },
  suddenStop: {
    name: 'Parada súbita',
    cause: (t) => `Pressão cambial em ${fmt(t.pressure)} de 100, conta corrente de ${signed(t.ca, 1)}% do PIB e reservas de ${fmt(t.res, 1)}%: o crédito externo secou e o metal foge.`,
    options: ['Defender a moeda com juro alto (crédito −10%, bancos sob estresse)', 'Suspender o Padrão-Ouro (credibilidade −0,10)', 'Tarifa de emergência (alfândega +3 p.p.)', 'Pedir ao FMI (reservas +5% do PIB, até a meta; acabam os subsídios, e a rua protesta)', 'Pedir ao COMECON (empréstimo do líder do bloco, 2,5% do PIB por ano durante 3 anos)'],
    locked: { 4: 'exige ser membro do COMECON, com o líder em condições de ajudar', 1: 'o país não está no Padrão-Ouro', 2: 'a alfândega já está em 38% ou mais', 3: 'exige ser membro do FMI, sem empréstimo em curso' },
  },
  youthRevolt: {
    name: 'Revolta da juventude',
    cause: (t) => `Os jovens são ${pct(t.young)} dos adultos, e o desemprego na cidade chegou a ${pct(t.unemp)}.`,
    options: ['Reprimir (Ψ sobe, e mais ainda se o exército for desleal)', 'Obras públicas (dívida +1,5 p.p., desemprego cai)', 'Auxílio e subsídio do pão (dívida +1 p.p.)'],
  },
  corruptionScandal: {
    name: 'Escândalo de corrupção',
    cause: (t) => `Um jornal prova que ministros vendem cargos e contratos. A integridade do governo é ${n2(t.iq)}, e uma censura de ${pct(t.cens)} não segurou a notícia.`,
    options: [
      'Auditoria central (integridade +0,06, confiança +0,03, dívida +0,5 p.p.)',
      'Abafar o caso (censura +20 p.p., integridade e confiança −0,04, Ψ sobe)',
      'Sacrificar ministros (Ψ cai, confiança −0,02)',
    ],
    locked: { 1: 'a censura já está em 100%' },
  },
  ethnicCivilWar: {
    name: 'Guerra civil',
    cause: (t) => `Polarização étnica ${n2(t.rq)}, exclusão das regiões ${n2(t.hi)}, poucos laços que atravessem os povos (${n2(t.cc)}) e lealdade regional em ${n2(t.loy)}: as províncias pegam em armas.`,
    options: [
      'Combater (4 a 5 anos de guerra: produto −4%, gasto de 1,5% do PIB ao ano, golpe 1,5× mais provável)',
      'Pacto de autonomia (as regiões entram na coalizão e retêm parte do imposto da terra)',
      'Indenizar e anistiar (dívida +3 p.p., regiões +0,20)',
    ],
    locked: { 1: 'autonomia já concedida ou a caminho' },
  },
  cascade: {
    name: 'Cascata de protestos',
    cause: (t) => `Com ${pct(t.cens)} de censura, cada um achava que só ele discordava. Um protesto desfez o engano: o stress político real é ${n2(t.psi)}.`,
    options: [
      'Abrir a imprensa (censura −30 p.p., +liberdades, +Legislativo, Ψ −0,15)',
      'Reprimir em massa (Ψ sobe, e mais ainda se o exército for desleal; confiança −0,06)',
      'Alívio econômico (subsídio do pão, dívida +2 p.p., Ψ −0,10)',
    ],
  },
  wave1848: {
    name: 'Onda revolucionária',
    cause: (t) => `Uma revolução numa grande potência encheu as praças daqui. A abertura política é ${n2(t.opening)} e o stress político, ${n2(t.psi)}: o povo exige uma constituição.`,
    options: [
      'Outorgar uma constituição censitária (+Legislativo, +liberdades, fim da servidão, Ψ −0,18)',
      'Conceder (+voto, +liberdades, +Legislativo, privilégio −0,30, fim da servidão, Ψ −0,25)',
      'Reprimir (com o exército abaixo de 0,55, o regime cai)',
    ],
    locked: { 0: 'exige exército com lealdade de 0,55 ou mais' },
  },
  impeachment: {
    name: 'Processo de impeachment',
    cause: (t) => `A base do governo se desfez: o aliado menos leal está em ${n2(t.loy)}, num país com polarização ${n2(t.split)}.${t.scandal ? ' Um escândalo recente deu o motivo.' : ''} O Congresso abre o processo.`,
    options: [
      'Recompor a base com cargos e verbas (dívida +1,5 p.p., integridade −0,05, −Legislativo)',
      'Aceitar a saída (governante novo, Ψ −0,12, confiança cai)',
      'Fechar o Congresso (falha se o exército hesitar ou a integridade for de 0,55 ou mais)',
    ],
    locked: { 2: 'exige exército com lealdade de 0,50 ou mais e um governante personalista' },
  },
  autogolpe: {
    name: 'Tentação autoritária',
    cause: (t) => `O governante eleito quer mais poder (personalismo ${n2(t.pers)}), e a polarização de ${n2(t.split)} faz metade do país aceitar.`,
    options: [
      'Concentrar poder (personalismo +0,18; enfraquece o Legislativo, depois as liberdades, depois o voto)',
      'Deixar as instituições resistirem (personalismo −0,15, +liberdades, confiança +0,03)',
      'Convocar eleição antecipada (governante novo, Ψ −0,10)',
    ],
    locked: { 1: 'exige integridade ou lealdade da burocracia de 0,40 ou mais' },
  },
  juntaExit: {
    name: 'Volta aos quartéis',
    cause: (t) => `Os militares governam há ${t.years} anos, e o stress político está em ${n2(t.psi)}. Parte dos generais quer negociar a saída.`,
    options: ['Negociar a transição (governo civil, censura até 30%, governante novo)', 'Prolongar o regime (Ψ +0,08, confiança −0,04, exército +0,05)'],
  },
  militaryCoup: {
    name: 'Golpe militar',
    cause: (t) =>
      t.failed
        ? `Oficiais tentaram derrubar o governo e falharam. O governante sai com mais poder (personalismo +0,10), e a confiança nas instituições cai.${t.war ? ' Parte da tropa não se rendeu: começou uma guerra civil de 2 anos.' : ''}`
        : 'Uma junta de generais tomou o poder: Legislativo fechado, voto quase suspenso e censura de 70% ou mais. Depois de 4 anos, os militares podem negociar a saída.',
    options: ['Continuar'],
  },
  planStagnation: {
    name: 'Estagnação do plano',
    cause: (t) => `O capital chegou a ${fmt(t.ky, 1)}× o produto (${fmt(t.ky0, 1)}× na entrada), e a produtividade não cresce há ${t.years} anos: acabou a reserva de mão de obra do campo.`,
    options: [
      'Reforma limitada: cortar 2 p.p. do exército e dar liberdade às empresas (irrita exército e burocracia)',
      'Transição de mercado (liberdades +0,12, com recessão; irrita burocracia e trabalhadores)',
      'Manter o plano (Ψ +0,10; o problema volta)',
      'Preço duplo: a cota segue tabelada, e a sobra vai ao mercado (agrada o grande capital e o campo)',
      'Autogestão: as fábricas passam aos operários e competem (agrada trabalhadores, irrita muito a burocracia)',
    ],
    locked: { 3: 'só na fase 1 ou 2, sem outra saída em vigor', 4: 'só na fase 1 ou 2, sem outra saída em vigor' },
  },
  warCommunism: {
    name: 'Comunismo de Guerra',
    cause: (t) => `O governo mudou a regra da economia sem ${t.missing} ${t.missing === 1 ? 'condição' : 'condições'} para isso. A indústria perdeu ${pct(t.cut)}, e as cidades trocam móveis por farinha.`,
    options: [
      'Insistir com requisição e racionamento (Ψ +0,18; irrita campo e trabalhadores)',
      'Voltar à fase anterior (Ψ +0,05)',
      'Recuar para o preço duplo, como a NEP (recupera um terço do que se perdeu; agrada o campo)',
    ],
  },
  scissors: {
    name: 'Crise da tesoura',
    cause: (t) => `A mercadoria da fábrica custa ${fmt(t.scissors, 1)}× o que devia frente à do campo, com a cota em ${pct(t.quota)}. O camponês prefere guardar a safra a vendê-la por esse preço.`,
    options: [
      'Baixar a cota para 30% e pagar melhor o campo (agrada a elite agrária)',
      'Requisitar à força (Ψ +0,12, confiança −0,05; o campo planta menos)',
      'Importar comida (dívida +2 p.p. do PIB e 30% das reservas; o problema volta)',
    ],
  },
  planRetreat: {
    name: 'A fase não se sustenta',
    cause: (t) => (t.phase >= 4 ? `Sem dinheiro nem vales, a oferta cobre ${pct(t.sat)} da procura${t.councils ? '' : ', e não há conselhos para decidir quem recebe o quê'}.` : `A energia rende ${fmt(t.eroi, 1)} para 1, e os pisos de vida decente cobrem ${pct(t.dls)}. Os vales já não compram o que prometem.`),
    options: [
      'Voltar uma fase (Ψ +0,03)',
      'Racionar e insistir (Ψ +0,15 e indústria −3%)',
      'Recuar para o preço duplo (agrada o grande capital e o campo)',
    ],
  },
  tradeWar: {
    name: 'Guerra comercial',
    cause: (t, name) => t.own
      ? `${name(t.other)} sancionou o país por causa da sua tarifa. O comércio entre os dois vale ${pct(t.dep)} do seu PIB.`
      : `${name(t.other)} subiu a tarifa de uma vez. O comércio entre os dois vale ${pct(t.dep)} do seu PIB.`,
    options: [
      'Retaliar (alfândega +4 p.p. e sanção; agrada o grande capital, irrita os trabalhadores)',
      'Recuar (alfândega −4 p.p. e fim da sua sanção; irrita o grande capital)',
      'Absorver o golpe (dívida +0,5 p.p.)',
    ],
  },
  refugeeWave: {
    name: 'Onda de refugiados',
    cause: (t) => `A guerra ou a fome do outro lado da fronteira trouxe ${fmt(t.refugees, 1)}% da população em um ano.`,
    options: [
      'Integrar com trabalho (dívida +0,6 p.p., confiança +0,02; irrita os trabalhadores)',
      'Recolher em campos fechados (dívida +1 p.p., Ψ e crime sobem)',
      'Fechar a fronteira (irrita os intelectuais, agrada a elite agrária)',
    ],
  },
  callToArms: {
    name: 'Chamado às armas',
    cause: (t, name) => `${name(t.enemy)} atacou ${name(t.other)}, seu aliado, que cobra o pacto de defesa.`,
    options: ['Honrar a aliança (entrar na guerra ao lado dele)', 'Recusar (a aliança acaba, credibilidade −0,03, e a hostilidade dele sobe)'],
  },
  rearCollapse: {
    name: 'Colapso da retaguarda',
    cause: (t) => `O cansaço de guerra chegou a ${pct(t.ww)}, e a comida caiu ${pct(t.food)} por falta de braços, terra arrasada e safra. Há motins na cidade e deserções na frente.`,
    options: [
      'Pedir a paz já (o país aceita os termos que o inimigo consegue impor, até a anexação)',
      'Reprimir os motins (cansaço −0,10; Ψ sobe, e trabalhadores e exército se irritam)',
      'Prometer reformas (+liberdades, +Legislativo, cansaço −0,20; irrita a elite agrária)',
    ],
  },
  peaceOffer: {
    name: 'Proposta de paz',
    cause: (t, name) => {
      if (t.revolt) return t.demand === 0 ? `${name(t.other)} propõe um compromisso: a colônia segue no império, com governo próprio se for de povoamento.` : t.win ? `${name(t.other)} aceita ${DEMANDS[t.demand] === 'independence' ? 'a sua independência' : 'voltar ao império'}.` : `${name(t.other)} está vencendo e exige ${DEMANDS[t.demand] === 'independence' ? 'a independência' : 'a sua submissão'}.`;
      const terms = [PEACE[DEMANDS[t.demand]].label.toLowerCase(), t.provs && `${t.provs} ${t.provs === 1 ? 'província' : 'províncias'}`, t.rep && `indenização de ${pct(t.rep)} do PIB`].filter(Boolean).join(', ');
      if (DEMANDS[t.demand] === 'annex') return t.win ? `${name(t.other)} se rende: assinar anexa o país inteiro.` : `${name(t.other)} está vencendo e exige a anexação total: assinar acaba com o seu país.`;
      return t.demand === 0 ? `${name(t.other)} propõe acabar a guerra sem vencedor.` : t.win ? `${name(t.other)} aceita a derrota e oferece: ${terms}.` : `${name(t.other)} está vencendo e exige: ${terms}.`;
    },
    options: ['Assinar a paz (vem com trégua de 5 anos)', 'Recusar e continuar a guerra (nova proposta só depois de 6 meses)'],
  },
  warDebtSpiral: {
    name: 'Espiral da dívida de guerra',
    cause: (t) => `A guerra levou a dívida a ${pct(t.debt)} do PIB, com credibilidade ${n2(t.phi)}: ninguém mais compra os títulos.`,
    options: [
      'Calote parcial (dívida pela metade, credibilidade −0,45, crédito cortado pela metade por 10 anos)',
      'Imposto de guerra (paga 40% do esforço; irrita o grande capital e a elite agrária)',
      'Emitir moeda (paga metade do esforço; suspende o ouro, corrói a credibilidade e irrita os trabalhadores)',
    ],
    locked: { 1: 'o imposto de guerra já está em vigor', 2: 'a guerra já é paga com emissão' },
  },
  colonialRevolt: {
    name: 'Uma colônia rompe',
    cause: (t, name) => `${name(t.col)} não aceita mais ser governada de fora: desejo de independência ${n2(t.indep)}, com representação de só ${n2(t.rep)} no império.`,
    options: [
      'Lutar (guerra de independência: a colônia luta em casa, e você manda parte do exército)',
      'Conceder o Estatuto de Domínio (metade do tributo, governo próprio, e a revolta acaba)',
      'Reconhecer a independência (irrita as Forças Armadas; o comércio segue com um acordo)',
    ],
  },
  slaveRevolt: {
    name: 'Revolta dos escravizados',
    cause: (t, name) => `Em ${name(t.col)}, onde ${pct(t.forced)} da força de trabalho é escravizada, os cativos tomaram as fazendas e se declararam livres.`,
    options: [
      'Mandar uma expedição (a escravidão já acabou lá; começa a guerra de independência)',
      'Reconhecer a liberdade e a independência (irrita a elite agrária e o grande capital, agrada os intelectuais)',
    ],
  },
  slaveUprising: {
    name: 'Revolta dos escravizados',
    cause: (t) => `Os escravizados, ${pct(t.forced)} da força de trabalho, tomaram as fazendas. A colônia espera a sua palavra.`,
    options: ['Proclamar a república livre (fim da escravidão e guerra de independência)', 'Conter com uma lei de ventre livre (dívida +1 p.p.; a escravidão cai 8% ao ano, e a agitação sobe)'],
  },
  protectorateDemand: {
    name: 'Ultimato colonial',
    cause: (t, name) => `${name(t.other)} exige que o seu país vire um protetorado, com força ${fmt(t.edge, 1)} vezes a sua.`,
    options: ['Aceitar o protetorado (você segue no mesmo país, sem diplomacia nem exército próprios, e pode lutar pela independência)', 'Resistir (guerra colonial)'],
  },
  bondVigilantes: {
    name: 'O mercado cobra o hegêmona',
    cause: (t) => `Dívida de ${pct(t.debt)} do PIB e déficit de ${fmt(t.gap, 1)}%: os credores vendem os seus títulos.`,
    options: [
      'Recuar (tarifas ao costume e exército −0,5 p.p.; agrada o grande capital)',
      'O banco central compra os títulos (credibilidade −0,08, liderança financeira −0,06)',
      'Desafiar o mercado (juro da dívida +1,2 p.p., bancos sob estresse, credibilidade −0,10)',
    ],
    locked: { 1: 'exige banco central' },
  },
  imperialFatigue: {
    name: 'Fadiga imperial',
    cause: (t) => `O império custa mais do que a economia sustenta (sobre-extensão ${n2(t.over)}), e o país está farto (stress ${n2(t.psi)}).`,
    options: [
      'Retração gerida (exército −1 p.p., fim dos tratados desiguais, credibilidade +0,04)',
      'Acomodar o maior rival (fim dos tratados desiguais, hostilidade −0,30 dos dois lados)',
      'Insistir na primazia (exército +0,5 p.p.; sobre-extensão, desgaste e stress sobem)',
    ],
  },
  energyShock: {
    name: 'Choque do petróleo',
    cause: (t) => `O barril custa ${fmt(t.price, 1)} vezes o normal, e o seu país depende dele em ${pct(t.dep)}. Combustível, frete e comida sobem juntos.`,
    options: ['Programa nuclear e de substituição (dívida +3 p.p.; a dependência cai 30 pontos)', 'Tabelar e racionar (subsídio à energia +1 p.p. do PIB; nasce um câmbio paralelo)', 'Deixar o preço subir (inflação +1,5 p.p., rua irritada; a dependência cai 15 pontos)'],
  },
  chokepoint: {
    name: 'Cadeia cortada',
    cause: (t, name) => `${name(t.other)} está em guerra, e ${pct(t.dep)} do seu PIB passa pelo comércio com esse país. Faltam peças nas fábricas.`,
    options: ['Fabricar em casa e estocar (dívida +2 p.p., comércio um pouco menor)', 'Deixar o mercado achar outro fornecedor (recessão curta, inflação +1 p.p.)', 'Escoltar os navios (dívida +1 p.p., mais hostilidade)'],
  },
  constitutionalImpasse: {
    name: 'Governo e Congresso parados',
    cause: (t) => `O índice de conflito com o Congresso chegou a ${fmt(t.icn)}, com stress ${n2(t.psi)}. O orçamento não passa.`,
    options: ['Antecipar a eleição para daqui a 3 meses', 'Ceder ao Congresso (Legislativo +0,05, transferências −1 p.p. do PIB)', 'Governar por decreto (personalismo +0,10, Legislativo −0,10; irrita os intelectuais)'],
  },
  contestedElection: {
    name: 'Eleição contestada',
    cause: (t) => `O governo perdeu nas urnas, num país rachado (polarização ${n2(t.split)}). Aliados falam em fraude e pedem que o governante fique.`,
    options: ['Aceitar o resultado e entregar o cargo', 'Anular e repetir a eleição em 4 meses', 'Ficar no poder (personalismo +0,15, liberdades −0,12, participação −0,10; Ψ sobe)'],
  },
  generalStrike: {
    name: 'Greve geral',
    cause: (t) => `As centrais param o país: desemprego de ${pct(t.unemp)}, inflação de ${pct(t.pi)} e salário que não anda.`,
    options: ['Dar o aumento (salário mínimo +5 pontos, inflação +1 p.p.; irrita o grande capital)', 'Fechar um pacto entre patrões e centrais (dívida +1 p.p., sindicatos +10 pontos)', 'Mandar a tropa (pior se o exército for desleal)'],
  },
  pandemic: {
    name: 'Pandemia',
    cause: (t) => `Uma doença nova corre o mundo pelas rotas de comércio. Gravidade ${n2(t.sev)}; hospitais e saneamento seguram ${pct(100 * t.ready)} dela.`,
    options: ['Negar e manter tudo aberto (morrem mais, e a confiança cai)', 'Isolar cedo e por focos (metade das mortes, recessão curta)', 'Confinar e pagar as famílias (um quarto das mortes, dívida +4 p.p., recessão maior)'],
  },
  housingCrisis: {
    name: 'Crise da moradia',
    cause: (t) => `A cidade cresce mais rápido do que se constrói (aperto de ${n2(t.housing)}). O aluguel come o salário, e os jovens adiam os filhos.`,
    options: ['Congelar aluguéis (alívio pequeno; irrita os donos)', 'Construir habitação pública (dívida +3 p.p., alívio grande)', 'Liberar a construção (alívio médio; agrada o grande capital)'],
  },
  diversionaryWar: {
    name: 'Os generais têm um plano',
    cause: (t, name) => `Com o stress em ${n2(t.psi)}, o círculo do governo propõe uma guerra rápida contra ${name(t.other)} para unir o país.`,
    options: ['Apostar na guerra (Ψ −0,10 agora; perder ameaça o governante)', 'Só mostrar força (exército +1 p.p. do PIB, dívida +1 p.p.)', 'Recusar (irrita o exército)'],
  },
  ecoCatastrophe: {
    name: 'Catástrofe',
    cause: (t) => `Enchente, vazamento ou usina: cidades inteiras param, e o prejuízo passa de ${fmt(2 * t.cost, 1)}% do capital do país.`,
    options: ['Minimizar e indenizar pouco (confiança −0,05, integridade −0,02)', 'Socorro de emergência (dívida +2 p.p.)', 'Obras de prevenção (dívida +4 p.p.; por 20 anos não se repete)'],
  },
  demographicWinter: {
    name: 'Inverno demográfico',
    cause: (t) => `Nascem ${fmt(t.tfr, 1)} filhos por mulher há mais de 5 anos, e ${pct(t.old)} do povo já tem 65 anos ou mais.`,
    options: ['Creche, licença e moradia para quem tem filhos (transferências +1 p.p. do PIB; nascem mais)', 'Abrir a imigração (mais gente em idade de trabalhar; o nativismo sobe)', 'Apostar em máquinas (produtividade +2%; irrita os trabalhadores)'],
  },
  pensionLock: {
    name: 'Previdência travada',
    cause: (t) => `${pct(t.old)} do povo tem 65 anos ou mais, a dívida está em ${pct(t.debt)} do PIB, e a idade média de quem vota é ${fmt(t.age)} anos.`,
    options: ['Subir a idade mínima (transferências −2 p.p. do PIB; rua irritada)', 'Cobrar mais de quem trabalha (encargo na folha +4 pontos)', 'Empurrar para o próximo governo (dívida +4 p.p.)'],
  },
  brink: {
    name: 'À beira do abismo',
    cause: (t, name) => `A tensão com ${name(t.other)} chegou a ${n2(t.tension)}. Mísseis e navios dos dois lados estão frente a frente, e cada hora sem acordo aproxima a guerra.`,
    options: ['Recuar em segredo (tensão −0,30; irrita o exército)', 'Bloqueio firme (em 7 de 10 casos ele recua; nos outros, ninguém cede, e há um risco pequeno de guerra)', 'Propor um tratado de armas (tensão −0,40, arsenais 30% menores; irrita o exército)'],
  },
  blocInvite: {
    name: 'De que lado você está?',
    cause: (t, name) => `${name(t.other)} convida o seu país para o bloco que lidera contra ${name(t.foe)}. Dá para mudar depois, na aba Mundo.`,
    options: ['Entrar no bloco', 'Declarar-se não alinhado', 'Não responder'],
  },
  pactOffer: {
    name: 'Proposta de outro governo',
    cause: (t, name) => (t.fta ? `${name(t.other)} propõe um acordo de comércio com o seu país.` : `${name(t.other)} propõe uma aliança defensiva: vocês temem o mesmo inimigo. Se ele for atacado, você será chamado.`),
    options: ['Assinar', 'Recusar'],
  },
  coalitionWarning: {
    name: 'O mundo se junta contra você',
    cause: (t) => `O seu império tem ${pct(t.share)} do PIB mundial e está em guerra de conquista. ${fmt(t.foes)} potências negociam uma liga.`,
    options: ['Recuar (paz sem ganhos nas conquistas em curso, exército −1 p.p., e a hostilidade cai)', 'Enfrentar (elas declaram guerra juntas)'],
  },
  successor: {
    name: 'O país se partiu',
    cause: (t, name) => `A guerra civil rachou ${name(t.from)}. A maior parte do povo ficou em ${name(t.to)}, e é esse país que você governa agora. Há uma trégua de 3 anos entre os dois.`,
    options: ['Continuar'],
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

export const DECLARE: Record<'conquest' | 'openPorts' | 'colonial', { label: string; effect: string }> = {
  conquest: { label: 'Guerra de conquista', effect: 'Vencendo, você toma províncias e indenização. Os aliados dele são chamados, a hostilidade sobe, e os pactos entre vocês acabam. A guerra custa caro, cansa o povo, e a derrota ameaça o governante.' },
  openPorts: { label: 'Forçar a abertura dos portos', effect: 'Uma guerra curta: com placar 20 ele já aceita voltar a comerciar com o mundo.' },
  colonial: { label: 'Guerra colonial', effect: 'Com placar 50, o reino vira seu protetorado: paga tributo, custa defesa e administração, e pode se revoltar.' },
};
/** Ordens entre metrópole e colônia (engine/systems/colonies.ts). */
export const COLONIAL: Record<ColonialAction, { label: string; button: string; effect: string }> = {
  setTax: { label: 'Tributo', button: 'Mudar', effect: 'Cada alta aumenta o desejo de independência de quem não tem voz no império.' },
  dominion: { label: 'Estatuto de Domínio', button: 'Dar Domínio', effect: 'Domínio: metade do tributo, custo 70% menor, e o desejo de independência quase para de subir.' },
  release: { label: 'Independência', button: 'Libertar', effect: 'Independência: um Estado novo, amigo, com acordo de comércio.' },
  colonize: { label: 'Colonizar a fronteira', button: 'Colonizar', effect: 'Dívida +1,5 p.p. do PIB. O clima e as minas da sede decidem o tipo de colônia. Enquanto o mundo tolera, plantations e minas usam trabalho forçado.' },
  protectorate: { label: 'Exigir o protetorado', button: 'Exigir', effect: 'O governo dele aceita ou resiste. Se resistir, começa uma guerra colonial.' },
  agitate: { label: 'Boicote e agitação', button: 'Organizar', effect: 'Desejo de independência +0,05 e agitação +0,25: o tributo cai até 45%, e a colônia fica mais cara para a metrópole. Dívida +0,5 p.p.' },
  petition: { label: 'Pedir o Estatuto de Domínio', button: 'Pedir', effect: 'Metade do tributo e governo próprio, sem guerra. Governos liberais e metrópoles fracas cedem mais. Uma recusa revolta o povo, e a resposta vale por 2 anos.' },
  declare: { label: 'Declarar a independência', button: 'Declarar', effect: 'A metrópole pode reconhecer. O mais provável é a guerra: a sua milícia luta em casa, e ela manda até metade do exército.' },
  freeWomb: { label: 'Lei do ventre livre', button: 'Promulgar', effect: 'O trabalho forçado cai 8% ao ano, sem custo.' },
  freeSlaves: { label: 'Abolir a escravidão já', button: 'Abolir', effect: 'Acaba na hora. A safra do ano cai, e a agitação sobe.' },
};
const ROUTE: Record<AbolitionRoute, string> = { compensated: 'abole a escravidão e indeniza os senhores', gradual: 'aprova o ventre livre: a escravidão acaba aos poucos', immediate: 'abole a escravidão sem indenização', revolt: 'os escravizados se libertam' };
/** Fases da hegemonia (engine/systems/hegemony.ts). */
export const PHASE: Record<HegemonyPhase, { label: string; effect: string }> = {
  0: { label: 'sem hegêmona', effect: '' },
  1: { label: 'Expansão material', effect: 'Fábricas e navios dele dominam o mundo. Os títulos pagam até 0,8 p.p. a menos de juro, e a ideologia dele corre o mundo.' },
  2: { label: 'Crise sinalizadora', effect: 'A produção dele perde terreno, mas o comércio e as finanças ainda são dele.' },
  3: { label: 'Belle époque financeira', effect: 'O dinheiro rende mais que a fábrica: a riqueza vai para o topo, e a desigualdade sobe ano a ano.' },
  4: { label: 'Crise terminal', effect: 'Um rival já produz mais. Os títulos dele não têm mais o privilégio do juro baixo.' },
};
/** O que cada paz impõe ao derrotado (engine/systems/war.ts). */
export const PEACE: Record<PeaceDemand, { label: string; effect: string }> = {
  white: { label: 'Paz branca', effect: 'Nada muda de mãos.' },
  openPorts: { label: 'Abrir os portos', effect: 'Ele volta a comerciar com o mundo.' },
  moderate: { label: 'Paz moderada', effect: 'De 1 a 3 províncias, e indenização de até 10% do PIB dele em 3 anos.' },
  changeRegime: { label: 'Trocar o governante', effect: 'Assume alguém da sua corrente, se ela já existir lá. Indenização de até 6% do PIB dele.' },
  harsh: { label: 'Paz dura', effect: 'Até metade das províncias, sem passar de 25% do seu povo, e indenização de até 22% do PIB dele, conforme o que ele consegue pagar. Com placar de 70 ou mais, um autocrata também cai.' },
  annex: { label: 'Anexação total', effect: 'O país acaba: povo, terra, dívida e colônias passam a você.' },
  takeColony: { label: 'Tomar uma colônia', effect: 'A colônia dele mais próxima de você muda de metrópole.' },
  subjugate: { label: 'Impor o protetorado', effect: 'O reino mantém povo e terra, mas passa a ser seu dependente e a pagar tributo.' },
  independence: { label: 'Independência', effect: 'A metrópole reconhece o Estado novo.' },
};
/** Os termos de uma revolta: os mesmos nomes de paz querem dizer outra coisa. */
export const REVOLT_PEACE: Partial<Record<PeaceDemand, { label: string; effect: string }>> = {
  white: { label: 'Compromisso', effect: 'A colônia segue no império. Se for de povoamento, vira Domínio, com governo próprio.' },
  moderate: { label: 'Submissão da colônia', effect: 'A revolta acaba, e o tributo sobe 0,5 p.p.' },
  independence: { label: 'Independência', effect: 'A colônia vira um Estado soberano.' },
};
export const DOCTRINE: Record<WarDoctrine, string> = { PROF: 'Exército profissional', LEVEE: 'Povo em armas (levée en masse)', TOTAL: 'Guerra total', NUC: 'Dissuasão nuclear' };
/** Modelos de desenvolvimento (engine/systems/modern.ts): o nome que as leis em vigor dão à economia. */
export const MODEL: Record<ModelId, { label: string; effect: string }> = {
  welfare: { label: 'Estado de bem-estar', effect: 'Democracia com gasto social de 12% do PIB ou mais. Cresce firme, e sofre com energia cara e população idosa.' },
  isi: { label: 'Substituição de importações', effect: 'Alfândega de 24% ou mais. A fábrica nasce protegida e se acomoda: acima de 25%, a produtividade perde ritmo.' },
  asian: { label: 'Desenvolvimentista exportador', effect: 'Subsídio à indústria, Estado capaz e porta aberta: a produtividade ganha até 1,2% ao ano.' },
  plan: { label: 'Economia planificada', effect: 'As fábricas são do Estado. Cresce enquanto há braços no campo, e depois estagna.' },
  agro: { label: 'Exportador primário', effect: 'Pouca indústria, ou petróleo acima de 12% do PIB. Vive do preço do que vende.' },
  market: { label: 'Economia de mercado', effect: 'Nenhum dos modelos marcantes do pós-guerra.' },
};
/** Marcos do país do jogador. */
export const LEGACY: Record<LegacyId, { label: string; how: string }> = {
  industry: { label: 'Primeira nação industrial', how: 'Chegar à Era 2 antes de todos.' },
  abolition: { label: 'Fim da escravidão', how: 'Acabar com o trabalho forçado no país e nas colônias.' },
  hegemony: { label: 'Hegemonia duradoura', how: 'Liderar o mundo por 20 anos sem entrar em decadência.' },
  democracy: { label: 'Oitenta anos de democracia', how: 'Sem interrupção.' },
  communism: { label: 'Uma economia sem dinheiro', how: 'Dez anos na fase 4, com conselhos em vigor e todos os pisos de vida decente cobertos.' },
  storm: { label: 'Sobreviver a uma policrise', how: 'Passar por três crises em 24 meses e chegar 5 anos depois sem guerra civil.' },
};
export const RULE_NAME: Record<ElectionRule, string> = { smd: 'distrital em um turno', twoRound: 'distrital em dois turnos', pr: 'proporcional' };
/** Ações da ordem mundial sobre outro país (engine/systems/blocs.ts). */
export const BLOC: Record<'aid' | 'arm' | 'strike', { label: string; button: string; effect: string }> = {
  aid: { label: 'Ajuda externa', button: 'Ajudar', effect: 'Ele recebe 2% do PIB dele por ano, durante 5 anos, cresce mais e fica mais perto de você.' },
  arm: { label: 'Enviar armas', button: 'Enviar', effect: 'Dívida +0,9 p.p. A força dele sobe 40% por 3 anos, e os inimigos dele passam a hostilizar você.' },
  strike: { label: 'Ataque nuclear', button: 'Atacar', effect: 'Mata até 18% do povo dele e destrói metade do capital. Se ele, ou o líder do bloco dele, tiver ogivas, a resposta cai sobre o seu país. A guerra acaba sem ganhos, e o mundo inteiro passa a hostilizar você.' },
};
export const FINANCE: Record<WarFinance, { label: string; effect: string }> = {
  bonds: { label: 'Títulos', effect: 'O caixa e a dívida pagam tudo.' },
  tax: { label: 'Imposto', effect: 'Paga 40% do esforço e cansa 18% menos. Irrita o grande capital a cada trimestre.' },
  fiat: { label: 'Emissão', effect: 'Paga metade do esforço. Suspende o ouro, corrói a credibilidade todo mês, irrita os trabalhadores e cansa mais.' },
};
export const WAR_KIND: Record<WarKind, string> = { conquest: 'guerra de conquista', openPorts: 'guerra pela abertura dos portos', colonial: 'guerra colonial', independence: 'guerra de independência', coalition: 'guerra de coalizão' };

/** As crises que falam a língua do Antigo Regime, ditas como no século XX. */
const LATER: Partial<Record<CrisisId, { name?: string; options: Record<number, string> }>> = {
  crownFiscal: { name: 'Crise fiscal', options: { 1: 'Tributar os privilegiados (privilégio −0,40)', 2: 'Convocar o parlamento (+Legislativo, Ψ −0,20)', 3: 'Antecipar receitas e vender concessões (juro +1 p.p.)' } },
  fiscalRevolt: { options: { 2: 'Negociar com as elites (+Legislativo, +elite agrária, +privilégio)' } },
  vacuum: { options: { 0: 'Reconhecer o nome da elite agrária (janela cai para 6 meses)', 1: 'Governo provisório do conselho (+burocracia, +Legislativo)', 2: 'Escolha entre as grandes famílias (+oligarquia, −hereditariedade)' } },
};
/** Textos de uma crise, com as palavras da época em que ela abriu. */
export function crisisText(id: CrisisId, t: number) {
  const base = CRISIS[id], later = t >= (1900 - 1771) * 12 ? LATER[id] : undefined;
  return later ? { ...base, name: later.name ?? base.name, options: base.options.map((o, k) => later.options[k] ?? o) } : base;
}

/** Data de um tick (tick 0 = jan. 1771). */
export const tickDate = (t: number) => fmtDate(1771 + Math.floor(t / 12), (t % 12) + 1);

export const PACT: Record<PactKind, string> = { ally: 'aliança', fta: 'acordo de comércio' };

/** Ações sobre outro soberano (engine/systems/diplomacy.ts). */
export const DIP: Record<DipAction, { label: string; button: string; effect: string }> = {
  ally: { label: 'Aliança', button: 'Propor', effect: 'Reduz a ameaça entre os dois e esfria a hostilidade. Romper antes de 10 anos com um governo parecido custa credibilidade.' },
  breakAlly: { label: 'Aliança', button: 'Romper', effect: 'A hostilidade dele sobe. Se a aliança tem menos de 10 anos e os governos são parecidos, a credibilidade cai 0,03.' },
  fta: { label: 'Acordo de comércio', button: 'Propor', effect: 'O comércio entre os dois cresce por 8 anos. Agrada um pouco o grande capital e irrita um pouco a elite agrária dos dois lados.' },
  breakFta: { label: 'Acordo de comércio', button: 'Encerrar', effect: 'O comércio entre os dois volta ao que era, e o que os grupos ganharam ou perderam com ele também.' },
  rival: { label: 'Rivalidade', button: 'Declarar', effect: 'Abre caminho para sanções e operações secretas. Sobe a hostilidade dos dois. O acordo de comércio, se houver, continua.' },
  endRival: { label: 'Rivalidade', button: 'Encerrar', effect: 'A hostilidade que sobrou esfria 10% ao ano.' },
  sanction: { label: 'Sanção comercial', button: 'Impor', effect: 'Corta o comércio entre os dois, e custa aos dois. Dura até você levantar. Com três países ou mais contra o alvo, o corte é maior.' },
  liftSanction: { label: 'Sanção comercial', button: 'Levantar', effect: 'O comércio entre os dois volta.' },
  covert: { label: 'Operação secreta', button: 'Ordenar', effect: 'Dívida +0,5 p.p. Tem 39% de chance de abalar o governo de lá e 70% de vir a público, o que sobe muito a hostilidade.' },
};

/** Fases e saídas da transição socialista (engine/economy/planned.ts). */
export const WAY: Record<WayPhase | WayExit, { label: string; effect: string; event: string }> = {
  1: { label: 'Fase 1: ruptura', effect: 'Bancos, energia e grandes fábricas passam ao Estado aos poucos. Técnicos e capital fogem, e o resto da economia segue no mercado.', event: 'o Estado toma bancos, energia e grandes fábricas' },
  2: { label: 'Fase 2: plano com moeda', effect: 'Socialismo com moeda, até onde a URSS chegou. O plano decide o que produzir, e o salário ainda é em dinheiro. Cresce trazendo gente do campo; o erro de cálculo vira fila.', event: 'a economia passa a ser planificada' },
  3: { label: 'Fase 3: vales-trabalho', effect: 'A primeira fase do comunismo, para Marx: a cada um conforme o seu trabalho. O básico é gratuito, e o resto se troca por horas trabalhadas. Não há imposto, dívida nem inflação: o Estado vive do que se deduz do trabalho.', event: 'vales-trabalho tomam o lugar do dinheiro' },
  4: { label: 'Fase 4: sem dinheiro', effect: 'A fase superior: a cada um conforme a necessidade. Cada um pega o que precisa. A medida do sucesso deixa de ser o PIB e passa a ser o tempo livre.', event: 'a economia deixa de usar dinheiro' },
  self: { label: 'Autogestão', effect: 'As fábricas são dos operários e competem entre si. Rende bem por uns dez anos; depois vêm desemprego, inflação e dívida externa.', event: 'as fábricas passam à autogestão dos operários' },
  dual: { label: 'Preço duplo', effect: 'O recuo de Lenin em 1921 (a NEP) e da China em 1978. A cota do plano segue tabelada, e a sobra vai ao mercado. As filas somem, a desigualdade sobe, e o mercado pode engolir o plano.', event: 'adota o preço duplo: cota para o plano, sobra para o mercado' },
};

/** `other`: o nome do outro país nos eventos entre dois países. */
export function eventText(e: GameEvent, country: string, other = 'outro país'): string {
  switch (e.kind) {
    case 'death': return `${country}: morre ${e.old}; assume ${e.leader}.`;
    case 'abdication': return `${country}: ${e.old} abdica; assume ${e.leader}.`;
    case 'coup': return `${country}: golpe derruba ${e.old}; assume ${e.leader}.`;
    case 'revolt': return `${country}: revolta derruba ${e.old}; assume ${e.leader}.`;
    case 'assassination': return `${country}: ${e.old} é assassinado; assume ${e.leader}.`;
    case 'rotation': return `${country}: ${e.leader} sucede ${e.old}.`;
    case 'crisis': {
      const c = crisisText(e.crisis!, e.t);
      return `${country}: ${c.name}${e.option === undefined ? ' — aguarda decisão' : ` — ${c.options[e.option]}`}.`;
    }
    case 'revolution': return `${country}: revolução! ${e.leader} lidera a nova república.`;
    case 'bonaparte': return `${country}: golpe bonapartista; ${e.leader} se faz imperador.`;
    case 'consolidated': return `${country}: a república revolucionária se consolida.`;
    case 'era': return `${country} ${e.first ? 'é o primeiro país do mundo a entrar' : 'entra'} na ${ERA[e.era!]}.`;
    case 'decree': return e.ended ? `${country}: a lei “${DECREE[e.decree!].label}” é revogada.` : `${country}: entra em vigor o decreto “${DECREE[e.decree!].label}”${e.debt ? ` (dívida ${signed(e.debt, 1)} p.p. do PIB)` : ''}.`;
    case 'regime': return `${country}: novo regime, ${e.regime}${e.leader ? `. Assume ${e.leader}` : ''}.`;
    case 'coupFailed': return `${country}: golpe militar fracassa; ${e.leader} continua no poder, mais forte.`;
    case 'junta': return `${country}: uma junta militar derruba ${e.old}; assume ${e.leader}.`;
    case 'wave': return `${country}: a revolta corre o mundo e agita os países fechados.`;
    case 'veto': {
      const why = !e.by ? 'o governante recusou' : e.by.length ? `veto: ${e.by.map((g) => VETO[g]).join(', ')}` : 'o regime mudou antes do prazo';
      return `${country}: o decreto “${DECREE[e.decree!].label}” não passou (${why}).`;
    }
    case 'ideology': return `${country}: ${IDEOLOGY[e.ideology!]} passa a disputar o poder.`;
    case 'ban': return `${country}: ${IDEOLOGY[e.ideology!]} ${e.banned ? 'cai na ilegalidade' : 'volta à legalidade'}.`;
    case 'pact':
      if (e.pact === 'unequal') return `${country} impõe um tratado desigual a ${other}.`;
      if (e.ok === false) return `${other} recusa ${PACT[e.pact!]} com ${country}.`;
      return e.ended ? `${country} rompe ${PACT[e.pact!]} com ${other}.` : `${country} e ${other} assinam ${PACT[e.pact!]}.`;
    case 'rival': return e.ended ? `${country} e ${other} encerram a rivalidade.` : `${country} declara ${other} seu rival.`;
    case 'sanction': return e.ended ? `${country} levanta a sanção contra ${other}.` : `${country} impõe sanção comercial a ${other}.`;
    case 'covert': return `${country}: operação secreta contra ${other} ${e.ok ? 'abala o governo de lá' : 'fracassa'}${e.exposed ? ' e vem a público' : ''}.`;
    case 'war':
      if (e.warKind === 'independence') return e.allied ? `${country} entra na guerra ao lado da colônia rebelde, contra ${other}.` : `${country} se levanta contra ${other}: começa a guerra de independência.`;
      return e.allied ? `${country} honra a aliança e entra na guerra contra ${other}.` : `${country} declara guerra a ${other} (${WAR_KIND[e.warKind!]}).`;
    case 'peace': {
      if (e.ok === false) return `${other} recusa a paz que ${country} propôs.`;
      const terms = [e.provs && `${e.provs} ${e.provs === 1 ? 'província' : 'províncias'}`, e.colony !== undefined && 'uma colônia', e.rep && `indenização de ${pct(e.rep)} do PIB`].filter(Boolean).join(' e ');
      return `${country} e ${other} assinam a paz${terms ? `: ${country} recebe ${terms}` : ''}.`;
    }
    case 'annexed': return `${country} deixa de existir: ${other} anexa todo o território.`;
    case 'secession': return `${country} se separa de ${other} e proclama a independência.`;
    case 'colonized': return `${country} coloniza a fronteira de ${other}${e.debt ? ` (dívida ${signed(e.debt, 1)} p.p. do PIB)` : ''}.`;
    case 'protectorate': return `${other} vira protetorado de ${country}.`;
    case 'dominion': return e.ok === false ? `${other} nega o Estatuto de Domínio a ${country}.` : `${country} vira Domínio de ${other}, com governo próprio.`;
    case 'independence': return e.ok ? `${country} se torna independente de ${other}, em paz.` : `${country} vence a guerra e se torna independente de ${other}.`;
    case 'abolition': return `${country}: ${ROUTE[e.route!]}${e.debt ? ` (dívida ${signed(e.debt, 1)} p.p. do PIB)` : ''}.`;
    case 'oil': return e.ok ? `${country} corta o petróleo do mundo: o preço dispara.` : `Guerra e pane nas jazidas: falta petróleo, e o preço dispara no mundo inteiro.`;
    case 'plague': return 'Uma pandemia corre o mundo.';
    case 'election': return `${country}: ${e.leader} vence a eleição e segue no cargo.`;
    case 'legacy': return `${country}: marco histórico, ${LEGACY[e.legacy!].label.toLowerCase()}.`;
    case 'bloc': return e.ended ? (e.ok ? `Acaba a Guerra Fria entre ${country} e ${other}: os dois lados se entendem.` : `Acaba a Guerra Fria: o bloco de ${other} se desfaz, e ${country} fica sem rival.`) : `Começa uma Guerra Fria: ${country} e ${other} dividem o mundo em dois blocos.`;
    case 'align': return e.other !== undefined ? `${country} entra no bloco de ${other}.` : e.ended ? `${country} deixa de ter posição entre os blocos.` : `${country} se declara não alinhado.`;
    case 'proxy': return `${country}: a guerra civil vira palco dos dois blocos, que armam cada lado.`;
    case 'nuke': return `${country} testa a sua primeira bomba atômica.`;
    case 'strike': return `${country} lança um ataque nuclear contra ${other}${e.ok ? ', e a resposta vem na mesma hora' : ''}. A guerra acaba em ruínas.`;
    case 'arms': return `${country} envia armas a ${other}.`;
    case 'aid': return `${country} passa a dar ajuda externa a ${other}.`;
    case 'bretton': return e.ended ? `O sistema de Bretton Woods acaba: a moeda de ${country} deixa de valer ouro, e cada país escolhe o seu câmbio.` : `Começa o sistema de Bretton Woods: câmbio fixo na moeda de ${country}, para quem quiser aderir.`;
    case 'conference': return `As potências se reúnem numa conferência mundial, liderada por ${country}: conquista e império perdem a legitimidade, e as colônias começam a se libertar.`;
    case 'way':
      if (e.ended) return e.ok ? `${country}: o mercado cresceu para fora do plano, e as estatais viram empresas. É o capitalismo de Estado.` : `${country} devolve as empresas ao mercado.`;
      return `${country}: ${WAY[e.way!].event}${e.cut ? `, antes da hora: a indústria perde ${pct(100 * e.cut)}` : ''}.`;
    case 'comecon':
      if (e.ok === false) return `Acaba o COMECON, com a queda de ${country}: quem vivia dentro dele perde mercado e energia.`;
      return e.ended ? `${country} sai do COMECON.` : e.other === e.c ? `${country} funda o COMECON com outros países planificados.` : `${country} entra no COMECON.`;
    case 'hegemon': return e.phase === undefined ? `${country} se torna a potência hegemônica do mundo.` : `${country}, o hegêmona, entra em nova fase: ${PHASE[e.phase].label}.`;
    case 'externalRemoval': return `${country}: ${other} derruba ${e.old} e impõe ${e.leader}.`;
    case 'skill': return `${country}: nova habilidade, ${SKILL.get(e.skill!)!.label} (${IDEOLOGY[e.ideology!]}).`;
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
  theta: { label: 'Peso da indústria', value: (v) => `${fmt(100 * v, 1)}%`, digits: 1, unit: 'p.p.' },
  urban: { label: 'Vive em cidades', value: (v) => `${fmt(100 * v, 1)}%`, digits: 1, unit: 'p.p.' },
  literacy: { label: 'Adultos que sabem ler', value: (v) => `${fmt(100 * v, 1)}%`, digits: 1, unit: 'p.p.' },
  tfr: { label: 'Filhos por mulher', value: (v) => fmt(v, 1), digits: 1, unit: '' },
  e0: { label: 'Expectativa de vida', value: (v) => `${fmt(v, 1)} anos`, digits: 1, unit: 'anos' },
  unemp: { label: 'Desemprego na cidade', value: (v) => `${fmt(100 * v, 1)}%`, digits: 1, unit: 'p.p.' },
  gini: { label: 'Desigualdade (Gini)', value: n2, digits: 2, unit: '' },
  credit: { label: 'Crédito privado', value: (v) => `${fmt(v)}% do PIB`, digits: 0, unit: 'p.p. do PIB' },
  reserves: { label: 'Reservas em metal', value: (v) => `${fmt(v, 1)}% do PIB`, digits: 1, unit: 'p.p. do PIB' },
  iq: { label: 'Integridade do governo', value: n2, digits: 2, unit: '' },
  trust: { label: 'Confiança entre as pessoas', value: n2, digits: 2, unit: '' },
  crime: { label: 'Criminalidade', value: n2, digits: 2, unit: '' },
  inflation: { label: 'Inflação', value: (v) => `${fmt(100 * v, 1)}% ao ano`, digits: 1, unit: 'p.p.' },
};

/** Faixa de uma estimativa, sem a unidade (que já está no valor ao lado). */
export const band = (k: Series, { lo, hi }: { lo: number; hi: number }) => [lo, hi].map((v) => INDICATOR[k].value(v).replace(/[^\d.,]/g, '')).join('–');

/** Causas da variação de um indicador (engine/explain.ts). */
export const DRIVER: Record<DriverKey, string> = {
  harvest: 'Safra',
  subsidy: 'Subsídio do pão',
  pop: 'População na mesma terra',
  tech: 'Produtividade (técnica, governante, confiança, crime e habilidades)',
  crafts: 'Ofícios e guildas',
  trade: 'Capital mercantil e proteção',
  industry: 'Fábricas no lugar de campo e ofícios',
  ghost: 'Acres fantasmas (carvão e colônias)',
  urban: 'Crescimento das cidades',
  land: 'Alíquota da terra',
  customs: 'Alíquota da alfândega (com contrabando)',
  tradeAccess: 'Acesso ao comércio (sanções, acordos e tarifas dos parceiros)',
  excise: 'Alíquota da excise',
  legibility: 'Legibilidade administrativa',
  privilege: 'Privilégio estamental',
  structure: 'Composição da economia',
  boycott: 'Sonegação de grupos desleais e habilidades',
  institutions: 'Instituições do Estado',
  wages: 'Salários das massas',
  elites: 'Disputa das elites por cargos',
  service: 'Peso dos juros na receita',
  commons: 'Cercamento das terras comuns',
  autonomy: 'Autonomia regional',
  cohorts: 'Peso dos jovens na população',
  literacy: 'Alfabetização',
  trust: 'Lealdade dos grupos',
  cycle: 'Ciclo: demanda acima ou abaixo do normal',
  income: 'Alíquota do IR',
  modernTaxes: 'Folha, lucro, IVA, terra e fortunas',
  inflation: 'Inflação',
  gold: 'Padrão-Ouro (comércio)',
  finance: 'Pressão cambial e bancos',
  integrity: 'Corrupção e arrendamento fiscal',
  censorship: 'Censura',
  shock: 'Choques de crises e revoltas',
  war: 'Guerra: braços em armas, destruição e imposto de guerra',
  colonial: 'Tributo das colônias',
  oil: 'Renda do petróleo',
  other: 'Outros',
};

/** Termos da meta de lealdade (engine/systems/groups.ts). */
export const TERM: Record<TermKey, string> = {
  conformity: 'Conformidade com o tempo',
  floor: 'A raiva não passa daqui',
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
  centralization: 'Centralização do Estado',
  landCustom: 'Imposto da terra acima do costume',
  regional: 'Minorias mais pobres que o núcleo',
  schools: 'Escola na língua da capital',
  autonomy: 'Autonomia regional',
  income: 'IR sobre lucros e salários',
  unemployment: 'Desemprego acima de 6%',
  censorship: 'Censura acima ou abaixo do costume',
  corruption: 'Corrupção acima do costume',
  civilWar: 'Guerra civil',
  ideology: 'Ideologia no poder',
  skills: 'Habilidades da família no poder',
  empire: 'Lucro ou prejuízo do império',
  slavery: 'Escravidão mantida contra a pressão do mundo',
  welfare: 'Saúde, aposentadorias e seguro-desemprego',
  modernTaxes: 'Impostos modernos',
  labor: 'Leis do trabalho',
  inflation: 'Inflação acima de 5%',
  services: 'Serviços públicos, escola e saúde',
  way: 'Transição socialista (filas, conselhos, cota do campo e estatização)',
};

export const LEVER_HINT: Record<LeverId, string> = {
  land: 'Subir irrita a elite agrária. O privilégio estamental encolhe a base.',
  tithe: 'Não entra no Tesouro. Baixar irrita a Igreja.',
  customs: 'Quanto mais alta, mais contrabando: a receita para de crescer perto de 40%.',
  excise: 'Subir irrita os trabalhadores urbanos.',
  income: 'Cobra de fábricas, comércio e ofícios. Reduz a desigualdade, mas irrita o grande capital. Com Estado fraco, quase tudo é sonegado.',
  payroll: 'Paga o seguro social. Irrita trabalhadores e patrões, e a partir de certo ponto empurra emprego para fora da nota.',
  corp: 'Só alcança a economia formal. Irrita o grande capital.',
  lvt: 'Taxa o valor do terreno, sem punir quem constrói. Irrita a elite agrária.',
  wealth: 'Reduz a desigualdade. Irrita o grande capital e a elite agrária, e parte da fortuna foge.',
  vat: 'Rende muito e é difícil de sonegar, mas pesa mais em quem ganha menos: irrita os trabalhadores.',
  health: 'Aumenta a expectativa de vida e forma gente mais produtiva em cerca de 7 anos. Agrada trabalhadores e intelectuais.',
  transfers: 'Reduz a desigualdade e o stress das massas, e sustenta o consumo na recessão. Agrada os trabalhadores.',
  jobless: 'Parte do salário que o Estado repõe a quem perde o emprego. Amortece a recessão, mas alonga o desemprego.',
  admin: 'Polícia, justiça e repartições: aumenta a capacidade do Estado aos poucos. Agrada a burocracia.',
  subsidies: 'Com Estado capaz e porta aberta, ensina a fábrica a exportar, e a produtividade sobe até 1,2% ao ano. Sem isso, só alimenta favores: a integridade cai um pouco.',
  energy: 'Segura a conta de luz e acalma a rua. Custa todo ano.',
  audit: 'Cruza dados e tira negócios da informalidade.',
  policyRate: 'Subir segura a inflação e atrai capital, e derruba o produto e o emprego. O efeito cheio leva mais de um ano. Parado por muito tempo com a inflação subindo, ele deixa os preços dispararem.',
  capControl: 'Segura a fuga de capital. Com moeda cara ou inflação, abre um câmbio paralelo, que corrompe.',
  minWage: 'Agrada os trabalhadores e reduz a desigualdade. Acima de 55% do salário mediano, destrói emprego formal.',
  epl: 'Quem tem emprego fica seguro: demite-se menos, e contrata-se menos.',
  unions: 'Aumenta o salário e a lealdade dos trabalhadores. Irrita o grande capital.',
  army: 'Baixar irrita as Forças Armadas. Com lealdade abaixo de 0,45, a repressão falha.',
  cadastre: 'Agrada a burocracia e melhora a arrecadação aos poucos. Acima de 0,40 de cadastro, a terra passa de 5% sem precisar de arrendatários.',
  schools: 'Ensina primeiro os jovens: a média dos adultos leva décadas. Rende mais com capacidade estatal. Antes do vapor, acima de 0,5% do PIB sobe também o salário no campo, que é o que faz a máquina compensar. Irrita um pouco as regiões.',
  canals: 'Deixa o carvão mais acessível aos poucos. Rende 50% mais na Era 2, com as ferrovias.',
  farmQuota: 'Parte da safra que o Estado compra barato para pagar a fábrica: até 25% mais investimento. A mercadoria da cidade encarece frente à do campo; a partir de 1,8 vez, o camponês guarda a safra, e perto de 3 vem a crise.',
  planNet: 'Computadores e telemetria para o plano: cada avanço corta o erro de cálculo, e a escassez cai. A nomenklatura atrasa a obra.',
  propaganda: 'Leva mais longe a ideologia no poder e aumenta um pouco o comércio. Irrita as autocracias vizinhas de ideologia oposta.',
  censorship: 'Anda 10 p.p. por trimestre. Subir acalma as massas e esconde escândalos, mas irrita os intelectuais e favorece a corrupção. Acima de 50% você também deixa de ver o stress e as lealdades reais; a partir de 70%, o descontentamento pode estourar de uma vez. Numa democracia, cada aumento acima de 20% custa confiança e integridade, e com liberdades acima de 0,80 ele não é possível.',
};

export const DECREE_EFFECT: Record<DecreeId, string> = {
  ...ADAPT_EFFECT,
  consolidateDebt: 'Legislativo +0,20 e juro de dívida nova 2 p.p. menor.',
  centralBank: 'Mais crédito bancário, que sustenta a credibilidade.',
  abolishGuilds: 'Guildas −0,50: a indústria avança mais rápido.',
  protectGuilds: 'Guildas +0,20: mais ofícios, menos inovação.',
  navigationActs: 'Proteção +0,30 e monopólio da companhia +0,20: mais alfândega, com risco de quebra da companhia.',
  taxPrivileged: 'Privilégio −0,40: a base do imposto sobre a terra cresce.',
  breadSubsidy: 'Agrada os trabalhadores urbanos, amortece a quebra de safra e reduz a fome.',
  patents: 'Conhecimento útil +0,03 ao ano (metade na Era 0).',
  infantIndustry: 'Proteção +0,20. Até a indústria chegar a 22%, exige 2 p.p. a menos de retorno das máquinas, mas o salário real cai 5%. O banco de fomento fica: +30% do PIB em capital para investir.',
  promoteEnclosures: 'A terra comum vira propriedade 3× mais rápido: até 15% mais produção no campo e indústria até 20% mais rápida, mas salário 5% menor.',
  banEnclosures: 'Congela a terra cercada. A indústria avança 40% mais devagar.',
  autonomy: 'Lealdade das regiões sobe, mas elas retêm parte do imposto da terra.',
  lolr: 'Na crise bancária, o banco central pode emprestar aos bancos solventes: a saída mais barata.',
  adoptGold: 'Juro 1,5 p.p. menor e comércio 18% maior. Em troca, quando falta metal o juro sobe em dobro.',
  leaveGold: 'Volta à moeda metálica ou, da Era 3 em diante, passa ao papel-moeda. Credibilidade −0,10.',
  issueFiat: 'A moeda deixa de valer metal. Você escolhe o juro básico e pode cobrir déficit com emissão, mas a inflação passa a correr.',
  joinBretton: 'Câmbio fixo na moeda-âncora: juro menor e inflação perto da âncora. Em troca, você não escolhe o juro básico.',
  floatCurrency: 'O câmbio absorve choques externos. Desvalorizar encarece o importado e a dívida em moeda estrangeira.',
  bankIndependence: 'O banco decide o juro básico sozinho, para manter a inflação em 2%, e para de cobrir o seu déficit. A credibilidade da moeda sobe aos poucos.',
  oilFund: 'Sete décimos da renda do petróleo saem do orçamento e vão para o fundo, que devolve 3% ao ano. A maldição dos recursos e a Doença Holandesa caem para 40%.',
  spendFund: 'A renda volta inteira ao orçamento, e o fundo é gasto a 12% ao ano.',
  oilEmbargo: 'O preço do petróleo dobra no mundo. Você ganha mais por barril, quem importa entra em crise e passa a hostilizar você.',
  voteDistrict: 'Mandato de 4 anos e meio, poucos partidos e governo forte. Racha mais o país.',
  voteTwoRound: 'Mandato de 4 anos. O segundo turno obriga a conversar: polarização −0,02.',
  voteProportional: 'Mandato de 3 anos e muitos partidos: polarização −0,05, mas o Congresso veta mais.',
  snapElection: 'O país vota em 2 meses. Bom quando o emprego e a renda vão bem.',
  nuclearProgram: 'Custa 1% do PIB por ano e leva 5 anos até as primeiras ogivas. Depois, 0,3% ao ano. Quem tem 20 ogivas quase nunca é atacado. Irrita as potências do outro lado.',
  dismantle: 'As ogivas são destruídas, e o programa para. A tensão do mundo cai um pouco. Dá para recomeçar do zero.',
  joinFund: 'A cota custa 0,5 p.p. do PIB. Com reservas baixas, juros pesados ou numa crise, você pode pedir um empréstimo barato, em troca de cortar subsídios.',
  leaveFund: 'O país deixa de poder pedir ajuda ao fundo.',
  askFund: 'Reservas +5 p.p. do PIB, até a meta, e parte da dívida passa a 4% ao ano. Acabam os subsídios, as transferências caem 1 p.p., Ψ sobe 0,05, e por 3 anos não há outro empréstimo.',
  restructure: 'Os credores perdoam de 20% a 40% da dívida, mais quanto mais os juros pesam (5 p.p. a mais com um programa do FMI em curso), e o juro médio cai 15%. A credibilidade cai 0,12, e por 3 anos só metade do déficit encontra quem empreste.',
  endIndependence: 'Você volta a escolher o juro básico, e o banco volta a cobrir parte do déficit com emissão. A credibilidade cai depressa.',
  abolishTaxFarming: 'O Tesouro cobra direto: o vazamento da terra e da excise cai 12 p.p., e a integridade e a capacidade do Estado sobem aos poucos. Com cadastro até 0,40, o imposto da terra cai para 5%.',
  civilService: 'Cargos por concurso: capacidade do Estado e integridade sobem ao longo de décadas.',
  bigBangReform: 'Por 10 anos, a integridade e a confiança se recuperam pelo menos 2× mais rápido e saem da armadilha da corrupção.',
  abolishSerfdom: 'Privilégio −0,20. As cidades crescem 2× mais rápido, e a indústria avança um terço mais.',
  revokeAutonomy: 'A capital volta a receber todo o imposto da terra. As regiões se revoltam com facilidade.',
  grantConstitution: 'Liberdades +0,20, Legislativo +0,25, personalismo −0,25, privilégio −0,40, censura até 50% e stress −0,20. Evita a revolução, mas o Legislativo passa a dar veto ao maior grupo fora do governo.',
  expandSuffrage: 'Participação +0,13, liberdades +0,04 e stress −0,10. Só pode se repetir depois de 15 anos. Depois da conferência mundial o passo é de +0,20, a cada 5 anos. Com participação de 0,50 e liberdades de 0,40, o país vira democracia.',
  formalizeSuccession: 'A coroa deixa de ser eletiva: menos disputa a cada morte e menos golpes.',
  groomSuccessor: 'A próxima sucessão tem um quarto do risco de disputa e agrada o exército e a burocracia. Vale uma vez.',
  purgeCircle: 'Personalismo +0,15 e fim do vácuo sucessório: menos golpes, mais atentados. Custa capacidade do Estado −0,08, Legislativo −0,08, integridade −0,05 e confiança −0,04. Um exército desleal perde em vez de ganhar.',
  centralPlanning: 'As fábricas passam ao Estado: receita de 45% a 60% do PIB, quase toda reinvestida. Cresce rápido enquanto há gente no campo para virar operário, e depois estagna. Comércio exterior pela metade, salários comprimidos e nenhuma crise bancária.',
  closePorts: 'Sobram 15% do comércio, e a concorrência das máquinas cai na mesma medida. Encerra os acordos de comércio e a propaganda, e ninguém entra nem sai do país.',
  openPorts: 'O comércio, a migração e a concorrência das máquinas voltam ao normal.',
  conscription: 'O teto de tropas sobe para 2% a 6% do povo, e a mobilização vai até ele, 1,7× mais rápido. Reforça o nacionalismo. Agrada o exército e irrita trabalhadores e a elite agrária.',
  endConscription: 'A mobilização cai para 45% do teto.',
  abolitionCompensated: 'Fim da escravidão no país e nas colônias. A indenização soma de 1 a 6 p.p. do PIB à dívida, conforme quantos são.',
  abolitionGradual: 'O trabalho forçado cai 8% ao ano no país e nas colônias, sem custo.',
  abolitionImmediate: 'Fim da escravidão na hora, sem indenização. A elite agrária não perdoa, e as colônias se agitam. Se mais de 12% do seu próprio povo é escravizado, pode haver guerra civil.',
  marketReform: 'Devolve as empresas ao mercado e os impostos voltam a ser a única receita. Liberdades +0,08. O dinheiro represado nas filas sai de uma vez, e vira inflação.',
  nationalize: 'Começa a transição socialista. De 32% a 52% dos técnicos vão embora, um terço das reservas foge, e o privilégio cai 0,40. O controle do Estado sobre bancos e fábricas cresce ano a ano.',
  labourVouchers: 'O básico passa a ser gratuito, e o resto se paga com horas de trabalho. Impostos e transferências acabam. A dívida na sua moeda some, e a de fora passa a ser paga em exportações. Não há mais déficit: gastar mais num serviço tira do investimento. A credibilidade cai 0,25, e, se o dinheiro voltar antes de 10 anos, o crédito volta cortado pela metade.',
  abolishMoney: 'Acabam também os vales. Exige conselhos em vigor para se sustentar.',
  selfManagement: 'As fábricas passam aos operários, e o plano acaba. A produtividade sobe por uns dez anos; depois a empresa para de contratar, os salários puxam os preços, e a dívida externa cresce.',
  dualTrack: 'A fábrica entrega a cota ao preço do plano e vende o resto livremente. As filas somem aos poucos. A corrupção cresce entre os dois preços, e com 75% livre o plano deixa de existir.',
  recentralize: 'Volta à fase 2: as fábricas no plano, e o salário em dinheiro. Se o dinheiro tinha acabado, os impostos de antes voltam com ele.',
  councils: 'Operários e moradores auditam o plano. O poder da nomenklatura cai, as fábricas escondem menos, e a economia sem dinheiro continua inventando.',
  endCouncils: 'A burocracia volta a decidir sozinha.',
  joinComecon: 'Comércio maior e energia mais barata entre os membros, e crédito do líder. Encerra a adesão ao FMI. Se o líder cair, a economia cai junto, na medida do que você depender do bloco.',
  leaveComecon: 'O comércio e a energia do bloco deixam de ter preço de amigo.',
  askComecon: 'O líder envia 2,5% do seu PIB por ano, durante 3 anos, sem exigir cortes.',
};

/** Fatores da decolagem (engine/economy/industry.ts) e o que mexe em cada um. */
export const FACTOR: Record<Factor, { label: string; hint: string }> = {
  wage: { label: 'Salário alto', hint: 'Mão de obra cara faz a máquina valer a pena. Antes do vapor, quem o sobe é a escola: acima de 0,5% do PIB, e por inteiro com 1,5%, ela leva técnica ao campo. Rende mais com povo que lê e conhecimento útil. Cercamentos e indústria nascente o baixam um pouco.' },
  coal: { label: 'Carvão acessível', hint: 'Suba canais, estradas e prospecção em Tesouro → Gastos: 2% do PIB enchem a malha em cerca de 40 anos.' },
  guilds: { label: 'Guildas fracas', hint: 'Promulgue a abolição dos privilégios das guildas: tira 0,50.' },
  prot: { label: 'Propriedade segura', hint: 'Média de Legislativo, liberdades e capacidade do Estado. Consolidar a dívida dá Legislativo +0,20, e uma constituição, +0,25.' },
  rate: { label: 'Juro baixo', hint: 'Consolide a dívida (−2 p.p.) e aprofunde os bancos, que sustentam a credibilidade. Sobe com bancos em crise, falta de reservas e grande capital desleal.' },
  know: { label: 'Conhecimento útil', hint: 'Não muda o retorno, mas o ritmo. A lei de patentes acelera.' },
  capital: { label: 'Capital para investir', hint: 'Crédito, riqueza mercantil e banco de fomento. Não muda o retorno, mas o ritmo.' },
};

/** Acontecimentos do país do jogador (e o pioneiro de cada era e a onda revolucionária, de qualquer país) que viram aviso na tela, sem pausar. As crises já abrem um card. */
export const NEWS: EventKind[] = ['death', 'abdication', 'coup', 'revolt', 'assassination', 'rotation', 'consolidated', 'decree', 'era', 'regime', 'coupFailed', 'junta', 'wave', 'veto', 'ideology', 'ban', 'skill', 'pact', 'rival', 'sanction', 'covert', 'war', 'peace', 'annexed', 'secession', 'externalRemoval', 'colonized', 'protectorate', 'dominion', 'independence', 'abolition', 'hegemon', 'conference', 'bretton', 'bloc', 'align', 'nuke', 'strike', 'arms', 'aid', 'oil', 'plague', 'election', 'legacy', 'way', 'comecon'];
