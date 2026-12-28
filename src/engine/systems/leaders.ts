// Líderes como personagens (doc 9 A6) e sucessão dinástica (B3). Design: docs/pesquisa/equacoes/lideres-a6.md.
import { logEvent } from '../events.ts';
import { makeName } from '../gen/names.ts';
import { normal, range, type Rng } from '../rng.ts';
import type { Archetype, Country, EventKind, GameState, Leader } from '../types.ts';
import { isDemocracy, votes } from '../unlock.ts';
import { onMetropoleShock } from './colonies.ts';
import { openCrisis } from './crises.ts';
import { contested, pLose, pollDay } from './elections.ts';
import { warsOf } from './war.ts';
import { FA_CRIT, shock } from './groups.ts';
import { pickIdeology, pulseRevolution, type Rise } from './ideology.ts';
import { psiShock } from './psi.ts';
import { igniteWave, localRng, syncRegime } from './regime.ts';
import { skillMods } from './skills.ts';
import { affPol } from './society.ts';
import { inAnyWar, inCivilWar, inWar, startCivilWar } from './state.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Linhas da Tabela A6.1 (taxas anuais de saída). A morte natural vem do Gompertz, não da tabela. */
export type Row = 'primo' | 'eletiva' | 'republica' | 'personal' | 'demParl' | 'demPres' | 'partido' | 'junta';
export const A61: Record<Row, { reg: number; coup: number; rev: number; ass: number; ext: number }> = {
  primo: { reg: 0.005, coup: 0.008, rev: 0.002, ass: 0.002, ext: 0.003 },
  eletiva: { reg: 0.005, coup: 0.038, rev: 0.004, ass: 0.006, ext: 0.008 },
  republica: { reg: 0.14, coup: 0.02, rev: 0.006, ass: 0.003, ext: 0.003 },
  personal: { reg: 0.01, coup: 0.032, rev: 0.016, ass: 0.011, ext: 0.006 },
  demParl: { reg: 0.22, coup: 0.002, rev: 0.001, ass: 0.001, ext: 0.001 },
  demPres: { reg: 0.175, coup: 0.008, rev: 0.002, ass: 0.002, ext: 0.001 },
  partido: { reg: 0.055, coup: 0.018, rev: 0.004, ass: 0.002, ext: 0.002 },
  junta: { reg: 0, coup: 0.11, rev: 0.015, ass: 0.004, ext: 0.004 }, // a saída regular é a crise `juntaExit`
};
const ROW: Record<string, Row> = {
  'Monarquia Eletiva': 'eletiva',
  'República Oligárquica': 'republica',
  'República Censitária': 'republica',
  'República Revolucionária': 'republica',
  'Monarquia Constitucional': 'demParl',
  'Democracia Parlamentar': 'demParl',
  'República Presidencial': 'demPres',
  'Império Bonapartista': 'personal',
  'Ditadura Personalista': 'personal',
  'Autocracia Eleitoral': 'personal',
  'Estado de Partido Único': 'partido',
  Teocracia: 'partido',
  'Ditadura Militar': 'junta',
};
export const rowOf = (regime: string): Row => ROW[regime] ?? 'primo';

/** Sucesso empírico das tentativas de golpe (A6). A tabela dá saídas, não tentativas: tentativas = taxa ÷ COUP_OK. */
const COUP_OK = 0.47;
/** PIB/cap (PPC 2021) a partir do qual golpe contra a democracia rareia: 6.055 e 4.000 dólares de 1985 (Przeworski) × 2,37. */
const RICH_DEM = 14300, SAFE_DEM = 9500;

/** Mortalidade natural mensal (image152). Os parâmetros vão dos de 1771 (image159) aos modernos conforme a expectativa de vida sobe de 32 a 70 anos. */
export function hNat(age: number, health: number, e0 = 32): number {
  const u = clip((e0 - 32) / 38), alpha = 0.0035 + u * (0.0009 - 0.0035), beta = 0.065 + u * (0.078 - 0.065);
  return (alpha / 12) * Math.exp(beta * (age - 20)) * (1.5 - 0.5 * health);
}
const monthly = (p: number) => 1 - (1 - Math.min(0.95, p)) ** (1 / 12);

/** Sucessão dinástica. Na Monarquia Constitucional quem governa é o primeiro-ministro, que não herda o cargo. */
export const hereditary = (c: Country) => c.axes.her > 0.5 && !isDemocracy(c);
/** Regra de sucessão monárquica: Her > 0,5 ou Monarquia Eletiva (o doc exclui a eletiva por engano; ver regime-b3.md). */
const monarchy = (c: Country) => hereditary(c) || c.regime === 'Monarquia Eletiva';

/** P(CriseSuc), image204. */
export const pCriseSuc = (heir: 0 | 1 | 2, elective: boolean, olig: number, tDyn = 0.5) =>
  clip(0.04 + (heir === 0 ? 0.45 : 0) + (elective ? 0.22 : 0) + (heir === 1 ? 0.18 : 0) + 0.15 * Math.max(0, olig - 0.5) + 0.15 * Math.max(0, 0.5 - tDyn));
/** Chance de a sucessão de hoje ser disputada; um sucessor preparado corta a um quarto. */
const pDispute = (c: Country) =>
  (c.pol!.groomed ? 0.25 : 1) * pCriseSuc(c.pol!.leader.heir, c.regime === 'Monarquia Eletiva', c.axes.olig, c.pol!.leader.tDyn);

/** Onde a formação ocidental é a de casa. */
const WEST: Archetype[] = ['maritimo', 'cidade', 'superCapital', 'ocidental'];
/** Traços A6 que a 4b lê. Também usado na migração v9→v10. */
export function traits(r: Rng, c: Country, fromCoup: boolean): Pick<Leader, 'tMil' | 'tWest' | 'tChar' | 'tPers' | 'tDyn' | 'gain'> {
  return {
    tMil: fromCoup ? range(r, 0.65, 1) : clip(0.6 * c.axes.mil + range(r, 0, 0.4)),
    tWest: clip((WEST.includes(c.archetype) ? 0.35 : 0.12) + 0.35 * c.demo.literacy + 0.25 * normal(r)),
    tChar: clip(0.45 * normal(r), -1, 1),
    tPers: clip(0.45 * c.axes.pers + 0.22 + 0.32 * affPol(c) + 0.25 * normal(r)),
    tDyn: hereditary(c) ? (fromCoup ? range(r, 0.2, 0.5) : range(r, 0.65, 1)) : c.regime === 'Monarquia Eletiva' ? range(r, 0.35, 0.65) : 0.5,
    gain: 0,
  };
}

/** Cria o governante e encerra o anterior: a personalização dele sai junto, e o sucessor que ele preparou já foi usado ou perdeu a vez. */
export function newLeader(r: Rng, age: number, c: Country, t: number, rise: Rise = 'normal'): Leader {
  const p = c.pol!;
  if (p.leader) c.axes.pers = clip(c.axes.pers - p.leader.gain); // ainda não há líder quando o gerador cria o mundo
  p.groomed = false;
  const heir = age < 25 ? (r.next() < 0.6 ? 1 : 0) : ((u) => (u < 0.65 ? 2 : u < 0.9 ? 1 : 0))(r.next());
  return {
    name: makeName(r),
    age,
    health: range(r, 0.6, 1),
    heir,
    tEdu: clip((hereditary(c) ? -0.1 : 0) + 0.45 * normal(r), -1, 1),
    since: t,
    ...traits(r, c, rise === 'coup'),
    ideology: pickIdeology(r, c, rise),
  };
}

/** Troca de governante dentro de uma opção de crise. O rótulo muda antes: o novo governante já nasce no regime novo. */
export function swapLeader(s: GameState, c: Country, r = localRng(s, c), rise: Rise = 'normal') {
  syncRegime(s, c);
  const p = c.pol!, old = p.leader;
  p.leader = newLeader(r, range(r, 35, 60), c, s.tickIndex, rise);
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'rotation', leader: p.leader.name, old: old.name, reign: s.tickIndex - old.since });
}

/** Concentração de poder que depende deste governante (golpe frustrado, purga, deriva). */
export function personalize(c: Country, d: number) {
  const up = Math.min(d, 1 - c.axes.pers);
  c.axes.pers += up;
  c.pol!.leader.gain += up;
}

/** Populista (A6): personalista, carismático e num país polarizado onde se vota. Fica mais no cargo e corre mais risco. */
export function isPopulist(c: Country): boolean {
  const L = c.pol!.leader;
  return L.tPers > 0.65 && L.tChar > 0.45 && affPol(c) > 0.42 && (isDemocracy(c) || c.regime === 'Autocracia Eleitoral');
}

type Exit = 'death' | 'abdication' | 'coup' | 'revolt' | 'assassination' | 'externalRemoval';
/**
 * Nos 3 anos depois de uma derrota (Chiozza e Goemans; Debs e Goemans): o autocrata cai 4 vezes mais por golpe ou revolta (doc: 3,5 a 5), e o
 * eleito só perde mais eleições.
 */
const LOST_WAR = 4, LOST_VOTE = 1.5;

/** Quanto um exército satisfeito (0,90) reduz o golpe, e o que sobra do risco nos meses depois de um que falhou, com os conspiradores presos (design). */
const LOYAL = 0.35, PURGED = 0.4, PURGE_MONTHS = 36;

/** Taxas mensais de saída (riscos concorrentes, image138) com os multiplicadores de design. */
export function hazards(c: Country, t: number): Record<Exit, number> {
  const p = c.pol!, L = p.leader, a = c.axes, id = rowOf(c.regime), row = A61[id];
  const fa = p.groups.FA.loy, mon = monarchy(c), pop = isPopulist(c), since = p.lastCoup < 0 ? -1 : t - p.lastCoup;
  const lost = c.mil.defeatUntil >= 0, beaten = lost && !isDemocracy(c) ? LOST_WAR : 1;
  const base = id === 'demPres' && c.gdpPerCap > RICH_DEM ? 0.002 : row.coup;
  const coup =
    (base / COUP_OK) *
    (isDemocracy(c) ? 1 : 1 - 0.6 * clip((a.pers - 0.25) / 0.75)) * // quem concentrou o poder já tirou os rivais (Chin)
    (mon && L.tDyn < 0.5 ? 1 + 0.8 * (0.5 - L.tDyn) : 1) *
    (pop ? 1.8 : 1) *
    (hereditary(c) && L.heir === 1 ? 5 : 1) *
    (t < p.vacuumUntil ? 3 : 1) *
    (inAnyWar(c) ? 1.5 : 1) *
    beaten *
    (fa < FA_CRIT ? 1 + (4 * (FA_CRIT - fa)) / FA_CRIT : 1 - LOYAL * clip((fa - FA_CRIT) / FA_CRIT)) *
    Math.max(0.25, 1 + skillMods(c).coup);
  // Armadilha do golpe: um golpe chama outro por 5 anos. A junta já tem a sua taxa na tabela
  const trap = id !== 'junta' && (!hereditary(c) || a.mil >= 0.55) && since >= 12 && since < 60 ? 0.06 : 0;
  const reg = (c.regime === 'Autocracia Eleitoral' ? 0.06 : row.reg) * (mon ? 1 : Math.max(0.3, 1 - 0.35 * L.tChar)) * (pop ? 0.45 : 1) *
    (isDemocracy(c) ? clip(1.42 - 1.2 * a.pers, 0.45) : 1); // quem concentra o poder acima de 0,35 demora mais a sair pelo voto
  return {
    death: hNat(L.age, L.health, c.demo.e0),
    abdication: monthly(reg * (lost && isDemocracy(c) ? LOST_VOTE : 1)),
    coup: monthly(Math.min(0.3, (coup + trap) * ((p.cooldown.militaryCoup ?? -1) > t ? PURGED : 1))),
    revolt: monthly(row.rev * beaten * (pop ? 1.5 : 1) * (1 + (4 * Math.max(0, p.psi.v - 0.5)) / 0.5)),
    assassination: monthly(row.ass * (0.5 + 2.2 * a.pers ** 2) * (pop ? 1.3 : 1)),
    externalRemoval: inWar(c) ? monthly(row.ext * (c.mil.ws! < -25 ? 2.5 : 1)) : 0,
  };
}

/** Quem assume após morte, abdicação ou assassinato. Devolve se abriu vácuo sucessório. */
export function succession(c: Country, u: number, r: Rng, t: number): boolean {
  const p = c.pol!, L = p.leader, groomed = p.groomed;
  let vacuum = false;
  let age = range(r, 30, 55);
  if (monarchy(c)) {
    vacuum = u < pDispute(c);
    if (L.heir === 2) age = Math.max(12, L.age - range(r, 20, 35));
    else if (L.heir === 1) age = Math.max(18, L.age + range(r, -8, 5));
  } else vacuum = !groomed && !isDemocracy(c) && c.axes.pers > 0.65 && L.heir === 0; // A6: morte de ditador personalista sem herdeiro
  p.leader = newLeader(r, age, c, t);
  if (groomed) shock(c, { BUR: 0.1, FA: 0.1 });
  if (vacuum) p.vacuumUntil = t + 12;
  return vacuum;
}

/** Chance de um golpe tentado dar certo (A6): exército politizado e desleal ajuda; general no poder e democracia rica atrapalham. */
export const pCoup = (c: Country) =>
  clip(0.5 + 0.25 * (c.axes.mil - 0.4) + 0.25 * Math.max(0, FA_CRIT - c.pol!.groups.FA.loy) - 0.15 * c.pol!.leader.tMil - (isDemocracy(c) && c.gdpPerCap > SAFE_DEM ? 0.25 : 0), 0.15, 0.85);

/** O golpe falhou: o governante sai mais forte, e as instituições, mais fracas. */
function coupFailed(s: GameState, c: Country, r: Rng) {
  const t = s.tickIndex;
  personalize(c, 0.1);
  c.pol!.cooldown.militaryCoup = t + PURGE_MONTHS;
  shock(c, { FA: 0.05, BUR: -0.05 });
  c.soc.trustGen = Math.max(0.05, c.soc.trustGen - 0.04);
  if (c.axes.mil > 0.5 && c.pol!.groups.FA.loy < 0.3 && !inCivilWar(c) && r.next() < 0.25) startCivilWar(c, t, 24);
  logEvent(s, { t, c: c.id, kind: 'coupFailed', leader: c.pol!.leader.name });
  if (c.id === s.playerId) openCrisis(s, c, 'militaryCoup', { failed: 1, war: +inCivilWar(c) }, r);
}

/** O golpe deu certo. Numa dinastia muda só o governante; fora dela, com exército politizado ou voto, os generais governam. Devolve se há junta. */
function seizePower(s: GameState, c: Country, r: Rng): boolean {
  const p = c.pol!, a = c.axes, t = s.tickIndex;
  const junta = !hereditary(c) && (isDemocracy(c) || a.mil >= 0.55 || c.regime === 'Autocracia Eleitoral');
  p.lastCoup = t;
  if (junta) {
    a.mil = Math.max(a.mil, 0.85);
    a.pol = Math.min(a.pol, 0.12);
    a.lib = Math.min(a.lib, 0.18);
    a.leg = 0;
    p.leader.gain = 0;
    a.pers = Math.min(a.pers, 0.35);
    a.her = 0;
    c.policy.rates.censorship = Math.max(c.policy.rates.censorship, 70);
    p.revSince = -1; // a junta também acaba com a república revolucionária
  }
  p.leader = newLeader(r, range(r, 35, 60), c, t, 'coup');
  if (junta) syncRegime(s, c); // grava `juntaSince`; um contragolpe dentro da junta mantém a data
  shock(c, { FA: 0.15 });
  onMetropoleShock(s, c);
  return junta;
}

/** Uma revolta leninista instaura o partido único (A4). */
function oneParty(s: GameState, c: Country) {
  const a = c.axes;
  a.part = Math.max(a.part, 0.85);
  a.her = 0;
  a.pol = Math.min(a.pol, 0.15);
  a.lib = Math.min(a.lib, 0.2);
  a.cler = Math.min(a.cler, 0.15);
  a.mil = Math.min(a.mil, 0.8); // acima disso, o rótulo seria o de uma junta
  c.privest = 0;
  c.econ.serfdom = false;
  c.pol!.revSince = -1;
  syncRegime(s, c);
}

/** Outro Estado derruba o governante e põe alguém da sua corrente, se ela já existir no país (A6.1, remoção externa). Uma colônia em revolta não alcança a capital da metrópole. */
export function removeExternalLeader(s: GameState, c: Country, by: Country, r: Rng) {
  if (!by.pol) return;
  const p = c.pol!, a = c.axes, old = p.leader, creed = by.pol.leader.ideology;
  p.leader = newLeader(r, range(r, 35, 60), c, s.tickIndex);
  if (p.ideo.share[creed] >= 0.05) {
    p.leader.ideology = creed;
    p.ideo.banned = p.ideo.banned.filter((m) => m !== creed);
    if (!p.ideo.active.includes(creed)) p.ideo.active = [...p.ideo.active, creed];
  }
  if (isDemocracy(by)) (a.lib = clip(a.lib + 0.08)), (a.pers = clip(a.pers - 0.15));
  syncRegime(s, c);
  onMetropoleShock(s, c);
  logEvent(s, { t: s.tickIndex, c: c.id, other: by.id, kind: 'externalRemoval', leader: p.leader.name, old: old.name, reign: s.tickIndex - old.since });
}

/** Mensal: envelhece, sorteia a saída e resolve a sucessão. */
export function monthLeader(s: GameState, c: Country, r: Rng) {
  const p = c.pol!, t = s.tickIndex;
  p.leader.age += 1 / 12;
  const h = hazards(c, t);
  let exit: Exit = 'abdication';
  // Onde há voto, a saída regular é no dia da eleição, e não um sorteio por mês
  const reg = votes(c) ? 12 * h.abdication : 0, polled = pollDay(c, t);
  if (votes(c)) h.abdication = 0;
  if (polled && r.next() < pLose(c, reg)) {
    if (contested(s, c, r)) return;
  } else {
    if (polled) logEvent(s, { t, c: c.id, kind: 'election', leader: p.leader.name }, c.id === s.playerId);
    const total = h.death + h.abdication + h.coup + h.revolt + h.assassination + h.externalRemoval;
    if (r.next() >= total) return;
    let u = r.next() * total;
    for (const k of ['externalRemoval', 'death', 'abdication', 'coup', 'revolt', 'assassination'] as Exit[]) {
      exit = k;
      if ((u -= h[k]) < 0) break;
    }
  }
  if (exit === 'externalRemoval') {
    const war = warsOf(s.world, c.id)[0];
    return removeExternalLeader(s, c, s.world.countries[(war.attackers.includes(c.id) ? war.defenders : war.attackers)[0]], r);
  }
  const old = p.leader, autocracy = !isDemocracy(c), mon = monarchy(c), dispute = mon ? pDispute(c) : 1;
  let vacuum = false, kind: EventKind = exit === 'abdication' && !mon ? 'rotation' : exit;
  if (exit === 'coup') {
    if (r.next() >= pCoup(c)) return coupFailed(s, c, r);
    if (seizePower(s, c, r)) kind = 'junta';
  } else if (exit === 'revolt') {
    p.leader = newLeader(r, range(r, 30, 55), c, t, 'revolt');
    if (p.leader.ideology === 'leninism') oneParty(s, c);
    if (autocracy) pulseRevolution(s, c);
    if (autocracy && p.psi.v > 0.65 && c.pop >= 12) igniteWave(s, c);
    psiShock(c, -0.15);
  } else {
    // A morte do autocrata abre a janela de reforma; a de um assassinado, às vezes, a própria abertura (Jones–Olken)
    if (exit === 'death' && autocracy && c.axes.leg < 0.5) p.reformWindowUntil = t + 36;
    vacuum = succession(c, r.next(), r, t);
    if (exit === 'assassination' && autocracy && r.next() < 0.09) {
      c.axes.lib = clip(c.axes.lib + 0.15);
      c.axes.leg = clip(c.axes.leg + 0.15);
      c.axes.pers = clip(c.axes.pers - 0.2);
      syncRegime(s, c);
    }
  }
  logEvent(s, { t, c: c.id, kind, leader: p.leader.name, old: old.name, reign: t - old.since });
  if (kind === 'junta' && c.id === s.playerId) openCrisis(s, c, 'militaryCoup', { failed: 0, war: 0 }, r);
  if (vacuum) openCrisis(s, c, 'vacuum', { heir: old.heir, p: 100 * dispute }, r);
}

/** Anual: o autocrata personalista acumula poder, e herdeiros nascem e morrem (só em regime hereditário). */
export function yearLeader(c: Country, r: Rng) {
  const L = c.pol!.leader;
  if (!isDemocracy(c) && L.tPers > 0.65 && c.axes.leg < 0.5) personalize(c, 0.008 * (L.tPers - 0.5));
  if (!hereditary(c)) return;
  const u = r.next();
  if (L.heir < 2 && L.age >= 18 && L.age < 50 && u < 0.08) L.heir = 2;
  else if (L.heir === 2 && u < 0.015) L.heir = 1;
}

/** Efeito da competência na PTF (image142), em fração por ano. */
export const tfpEffect = (c: Country) => 0.008 * c.pol!.leader.tEdu * (1 - 0.7 * c.axes.lib);
