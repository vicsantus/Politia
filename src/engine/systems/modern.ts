// Sociedade e economia da Era 3 em diante (doc 3, doc 5 e doc 9 C3): modelos de desenvolvimento, moradia, idosos, nativismo, internet, populismo, pandemias,
// policrise e legado. Equações e design: docs/pesquisa/equacoes/moderna-6d.md.
import { modernity } from '../economy/eras.ts';
import { dls, moneyless } from '../economy/planned.ts';
import { applyTfp, gdp, openness } from '../economy/organic.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { Country, CrisisId, GameState, Global, Legacy, ModelId, World } from '../types.ts';
import { coloniesOf, isDemocracy } from '../unlock.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { psiShock } from './psi.ts';
import { ruling } from './skills.ts';
import { inCivilWar } from './state.ts';
import type { Gravity } from './trade.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// ── Modelos (C3) ──────────────────────────────────────────────────

/** Gasto social do orçamento, em % do PIB. */
export const social = (c: Country) => c.policy.rates.health + c.policy.rates.transfers + c.policy.rates.schools;
/** Disciplina exportadora: subsídio com meta de venda, Estado capaz e porta aberta. 0–1. */
export const discipline = (c: Country) => clip(c.policy.rates.subsidies / 1.5) * clip((c.cest - 0.3) / 0.25) * clip(4 * openness(c));
/** O modelo econômico sai das leis em vigor, como o rótulo do regime: ninguém o escolhe numa lista. `null` antes da Era 4 do mundo. */
export function model(g: Global, c: Country): ModelId | null {
  if (g.front < 4 || !c.pol) return null;
  if (c.econ.plan) return 'plan';
  if (social(c) >= 12 && isDemocracy(c)) return 'welfare';
  if (discipline(c) >= 0.35) return 'asian';
  if (c.policy.rates.customs >= 24) return 'isi';
  return c.econ.theta < 0.15 || c.econ.rent > 12 ? 'agro' : 'market';
}
/** Ganho por ano na produtividade da fábrica (C3): a meta de exportar ensina, e a tarifa alta sem ela acomoda. */
export const modelGain = (c: Country) => {
  const d = discipline(c), sold = 2 * openness(c) * c.econ.theta;
  return 0.012 * d * Math.min(1, 2 * sold) - 0.008 * Math.max(0, c.policy.rates.customs / 100 - 0.25) * (1 - d) * 4;
};

// ── Sociedade ─────────────────────────────────────────────────────

/** Idade média de quem vota (doc 3 §1), pelo comparecimento de cada coorte. */
export const medianVoter = (c: Country) => {
  const w = [0.55, 0.7, 0.82, 0.88].map((k, i) => k * c.soc.ages[i + 1]), at = [20, 35, 55, 73];
  return w.reduce((t, v, i) => t + v * at[i], 0) / w.reduce((a, b) => a + b, 0);
};
/** Parte do povo na internet: da Era 5 do mundo em diante, pela renda. */
export const online = (g: Global, c: Country) => clip(1.3 * (g.front - 5)) * clip(Math.log(c.gdpPerCap / 1500) / Math.log(12));

/** Fecundidade da armadilha (doc 3), e quanto a promessa vazia do populista custa por ano, por até 15 anos (doc 9 A4: −10%). */
const TRAP = 1.65, POPULIST = 0.0065, POP_YEARS = 15;

/** Janeiro, só soberanos, com o mundo na Era 3 ou além. */
export function yearModern(s: GameState, r: Rng) {
  const w = s.world, g = w.global, M = modernity(g);
  if (M <= 0) return;
  for (const c of w.countries) {
    if (!c.pol) continue;
    const S = c.soc, d = c.demo, p = c.pol, e = c.econ;
    // Moradia: a cidade cresce mais rápido do que se constrói (doc 3 §4)
    const grow = Math.max(0, d.urban - S.urb0), come = Math.max(0, S.migRate);
    S.urb0 = d.urban;
    S.housing = clip(S.housing + M * (1.6 * 4 * grow + 2.2 * 4 * come + 0.02 * clip(c.sfc.credit / 100)) - 0.014 * (1 + c.policy.rates.canals / 1.5) - (moneyless(c) ? 0.04 : 0) - 0.025 * S.housing); // sem dinheiro, a casa é um dos bens gratuitos
    S.net = online(g, c);
    S.nativism = clip(S.nativism + 0.2 * (clip(0.12 + 14 * come * (1 + 0.5 * S.net) + 0.3 * Math.max(0, 0.6 - (S.evi[1] + S.evi[3]) / 2) + 0.8 * Math.max(0, c.sfc.u - 0.06)) - S.nativism));
    S.lowTfr = d.tfr < TRAP ? S.lowTfr + 1 : 0;
    // Quem governa prometendo gastar sem conta cresce menos
    p.popYears = ruling(c) === 'populism' ? Math.min(POP_YEARS, p.popYears + 1) : Math.max(0, p.popYears - 0.5);
    if (ruling(c) === 'populism' && p.popYears < POP_YEARS) applyTfp(c, -POPULIST);
    if (g.front >= 4) e.aInd *= 1 + modelGain(c);
  }
  plague(s, r);
}

/** Pandemia: chance por ano, do mundo dos navios a vapor em diante (design: 1918, 1957, 1968, 2020). */
const P_PLAGUE = 0.016;
function plague(s: GameState, r: Rng) {
  const w = s.world;
  if (w.global.front < 3.6 || r.next() >= P_PLAGUE) return;
  const sev = 0.25 + 0.75 * r.next() ** 2;
  logEvent(s, { t: s.tickIndex, c: w.countries.find((c) => c.pol)!.id, kind: 'plague' });
  for (const c of w.countries) if (c.pol && (c.id !== s.playerId || !crisisOf(c))) openCrisis(s, c, 'pandemic', { sev, ready: sickbeds(c) }, r);
}
/** Quanto os hospitais e a água tratada seguram, 0–1. */
export const sickbeds = (c: Country) => clip(c.policy.rates.health / 7) * 0.6 + 0.4 * clip(c.cest);

/** Fornecedor de quem o país depende e que está em guerra: o estrangulamento de uma cadeia (doc 5, arquétipo 9). */
export function chokepoints(w: World, { dep, idx }: Gravity): Map<number, { other: number; dep: number }> {
  const out = new Map<number, { other: number; dep: number }>();
  if (w.global.front < 4.2) return out;
  const fire = w.countries.filter((o) => o.alive && idx[o.id] >= 0 && (o.mil.ws !== null || inCivilWar(o)));
  for (const c of w.countries) {
    if (!c.pol || c.era < 4) continue;
    for (const o of fire) {
      const d = o === c ? 0 : dep[idx[c.id]][idx[o.id]];
      if (d >= 0.07 && d > (out.get(c.id)?.dep ?? 0)) out.set(c.id, { other: o.id, dep: d });
    }
  }
  return out;
}

// ── Policrise ─────────────────────────────────────────────────────

/** Convites e notícias não contam como crise. */
const MILD: CrisisId[] = ['pactOffer', 'blocInvite', 'turnSteel', 'turnOil', 'turnInfo', 'turnGreen', 'successor', 'revolution', 'bonaparte', 'peaceOffer', 'callToArms'];
export const POLY = { window: 24, count: 3 };
/** Crises dos últimos 24 meses. Três fazem uma policrise (doc 5 §4). */
export const recentCrises = (c: Country, t: number) => (c.pol ? c.pol.recent.filter((x) => t - x < POLY.window).length : 0);
/** Da Era 3 em diante, cada crise a mais no meio de uma policrise pesa também em Ψ. */
export function countCrisis(s: GameState, c: Country, id: CrisisId) {
  if (!c.pol || c.era < 3 || MILD.includes(id)) return;
  c.pol.recent = [...c.pol.recent.filter((x) => s.tickIndex - x < POLY.window), s.tickIndex];
  if (c.pol.recent.length >= POLY.count) psiShock(c, 0.03);
}

// ── Legado ────────────────────────────────────────────────────────

export const emptyLegacy = (): Legacy => ({ got: [], slaves: false, demSince: -1, storm: -1, comSince: -1 });
/** Trabalho forçado no país ou nas dependências dele. */
export const holdsSlaves = (w: World, c: Country) => [c, ...coloniesOf(w, c.id)].some((o) => o.forcedLabor > 0.01);
/** Anos que cada marco de duração pede. */
export const LEGACY_YEARS = { hegemony: 20, democracy: 80, storm: 5, communism: 10 };
/** Marcos do país do jogador. Não mexem no mundo nem no sorteio. */
export function yearLegacy(s: GameState) {
  const w = s.world, c = w.countries[s.playerId], L = s.legacy, t = s.tickIndex;
  if (!c?.alive) return;
  const win = (id: (typeof L.got)[number]['id'], ok: boolean) => {
    if (!ok || L.got.some((x) => x.id === id)) return;
    L.got.push({ id, year: s.year });
    logEvent(s, { t, c: c.id, kind: 'legacy', legacy: id });
  };
  const bound = holdsSlaves(w, c), Y = LEGACY_YEARS;
  if (bound) L.slaves = true;
  L.demSince = isDemocracy(c) ? (L.demSince < 0 ? s.year : L.demSince) : -1;
  if (L.storm < 0 && recentCrises(c, t) >= POLY.count) L.storm = s.year;
  if (L.storm >= 0 && inCivilWar(c)) L.storm = -1;
  win('industry', c.era >= 2 && !w.countries.some((o) => o !== c && o.alive && o.era >= 2));
  win('abolition', L.slaves && !bound);
  win('hegemony', w.hegemony.id === c.id && w.hegemony.phase <= 1 && t - w.hegemony.since >= 12 * Y.hegemony);
  win('democracy', L.demSince >= 0 && s.year - L.demSince >= Y.democracy);
  const way = c.econ.way, free = way?.phase === 4 && way.councils && dls(c) >= 1;
  L.comSince = free ? (L.comSince < 0 ? s.year : L.comSince) : -1;
  win('communism', L.comSince >= 0 && s.year - L.comSince >= Y.communism);
  win('storm', L.storm >= 0 && s.year - L.storm >= Y.storm && recentCrises(c, t) < POLY.count);
  if (L.storm >= 0 && s.year - L.storm >= Y.storm) L.storm = -1;
}
/** PIB do país no do mundo, para a tela do legado. */
export const worldShare = (w: World, c: Country) => gdp(c) / w.countries.reduce((t, o) => t + (o.alive ? gdp(o) : 0), 0);
