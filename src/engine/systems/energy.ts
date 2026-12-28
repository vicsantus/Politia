// O ano do petróleo (doc 4, recursos; doc 5, arquétipos 7 e 8): preço, renda, maldição, Doença Holandesa, fundo soberano e cortes de oferta.
// Nada disto existe antes da Era 4 do mundo. Equações e design: docs/pesquisa/equacoes/moderna-6d.md.
import { CALM, CARTEL, demand, thirst } from '../economy/oil.ts';
import { applyTfp, gdp } from '../economy/organic.ts';
import { moneyless } from '../economy/planned.ts';
import { logEvent } from '../events.ts';
import type { Rng } from '../rng.ts';
import type { Country, GameState, World } from '../types.ts';
import { crisisOf, openCrisis } from './crises.ts';
import { addHostility } from './diplomacy.ts';
import { weaponize } from './hegemony.ts';
import { inAnyWar } from './state.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Renda mundial do petróleo com preço normal, em fração do PIB do mundo, e o teto do que um país só tira, em % do PIB, com preço normal e em qualquer choque (doc 4: mediana 1,6%, poucos acima de 25%). */
const WORLD_RENT = 0.012, VOLUME = 26, RENT_MAX = 60;
/** Parte da renda que fica com o Estado, quanto dela o fundo guarda, e o saque por ano (doc 4: ~3%). */
const STATE = 0.45, SAVED = 0.7, DRAW = 0.03, SPEND_DOWN = 0.12;
/** O fundo e a regra fiscal protegem o resto da economia (design). */
const shelter = (c: Country) => (c.econ.saving ? 0.4 : 1);

/** Preço acima do qual já há um choque em curso, a alta de um corte (doc 5: o preço dobra), e as chances por ano (design). */
const JUMP = 1, P_CUT = { base: 0.012, war: 0.3, cartel: 0.05 };

/** Renda, fundo e receita do petróleo no ano, com o preço de hoje. Devolve quanto cada país tem de jazida, e o mundo. */
export function pumpOil(w: World): { supply: Map<number, number>; all: number } {
  const g = w.global, burn = demand(g), supply = new Map<number, number>();
  let all = 0;
  for (const p of w.provinces) if (p.oil > 0) supply.set(p.owner, (supply.get(p.owner) ?? 0) + p.oil), (all += p.oil);
  const world = w.countries.reduce((t, c) => t + (c.alive ? gdp(c) : 0), 0);
  for (const c of w.countries) {
    if (!c.alive) continue;
    const e = c.econ, share = (supply.get(c.id) ?? 0) / Math.max(1e-9, all);
    // Um país pequeno não tem braços nem portos para tirar tudo: o teto é do volume, e o preço vale por cima dele
    e.rent = Math.min(RENT_MAX, g.oil * VOLUME * (1 - Math.exp(-(100 * WORLD_RENT * burn * share * world) / gdp(c) / VOLUME)));
    const take = c.pol ? STATE * e.rent : 0;
    e.fund = Math.max(0, e.fund + (e.saving ? SAVED * take : -SPEND_DOWN * e.fund));
    c.fiscal.oilRev = take * (e.saving ? 1 - SAVED : 1) + (e.saving ? DRAW : SPEND_DOWN) * e.fund;
  }
  return { supply, all };
}

/** Janeiro, antes do ano fiscal: preço, renda, maldição, Doença Holandesa e fundo. */
export function yearOil(s: GameState, r: Rng) {
  const w = s.world, g = w.global;
  if (demand(g) <= 0) return;
  g.oil += 0.3 * (1 - g.oil);
  const before = w.countries.map((c) => c.econ.rent), { supply, all } = pumpOil(w);
  for (const c of w.countries) {
    if (!c.alive) continue;
    const e = c.econ, was = before[c.id];
    if (e.rent < 1) continue;
    // Doc 4: ∂g/∂R = −14,34 + 15,40 IQ, em p.p. ao ano por unidade de R. A exportação é parte da renda
    applyTfp(c, ((shelter(c) * 0.5 * e.rent) / 100) * ((-14.34 + 15.4 * c.fiscal.iq) / 100));
    e.aInd *= 1 - 0.012 * shelter(c) * clip((e.rent - 6) / 20); // Doença Holandesa: o dólar fácil encarece a fábrica
    if (c.pol && e.rent > was + 1 && !e.saving) c.mon.reer = Math.min(2, c.mon.reer + 0.05);
  }
  if (g.oil > CALM || g.front < 4.2) return;
  // Corte de oferta: guerra na região produtora, ou um cartel de quem tem o que o mundo quer
  const fire = [...supply].reduce((t, [id, v]) => t + (inAnyWar(w.countries[id]) ? v / all : 0), 0);
  const cartel = w.countries.find((c) => c.pol && c.id !== s.playerId && (supply.get(c.id) ?? 0) / all >= CARTEL && c.econ.rent > 5);
  const u = r.next(), pWar = P_CUT.base + P_CUT.war * fire;
  if (u < pWar + (cartel ? P_CUT.cartel : 0)) cutSupply(s, u >= pWar ? cartel : undefined, r);
}

/** O preço dobra. Quem importa sente na inflação e no produto, e o governo escolhe o que fazer. */
export function cutSupply(s: GameState, by: Country | undefined, r: Rng) {
  const w = s.world, g = w.global;
  g.oil += JUMP * (0.8 + 0.5 * r.next());
  const top = w.countries.filter((c) => c.alive).reduce((a, b) => (b.econ.rent > a.econ.rent ? b : a));
  logEvent(s, { t: s.tickIndex, c: (by ?? top).id, kind: 'oil', ok: !!by });
  if (by) weaponize(w, by.id, 0.1);
  for (const c of w.countries) {
    if (!c.pol) continue;
    const dry = thirst(c);
    if (by && by !== c && dry > 0.3) addHostility(w, c.id, by.id, 0.25);
    if (dry < 0.35) continue;
    if (!moneyless(c)) c.mon.pi += 0.05 * dry * (c.currency === 'MET' || c.currency === 'BIM' ? 0 : 1);
    c.sfc.norm += 2 * dry; // a conta do combustível tira demanda do resto
    if (c.id !== s.playerId || !crisisOf(c)) openCrisis(s, c, 'energyShock', { price: g.oil, dep: 100 * dry }, r);
  }
}
