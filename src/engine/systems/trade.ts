// Comércio bilateral por gravidade estrutural (doc 4 image4, Head e Mayer 2014). Derivado do estado: nada vai para o save.
// Equações e design: docs/pesquisa/equacoes/geopolitica-doc4.md.
import { gdp, openness } from '../economy/organic.ts';
import type { Country, GameState } from '../types.ts';
import { ABOLITION, slavesOf } from '../unlock.ts';
import { peoplesOf, topology, transitPenalty } from './geo.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Quem entra no comércio mundial: soberanos e colônias. As fronteiras vivem de escambo. */
export const trading = (c: Country) => c.alive && c.archetype !== 'fronteira';
/** Alcance da propaganda externa, 0–1. */
export const propaganda = (c: Country) => c.policy.rates.propaganda / 0.6;

/** Marinha, 0–1 (doc 9 A5): litoral, comércio, companhias e vapor. Projeta tropa e bloqueia portos. */
export const naval = (c: Country, coastal: boolean) => (coastal ? clip(0.25 + 0.45 * c.econ.open + 0.3 * c.econ.merc + (c.era >= 2 ? 0.2 : 0)) : 0);
/** Marinha que fecha as rotas do inimigo mais fraco no mar, e o atrito disso; e o do comércio entre inimigos (design). */
const BLOCKADE_AT = 0.65, BLOCKADE = 0.6, ENEMY = 4;

/** O que o COMECON soma ao comércio entre dois membros, em log (design). */
const COMECON = 0.45;

/** Fluxos do ano. As linhas e colunas seguem `ids`; `idx` leva do id do país à linha (−1 = não comercia). */
export interface Gravity {
  ids: number[];
  idx: Int16Array;
  X: Float64Array[]; // exportações de i para j, milhões de US$
  dep: Float64Array[]; // comércio com j, nos dois sentidos, como fração do PIB de i
  hhi: Float64Array; // concentração dos parceiros
  access: Float64Array; // comércio possível com a política de hoje ante o de um mundo sem atritos nem pactos
  sanctionLoss: Float64Array; // parte da perda que vem de sanção e de saída ao mar bloqueada
}

/** O que a diplomacia e o comércio leem do estado. */
export type DipCtx = Pick<GameState, 'seed' | 'tickIndex' | 'world'>;

export function gravity(s: DipCtx): Gravity {
  const w = s.world, { sanctions, rivals, pacts } = w.dip, heg = w.hegemony, topo = topology(s.seed, w), peoples = peoplesOf(w);
  const T = w.countries.filter(trading), m = T.length;
  const idx = new Int16Array(w.countries.length).fill(-1);
  T.forEach((c, i) => (idx[c.id] = i));
  const Y = T.map(gdp), volume = T.map((c, i) => 0.5 * openness(c) * Y[i]);
  const transit = T.map((c) => transitPenalty(w, topo, c.id, false)), blocked = T.map((c, i) => transitPenalty(w, topo, c.id, true) - transit[i]);
  const tariff = T.map((c) => 0.025 * Math.max(0, c.policy.rates.customs - c.policy.target.customs)), soft = T.map((c) => 0.08 * propaganda(c));
  const people = T.map((c) => [...(peoples.get(c.id) ?? [])]), bloc = T.map((c) => !!c.econ.way?.comecon);

  // Tabelas densas por i·m + j: o laço de pares roda todo trimestre
  const sanctioned = new Float64Array(m * m), senders = new Uint8Array(m), rival = new Uint8Array(m * m), ally = new Uint8Array(m * m), fta = new Float64Array(m * m);
  for (const { from, to } of sanctions) {
    const a = idx[from], b = idx[to];
    senders[b]++;
    // A sanção do hegêmona perde força quanto mais ele a usa (doc 6)
    sanctioned[a * m + b] = sanctioned[b * m + a] = Math.max(sanctioned[a * m + b], from === heg.id ? 1 - 0.35 * heg.weaponized : 1);
  }
  for (const [u, v] of rivals) rival[idx[u] * m + idx[v]] = rival[idx[v] * m + idx[u]] = 1;
  for (const p of pacts) {
    const a = idx[p.a], b = idx[p.b];
    if (p.kind === 'ally') ally[a * m + b] = ally[b * m + a] = 1;
    else fta[a * m + b] = fta[b * m + a] = 0.36 + 0.34 * clip((s.tickIndex - p.since) / 96); // +43% no 1º ano e +100% em 8 anos (Baier e Bergstrand)
  }

  const enemy = new Float64Array(m * m), blockade = new Float64Array(m), fleet = T.map((c) => naval(c, topo.coastal[c.id]));
  for (const { attackers, defenders } of w.war.active)
    for (const x of attackers) for (const y of defenders) {
      const a = idx[x], b = idx[y];
      enemy[a * m + b] = enemy[b * m + a] = ENEMY;
      if (fleet[a] > BLOCKADE_AT && fleet[a] > fleet[b]) blockade[b] = BLOCKADE;
      if (fleet[b] > BLOCKADE_AT && fleet[b] > fleet[a]) blockade[a] = BLOCKADE;
    }

  // Hegêmona: rotas que ele mantém abertas, e mercados que abriu à força. Escravidão: com a pressão alta, quem já aboliu fecha o comércio a quem a mantém
  const lead = idx[heg.id] ?? -1, routes = lead >= 0 ? 0.1 * (heg.triad[heg.id]?.[1] ?? 0) : 0, forced = new Set(heg.unequal.map((id) => idx[id]));
  const press = w.global.abolitionPressure >= ABOLITION ? 0.25 * w.global.abolitionPressure : 0;
  const slaver = T.map((c) => press > 0 && slavesOf(w, c).some((o) => o.forcedLabor > 0.05 && !o.freeing)), clean = T.map((c, i) => press > 0 && !!c.pol && !slaver[i] && (c.axes.lib >= 0.35 || i === lead));

  const raw = new Float64Array(m * m), access = new Float64Array(m).fill(1), sanctionLoss = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    const a = T[i], near = topo.adj[a.id], far = topo.dist[a.id];
    let free = 0, real = 0, cut = 0;
    for (let j = 0; j < m; j++) {
      if (i === j) continue;
      const b = T[j], k = i * m + j, colony = a.metropole === b.id || b.metropole === a.id;
      let base = -1.1 * Math.log(far[b.id]) - transit[i] - transit[j];
      if (near.has(b.id)) base += 0.52;
      if (people[i].some((p) => people[j].includes(p))) base += 0.33;
      if (colony) base += 0.84 + 0.25 * (a.metropole === b.id ? b : a).econ.merc;
      if (colony || (a.currency === 'GOLD' && b.currency === 'GOLD')) base += 0.45;
      const unequal = (i === lead && forced.has(j)) || (j === lead && forced.has(i));
      const sanction = sanctioned[k] * (senders[i] >= 3 || senders[j] >= 3 ? 2.2 : 1.5), block = blocked[i] + blocked[j] + sanction + enemy[k] + (near.has(b.id) ? 0 : blockade[i] + blockade[j]) + ((clean[i] && slaver[j]) || (clean[j] && slaver[i]) ? press : 0);
      // Só a tarifa de quem importa: a própria já custa em contrabando (state.ts)
      const ease = fta[k] + 0.05 * ally[k] + (sanction || rival[k] ? 0 : soft[i]) - (unequal && i === lead ? 0 : tariff[j]) - 0.06 * rival[k] + (i === lead ? routes : 0) + (unequal ? 0.35 : 0) + (bloc[i] && bloc[j] ? COMECON : 0);
      const e = Math.exp(base);
      raw[k] = Math.exp(base + ease - block);
      free += e * volume[j];
      real += raw[k] * volume[j];
      cut += (block ? Math.exp(base - block) : e) * volume[j];
    }
    if (free <= 0) continue;
    access[i] = clip((real / free) ** 0.45, 0.35, 1.08);
    sanctionLoss[i] = clip(1 - (cut / free) ** 0.55);
  }

  // Resistência multilateral por RAS (Sinkhorn): quem perde um parceiro vende mais aos outros
  const goal = volume.map((v, i) => v * access[i]), A = new Float64Array(m).fill(1), B = new Float64Array(m).fill(1);
  for (let it = 0; it < 6; it++) {
    for (let i = 0; i < m; i++) {
      let t = 0;
      for (let j = 0; j < m; j++) t += raw[i * m + j] * B[j];
      A[i] = t > 0 ? goal[i] / t : 0;
    }
    for (let j = 0; j < m; j++) {
      let t = 0;
      for (let i = 0; i < m; i++) t += raw[i * m + j] * A[i];
      B[j] = t > 0 ? goal[j] / t : 0;
    }
  }
  // Laços simples: com Float64Array.from e uma função por célula, estas duas tabelas eram 6% do tick
  const table = (cell: (i: number, row: Float64Array) => void) => T.map((_, i) => { const row = new Float64Array(m); cell(i, row); return row; });
  const X = table((i, row) => { for (let j = 0; j < m; j++) row[j] = raw[i * m + j] * A[i] * B[j]; });
  const pair = (i: number, j: number) => X[i][j] + X[j][i];
  const dep = table((i, row) => { for (let j = 0; j < m; j++) row[j] = pair(i, j) / Y[i]; });
  const hhi = Float64Array.from({ length: m }, (_, i) => {
    let t = 0, sq = 0;
    for (let j = 0; j < m; j++) (t += pair(i, j)), (sq += pair(i, j) ** 2);
    return t > 0 ? sq / (t * t) : 0;
  });
  return { ids: T.map((c) => c.id), idx, X, dep, hhi, access, sanctionLoss };
}
