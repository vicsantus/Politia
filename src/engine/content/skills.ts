// Árvores de habilidades das 13 famílias (doc 9 A4). As metas anuais estão em systems/skills.ts. Números e catálogo: docs/specs/skills.md.
// Nó é só bônus, e só vale com a família no poder. Lei permanente é decreto (policy.ts): o nó `>decreto` apenas a facilita.
import type { DecreeId, GroupId, IdeologyId } from '../types.ts';

/** Tamanho de cada efeito nas camadas 1, 2 e 3 (design). */
export const SCALE = {
  tfp: [0.0005, 0.001, 0.002], // produtividade por ano
  leak: [-0.02, -0.04, -0.06], // vazamento dos tributos
  trade: [0.05, 0.08, 0.12], // volume de comércio exterior
  rSov: [-0.003, -0.005, -0.01], // juro da dívida nova
  fin: [0.03, 0.06, 0.1], // meta de profundidade bancária
  iq: [0.02, 0.04, 0.06], // metas de integridade, capacidade estatal e confiança
  cest: [0.02, 0.04, 0.06],
  trust: [0.02, 0.04, 0.06],
  school: [0.1, 0.2, 0.3], // efeito do gasto em escolas e em canais
  infra: [0.1, 0.2, 0.3],
  irr: [0.003, 0.006, 0.01], // retorno das máquinas
  mass: [-0.05, -0.08, -0.12], // mobilização das massas em Ψ
  coup: [-0.1, -0.2, -0.3], // risco de golpe
  veto: [-0.15, -0.25, -0.4], // dívida para negociar um veto
  gini: [-0.01, -0.02, -0.03], // meta do Gini
} as const;
export type SkillKey = keyof typeof SCALE;
/** Lealdade de um grupo (`+IE`, `−GC`) por camada. */
export const LOYALTY = [0.03, 0.05, 0.08] as const;
export type Effect = SkillKey | `+${GroupId}` | `-${GroupId}` | `>${DecreeId}`;

/** Custo em pontos por camada. */
export const COST = [12, 24, 40] as const;
/** Pontos por ano no poder e por meta cumprida. */
export const INCOME = 1, GOAL_BONUS = 0.75;

export interface Skill { id: string; ideology: IdeologyId; tier: 0 | 1 | 2; req: string | null; label: string; effects: Effect[] }

/** 8 nós em ordem: 3 da camada 1, 3 da 2 e 2 da 3. O nó i ≥ 3 exige o nó i − 3. */
const TREES: Record<IdeologyId, [id: string, label: string, ...effects: Effect[]][]> = {
  liberalism: [
    ['lib_press', 'Imprensa livre', 'iq', '+IE'],
    ['lib_code', 'Código civil', 'rSov', '+GC'],
    ['lib_crafts', 'Liberdade de ofício', 'irr', '>abolishGuilds'],
    ['lib_judges', 'Juízes independentes', 'iq'],
    ['lib_money', 'Moeda conversível', 'fin', '>adoptGold'],
    ['lib_trade', 'Livre comércio', 'trade', '-EA'],
    ['lib_charter', 'Governo constitucional', 'mass', '>grantConstitution'],
    ['lib_laissez', 'Laissez-faire', 'tfp', 'irr', '-SIN'],
  ],
  conservatism: [
    ['con_altar', 'Trono e altar', 'mass', '+IR'],
    ['con_land', 'Proteção à lavoura', 'leak', '+EA'],
    ['con_order', 'Ordem pública', 'coup', '-IE'],
    ['con_parish', 'Caridade paroquial', 'trust', 'mass'],
    ['con_reform', 'Reforma pelo alto', 'veto', '>abolishSerfdom'],
    ['con_officers', 'Nobreza de farda', '+FA'],
    ['con_dynasty', 'Legitimidade dinástica', 'coup', 'trust'],
    ['con_prudence', 'Prudência fiscal', 'rSov', 'cest'],
  ],
  nationalism: [
    ['nat_school', 'Escola nacional', 'school', '-GER'],
    ['nat_civic', 'Culto cívico', 'trust', '+IE'],
    ['nat_tariff', 'Tarifa nacional', 'cest', 'irr'],
    ['nat_normal', 'Escolas normais', 'school', 'cest'],
    ['nat_arms', 'Nação em armas', '+FA', 'coup'],
    ['nat_rail', 'Ferrovias nacionais', 'infra', '+GC'],
    ['nat_unity', 'Unidade nacional', 'mass', 'cest'],
    ['nat_sovereign', 'Soberania econômica', 'tfp', 'irr'],
  ],
  socialism: [
    ['soc_unions', 'Sindicatos legais', '+SIN', '-GC'],
    ['soc_coops', 'Cooperativas', 'trust', 'gini'],
    ['soc_literacy', 'Alfabetização operária', 'school', '+IE'],
    ['soc_workday', 'Jornada de trabalho', 'mass', '+SIN'],
    ['soc_tax', 'Cobrança progressiva', 'leak', 'gini'],
    ['soc_inspect', 'Inspeção de fábricas', 'iq', 'cest'],
    ['soc_insure', 'Previdência operária', 'mass', 'gini'],
    ['soc_public', 'Serviços públicos', 'cest', 'tfp', '-GC'],
  ],
  anarchism: [
    ['ana_mutual', 'Ajuda mútua', 'trust', 'mass'],
    ['ana_direct', 'Ação direta', '+SIN', '-GC'],
    ['ana_school', 'Escola moderna', 'school', '-IR'],
    ['ana_communes', 'Comunas livres', '+GER', '>autonomy'],
    ['ana_militia', 'Milícias populares', 'coup', '-FA'],
    ['ana_athenaeum', 'Ateneus', '+IE', 'trust'],
    ['ana_confed', 'Confederação', 'trust', 'gini'],
    ['ana_selfman', 'Autogestão', 'tfp', '+SIN'],
  ],
  socialDemocracy: [
    ['sd_tripartite', 'Negociação tripartite', '+SIN', '+GC'],
    ['sd_school', 'Escola gratuita', 'school', '+IE'],
    ['sd_merit', 'Serviço por mérito', 'iq', '>civilService'],
    ['sd_insure', 'Seguro social', 'mass', 'gini'],
    ['sd_university', 'Universidade aberta', 'tfp', 'school'],
    ['sd_budget', 'Orçamento anticíclico', 'rSov', 'cest'],
    ['sd_welfare', 'Bem-estar universal', 'mass', 'trust', 'gini'],
    ['sd_nordic', 'Pacto nórdico', 'tfp', 'veto'],
  ],
  christianDemocracy: [
    ['cd_subsidiarity', 'Subsidiariedade', 'trust', '+GER'],
    ['cd_unions', 'Sindicatos confessionais', '+SIN', '+IR'],
    ['cd_family', 'Salário-família', 'mass'],
    ['cd_regions', 'Fundos regionais', 'infra', '>autonomy'],
    ['cd_market', 'Economia social', 'tfp', 'gini'],
    ['cd_pension', 'Previdência contributiva', 'mass', 'rSov'],
    ['cd_coalition', 'Grande coalizão', 'veto', 'trust'],
    ['cd_common', 'Mercado comum', 'trade', 'tfp'],
  ],
  leninism: [
    ['len_vanguard', 'Partido de vanguarda', 'coup', '+BUR'],
    ['len_literacy', 'Campanha de alfabetização', 'school'],
    ['len_land', 'Terra aos camponeses', 'mass', '>taxPrivileged'],
    ['len_cadres', 'Escola de quadros', 'cest', '+BUR'],
    ['len_heavy', 'Indústria pesada', 'irr', 'infra'],
    ['len_collective', 'Coletivização', 'leak', '-EA'],
    ['len_plan', 'Comissão do Plano', 'cest', '>centralPlanning'],
    ['len_mobilize', 'Mobilização total', 'tfp', '-IE'],
  ],
  fascism: [
    ['fas_corp', 'Corporações', '+GC', '-SIN'],
    ['fas_propaganda', 'Propaganda', 'mass', '-IE'],
    ['fas_autarky', 'Autarquia', 'irr'],
    ['fas_labour', 'Carta do trabalho', 'mass', '+SIN'],
    ['fas_militia', 'Milícia do partido', 'coup', '-FA'],
    ['fas_works', 'Grandes obras', 'infra', '+SIN'],
    ['fas_total', 'Estado total', 'cest', 'mass'],
    ['fas_warecon', 'Economia de guerra', 'irr', '+FA'],
  ],
  developmentalism: [
    ['dev_bank', 'Banco de fomento', 'fin', '+GC'],
    ['dev_tariff', 'Tarifa seletiva', 'cest', 'irr'],
    ['dev_school', 'Escolas técnicas', 'school', '+IE'],
    ['dev_inputs', 'Insumos básicos', 'infra', 'irr'],
    ['dev_export', 'Metas de exportação', 'trade', 'tfp'],
    ['dev_bureau', 'Burocracia econômica', 'cest', 'iq'],
    ['dev_frontier', 'Alcançar a fronteira', 'tfp', 'irr'],
    ['dev_alliance', 'Aliança produtiva', 'veto', '+GC'],
  ],
  neoliberalism: [
    ['neo_austerity', 'Austeridade', 'rSov', '-SIN'],
    ['neo_dereg', 'Desregulamentação', 'irr', '>abolishGuilds'],
    ['neo_open', 'Abertura', 'trade', '-EA'],
    ['neo_bank', 'Banco central independente', 'rSov', 'fin'],
    ['neo_labour', 'Trabalho flexível', 'irr', '-SIN'],
    ['neo_compete', 'Concorrência', 'iq', 'trade'],
    ['neo_finance', 'Finanças globais', 'fin', 'rSov'],
    ['neo_private', 'Privatização', 'tfp', '-BUR'],
  ],
  ecologism: [
    ['eco_civic', 'Associações cívicas', 'trust', '+IE'],
    ['eco_school', 'Educação ambiental', 'school', 'trust'],
    ['eco_transit', 'Transporte público', 'infra', '+SIN'],
    ['eco_commons', 'Bens comuns', 'gini', 'trust'],
    ['eco_rules', 'Regulação ambiental', 'iq', '-GC'],
    ['eco_circular', 'Economia circular', 'tfp', '+IE'],
    ['eco_local', 'Democracia local', 'mass', 'veto'],
    ['eco_green', 'Transição verde', 'tfp', 'infra'],
  ],
  populism: [
    ['pop_direct', 'Linha direta', 'mass', '-IE'],
    ['pop_patron', 'Clientela', '+SIN', '-BUR'],
    ['pop_national', 'Produto nacional', 'irr', '+SIN'],
    ['pop_plebiscite', 'Plebiscitos', 'mass', '>expandSuffrage'],
    ['pop_elites', 'Contra os de cima', '+SIN', '-GC'],
    ['pop_aid', 'Auxílio aos pobres', 'gini', 'mass'],
    ['pop_majority', 'Maioria sem freios', 'veto', 'coup'],
    ['pop_movement', 'Movimento de massas', 'mass', '+SIN'],
  ],
};
export const IDEOLOGIES = Object.keys(TREES) as IdeologyId[];
export const SKILLS: Skill[] = IDEOLOGIES.flatMap((ideology) =>
  TREES[ideology].map(([id, label, ...effects], i) => ({ id, ideology, tier: Math.floor(i / 3) as 0 | 1 | 2, req: i < 3 ? null : TREES[ideology][i - 3][0], label, effects })),
);
export const SKILL = new Map(SKILLS.map((k) => [k.id, k]));
