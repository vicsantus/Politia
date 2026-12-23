import { DECREE } from '../engine/content/levers.ts';
import { LOYALTY, SCALE, SKILL, type Skill, type SkillKey } from '../engine/content/skills.ts';
import type { Factor } from '../engine/economy/industry.ts';
import type { DriverKey, Series } from '../engine/explain.ts';
import type { ColonialAction } from '../engine/systems/colonies.ts';
import type { DipAction } from '../engine/systems/diplomacy.ts';
import { DEMANDS } from '../engine/systems/war.ts';
import type { TermKey } from '../engine/systems/groups.ts';
import type { AbolitionRoute, Archetype, Axes, ColonyType, CrisisId, Currency, DecreeId, Era, EventKind, GameEvent, GroupId, HegemonyPhase, IdeologyId, LeverId, PactKind, PeaceDemand, VetoBy, WarDoctrine, WarFinance, WarKind } from '../engine/types.ts';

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
  GOLD: 'Padrão-Ouro (GOLD)',
  METROPOLE: 'Moeda da metrópole',
  ESCAMBO: 'Escambo',
};
const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
export const fmtDate = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`;
export const fmt = (v: number, digits = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: digits });

// Fase 2b: líderes, grupos, crises e eventos

export const ERA: Record<Era, string> = {
  0: 'Era 0 · Economia orgânica',
  1: 'Era 1 · Mecanização',
  2: 'Era 2 · Vapor e ferrovias',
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
  leninism: 'Comunismo Leninista',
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
    options: ['Defender a moeda com juro alto (crédito −10%, bancos sob estresse)', 'Suspender o Padrão-Ouro (credibilidade −0,10)', 'Tarifa de emergência (alfândega +3 p.p.)'],
    locked: { 1: 'o país não está no Padrão-Ouro', 2: 'a alfândega já está em 38% ou mais' },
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
export const DOCTRINE: Record<WarDoctrine, string> = { PROF: 'Exército profissional', LEVEE: 'Povo em armas (levée en masse)', TOTAL: 'Guerra total' };
export const FINANCE: Record<WarFinance, { label: string; effect: string }> = {
  bonds: { label: 'Títulos', effect: 'O caixa e a dívida pagam tudo.' },
  tax: { label: 'Imposto', effect: 'Paga 40% do esforço e cansa 18% menos. Irrita o grande capital a cada trimestre.' },
  fiat: { label: 'Emissão', effect: 'Paga metade do esforço. Suspende o ouro, corrói a credibilidade todo mês, irrita os trabalhadores e cansa mais.' },
};
export const WAR_KIND: Record<WarKind, string> = { conquest: 'guerra de conquista', openPorts: 'guerra pela abertura dos portos', colonial: 'guerra colonial', independence: 'guerra de independência', coalition: 'guerra de coalizão' };

/** Data de um tick (tick 0 = jan. 1771). */
export const tickDate = (t: number) => fmtDate(1771 + Math.floor(t / 12), (t % 12) + 1);

export const PACT: Record<PactKind, string> = { ally: 'aliança', fta: 'acordo de comércio' };

/** Ações sobre outro soberano (engine/systems/diplomacy.ts). */
export const DIP: Record<DipAction, { label: string; button: string; effect: string }> = {
  ally: { label: 'Aliança', button: 'Propor', effect: 'Reduz a ameaça entre os dois e esfria a hostilidade. Romper antes de 10 anos com um governo parecido custa credibilidade.' },
  breakAlly: { label: 'Aliança', button: 'Romper', effect: 'A hostilidade dele sobe. Se a aliança tem menos de 10 anos e os governos são parecidos, a credibilidade cai 0,03.' },
  fta: { label: 'Acordo de comércio', button: 'Propor', effect: 'O comércio entre os dois cresce por 8 anos. Agrada o grande capital e irrita a elite agrária dos dois lados.' },
  breakFta: { label: 'Acordo de comércio', button: 'Encerrar', effect: 'O comércio entre os dois volta ao que era.' },
  rival: { label: 'Rivalidade', button: 'Declarar', effect: 'Encerra o acordo de comércio e abre caminho para sanções e operações secretas. Sobe a hostilidade dos dois.' },
  endRival: { label: 'Rivalidade', button: 'Encerrar', effect: 'A hostilidade que sobrou esfria 10% ao ano.' },
  sanction: { label: 'Sanção comercial', button: 'Impor', effect: 'Corta o comércio entre os dois, e custa aos dois. Dura até você levantar. Com três países ou mais contra o alvo, o corte é maior.' },
  liftSanction: { label: 'Sanção comercial', button: 'Levantar', effect: 'O comércio entre os dois volta.' },
  covert: { label: 'Operação secreta', button: 'Ordenar', effect: 'Dívida +0,5 p.p. Tem 39% de chance de abalar o governo de lá e 70% de vir a público, o que sobe muito a hostilidade.' },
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
      const c = CRISIS[e.crisis!];
      return `${country}: ${c.name}${e.option === undefined ? ' — aguarda decisão' : ` — ${c.options[e.option]}`}.`;
    }
    case 'revolution': return `${country}: revolução! ${e.leader} lidera a nova república.`;
    case 'bonaparte': return `${country}: golpe bonapartista; ${e.leader} se faz imperador.`;
    case 'consolidated': return `${country}: a república revolucionária se consolida.`;
    case 'era': return `${country} ${e.first ? 'é o primeiro país do mundo a entrar' : 'entra'} na ${ERA[e.era!]}.`;
    case 'decree': return `${country}: entra em vigor o decreto “${DECREE[e.decree!].label}”${e.debt ? ` (dívida ${signed(e.debt, 1)} p.p. do PIB)` : ''}.`;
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
  gold: 'Padrão-Ouro (comércio)',
  finance: 'Pressão cambial e bancos',
  integrity: 'Corrupção e arrendamento fiscal',
  censorship: 'Censura',
  shock: 'Choques de crises e revoltas',
  war: 'Guerra: braços em armas, destruição e imposto de guerra',
  colonial: 'Tributo das colônias',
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
};

export const LEVER_HINT: Record<LeverId, string> = {
  land: 'Subir irrita a elite agrária. O privilégio estamental encolhe a base.',
  tithe: 'Não entra no Tesouro. Baixar irrita a Igreja.',
  customs: 'Quanto mais alta, mais contrabando: a receita para de crescer perto de 40%.',
  excise: 'Subir irrita os trabalhadores urbanos.',
  income: 'Cobra de fábricas, comércio e ofícios. Reduz a desigualdade, mas irrita o grande capital. Com Estado fraco, quase tudo é sonegado.',
  army: 'Baixar irrita as Forças Armadas. Com lealdade abaixo de 0,45, a repressão falha.',
  cadastre: 'Agrada a burocracia e melhora a arrecadação aos poucos. Acima de 0,40 de cadastro, a terra passa de 5% sem precisar de arrendatários.',
  schools: 'Ensina primeiro os jovens: a média dos adultos leva décadas. Rende mais com capacidade estatal. Irrita um pouco as regiões.',
  canals: 'Deixa o carvão mais acessível aos poucos. Rende 50% mais na Era 2, com as ferrovias.',
  propaganda: 'Leva mais longe a ideologia no poder e aumenta um pouco o comércio. Irrita as autocracias vizinhas de ideologia oposta.',
  censorship: 'Anda 10 p.p. por trimestre. Subir acalma as massas e esconde escândalos, mas irrita os intelectuais e favorece a corrupção. Acima de 50% você também deixa de ver o stress e as lealdades reais; a partir de 70%, o descontentamento pode estourar de uma vez. Numa democracia, cada aumento acima de 20% custa confiança e integridade, e com liberdades acima de 0,80 ele não é possível.',
};

export const DECREE_EFFECT: Record<DecreeId, string> = {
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
  leaveGold: 'Volta à moeda metálica. Credibilidade −0,10.',
  abolishTaxFarming: 'O Tesouro cobra direto: o vazamento da terra e da excise cai 12 p.p., e a integridade e a capacidade do Estado sobem aos poucos. Com cadastro até 0,40, o imposto da terra cai para 5%.',
  civilService: 'Cargos por concurso: capacidade do Estado e integridade sobem ao longo de décadas.',
  bigBangReform: 'Por 10 anos, a integridade e a confiança se recuperam pelo menos 2× mais rápido e saem da armadilha da corrupção.',
  abolishSerfdom: 'Privilégio −0,20. As cidades crescem 2× mais rápido, e a indústria avança um terço mais.',
  revokeAutonomy: 'A capital volta a receber todo o imposto da terra. As regiões se revoltam com facilidade.',
  grantConstitution: 'Liberdades +0,20, Legislativo +0,25, personalismo −0,25, privilégio −0,40, censura até 50% e stress −0,20. Evita a revolução, mas o Legislativo passa a dar veto ao maior grupo fora do governo.',
  expandSuffrage: 'Participação +0,13, liberdades +0,04 e stress −0,10. Só pode se repetir depois de 15 anos. Com participação de 0,50 e liberdades de 0,40, o país vira democracia.',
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
  marketReform: 'Devolve as empresas ao mercado e os impostos voltam a ser a única receita. Liberdades +0,08.',
};

/** Fatores da decolagem (engine/economy/industry.ts) e o que mexe em cada um. */
export const FACTOR: Record<Factor, { label: string; hint: string }> = {
  wage: { label: 'Salário alto', hint: 'Mão de obra cara faz a máquina valer a pena. Sobe devagar, com a técnica e os acres fantasmas.' },
  coal: { label: 'Carvão acessível', hint: 'Suba canais, estradas e prospecção no Tesouro.' },
  guilds: { label: 'Guildas fracas', hint: 'Abolir os privilégios das guildas tira 0,50.' },
  prot: { label: 'Propriedade segura', hint: 'Média de Legislativo, liberdades e capacidade do Estado. Consolidar a dívida dá Legislativo +0,20.' },
  rate: { label: 'Juro baixo', hint: 'Cai com credibilidade, dívida consolidada e menos dívida. Sobe com bancos em crise e falta de reservas.' },
  know: { label: 'Conhecimento útil', hint: 'Não muda o retorno, mas o ritmo. A lei de patentes acelera.' },
  capital: { label: 'Capital para investir', hint: 'Crédito, riqueza mercantil e banco de fomento. Não muda o retorno, mas o ritmo.' },
};

/** Acontecimentos do país do jogador (e o pioneiro de cada era e a onda revolucionária, de qualquer país) que viram aviso na tela, sem pausar. As crises já abrem um card. */
export const NEWS: EventKind[] = ['death', 'abdication', 'coup', 'revolt', 'assassination', 'rotation', 'consolidated', 'decree', 'era', 'regime', 'coupFailed', 'junta', 'wave', 'veto', 'ideology', 'ban', 'skill', 'pact', 'rival', 'sanction', 'covert', 'war', 'peace', 'annexed', 'secession', 'externalRemoval', 'colonized', 'protectorate', 'dominion', 'independence', 'abolition', 'hegemon'];
