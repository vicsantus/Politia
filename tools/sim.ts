// Monte Carlo sem UI: N sementes × M anos. Falha com NaN/Infinity, replay não-determinístico, D1 reprovado, contas externas que não
// fecham, soberano com receita 0, país que nasce com o rótulo errado, rei que vira primeiro-ministro ou, com --d1 e 100 anos, menos de 60% das
// rodadas com 2 países industriais.
// O bloco war5b mede guerras entre soberanos, fronteiras e a queda de governantes depois da derrota; o colonies5c, impérios, independências, abolição e
// hegemonia. Com --d1 e 20 sementes ou mais, falha também se a área colonial ficar na faixa em menos de 60% das rodadas de um marco.
// Uso: node tools/sim.ts --seeds 20 --years 50 [--from 1000] [--scenario 1950] [--d1] [--replay 5] [--verbose]. Com --years 143, o bloco diplomacy5a mede
// os bancos centrais em 1900 e 1913. Com --scenario 1950, o bloco start1950 mede o primeiro ano, as guerras entre as superpotências e o crescimento por modelo,
// e a simulação falha se uma crise abrir ou o PIB de alguém pular mais de 8% antes de 1951, ou se, com 20 sementes e 23 anos ou mais, a mediana de crescimento
// dos desenvolvimentistas sair de 5,5 a 8,5% ao ano.
import { takeDue, type Command } from '../src/engine/commands.ts';
import { D1_BANDS, indicators, outOfBand, passes, type Indicator } from '../src/engine/d1.ts';
import { isAdapt } from '../src/engine/content/eras.ts';
import { gdp } from '../src/engine/economy/organic.ts';
import { eventHook } from '../src/engine/events.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { newGame1950 } from '../src/engine/gen/world1950.ts';
import { IDEOLOGIES } from '../src/engine/content/skills.ts';
import { GROUPS } from '../src/engine/systems/groups.ts';
import { rowOf } from '../src/engine/systems/leaders.ts';
import { model } from '../src/engine/systems/modern.ts';
import { ideoStatus } from '../src/engine/systems/ideology.ts';
import { leaderTitle, regimeLabel } from '../src/engine/systems/regime.ts';
import { affPol, informal } from '../src/engine/systems/society.ts';
import { ruling } from '../src/engine/systems/skills.ts';
import { inTrap, treasury } from '../src/engine/systems/state.ts';
import { trading } from '../src/engine/systems/trade.ts';
import { isDemocracy, MINORITY } from '../src/engine/unlock.ts';
import { serialize } from '../src/engine/save.ts';
import { step } from '../src/engine/tick.ts';
import type { Country, GameState } from '../src/engine/types.ts';

const arg = (name: string, def: number) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? Number(process.argv[i + 1]) : def;
};
const flag = (name: string) => process.argv.includes(`--${name}`);
const seeds = arg('seeds', 5);
const years = arg('years', 50);
const from = arg('from', 1000); // 1ª semente
const replay = arg('replay', seeds); // replay de determinismo só nas primeiras N sementes
const d1 = flag('d1');
const modern = arg('scenario', 1771) === 1950, startYear = modern ? 1950 : 1771, newGame = modern ? newGame1950 : newGame1771;
const MARKS = Object.keys(D1_BANDS).map(Number);

function run(seed: number, onYear?: (s: GameState) => void, onMonth?: (s: GameState) => void) {
  const s = newGame(seed), end = startYear + years;
  const queue: Command[] = [];
  onYear?.(s);
  while (s.year < end) {
    step(s, takeDue(queue, s.tickIndex));
    onMonth?.(s);
    if (s.month === 1) onYear?.(s);
  }
  return s;
}

const badNumber = (v: unknown): boolean =>
  typeof v === 'number' ? !Number.isFinite(v) : !!v && typeof v === 'object' && Object.values(v).some(badNumber);

// Política (2b): contadores alimentados pelo eventHook só na rodada principal de cada semente (o replay não conta)
type Pol = { crises: Record<string, number>; options: Record<string, number>; exits: Record<string, number>; exposure: Record<string, number>; ends: Record<string, number>; rev: number[]; bonaparte: number; sovereigns: number; psi: Record<number, number[]>; elite: number[] };
const pol: Pol = { crises: {}, options: {}, exits: {}, exposure: {}, ends: {}, rev: [], bonaparte: 0, sovereigns: 0, psi: {}, elite: [] };
// Indústria (3a): anos de entrada na Era 2 por semente, quem foi o pioneiro e o retrato final dos soberanos
const ind = { era2: [] as number[][], pioneers: {} as Record<string, number>, behind: [] as number[], industrial: 0 };
// Sociedade (3b): retrato final por arquétipo e soberanos que tinham minoria em 1771
const soc = { rows: {} as Record<string, { tfr: number[]; e0: number[]; literacy: number[]; informal: number[] }>, divided: 0, bornLow: 0 };
// Crédito e setor externo (3c): retratos por ano-marco, fechamento do mundo e exposição da Era 2 às crises financeiras
const fin = { marks: {} as Record<number, Record<string, number[]>>, world: 0, years2: 0, crises2: {} as Record<string, number>, gini: { industrial: [] as number[], agrarian: [] as number[] } };
// Instituições (4a): retratos por ano-marco, guerras civis e meses de soberano com receita 0
const inst = { marks: {} as Record<number, Record<string, number[]>>, wars: 0, chained: 0, farming72: 0, warEnd: new Map<number, number>(), noRevenue: 0 };
// Regimes (4b): rótulos e títulos no fim, meses de junta, e o rótulo do mês anterior de cada país (a saída conta para o regime em que o líder governava)
const reg = { mismatch: 0, kings: 0, waves: [] as number[], juntas: 0, failed: 0, autogolpeFalls: 0, military: 0, labels: {} as Record<string, number>, titles: {} as Record<string, number>, start: {} as Record<string, number> };
// Ideologias (4c): por ano-marco, % dos soberanos em que cada família disputa o poder, só aparece ou governa; e países em PLAN
const ideo = { marks: {} as Record<number, { n: number; plans: number; active: Record<string, number>; emergent: Record<string, number>; ruling: Record<string, number> }>, reach: {} as Record<string, number> };
// Diplomacia, comércio e migração (5a): eventos entre países, colônias fora do lugar e bancos centrais por ano-marco (faixas do doc 9; o D1 do jogo para em 1870)
const CB_BANDS: Record<number, [number, number]> = { 1850: [10, 30], 1870: [15, 40], 1900: [20, 48], 1913: [25, 55] };
const dip = { events: {} as Record<string, number>, banks: {} as Record<number, number[]>, badColonies: 0, remitters: [] as number[], pactsAtEnd: [] as number[], closed: 0 };
// Guerra (5b): por rodada, e saídas de governante por ano com e sem derrota recente, em autocracias e democracias
type Fall = { years: number; exits: number };
const fall = (): Fall => ({ years: 0, exits: 0 });
const war = { count: [] as number[], extinct: [] as number[], born: [] as number[], kinds: {} as Record<string, number>, peaces: {} as Record<string, number>, months: [] as number[], stuck: 0, honored: 0, provs: 0, finance: {} as Record<string, number>, doctrine: {} as Record<string, number>, peak: { ww: [] as number[], mob: [] as number[], campaign: [] as number[], debt: [] as number[] }, falls: { autocracyLost: fall(), autocracy: fall(), democracyLost: fall(), democracy: fall() }, yearsAtWar: 0 };
const live = new Map<number, { t: number; ww: number; mob: number; campaign: number; debt: number }>();
const fallOf = (c: Country) => war.falls[`${isDemocracy(c) ? 'democracy' : 'autocracy'}${c.mil.defeatUntil >= 0 ? 'Lost' : ''}`];
// Colônias e hegemonia (5c): por rodada, e a área colonial em cada marco
const zero = () => ({ colonized: 0, protectorates: 0, dominions: 0, freed: 0, freedByWar: 0, slaveRevolts: 0, ceded: 0, coalitions: 0 });
const col = { runs: [] as ReturnType<typeof zero>[], routes: {} as Record<string, number>, freedYears: [] as number[], area: {} as Record<number, number[]>, defaults: 0, colonyYears: 0, revolts: { settler: { won: 0, lost: 0, other: 0 }, rest: { won: 0, lost: 0, other: 0 } }, heg: [] as { year: number; phase: number; phase2: number }[], treaties: 0, last: new Map<number, number>(), rebels: new Map<number, { settler: boolean; done?: true }>() };
const COL_YEARS = [1771, 1800, 1820, 1850, 1870, 1900];
const CONST = 'Monarquia Constitucional', last = new Map<number, { regime: string; since: number }>();
let counting = false;
// Cenário 1950 (7): crises abertas e maior salto de PIB por pessoa antes de 1951, mundos com guerra direta entre as superpotências até 1990 e crescimento de 1950 a 1973
const born = { crises: {} as Record<string, number>, jumps: [] as number[], duels: 0, growth: {} as Record<string, number[]> };
let poles: number[] = [], duels = 0;
// Transição socialista (8a): rupturas de cada rodada, até onde cada país foi, quanto ficou, e o que a encerrou
const ways = { ruptures: [] as number[], reached: {} as Record<string, number>, leaps: 0, years: [] as number[], ends: {} as Record<string, number>, comeconFalls: 0, skills: 0, open: new Map<number, number>() };
eventHook.on = (e, s) => {
  if (!counting) return;
  const inc = (o: Record<string, number>, k: string, v = 1) => (o[k] = (o[k] ?? 0) + v);
  if (e.kind === 'skill') ways.skills++;
  else if (e.kind === 'comecon' && e.ok === false) ways.comeconFalls++;
  else if (e.kind === 'way') {
    if (e.cut) ways.leaps++;
    if (e.way) inc(ways.reached, String(e.way));
    if (e.way === 1) ways.ruptures[ways.ruptures.length - 1]++, ways.open.set(e.c, s.year);
    if (e.ended) {
      inc(ways.ends, e.ok ? 'capitalismo de Estado' : ruling(s.world.countries[e.c]));
      if (ways.open.has(e.c)) ways.years.push(s.year - ways.open.get(e.c)!), ways.open.delete(e.c);
    }
  }
  if (e.kind === 'decree' && isAdapt(e.decree!)) inc(era6.laws, e.ended ? `-${e.decree}` : e.decree!);
  if (e.kind === 'conference') era6.conference.push(s.year);
  else if (e.kind === 'era') {
    if (e.first && e.era! > 2) (era6.first[e.era!] ??= []).push(s.year);
    if (e.era !== 2) return;
    ind.era2[ind.era2.length - 1].push(s.year);
    if (e.first) inc(ind.pioneers, s.world.countries[e.c].archetype);
  } else if (e.kind === 'crisis') {
    if (modern && s.year === startYear && e.crisis !== 'vacuum') inc(born.crises, e.crisis!); // a morte de um governante não tem hora
    inc(pol.crises, e.crisis!);
    if (s.world.countries[e.c].era >= 2) inc(fin.crises2, e.crisis!);
    inc(pol.options, `${e.crisis}#${e.option}`);
    if (e.crisis === 'autogolpe' && e.option === 0) reg.autogolpeFalls += +!isDemocracy(s.world.countries[e.c]);
    if (e.crisis === 'ethnicCivilWar' && e.option === 0) {
      inst.wars++;
      if (e.t - (inst.warEnd.get(e.c) ?? -Infinity) <= 24) inst.chained++;
      inst.warEnd.set(e.c, s.world.countries[e.c].soc.civilWarUntil);
    }
  } else if (e.kind === 'war') {
    if (s.year < 1990 && poles.includes(e.c) && poles.includes(e.other!)) duels++;
    if (e.allied) war.honored++;
    else {
      inc(war.kinds, e.warKind!);
      if (e.warKind === 'conquest' || e.warKind === 'openPorts') war.count[war.count.length - 1]++;
      if (e.warKind === 'coalition') col.runs.at(-1)!.coalitions++;
      if (e.warKind === 'independence') col.rebels.set(e.c, { settler: s.world.countries[e.c].colonyType === 'povoamento' });
    }
  } else if (e.kind === 'peace' && col.rebels.has(e.other!) && s.world.countries[e.other!].col) {
    col.revolts[col.rebels.get(e.other!)!.settler ? 'settler' : 'rest'][s.world.countries[e.other!].col!.indep === 0.25 ? 'lost' : 'other']++, col.rebels.delete(e.other!);
  } else if (e.kind === 'peace') (col.runs.at(-1)!.ceded += +(e.colony !== undefined)), inc(war.peaces, e.provs && e.rep ? 'provsAndMoney' : e.provs ? 'provs' : e.rep ? 'money' : 'plain'), (war.provs += e.provs ?? 0);
  else if (e.kind === 'annexed') war.extinct[war.extinct.length - 1]++, inc(war.peaces, 'annexed');
  else if (e.kind === 'secession') war.born[war.born.length - 1]++;
  else if (e.kind === 'pact') inc(dip.events, `${e.pact}${e.ended ? 'Ended' : ''}`), (col.treaties += +(e.pact === 'unequal'));
  else if (e.kind === 'sanction' || e.kind === 'rival') inc(dip.events, `${e.kind}${e.ended ? 'Ended' : ''}`);
  else if (e.kind === 'covert') inc(dip.events, `covert${e.ok ? 'Ok' : 'Failed'}${e.exposed ? 'Exposed' : ''}`);
  else if (e.kind === 'colonized') col.runs.at(-1)!.colonized++;
  else if (e.kind === 'protectorate') col.runs.at(-1)!.protectorates++;
  else if (e.kind === 'dominion') col.runs.at(-1)!.dominions += +(e.ok !== false);
  else if (e.kind === 'abolition') inc(col.routes, e.route!), (col.runs.at(-1)!.slaveRevolts += +(e.route === 'revolt'));
  else if (e.kind === 'independence') {
    const now = col.runs.at(-1)!;
    now.freed++, (now.freedByWar += +!e.ok), col.freedYears.push(s.year);
    const was = col.rebels.get(e.c);
    if (was && !e.ok) col.revolts[was.settler ? 'settler' : 'rest'].won++, col.rebels.delete(e.c);
  } else if (e.kind === 'hegemon') {
    const now = col.heg.at(-1)!;
    if (e.phase === undefined) now.year ||= s.year;
    else (now.phase = Math.max(now.phase, e.phase)), e.phase >= 2 && (now.phase2 ||= s.year);
  } else if (e.kind === 'revolution') pol.rev[pol.rev.length - 1]++;
  else if (e.kind === 'bonaparte') pol.bonaparte++;
  else if (e.kind === 'wave') reg.waves[reg.waves.length - 1]++;
  else if (e.kind === 'coupFailed') reg.failed++;
  else if (e.reign !== undefined) {
    inc(pol.exits, e.kind);
    fallOf(s.world.countries[e.c]).exits += +['coup', 'junta', 'revolt', 'assassination', 'externalRemoval'].includes(e.kind);
    const row = rowOf(last.get(e.c)?.regime ?? s.world.countries[e.c].regime);
    if (e.kind === 'junta') reg.juntas++;
    inc(pol.exposure, row, e.reign);
    inc(pol.ends, row);
  }
};

// Eras 3 a 6 (6a): ano do pioneiro em cada uma, conferência e leis promulgadas e revogadas (−)
const era6 = { first: {} as Record<number, number[]>, conference: [] as number[], laws: {} as Record<string, number> };
// Mundo moderno (6d): maior renda de petróleo, família no poder e modelo econômico por marco
const tally = (o: Record<string, number>, k: string) => (o[k] = (o[k] ?? 0) + 1);
const late = { rent: {} as Record<string, number[]>, rules: {} as Record<number, Record<string, number>>, models: {} as Record<number, Record<string, number>> };
// Moeda moderna (6b): inflação dos janeiros por regime, e Ψ e dívida dos países da Era 3 em diante por marco
const cash = { pi: {} as Record<string, number[]>, psi: {} as Record<number, number[]>, debt: {} as Record<number, number[]> };
const results = [];
const marks: Record<number, { pass: number; runs: number; colonial: number; out: Partial<Record<Indicator, number>>; values: Record<string, number[]> }> = {};
let failed = false;
for (let k = 0; k < seeds; k++) {
  const seed = from + k;
  const t = performance.now();
  counting = true;
  ways.ruptures.push(0), ways.open.clear();
  pol.rev.push(0);
  ind.era2.push([]);
  inst.warEnd.clear();
  reg.waves.push(0);
  war.count.push(0), war.extinct.push(0), war.born.push(0);
  last.clear(), live.clear(), col.last.clear(), col.rebels.clear();
  col.runs.push(zero()), col.heg.push({ year: 0, phase: 0, phase2: 0 });
  const gini: number[] = [];
  let y0: { kind: string; y: number }[] = [], jump = 0;
  duels = 0;
  const a = run(seed, (s) => {
    if (modern && s.year === startYear) (y0 = s.world.countries.map((c) => ({ kind: c.archetype, y: c.gdpPerCap }))), (poles = [...s.world.bloc.lead]);
    if (modern && s.year === startYear + 1) jump = Math.max(...y0.map(({ y }, i) => (s.world.countries[i].alive ? Math.abs(100 * (s.world.countries[i].gdpPerCap / y - 1)) : 0)));
    if (modern && s.year === 1973) y0.forEach(({ kind, y }, i) => s.world.countries[i].alive && (born.growth[kind] ??= []).push(100 * ((s.world.countries[i].gdpPerCap / y) ** (1 / 23) - 1)));
    const sov = s.world.countries.filter((c) => c.pol), traders = s.world.countries.filter(trading), Y = traders.map(gdp), total = Y.reduce((x, y) => x + y, 0);
    pol.sovereigns += sov.length / (years + 1); // em média no período: há países que nascem e que acabam
    if (s.year >= 1950 && MARKS.includes(s.year)) {
      (late.rent[s.year] ??= []).push(+Math.max(...sov.map((c) => c.econ.rent)).toFixed(1));
      for (const c of sov) tally((late.rules[s.year] ??= {}), c.pol!.leader.ideology), tally((late.models[s.year] ??= {}), model(s.world.global, c) ?? 'sem modelo');
    }
    if (s.year >= 1900) for (const c of sov) {
      (cash.pi[c.currency] ??= []).push(+(100 * c.mon.pi).toFixed(1));
      if (c.era >= 3 && MARKS.includes(s.year)) (cash.psi[s.year] ??= []).push(+c.pol!.psi.v.toFixed(2)), (cash.debt[s.year] ??= []).push(Math.round(c.debtPct));
    }
    if (s.year === startYear) gini.push(...s.world.countries.map((c) => c.demo.gini));
    for (const k of ['ca', 'ext', 'remit'] as const) fin.world = Math.max(fin.world, Math.abs(traders.reduce((x, c, i) => x + c.sfc[k] * Y[i], 0) / total));
    if (s.year in CB_BANDS) (dip.banks[s.year] ??= []).push((100 * sov.filter((c) => c.centralBank).length) / sov.length);
    dip.badColonies += traders.filter((c) => c.col && ((!c.col.dominion && c.era > 0) || (c.colonyType && !(c.sfc.res > 0)))).length;
    if (COL_YEARS.includes(s.year)) (col.area[s.year] ??= []).push(indicators(s.world).colonial);
    for (const c of traders) if (c.col) {
      const at = c.fiscal.lastDefault;
      col.colonyYears++;
      if (at >= 0 && at !== col.last.get(c.id)) col.defaults++;
      col.last.set(c.id, at);
    }
    fin.years2 += sov.filter((c) => c.era >= 2).length;
    if (MARKS.includes(s.year)) {
      const row = (fin.marks[s.year] ??= {}), add = (k: string, v: number) => (row[k] ??= []).push(v);
      for (const c of sov) {
        add('psiZeroPct', c.pol!.psi.v < 0.01 ? 100 : 0);
        if (c.era >= 1) add('gapIndustrial', 100 * c.sfc.gap);
        if (c.era >= 2) add('unemploymentEra2', 100 * c.sfc.u);
        add('creditGap', c.sfc.credit - c.sfc.trend), add('cash', c.sfc.cash), add('reserves', c.sfc.res), add('externalDebt', c.sfc.ext);
        add('goldPct', c.currency === 'GOLD' ? 100 : 0), add('incomeTaxPct', c.policy.rates.income > 0 ? 100 : 0), add('lolrPct', c.sfc.lolr ? 100 : 0);
      }
    }
    if (s.year === 1773) inst.farming72 += sov.filter((c) => c.fiscal.taxFarming).length;
    if (MARKS.includes(s.year)) {
      const row = (inst.marks[s.year] ??= {}), add = (k: string, v: number) => (row[k] ??= []).push(100 * v);
      for (const c of sov) {
        add('iq', c.fiscal.iq), add('trust', c.soc.trustGen), add('crime', c.soc.crime), add('cc', c.soc.cc), add('affPol', affPol(c)), add('cest', c.cest);
        add('sec', c.soc.sec[2]), add('evi', c.soc.evi[2]), add('censorship', c.policy.rates.censorship / 100);
        add('trapPct', +inTrap(c)), add('farmingPct', +c.fiscal.taxFarming), add('serfdomPct', +c.econ.serfdom), add('civilServicePct', +c.fiscal.civilService);
      }
    }
    if (MARKS.includes(s.year)) {
      const row = (ideo.marks[s.year] ??= { n: 0, plans: 0, active: {}, emergent: {}, ruling: {} });
      const inc = (o: Record<string, number>, k: string) => (o[k] = (o[k] ?? 0) + 1);
      for (const c of sov) {
        row.n++, (row.plans += +!!c.econ.plan), inc(row.ruling, c.pol!.leader.ideology);
        for (const m of IDEOLOGIES) if (ideoStatus(c, m) !== 'latent') inc(row[ideoStatus(c, m) as 'active' | 'emergent'], m);
      }
      if (s.year === 1870) for (const m of IDEOLOGIES) if (sov.some((c) => ideoStatus(c, m) === 'active')) inc(ideo.reach, m);
    }
    if (MARKS.includes(s.year)) for (const c of s.world.countries) if (c.pol) (pol.psi[s.year] ??= []).push(c.pol.psi.v);
    if (s.year === startYear)
      for (const c of s.world.countries) {
        if (c.pol) {
          last.set(c.id, { regime: c.regime, since: c.pol.leader.since });
          reg.mismatch += +(regimeLabel(c) !== c.regime);
          reg.start[leaderTitle(c, s.world)] = (reg.start[leaderTitle(c, s.world)] ?? 0) + 1;
        }
        if (c.pol && c.soc.minority >= MINORITY) soc.divided++, (soc.bornLow += +(c.pol.groups.GER.loy < 0.3));
        if (c.pol && c.regime === 'Monarquia Absoluta') pol.elite.push(c.pol.groups.EA.w + c.pol.groups.IR.w + c.pol.groups.FA.w + c.pol.groups.BUR.w);
      }
    if (!d1 || !MARKS.includes(s.year)) return;
    const m = (marks[s.year] ??= { pass: 0, runs: 0, colonial: 0, out: {}, values: {} });
    const out = outOfBand(s.world, s.year);
    m.runs++;
    if (passes(out)) m.pass++;
    m.colonial += +!out.includes('colonial');
    for (const i of out) m.out[i] = (m.out[i] ?? 0) + 1;
    for (const [i, v] of Object.entries(indicators(s.world))) (m.values[i] ??= []).push(v);
  }, (s) => {
    for (const c of s.world.countries) {
      if (!c.pol) continue;
      const { since } = c.pol.leader, was = last.get(c.id) ?? { regime: c.regime, since };
      fallOf(c).years += 1 / 12;
      if (c.mil.ws !== null) (war.yearsAtWar += 1 / 12), (war.finance[c.mil.finance] = (war.finance[c.mil.finance] ?? 0) + 1), (war.doctrine[c.mil.doctrine] = (war.doctrine[c.mil.doctrine] ?? 0) + 1);
      inst.noRevenue += +(treasury(c) <= 0);
      reg.military += +(c.regime === 'Ditadura Militar');
      if ((c.regime === CONST) !== (was.regime === CONST) && since === was.since) reg.kings++;
      last.set(c.id, { regime: c.regime, since });
    }
    for (const x of s.world.war.active) {
      const ids = [x.attackers[0], x.defenders[0]], top = ids.map((id) => s.world.countries[id]), was = live.get(x.id) ?? { t: x.started, ww: 0, mob: 0, campaign: 0, debt: 0 };
      const most = (v: (c: Country) => number) => Math.max(...top.map(v));
      live.set(x.id, { ...was, ww: Math.max(was.ww, most((c) => c.mil.ww)), mob: Math.max(was.mob, most((c) => c.mil.mob)), campaign: Math.max(was.campaign, most((c) => c.fiscal.spending.campaign)), debt: Math.max(was.debt, most((c) => c.debtPct)) });
    }
    for (const [id, x] of live) if (!s.world.war.active.some((y) => y.id === id)) {
      const m = s.tickIndex - x.t;
      war.months.push(m), (war.stuck += +(m > 73)); // a paz branca sai no 72º mês, e aqui o mês já virou
      war.peak.ww.push(100 * x.ww), war.peak.mob.push(100 * x.mob), war.peak.campaign.push(x.campaign), war.peak.debt.push(x.debt);
      live.delete(id);
    }
  });
  const msPerTick = (performance.now() - t) / (years * 12);
  if (modern) born.jumps.push(jump), (born.duels += +(duels > 0));
  counting = false;
  const sov = a.world.countries.filter((c) => c.pol);
  dip.pactsAtEnd.push(a.world.dip.pacts.length), dip.remitters.push(a.world.countries.filter((c) => c.sfc.remit > 0.1).length), (dip.closed += sov.filter((c) => c.econ.closedPorts).length);
  for (const c of sov) if (c.id in gini) fin.gini[c.era >= 1 ? 'industrial' : 'agrarian'].push(c.demo.gini - gini[c.id]);
  ind.behind.push(sov.filter((c) => c.econ.theta < 0.1).length / sov.length);
  ind.industrial += sov.filter((c) => c.era >= 1).length;
  for (const c of a.world.countries.filter((c) => c.alive)) {
    const row = (soc.rows[c.archetype] ??= { tfr: [], e0: [], literacy: [], informal: [] });
    row.tfr.push(c.demo.tfr), row.e0.push(c.demo.e0), row.literacy.push(100 * c.demo.literacy), row.informal.push(100 * informal(c));
  }
  // Reinados em curso no fim: tempo exposto sem saída (censura à direita)
  for (const c of a.world.countries) if (c.pol) {
    const title = leaderTitle(c, a.world);
    reg.labels[c.regime] = (reg.labels[c.regime] ?? 0) + 1, reg.titles[title] = (reg.titles[title] ?? 0) + 1;
    pol.exposure[rowOf(c.regime)] = (pol.exposure[rowOf(c.regime)] ?? 0) + a.tickIndex - c.pol.leader.since;
  }
  const deterministic = k < replay ? serialize(a) === serialize(run(seed)) : null;
  const nan = badNumber(a);
  if (deterministic === false || nan) failed = true;
  results.push({ seed, year: a.year, countries: a.world.countries.length, msPerTick: +msPerTick.toFixed(3), deterministic, nan });
}

const fmt = (xs: number[]) => {
  if (!xs.length) return '-';
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return `${q(0).toFixed(1)} / ${q(0.5).toFixed(1)} / ${q(1).toFixed(1)}`;
};
if (fin.world > 1e-12 || dip.badColonies || inst.noRevenue || reg.mismatch || reg.kings) failed = true;
if (modern && (Object.keys(born.crises).length || born.jumps.some((x) => x > 8) || (seeds >= 20 && born.duels / seeds > 0.05))) failed = true;
const report = Object.entries(marks).map(([year, m]) => {
  const rate = m.pass / m.runs;
  // Com `colonial` sempre fora, a regra dos 2 indicadores ainda passaria: a área colonial tem trava própria
  if (rate < 0.8 || (seeds >= 20 && m.colonial / m.runs < 0.6)) failed = true;
  return {
    year: Number(year),
    passRate: +rate.toFixed(2),
    colonialInBand: +(m.colonial / m.runs).toFixed(2),
    outOfBand: m.out,
    ...(flag('verbose') && {
      minMedMax: Object.fromEntries(Object.entries(m.values).map(([i, xs]) => [i, `${fmt(xs)}  [${D1_BANDS[Number(year)][i as Indicator].join('–')}]`])),
    }),
  };
});
// shortcut: reinado médio = exposição / saídas (risco constante por linha); Kaplan–Meier se a forma do risco importar
const reign = Object.fromEntries(Object.entries(pol.exposure).map(([row, m]) => [row, `${(m / 12 / Math.max(1, pol.ends[row] ?? 0)).toFixed(1)} anos (${pol.ends[row] ?? 0} saídas)`]));
const revs = [...pol.rev].sort((x, y) => x - y);
const politics = {
  perSovereign50y: Object.fromEntries(Object.entries(pol.crises).map(([k, n]) => [k, +((n / pol.sovereigns) * (50 / years)).toFixed(2)])),
  options: pol.options,
  exits: pol.exits,
  reign,
  revolution1789: { total: revs.reduce((x, y) => x + y, 0), median: revs[Math.floor(revs.length / 2)], max: revs.at(-1), runsWithOne: +(revs.filter((x) => x > 0).length / revs.length).toFixed(2) },
  bonaparte: pol.bonaparte,
  psi: Object.fromEntries(Object.entries(pol.psi).map(([y, xs]) => [y, fmt(xs.map((x) => 100 * x))])),
  absolutismEliteWeight: fmt(pol.elite.map((x) => 100 * x)),
  groups: GROUPS.join(' '),
};
/** Quartis do ano em que o k-ésimo país entrou na Era 2; 'nunca' se não entrou até o fim. */
const entry = (k: number) => {
  const y = ind.era2.map((ys) => ys[k] ?? Infinity).sort((a, b) => a - b);
  return [0.25, 0.5, 0.75].map((p) => y[Math.min(y.length - 1, Math.floor(p * y.length))]).map((v) => (Number.isFinite(v) ? v : 'nunca')).join(' / ');
};
const industry = {
  pioneer: entry(0),
  second: entry(1),
  runsWithPioneer: +(ind.era2.filter((ys) => ys.length).length / seeds).toFixed(2),
  pioneers: ind.pioneers,
  runsWithSecond: +(ind.era2.filter((ys) => ys.length >= 2).length / seeds).toFixed(2), // sem o 2º, as máquinas não barateiam para ninguém
  era2AtEnd: fmt(ind.era2.map((ys) => ys.length)),
  sovereignsBelow10pct: fmt(ind.behind.map((v) => 100 * v)),
  ludditePerIndustrial: +((pol.crises.luddite ?? 0) / Math.max(1, ind.industrial)).toFixed(2),
};
// As guerras da 5b já derrubaram isto de 80% para 53% sem ninguém ver
if (d1 && !modern && years >= 100 && industry.runsWithSecond < 0.6) failed = true;
const society = {
  regionalPerDivided50y: +(((pol.crises.regional ?? 0) / Math.max(1, soc.divided)) * (50 / years)).toFixed(2),
  bornBelow030: soc.bornLow,
  atEnd: Object.fromEntries(Object.entries(soc.rows).map(([a, row]) => [a, Object.fromEntries(Object.entries(row).map(([k, xs]) => [k, fmt(xs)]))])),
};
/** Quantas rodadas pararam em cada valor. */
function share3(xs: number[]) {
  const o: Record<string, number> = {};
  for (const x of xs) o[x] = (o[x] ?? 0) + 1;
  return o;
}
const mean = (xs: number[]) => +(xs.reduce((x, y) => x + y, 0) / Math.max(1, xs.length)).toFixed(3);
const finance = {
  worldImbalance: fin.world,
  perEra2Country50y: Object.fromEntries(['bankingCrisis', 'suddenStop', 'youthRevolt'].map((k) => [k, +((50 * (fin.crises2[k] ?? 0)) / Math.max(1, fin.years2)).toFixed(2)])),
  giniChange: { industrial: mean(fin.gini.industrial), agrarian: mean(fin.gini.agrarian) },
  // Pct = fração dos soberanos; o resto é mínimo / mediana / máximo
  marks: Object.fromEntries(Object.entries(fin.marks).map(([y, row]) => [y, Object.fromEntries(Object.entries(row).map(([k, xs]) => [k, k.endsWith('Pct') ? mean(xs) : fmt(xs)]))])),
};
const institutions = {
  noRevenueMonths: inst.noRevenue,
  civilWars: inst.wars,
  farming1772: +((100 * inst.farming72) / Math.max(1, pol.sovereigns)).toFixed(1), // % ainda com arrendamento fiscal no fim de 1772
  civilWarsWithin24m: inst.chained, // recomeçaram até 24 meses depois do fim da anterior
  // × 100; sec e evi são da coorte de 25 a 44 anos
  marks: Object.fromEntries(Object.entries(inst.marks).map(([y, row]) => [y, Object.fromEntries(Object.entries(row).map(([k, xs]) => [k, k.endsWith('Pct') ? mean(xs) : fmt(xs)]))])),
};
const regime4b = {
  initMismatch: reg.mismatch,
  kingsTurnedPrimeMinister: reg.kings,
  waves: { total: reg.waves.reduce((x, y) => x + y, 0), runsWithOne: +(reg.waves.filter((x) => x).length / seeds).toFixed(2) },
  juntas: reg.juntas,
  coupsFailed: reg.failed,
  autogolpeFalls: reg.autogolpeFalls, // democracias derrubadas por quem foi eleito
  militaryMonthsPct: +((100 * reg.military) / (pol.sovereigns * years * 12)).toFixed(1),
  titlesAtStart: reg.start,
  titlesAtEnd: reg.titles,
  labelsAtEnd: reg.labels,
};
const diplomacy5a = {
  perRun: Object.fromEntries(Object.entries(dip.events).map(([k, n]) => [k, +(n / seeds).toFixed(2)])),
  pactsAtEnd: fmt(dip.pactsAtEnd),
  remittancesAbove01: fmt(dip.remitters), // países que recebem mais de 0,1% do PIB
  closedPortsAtEnd: dip.closed,
  badColonies: dip.badColonies, // dependência sem Domínio industrializada, ou colônia sem metal
  // % dos soberanos com banco central (mínimo / mediana / máximo) e fração das rodadas na faixa
  centralBanks: Object.fromEntries(Object.entries(dip.banks).map(([y, xs]) => {
    const [lo, hi] = CB_BANDS[Number(y)];
    return [y, `${fmt(xs)}  [${lo}–${hi}]  ${(xs.filter((x) => x >= lo && x <= hi).length / xs.length).toFixed(2)}`];
  })),
};
const rate = (f: Fall) => `${(100 * f.exits / Math.max(1, f.years)).toFixed(1)}% ao ano (${f.exits} saídas)`;
const war5b = {
  // Mínimo / mediana / máximo por rodada
  wars: fmt(war.count), extinct: fmt(war.extinct), secessions: fmt(war.born), perRun: { wars: mean(war.count), extinct: mean(war.extinct), secessions: mean(war.born), provinces: +(war.provs / seeds).toFixed(1) },
  kinds: war.kinds, peaces: war.peaces,
  years: war.months.length ? fmt(war.months.map((m) => m / 12)) : '-', over6years: war.stuck,
  yearsAtWarPct: +((100 * war.yearsAtWar) / (pol.sovereigns * years)).toFixed(1),
  allies: war.honored, // os que honraram; quem recusa rompe a aliança (diplomacy5a.allyEnded)
  // Pico do líder mais exigido de cada guerra
  peaks: war.months.length ? Object.fromEntries(Object.entries(war.peak).map(([k, xs]) => [k, fmt(xs)])) : {},
  financeMonths: war.finance, doctrineMonths: war.doctrine,
  // Quedas à força: golpe, junta, revolta, atentado e remoção por outro Estado
  falls: Object.fromEntries(Object.entries(war.falls).map(([k, f]) => [k, rate(f)])),
};
const perRun = (k: keyof ReturnType<typeof zero>) => `${mean(col.runs.map((x) => x[k]))} (${fmt(col.runs.map((x) => x[k]))})`;
const freed = [...col.freedYears].sort((a, b) => a - b);
const colonies5c = {
  // Média (mínimo / mediana / máximo) por rodada
  ...Object.fromEntries(Object.keys(zero()).map((k) => [k, perRun(k as keyof ReturnType<typeof zero>)])),
  runsWithoutFreedom: mean(col.runs.map((x) => +!x.freed)),
  freedYears: freed.length ? [0, 0.25, 0.5, 0.75].map((p) => freed[Math.floor(p * freed.length)]).concat(freed.at(-1)!).join(' / ') : '-',
  revolts: col.revolts, // guerras de independência: vencidas, perdidas e acabadas num compromisso ou em curso
  abolitions: col.routes,
  areaPct: Object.fromEntries(Object.entries(col.area).map(([y, xs]) => [y, fmt(xs)])),
  defaultsPerColony100y: +((100 * col.defaults) / Math.max(1, col.colonyYears)).toFixed(2),
  hegemonBy1870: mean(col.heg.map((x) => +(x.year > 0 && x.year <= 1870))),
  hegemonYear: fmt(col.heg.filter((x) => x.year).map((x) => x.year)),
  phase2: mean(col.heg.map((x) => +(x.phase >= 2))), phase2By1870: mean(col.heg.map((x) => +(x.phase2 > 0 && x.phase2 <= 1870))), topPhase: share3(col.heg.map((x) => x.phase)),
  unequalTreaties: +(col.treaties / seeds).toFixed(2),
};
const share = (o: Record<string, number>, n: number) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +((100 * v) / n).toFixed(1)]));
const middle = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const eras6a = {
  pioneers: Object.fromEntries(Object.entries(era6.first).map(([k, ys]) => [k, `${Math.min(...ys)} / ${middle(ys)} / ${Math.max(...ys)} em ${ys.length} de ${seeds}`])),
  conference: middle(era6.conference), laws: share(era6.laws, seeds * 100),
};
// Doc 9 C3.1: o desenvolvimentista cresce de 5,5 a 8,5% por pessoa ao ano entre 1950 e 1973. Sem dados, a mediana é undefined e reprova
const asian = middle(born.growth.asiatico ?? []);
if (modern && seeds >= 20 && years >= 23 && !(asian >= 5.5 && asian <= 8.5)) failed = true;
const start1950 = { crisesBefore1951: born.crises, worstJumpPct: fmt(born.jumps), superpowerWars: +(born.duels / seeds).toFixed(3), growth1950to73: Object.fromEntries(Object.entries(born.growth).map(([k, xs]) => [k, fmt(xs)])) };
const medians = (o: Record<string, number[]>) => Object.fromEntries(Object.entries(o).map(([k, xs]) => [k, middle(xs)]));
const money6b = { inflation: medians(cash.pi), psi: medians(cash.psi), debt: medians(cash.debt) };
const modern6d = { oilRentTop: medians(late.rent), governs: Object.fromEntries(Object.entries(late.rules).map(([y, o]) => [y, share(o, Object.values(o).reduce((a, b) => a + b, 0))])), models: Object.fromEntries(Object.entries(late.models).map(([y, o]) => [y, share(o, Object.values(o).reduce((a, b) => a + b, 0))])) };
const ideology4c = {
  // % das rodadas com a família ativa em algum país em 1870
  runsActive1870: share(ideo.reach, seeds),
  marks: Object.fromEntries(Object.entries(ideo.marks).map(([y, m]) => [y, { plans: m.plans, activePct: share(m.active, m.n), emergentPct: share(m.emergent, m.n), rulingPct: share(m.ruling, m.n) }])),
};
const ways8 = { rupturesPerRun: +(ways.ruptures.reduce((a, b) => a + b, 0) / seeds).toFixed(2), runsWithRupture: +(ways.ruptures.filter((n) => n > 0).length / seeds).toFixed(2), reached: ways.reached, leaps: ways.leaps, years: fmt(ways.years), ends: ways.ends, comeconFalls: ways.comeconFalls, skillsPerRun: +(ways.skills / seeds).toFixed(0) };
console.log(JSON.stringify({ seeds, years, ok: !failed, d1: d1 ? report : undefined, ways8: years > 100 || modern ? ways8 : undefined, start1950: modern ? start1950 : undefined, politics: flag('verbose') ? politics : undefined, regime4b: flag('verbose') ? regime4b : undefined, eras6a: flag('verbose') && years > 100 ? eras6a : undefined, money6b: flag('verbose') && (modern || years > 130) ? money6b : undefined, modern6d: flag('verbose') && (modern || years > 175) ? modern6d : undefined, ideology4c: flag('verbose') ? ideology4c : undefined, diplomacy5a: flag('verbose') ? diplomacy5a : undefined, war5b: flag('verbose') ? war5b : undefined, colonies5c: flag('verbose') ? colonies5c : undefined, industry: flag('verbose') ? industry : undefined, society: flag('verbose') ? society : undefined, finance: flag('verbose') ? finance : undefined, institutions: flag('verbose') ? institutions : undefined, results: flag('verbose') ? results : results.slice(0, 3) }, null, 1));
process.exit(failed ? 1 : 0);
