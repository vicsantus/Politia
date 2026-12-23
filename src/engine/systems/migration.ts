// Migração internacional, diásporas, remessas, fuga de cérebros e refugiados (doc 3 §4, doc 4 §5).
// Equações e design: docs/pesquisa/equacoes/geopolitica-doc4.md.
import { gdp } from '../economy/organic.ts';
import type { Country, GameState } from '../types.ts';
import { sanctionOf } from './diplomacy.ts';
import { peoplesOf, topology } from './geo.ts';
import { inCivilWar, invaded } from './state.ts';
import { trading } from './trade.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Transporte e fronteiras da era do mundo: o vapor torna a travessia barata, e as cotas do século XX a fecham em parte (design). */
const ERA_SCALE = [0.1, 0.35, 0.75, 0.9, 0.6, 0.55, 0.55];
/** Quem migra, por coorte: crianças, 15–24 e 25–44. */
const MOVERS = [0.1, 0.4, 0.5];
/** Mortalidade de fome a partir da qual a população foge. */
const FLIGHT = 0.032;

/** Quanto `to` atrai quem sai de `from`: renda (Ortega e Peri), terra livre, distância, laços e quem já foi. */
function pull(s: GameState, from: Country, to: Country, shared: boolean, dist: number): number {
  const ratio = to.gdpPerCap / from.gdpPerCap, settler = to.colonyType === 'povoamento';
  if (to.econ.closedPorts || ratio <= 1.12) return 0;
  const land = settler ? 3.5 : clip(to.econ.x / Math.max(0.5, to.pop) / 0.2, 0.15, 0.9) * ([0.2, 0.5][to.era] ?? 0.9);
  const ties = 1 + 0.5 * +shared + +(from.metropole === to.id || to.metropole === from.id) + 1.5 * +settler;
  const cut = sanctionOf(s.world, to.id, from.id) || sanctionOf(s.world, from.id, to.id) ? 0.5 : 1;
  return ((to.pop ** 0.72 * land * ratio ** 0.76 * ties) / dist) * (1 + 2 * (s.world.dip.diaspora[`${from.id}>${to.id}`] ?? 0) ** 0.6) * cut;
}

/**
 * Janeiro, depois de yearSociety e antes de recalcular o produto. A população, os alfabetizados e as remessas do mundo se conservam.
 * Devolve os refugiados que cada país recebeu, como fração da população.
 */
export function yearMigration(s: GameState, famines: number[]): number[] {
  const w = s.world, all = w.countries, n = all.length, topo = topology(s.seed, w), peoples = peoplesOf(w), { diaspora } = w.dip;
  const open = all.filter(trading), Y = all.map(gdp), scale = ERA_SCALE[w.global.perezEra];
  const flows: { from: Country; to: Country; n: number; fled: boolean }[] = [], asked = new Float64Array(n);
  const send = (from: Country, total: number, fled: boolean, weight: (to: Country) => number, enough = 0) => {
    const v = open.map((to) => (to === from ? 0 : weight(to))), t = sum(v);
    if (t <= 0) return;
    v.forEach((x, k) => {
      if (!x) return;
      const flow = (total * Math.min(1, enough ? t / enough : 1) * x) / t;
      flows.push({ from, to: open[k], n: flow, fled });
      asked[open[k].id] += flow;
    });
  };
  for (const c of open) {
    // Nenhuma coorte perde mais da metade
    const most = 0.5 * Math.min(...MOVERS.map((m, k) => c.soc.ages[k] / m)), mine = peoples.get(c.id);
    // Corcova de Clemens: quem é muito pobre não paga a passagem, e quem é rico não precisa ir
    const y = c.gdpPerCap / 8000, hump = 0.00015 + (0.0036 * y ** 1.5) / (1 + y ** 2.5);
    const push = 0.0015 * Math.max(0, 0.9 - c.wageRatio) + 0.006 * Math.max(0, c.sfc.u - 0.14);
    if (!c.econ.closedPorts)
      send(c, Math.min(most, c.pop * Math.min(0.012, scale * (hump + push))), false, (to) => pull(s, c, to, [...(mine ?? [])].some((p) => peoples.get(to.id)?.has(p)), topo.dist[c.id][to.id]), 18);
    const famine = famines[c.id] >= FLIGHT ? 0.22 * famines[c.id] : 0, war = (inCivilWar(c) ? 0.006 : 0) + (invaded(w, c.id) ? 0.008 : 0);
    if (famine || war)
      send(c, Math.min(most, c.pop * Math.min(0.015, famine + war)), true, (to) => (to.econ.closedPorts || !topo.adj[c.id].has(to.id) ? 0 : to.pop ** 0.75 * (to.gdpPerCap / c.gdpPerCap) ** 0.4));
  }

  // Cada destino absorve por ano até 2,5% da população nas colônias de povoamento, 1,5% nos industriais e 0,8% nos demais
  const room = all.map((c) => Math.min(1, (c.pop * (c.colonyType === 'povoamento' ? 0.025 : c.era >= 1 ? 0.015 : 0.008)) / asked[c.id]));
  const zero = () => new Float64Array(n), came = zero(), left = zero(), fled = zero(), skilledIn = zero(), skilledOut = zero();
  const readers = all.map(() => [0, 0, 0]);
  for (const f of flows) {
    const { from, to } = f, flow = f.n * room[to.id], key = `${from.id}>${to.id}`;
    left[from.id] += flow;
    came[to.id] += flow;
    if (f.fled) fled[to.id] += flow;
    diaspora[key] = (diaspora[key] ?? 0) + flow;
    MOVERS.forEach((_, k) => (readers[to.id][k] += flow * from.soc.lit[k]));
    if (from.demo.literacy > 0.15 && to.gdpPerCap > 1.25 * from.gdpPerCap) {
      const skilled = flow * Math.min(0.75, 2.2 * from.demo.literacy);
      skilledOut[from.id] += skilled;
      skilledIn[to.id] += skilled;
    }
  }

  const alive = all.filter((c) => c.alive), refugees = all.map((c) => (c.alive ? fled[c.id] / c.pop : 0));
  for (const c of alive) {
    const id = c.id, before = c.pop, S = c.soc;
    S.migRate = (came[id] - left[id]) / before;
    if (came[id] || left[id]) {
      MOVERS.forEach((m, k) => {
        const stay = S.ages[k] - m * left[id];
        S.ages[k] = stay + m * came[id];
        if (k) S.lit[k] = (stay * S.lit[k] + m * readers[id][k]) / S.ages[k]; // a primeira coorte é a escola do país, não a dos pais
      });
      c.pop = sum(S.ages);
      const g = c.pop / before;
      for (const p of w.provinces) if (p.owner === id) p.pop *= g;
      if (c.colonyType === 'povoamento' && g > 1) c.econ.x *= 1 + 0.7 * (g - 1); // quem chega abre terra nova
      c.demo.literacy = sum(S.ages.slice(1).map((p, k) => p * S.lit[k + 1])) / (c.pop - S.ages[0]);
    }
    // Fuga de cérebros (Beine, Docquier e Rapoport): pesa o dobro em país pequeno
    const readersHere = before * c.demo.literacy, net = (skilledOut[id] - skilledIn[id]) / Math.max(0.01, readersHere);
    S.brainDrain = 0.8 * S.brainDrain + 0.2 * clip(net * 15 * (before < 5 ? 2 : 1));
    if (S.brainDrain > 0.2) c.uknow = Math.max(0.02, c.uknow - 0.004 * (S.brainDrain - 0.2));
    else if (net < 0) c.uknow = Math.min(1, c.uknow + 0.002 * Math.min(1, -10 * net));
  }

  // Remessas: a diáspora se assimila 2% ao ano, e o que um país recebe sai de outro
  const sent = zero(), usd = zero(), wires: [from: number, to: number, usd: number][] = [];
  for (const [key, stock] of Object.entries(diaspora)) {
    if (stock * 0.98 < 0.01) {
      delete diaspora[key];
      continue;
    }
    diaspora[key] = +(stock * 0.98).toFixed(4);
    const [from, to] = key.split('>').map(Number);
    const wire = Math.min(diaspora[key] * 0.04 * all[to].gdpPerCap * (1 - 0.35 * all[from].demo.literacy), 0.08 * Y[from]);
    wires.push([from, to, wire]);
    sent[to] += wire;
  }
  for (const [from, to, wire] of wires) {
    const paid = wire * Math.min(1, (0.02 * Y[to]) / sent[to]); // até 2% do PIB de quem hospeda
    usd[from] += paid;
    usd[to] -= paid;
  }
  for (const c of alive) c.sfc.remit = (100 * usd[c.id]) / Y[c.id];
  return refugees;
}
