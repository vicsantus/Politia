// Indicador de stress político Ψ (doc 5 image4/image2), normalizado 0–1. Design: docs/pesquisa/equacoes/psi.md.
import { signals } from '../economy/adapter.ts';
import { dls, moneyless } from '../economy/planned.ts';
import { sabot } from '../unlock.ts';
import type { Country } from '../types.ts';
import { trust } from './groups.ts';
import { skillMods } from './skills.ts';
import { affPol, youth } from './society.ts';
import { dCens } from './state.ts';

const K_MASS = 0.6, K_ELITE = 0.7, K_STATE = 2.75; // calibrados nas âncoras de psi.md (França 1788, Grã-Bretanha, mediana de 1771)
/** Custo do Estado mesmo sem dívida (design): sem ele, Ψ zerava em quem quitasse a dívida. */
const K_BURDEN = 0.035;
const clip = (v: number) => Math.min(1, Math.max(0, v));

/** Componentes de Ψ (MMP, EMP, SFD), sem mudar o país. */
export function psiParts(c: Country): { mass: number; elite: number; state: number } {
  const m = signals(c);
  const wr = 0.5 + (3.5 * m.wage) / 100;
  const bump = (g: 'SIN' | 'IE' | 'IR') => (sabot(c, g) ? 0.1 : 0);
  // MMP: salário inverso × urbanização × coorte jovem (doc 5). Censura acima do costume cala as massas (design)
  const mass = clip(K_MASS * (1.2 / wr) ** 1.2 * (c.demo.urban / 0.1) * youth(c) * (1 - 0.3 * dCens(c)) * Math.max(0.5, 1 + skillMods(c).mass - 0.01 * c.policy.rates.transfers - (moneyless(c) ? 0.3 * dls(c) : 0)) + bump('SIN'));
  // EMP: aspirantes (C4 + alfabetizados urbanos) sobre cargos (C_est sem os reservados pelo privilégio)
  const aspirants = c.classes.pi[3] + c.demo.literacy * c.demo.urban;
  // Na economia moderna há mais cargos para diplomados: sem isso, quase todo país da Era 3 em diante batia no teto
  const posts = c.cest * (1 - c.privest) * (1 + 0.5 * clip((c.era + c.econ.inst - 3) / 3));
  const elite = clip(K_ELITE * (aspirants / Math.max(0.02, posts)) ** 2 + bump('IE'));
  // SFD: serviço da dívida / receita, custo do Estado e crise financeira × desconfiança (design: o doc 5 usa dívida/PIB). Desconfiança 0 com confiança
  // 0,75 (grupos satisfeitos) e 1 com 0,25 (todos radicalizados)
  // O Estado social compra lealdade, e com ela sozinha Ψ zerava no século XX: país dividido, rua agitada e carestia também tiram a confiança no governo
  const doubt = c.era >= 3 ? 0.5 * affPol(c) + 0.5 * c.mon.unrest + 0.8 * clip(c.mon.trend - 0.04) : 0;
  const distrust = clip((0.75 - trust(c) + doubt) / 0.5);
  // Na Era 3 em diante a carestia e a rua também apertam o Estado
  const unrest = c.era >= 3 ? 0.25 * c.mon.unrest + 0.4 * Math.min(0.3, Math.max(0, c.mon.trend - 0.04)) : 0;
  const strain = Math.max(K_BURDEN, m.fiscalStress / 100) + (0.08 * (m.pressure + m.panic)) / 100 + unrest;
  const state = clip(K_STATE * strain * distrust + bump('IR'));
  return { mass, elite, state };
}

/** Trimestral. Ψ = (MMP·EMP·SFD)^(1/3) + choque; a média geométrica mantém o "precisa dos três". */
export function updatePsi(c: Country) {
  const p = c.pol!, { mass, elite, state } = psiParts(c);
  p.psi.v = clip(Math.cbrt(mass * elite * state) + p.psi.shock);
  p.psi.mass = mass;
  p.psi.elite = elite;
  p.psi.state = state;
  p.psi.shock *= 0.9;
}

/** Choque em Ψ (opção de crise, revolta): soma já e decai 10% por trimestre. Dependências não têm Ψ. */
export function psiShock(c: Country, d: number) {
  if (!c.pol) return;
  c.pol.psi.shock += d;
  c.pol.psi.v = clip(c.pol.psi.v + d);
}
