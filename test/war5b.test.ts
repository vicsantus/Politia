// Fatia 5b: Estados que nascem e morrem, território, guerra, paz, IA de guerra e save v13.
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { issue, takeDue, type Command, type CommandBody } from '../src/engine/commands.ts';
import { CRISES } from '../src/engine/content/crises.ts';
import { indicators } from '../src/engine/d1.ts';
import { gdp, output, wageBase } from '../src/engine/economy/organic.ts';
import { eventHook } from '../src/engine/events.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32, type Rng } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { openCrisis, resolveCrisis } from '../src/engine/systems/crises.ts';
import { ambitious, armsRace, honorsAlliance, warCabinet } from '../src/engine/systems/ai.ts';
import { incomeBase } from '../src/engine/systems/classes.ts';
import { cinc, hostilityOf, neighborWarDrag, pactOf } from '../src/engine/systems/diplomacy.ts';
import { neighborsOf, topology } from '../src/engine/systems/geo.ts';
import { hazards, removeExternalLeader } from '../src/engine/systems/leaders.ts';
import { yearMigration } from '../src/engine/systems/migration.ts';
import { decreeShock } from '../src/engine/systems/policy.ts';
import { collect, mobCap, netReparations, peaceBudget, startCivilWar, syncWarState, treasury, warTax } from '../src/engine/systems/state.ts';
import { breakAway, breakawayBloc, checkSecession, chooseCountry, createState, provincesOf, transferProvinces } from '../src/engine/systems/territory.ts';
import { gravity } from '../src/engine/systems/trade.ts';
import { acceptsPeace, canWar, cession, combatPower, monthWars, projection, reparation, setFinance, signPeace, startWar, sueForPeace, terrain, truceOf } from '../src/engine/systems/war.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type CrisisId, type GameEvent, type GameState } from '../src/engine/types.ts';
import { sovereign } from '../src/engine/unlock.ts';
import { stripDiplomacy, stripIdeologies, stripIndustry, stripInstitutions, stripRegimes, stripSfc, stripSociety, stripWar } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const sum = (xs: Iterable<number>) => [...xs].reduce((a, b) => a + b, 0);
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
const sovs = (s: GameState) => s.world.countries.filter(sovereign);
const find = (s: GameState, ok: (c: Country) => boolean = () => true) => sovs(s).find(ok)!;
/** Rng que devolve os valores dados e depois um mulberry. */
const rig = (...first: number[]): Rng => {
  const r = mulberry32(7), next = r.next;
  r.next = () => first.shift() ?? next();
  return r;
};
const run = (s: GameState, months: number, queue: Command[] = []) => {
  for (let m = 0; m < months; m++) {
    const p = s.world.countries[s.playerId]?.pol;
    if (p?.crisis) for (let k = 0; !resolveCrisis(s, k); k++);
    step(s, takeDue(queue, s.tickIndex));
  }
  return s;
};
/** Conta externa do mundo em dólares, como fração do PIB mundial: tem de somar zero. */
const worldSum = (s: GameState, k: 'ext' | 'ca' | 'remit') => sum(s.world.countries.map((c) => c.sfc[k] * gdp(c))) / sum(s.world.countries.map(gdp));
const closed = (s: GameState) => (['ext', 'ca', 'remit'] as const).forEach((k) => expect(Math.abs(worldSum(s, k)), k).toBeLessThan(1e-12));
/** Tudo o que tem de continuar batendo depois de uma fronteira mudar. */
const sane = (s: GameState, balanced = true) => {
  const w = s.world;
  expect(finite({ ...w, countries: w.countries.map(({ mil: { ws, ...mil }, ...c }) => ({ ...c, mil })) })).toBe(true);
  for (const c of w.countries) {
    const mine = provincesOf(w, c.id);
    if (!c.alive) {
      expect([mine.length, c.pop, gdp(c), c.pol]).toEqual([0, 0, 0, null]);
      continue;
    }
    expect(w.provinces[c.capital].owner, c.name).toBe(c.id);
    expect(sum(mine.map((i) => w.provinces[i].pop)) / c.pop, c.name).toBeCloseTo(1, 9);
    expect(sum(c.soc.ages) / c.pop, c.name).toBeCloseTo(1, 9);
    if (c.metropole >= 0) expect(w.countries[c.metropole].alive).toBe(true);
  }
  if (balanced) closed(s);
};
const stock = (cs: Country[], f: (c: Country) => number) => sum(cs.map(f));
/** Um soberano com pelo menos `n` províncias e um vizinho soberano. */
const neighbors = (s: GameState, n = 3, ok: (a: Country, b: Country) => boolean = () => true): [Country, Country] => {
  const topo = topology(s.seed, s.world);
  for (const a of sovs(s)) for (const b of sovs(s)) if (a !== b && topo.adj[a.id].has(b.id) && topo.provs[a.id] >= n && ok(a, b)) return [a, b];
  throw new Error('sem vizinhos');
};

describe('estado e save v13', () => {
  it('o mundo de 1771 é o de antes fora dos campos novos', () => {
    // sha256 dos mundos gerados pelo código da 5a
    for (const [seed, hash] of [[1, '0e90217c4e4a8e2d'], [42, '1e3b75a6fb6d3ccf'], [1000, '16883f1ba076cffd']] as const) {
      const { world } = stripWar(JSON.parse(JSON.stringify(newGame1771(seed))));
      expect(createHash('sha256').update(JSON.stringify(world)).digest('hex').slice(0, 16)).toBe(hash);
    }
  });

  it('saves da v3 à v12 ganham a guerra e continuam', () => {
    const s = newGame1771(5);
    s.playerId = find(s).id;
    run(s, 30);
    startCivilWar(s.world.countries[s.playerId], s.tickIndex, 24);
    const old = (strip: (x: any) => any, v: number) => ({ ...strip(JSON.parse(serialize(s))), schemaVersion: v });
    const chain: [(x: any) => any, number][] = [[stripWar, 12], [stripDiplomacy, 11], [stripIdeologies, 10], [stripRegimes, 9], [stripInstitutions, 8], [stripSfc, 7], [stripSociety, 6], [(x) => stripIndustry(stripSociety(x)), 5]];
    for (const [strip, v] of chain) {
      const m = migrate(old(strip, v));
      expect(m.schemaVersion, `v${v}`).toBe(SCHEMA_VERSION);
      expect(m.world.war).toEqual({ nextId: 1, active: [], truces: [], reparations: [] });
      expect(m.handover).toBeNull();
      for (const c of m.world.countries) {
        expect([c.alive, c.mil.ws, c.mil.mob, c.fiscal.spending.campaign, c.fiscal.spending.reparations]).toEqual([true, null, 0, 0, 0]);
        if (c.pol) expect([c.pol.cooldown.rearCollapse, c.pol.cooldown.warDebtSpiral]).toEqual([m.tickIndex + 12, m.tickIndex + 12]);
      }
      // A guerra civil que já corria conta da carga
      if (v === 12) expect(m.world.countries[s.playerId].soc.civilWarSince).toBe(m.tickIndex);
      expect(deserialize(serialize(m))).toEqual(m);
      run(m, 24);
      sane(m, v === 12); // os testes tiram as contas externas das colônias dos saves mais antigos
    }
  });

  it('um país morto não gera NaN em nenhuma conta do mundo', () => {
    const s = newGame1771(9), [a, b] = neighbors(s, 1);
    expect(transferProvinces(s, a.id, b.id, provincesOf(s.world, a.id))).toBe(true);
    expect(finite(indicators(s.world))).toBe(true);
    const g = gravity(s);
    expect(g.idx[a.id]).toBe(-1);
    expect(finite([...g.dep, g.access])).toBe(true);
    expect(finite(yearMigration(s, s.world.countries.map(() => 0)))).toBe(true);
    expect([...cinc(s.world).keys()]).not.toContain(a.id);
    expect(sum(cinc(s.world).values())).toBeCloseTo(1, 9);
  });

  it('dois mapas da mesma semente não dividem a topologia', () => {
    const a = newGame1771(3), b = newGame1771(3), [from, to] = neighbors(a);
    topology(3, a.world);
    b.world.provinces[from.capital].owner = to.id; // sem somar a borderVersion, como num save de outra partida
    expect(topology(3, b.world).provs[to.id]).toBe(topology(3, a.world).provs[to.id] + 1);
  });
});

describe('território', () => {
  it('cessão: conserva povo, instrução, produto e contas em dólares, e muda a capital', () => {
    const s = run(newGame1771(11), 40), w = s.world, [a, b] = neighbors(s, 4), two = [a, b];
    const read = () => ({
      pop: stock(two, (c) => c.pop),
      lit: stock(two, (c) => sum(c.soc.ages.map((p, k) => p * c.soc.lit[k]))),
      usd: (['cash', 'res', 'credit', 'trend', 'ext', 'ca', 'nx', 'remit'] as const).map((k) => stock(two, (c) => c.sfc[k] * gdp(c)) / 1e4),
      debt: stock(two, (c) => c.debtPct * gdp(c)) / 1e4,
      art: stock(two, (c) => c.econ.yAgr + c.econ.yMan + c.econ.yMerc + c.econ.yInd) / 1e4,
      jobs: stock(two, (c) => c.pop * c.demo.urban) ,
    });
    const before = read(), version = w.global.borderVersion, wage = b.wageRatio, capital = a.capital;
    expect(transferProvinces(s, a.id, b.id, [capital])).toBe(true);
    const after = read();
    expect(after.pop).toBeCloseTo(before.pop, 9);
    expect(after.lit).toBeCloseTo(before.lit, 9);
    expect(after.jobs).toBeCloseTo(before.jobs, 9);
    after.usd.forEach((v, i) => expect(v, String(i)).toBeCloseTo(before.usd[i], 9));
    expect(after.debt).toBeCloseTo(before.debt, 9);
    // Quem cede produz com menos terra e menos gente na mesma proporção, aproximadamente
    expect(after.art / before.art).toBeGreaterThan(0.97);
    expect(after.art / before.art).toBeLessThan(1.03);
    expect(Math.abs(b.wageRatio / wage - 1)).toBeLessThan(0.35);
    expect(w.global.borderVersion).toBe(version + 1);
    expect(a.capital).not.toBe(capital);
    sane(s);
    sane(run(s, 120));
  });

  /** Metas de fecundidade, vida e desigualdade que dependem do salário (society.ts, classes.ts), somadas pelo povo. */
  const goals = (cs: Country[]) => {
    const mean = (f: (c: Country) => number) => stock(cs, (c) => c.pop * f(c)) / stock(cs, (c) => c.pop), w = wageBase;
    return [mean((c) => c.soc.kTfr * w(c) ** 0.2 * c.demo.e0 ** -0.3), mean((c) => c.soc.kE0 * w(c) ** 0.25 * (1 + 0.25 * c.uknow)), mean((c) => c.soc.g0 - 0.08 * Math.log(w(c) / incomeBase(c)))];
  };

  it('quem anexa terra pobre não perde o salário nem o saber do seu centro, e as contas do mundo fecham', () => {
    const s = run(newGame1771(12), 7), w = s.world, [a, b] = neighbors(s, 1, (a, b) => wageBase(b) > 1.5 * wageBase(a) && b.uknow > a.uknow), two = [a, b];
    b.econ.theta = 0.1;
    output(b, w.provinces[b.capital].coastal);
    const read = () => [stock(two, (c) => c.pop), stock(two, gdp) / 1e4, stock(two, (c) => c.pop * c.econ.theta), stock(two, (c) => c.debtPct * gdp(c)) / 1e4];
    const wage = wageBase(b), know = b.uknow, before = read(), goal = goals(two);
    transferProvinces(s, a.id, b.id, provincesOf(w, a.id));
    expect(wageBase(b)).toBeCloseTo(wage, 9);
    expect(b.uknow).toBe(know);
    const [pop, Y, workers, debt] = read();
    expect(pop).toBeCloseTo(before[0], 9);
    expect(Y / before[1]).toBeCloseTo(1, 1);
    expect(workers).toBeCloseTo(before[2], 9);
    expect(debt).toBeCloseTo(before[3], 9);
    // Sem isto o salário do centro, posto em todo o povo, faria a fecundidade, a vida e a desigualdade saltarem
    goals([b]).forEach((v, i) => expect(v / goal[i], String(i)).toBeCloseTo(1, 6));
    sane(run(s, 60));
  });

  it('país atrasado que anexa um avançado aprende só na proporção do povo que entrou', () => {
    const s = run(newGame1771(12), 7), [a, b] = neighbors(s, 1, (a, b) => wageBase(b) < 0.7 * wageBase(a) && b.uknow < a.uknow);
    const wage = wageBase(b), mean = (a.pop * a.uknow + b.pop * b.uknow) / (a.pop + b.pop);
    transferProvinces(s, a.id, b.id, provincesOf(s.world, a.id));
    expect(wageBase(b)).toBeCloseTo(wage, 9);
    expect(b.uknow).toBeCloseTo(mean, 9);
  });

  it('a guerra na casa do vizinho custa ofícios e fábricas de quem está em paz, e não a terra', () => {
    const calm = newGame1771(64), war = newGame1771(64), topo = topology(64, war.world), [x, nb] = neighbors(war, 1);
    const far = find(war, (c) => c !== x && c !== nb && !topo.adj[nb.id].has(c.id));
    war.world.war.active.push({ id: 1, kind: 'conquest', started: 0, attackers: [far.id], defenders: [x.id], score: 20, occupied: [], casualties: {}, theater: [x.id], called: [] });
    syncWarState(war.world);
    const drag = neighborWarDrag(war, nb);
    expect(drag).toBe(-0.011);
    for (const s of [calm, war]) step(s, []);
    const [was, now] = [calm, war].map((s) => s.world.countries[nb.id]);
    expect(now.econ.aAgr).toBe(was.econ.aAgr);
    expect(wageBase(now) / wageBase(was)).toBeCloseTo(1, 3); // só o que os refugiados mudam
    expect(now.econ.aMan / was.econ.aMan).toBeCloseTo(1 + drag, 9);
    expect(now.econ.aInd / was.econ.aInd).toBeCloseTo(1 + drag, 9);
  });

  it('uma potência industrial não industrializa no mesmo mês o país que anexa', () => {
    const s = newGame1771(12), [a, b] = neighbors(s, 3);
    b.econ.theta = 0.3;
    b.era = 2;
    output(b, s.world.provinces[b.capital].coastal);
    const Y = gdp(a) + gdp(b), ind = b.econ.yInd, workers = b.pop * b.econ.theta;
    transferProvinces(s, a.id, b.id, provincesOf(s.world, a.id));
    expect(b.econ.yInd / ind).toBeCloseTo(1, 6);
    expect((b.pop * b.econ.theta) / workers).toBeCloseTo(1, 6);
    expect(gdp(b) / Y).toBeCloseTo(1, 1);
  });

  it('anexação total: contas externas, colônias, pactos e dívida vão para o anexador, e o país some', () => {
    const s = run(newGame1771(1000), 60), w = s.world, topo = topology(s.seed, w);
    const metro = find(s, (c) => w.countries.some((o) => o.metropole === c.id)), heir = find(s, (c) => c !== metro && topo.adj[metro.id].has(c.id)) ?? find(s, (c) => c !== metro);
    const third = find(s, (c) => c !== metro && c !== heir), cols = w.countries.filter((o) => o.metropole === metro.id).map((o) => o.id);
    w.dip.pacts.push({ a: Math.min(metro.id, third.id), b: Math.max(metro.id, third.id), kind: 'ally', since: 0 });
    w.dip.rivals.push([Math.min(metro.id, heir.id), Math.max(metro.id, heir.id)]);
    w.dip.sanctions.push({ from: third.id, to: metro.id, since: 0, reason: 'rival' });
    w.dip.hostility[`${metro.id}>${third.id}`] = 0.5;
    w.dip.diaspora = { [`${metro.id}>${third.id}`]: 0.3, [`${heir.id}>${third.id}`]: 0.1, [`${heir.id}>${metro.id}`]: 0.2 };
    w.war.truces.push({ a: Math.min(metro.id, third.id), b: Math.max(metro.id, third.id), until: 999 });
    metro.sfc.ext += 30;
    third.sfc.ext -= (30 * gdp(metro)) / gdp(third);
    const debt = (metro.debtPct * gdp(metro) + heir.debtPct * gdp(heir)) / 1e4, seen: GameEvent[] = [];
    eventHook.on = (e) => seen.push(e);
    expect(transferProvinces(s, metro.id, heir.id, provincesOf(w, metro.id))).toBe(true);
    expect(cols.length).toBeGreaterThan(0);
    for (const id of cols) expect(w.countries[id].metropole).toBe(heir.id);
    expect((heir.debtPct * gdp(heir)) / 1e4).toBeCloseTo(debt, 9);
    expect(JSON.stringify([w.dip.pacts, w.dip.sanctions])).not.toContain(`:${metro.id},`);
    expect(w.dip.rivals.flat()).not.toContain(metro.id);
    expect(w.dip.hostility).toEqual(Object.fromEntries(Object.entries(w.dip.hostility).filter(([k]) => !k.split('>').includes(String(metro.id)))));
    expect(w.dip.diaspora).toEqual({ [`${heir.id}>${third.id}`]: 0.4 });
    expect(w.war.truces).toEqual([]);
    expect(seen.map((e) => [e.kind, e.c, e.other])).toEqual([['annexed', metro.id, heir.id]]);
    sane(s);
    sane(run(s, 240));
  });

  it('cidade-estado de uma província: anexada sem quebrar', () => {
    const s = newGame1771(1), city = find(s, (c) => provincesOf(s.world, c.id).length === 1), heir = find(s, (c) => c !== city);
    expect(transferProvinces(s, city.id, heir.id, provincesOf(s.world, city.id))).toBe(true);
    sane(run(s, 60));
  });

  it('recusa província de outro dono, país morto e lista vazia', () => {
    const s = newGame1771(15), [a, b] = neighbors(s), was = serialize(s);
    expect(transferProvinces(s, a.id, b.id, [])).toBe(false);
    expect(transferProvinces(s, a.id, b.id, [b.capital])).toBe(false);
    expect(transferProvinces(s, a.id, a.id, [a.capital])).toBe(false);
    expect(serialize(s)).toBe(was);
  });
});

describe('secessão e sucessor', () => {
  /** Um país com região de minoria contínua. */
  const mixed = (s: GameState) => find(s, (c) => c.soc.minority > 0.1 && breakawayBloc(s, c).length >= 2);

  it('o bloco é contínuo, de um povo só, e não é o da capital', () => {
    const s = newGame1771(21), c = mixed(s), bloc = breakawayBloc(s, c), P = s.world.provinces, near = neighborsOf(s.seed);
    expect(new Set(bloc.map((i) => P[i].people)).size).toBe(1);
    expect(P[bloc[0]].people).not.toBe(P[c.capital].people);
    for (const i of bloc.slice(1)) expect(near[i].some((k) => bloc.includes(k))).toBe(true);
  });

  it('o Estado novo nasce completo, sem banco central, guerra civil nem moeda criada do nada, e vive 50 anos', () => {
    const s = run(newGame1771(21), 24), c = mixed(s), w = s.world, n = w.countries.length;
    Object.assign(c, { centralBank: true, currency: 'GOLD' });
    Object.assign(c.sfc, { lolr: true, stress: 0.4, cash: 3 });
    c.econ.ga0 = 0.1;
    c.econ.ga = 0.3;
    output(c, w.provinces[c.capital].coastal);
    startCivilWar(c, s.tickIndex, 30);
    const usd = () => stock(w.countries, (o) => o.debtPct * gdp(o)) / 1e4, money = () => (['cash', 'res', 'credit', 'trend'] as const).map((k) => stock(w.countries, (o) => o.sfc[k] * gdp(o)) / 1e4);
    const debt = usd(), stocks = money(), pop = stock(w.countries, (o) => o.pop), share = c.debtPct;
    const child = breakAway(s, c, rig(0.2))!;
    expect([child.id, w.countries.length, child.pol!.crisis]).toEqual([n, n + 1, null]);
    expect([child.centralBank, child.sfc.lolr, child.sfc.stress, child.currency, child.soc.civilWarUntil, c.soc.civilWarUntil]).toEqual([false, false, 0, 'MET', -1, -1]);
    expect(child.pol!.ideo.active).toContain('nationalism');
    expect(child.pol!.ideo.share.nationalism).toBeGreaterThanOrEqual(0.25 - 1e-9);
    expect(new Set(w.countries.map((o) => o.name)).size).toBe(n + 1);
    expect(stock(w.countries, (o) => o.pop)).toBeCloseTo(pop, 9);
    expect(usd()).toBeCloseTo(debt, 6);
    money().forEach((v, i) => expect(v).toBeCloseTo(stocks[i], 9));
    expect(child.debtPct).toBeCloseTo(0.5 * share, 1); // o PIB dos dois somados muda um pouco: o que se conserva são os dólares
    expect(child.sfc.ext).toBe(0);
    expect(w.war.truces).toEqual([{ a: c.id, b: n, until: s.tickIndex + 36 }]);
    sane(s);
    for (let y = 0; y < 50; y++) sane(run(s, 12));
  });

  it('só racha depois de um ano de guerra civil, com as regiões hostis e o centro fraco', () => {
    const s = newGame1771(21), c = mixed(s), n = s.world.countries.length, p = c.pol!;
    const born = () => (checkSecession(s, rig(0)), s.world.countries.length - n);
    p.groups.GER.loy = 0.1;
    p.groups.FA.loy = 0.2;
    expect(born()).toBe(0); // em paz
    startCivilWar(c, 0, 24);
    s.tickIndex = 11;
    expect(born()).toBe(0); // golpe frustrado ou operação secreta também esperam o ano
    s.tickIndex = 12;
    p.groups.GER.loy = 0.5;
    expect(born()).toBe(0);
    p.groups.GER.loy = 0.1;
    expect(born()).toBe(1);
  });

  it('jogador: segue no maior pedaço, com o card do sucessor, e a IA responde a crise do pedaço antigo', () => {
    const s = run(newGame1771(21), 24), c = mixed(s), w = s.world, bloc = breakawayBloc(s, c);
    s.playerId = c.id;
    run(s, 12);
    c.pol!.crisis = null;
    openCrisis(s, c, 'riot', { psi: 0.6, mass: 0.5, elite: 0.5, state: 0.5 }, rig());
    // O bloco vira a maior parte do povo
    const mine = provincesOf(w, c.id), small = structuredClone(s);
    for (const i of mine) if (!bloc.includes(i)) (w.provinces[i].pop *= 0.02);
    const total = sum(mine.map((i) => w.provinces[i].pop));
    for (const i of mine) w.provinces[i].pop *= c.pop / total;
    const child = createState(s, c.id, bloc, rig());
    expect([s.playerId, s.quarters.length, s.history.length, s.handover]).toEqual([child.id, 0, 0, null]);
    expect(c.pol!.crisis).toBeNull();
    expect(child.pol!.crisis!.id).toBe('successor');
    expect(resolveCrisis(s, 0)).toBe(true);
    sane(run(s, 36));
    // Com o bloco menor, ele fica onde está
    createState(small, c.id, bloc, rig());
    expect(small.playerId).toBe(c.id);
    expect(small.world.countries[c.id].pol!.crisis!.id).toBe('riot');
  });
});

describe('troca de país', () => {
  it('anexado com uma crise aberta: espera a escolha, e país morto ou fronteira não servem', () => {
    const s = run(newGame1771(31), 6), [a, b] = neighbors(s, 1);
    s.playerId = a.id;
    run(s, 6);
    a.pol!.crisis = null;
    openCrisis(s, a, 'riot', { psi: 0.6, mass: 0.5, elite: 0.5, state: 0.5 }, rig());
    expect(chooseCountry(s, b.id)).toBe(false); // sem ter perdido o país, ninguém troca de lado
    transferProvinces(s, a.id, b.id, provincesOf(s.world, a.id));
    expect(s.handover).toEqual({ lostName: a.name, annexerId: b.id });
    expect(finite(serialize(s))).toBe(true);
    step(s, [{ kind: 'setLever', lever: 'land', value: 3, tickIndex: s.tickIndex }]); // mês corre sem o jogador
    const frontier = s.world.countries.find((c) => c.archetype === 'fronteira')!;
    for (const id of [a.id, frontier.id, 999, -1]) expect(chooseCountry(s, id)).toBe(false);
    step(s, [{ kind: 'chooseCountry', countryId: b.id, tickIndex: s.tickIndex }]);
    expect([s.playerId, s.handover, s.history.length]).toEqual([b.id, null, 1]);
    sane(run(s, 36));
  });
});

/** Só as crises dadas podem abrir. */
const only = (c: Country, ...ids: CrisisId[]) => (c.pol!.cooldown = Object.fromEntries(Object.keys(CRISES).filter((k) => !ids.includes(k as CrisisId)).map((k) => [k, 1e9])));
/** Trégua entre todos os soberanos, menos os dados: só a guerra do teste acontece. */
const calm = (s: GameState, ...free: number[]) => {
  for (const a of sovs(s)) for (const b of sovs(s)) if (a.id < b.id && !(free.includes(a.id) && free.includes(b.id))) s.world.war.truces.push({ a: a.id, b: b.id, until: 1e9 });
};
/** Uma guerra em curso entre vizinhos, com o mundo quieto em volta. */
const fight = (seed = 41, ok?: (a: Country, b: Country) => boolean, n = 4) => {
  const s = run(newGame1771(seed), 12), [b, a] = neighbors(s, n, ok && ((x, y) => ok(y, x)));
  calm(s);
  s.world.dip.pacts = [];
  return { s, a, b, war: startWar(s, a.id, b.id, 'conquest', rig()) };
};
const isAlly = (s: GameState, a: Country, b: Country) => s.world.dip.pacts.push({ a: a.id, b: b.id, kind: 'ally', since: 0 });

describe('poder de combate', () => {
  it('um industrial da Era 2 vence um agrário com três vezes mais gente', () => {
    const s = newGame1771(1), [a, b] = neighbors(s, 1);
    Object.assign(a, { era: 2, cest: 0.6, uknow: 0.8 });
    a.econ.aInd = (3 * a.econ.yAgr) / (a.econ.agrLabor * a.pop);
    a.econ.theta = 0.35;
    a.mil.doctrine = 'LEVEE'; // nas partidas de 100 anos, todo industrial chega à Era 2 com ela ou com a guerra total
    output(a, s.world.provinces[a.capital].coastal);
    b.pop = 3 * a.pop;
    output(b, s.world.provinces[b.capital].coastal);
    for (const c of [a, b]) c.policy.rates.army = 3;
    expect(b.pop / a.pop).toBeCloseTo(3, 9);
    expect(combatPower(a, true)).toBeGreaterThan(1.2 * combatPower(b, true));
    // Cansaço corta até metade da moral
    const rested = combatPower(a, true);
    a.mil.ww = 1;
    expect(combatPower(a, true) / rested).toBeLessThan(0.55);
  });

  it('a distância cansa, a marinha encurta, e quem se defende tem montanha, rio, vastidão ou mar', () => {
    const s = newGame1771(3), topo = topology(3, s.world), cs = sovs(s), pairs = cs.flatMap((a) => cs.filter((b) => b !== a).map((b) => [a, b] as const));
    for (const [a, b] of pairs) {
      const reach = projection(s, a, b.id), wall = terrain(s, b, a), near = topo.adj[a.id].has(b.id);
      expect(reach).toBeGreaterThan(0);
      expect(reach).toBeLessThan(1);
      expect(wall).toBeGreaterThanOrEqual(near ? 1 : 1.3);
      expect(wall).toBeLessThan(2.4);
      if (!near && !(topo.coastal[a.id] && topo.coastal[b.id])) expect(reach).toBe(0.05);
    }
    const [a, b] = pairs.find(([a, b]) => topo.coastal[a.id] && topo.coastal[b.id])!, before = projection(s, a, b.id);
    a.econ.merc = a.econ.open = 1;
    expect(projection(s, a, b.id)).toBeGreaterThan(before);
  });
});

describe('começo da guerra', () => {
  it('trava aliança, trégua, falta de motivo, inimigo sem fronteira nem mar, colônia e portos já abertos', () => {
    const s = newGame1771(41), w = s.world, [a, b] = neighbors(s, 1), falta = (kind: 'conquest' | 'openPorts' = 'conquest') => canWar(s, a, b, kind).falta.join('; ');
    w.dip.hostility = {};
    w.dip.pacts = [];
    w.dip.hostility[`${a.id}>${b.id}`] = 0.5;
    expect(canWar(s, a, b, 'conquest')).toEqual({ ok: true, falta: [] });
    expect(falta('openPorts')).toContain('portos fechados');
    b.econ.closedPorts = true;
    expect(canWar(s, a, b, 'openPorts').ok).toBe(true);
    isAlly(s, a, b);
    expect(falta()).toContain('nenhuma aliança');
    w.dip.pacts = [];
    w.war.truces.push({ a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), until: 60 });
    expect(falta()).toContain('trégua');
    w.war.truces = [];
    startCivilWar(a, 0, 24);
    expect(falta()).toContain('paz interna');
    a.soc.civilWarUntil = -1;
    const colony = w.countries.find((c) => c.alive && !c.pol)!;
    expect([canWar(s, a, colony, 'conquest').ok, canWar(s, a, a, 'conquest').ok]).toEqual([false, false]);
    startWar(s, a.id, b.id, 'conquest', rig());
    expect(falta()).toContain('nenhuma guerra entre os dois');
    expect(sovs(s).filter((c) => c !== a && canWar(s, a, c, 'conquest').ok)).toEqual([]); // uma guerra declarada por vez
  });

  it('acaba com o acordo de comércio, sobe a hostilidade e corta o comércio só entre os dois', () => {
    const s = newGame1771(41), w = s.world, [a, b] = neighbors(s, 1);
    w.dip.pacts = [{ a: a.id, b: b.id, kind: 'fta', since: 0 }];
    const was = gravity(s), x = was.idx[a.id], y = was.idx[b.id], c = was.ids.findIndex((id) => id !== a.id && id !== b.id && was.X[x][was.idx[id]] > 0);
    const h = hostilityOf(w, b.id, a.id);
    startWar(s, a.id, b.id, 'conquest', rig());
    const now = gravity(s);
    expect(pactOf(w, a.id, b.id, 'fta')).toBeUndefined();
    expect(hostilityOf(w, b.id, a.id)).toBeGreaterThan(h);
    expect(now.X[x][y] / was.X[x][y]).toBeLessThan(0.05);
    expect(now.X[x][c] / was.X[x][c]).toBeGreaterThan(0.5);
  });

  it('o aliado de um agredido honra o pacto em cerca de 3 de cada 4 vezes; exausto, menos', () => {
    const { s, war } = fight(41), ally = sovs(s).find((c) => !war.attackers.includes(c.id) && !war.defenders.includes(c.id))!, r = mulberry32(5);
    const rate = () => sum(Array.from({ length: 2000 }, () => +honorsAlliance(s, ally, war, r))) / 2000;
    s.world.dip.hostility = {};
    s.world.dip.rivals = [];
    ally.debtPct = ally.fiscal.spending.debt = 0;
    const fresh = rate();
    expect(fresh).toBeGreaterThan(0.68);
    expect(fresh).toBeLessThan(0.96);
    ally.mil.ww = 0.6;
    expect(rate()).toBeLessThan(fresh - 0.15);
  });

  it('jogador aliado: recebe o chamado; honrar põe na guerra, recusar rompe a aliança e custa crédito', () => {
    const s = run(newGame1771(41), 12), w = s.world, [b, a] = neighbors(s, 3), me = sovs(s).find((c) => c !== a && c !== b)!;
    calm(s, a.id, me.id);
    w.war.truces = w.war.truces.filter((x) => ![x.a, x.b].every((id) => [a.id, me.id].includes(id)));
    w.dip.pacts = [];
    isAlly(s, b, me);
    s.playerId = me.id;
    me.pol!.crisis = null;
    only(me, 'callToArms');
    const war = startWar(s, a.id, b.id, 'conquest', rig());
    expect(war.called).toEqual([me.id]);
    monthWars(s, rig());
    expect(me.pol!.crisis).toMatchObject({ id: 'callToArms', trigger: { war: war.id, other: b.id, enemy: a.id } });
    const no = structuredClone(s), phi = me.phiCred;
    expect(resolveCrisis(s, 0)).toBe(true);
    expect([w.war.active[0].defenders, w.war.active[0].called]).toEqual([[b.id, me.id], []]);
    expect(resolveCrisis(no, 1)).toBe(true);
    expect([no.world.war.active[0].defenders, no.world.war.active[0].called, no.world.dip.pacts]).toEqual([[b.id], [], []]);
    expect(no.world.countries[me.id].phiCred).toBeCloseTo(phi - 0.03, 9);
  });
});

describe('o mês de guerra', () => {
  it('mobiliza, cansa, mata sem sumir com ninguém da conta, e o mapa ocupado acompanha o placar', () => {
    const { s, a, b, war } = fight(), r = mulberry32(9), pop = a.pop + b.pop;
    for (let m = 0; m < 8; m++) monthWars(s, r), s.tickIndex++;
    expect(s.world.war.active).toContain(war);
    for (const c of [a, b]) {
      expect(c.mil.mob).toBeGreaterThan(0.002);
      expect(c.mil.mob).toBeLessThanOrEqual(mobCap(c));
      expect(c.mil.ww).toBeGreaterThan(0.03);
    }
    const dead = sum(Object.values(war.casualties));
    expect(dead).toBeGreaterThan(0);
    expect(pop - a.pop - b.pop).toBeCloseTo(dead, 9);
    sane(s, false);
    const loser = war.score > 0 ? b : a;
    expect(war.occupied.length).toBe(Math.floor((Math.abs(war.score) / 100) * provincesOf(s.world, loser.id).length));
    expect(war.occupied.every((i) => s.world.provinces[i].owner === loser.id)).toBe(true);
  });

  it('o gasto da guerra vai para a dívida, e não para a demanda: emitir, tributar ou tomar emprestado dá o mesmo hiato', () => {
    const { s, a } = fight();
    for (const c of [a]) c.mil.mob = mobCap(c), (c.centralBank = false);
    const after = (['bonds', 'tax', 'fiat'] as const).map((mode) => {
      const x = structuredClone(s), c = x.world.countries[a.id];
      x.playerId = c.id; // a IA escolheria outro financiamento
      only(c);
      c.mil.finance = mode;
      x.tickIndex = 3 * Math.ceil(x.tickIndex / 3) + 3;
      x.month = 4;
      step(x, []);
      return c;
    });
    for (const c of after) expect(c.fiscal.spending.campaign).toBeGreaterThan(1);
    expect(after[1].fiscal.spending.campaign).toBeCloseTo(after[0].fiscal.spending.campaign, 2);
    expect(after[2].fiscal.spending.campaign).toBeCloseTo(0.5 * after[0].fiscal.spending.campaign, 2);
    expect(warTax(after[1])).toBeCloseTo(0.4 * after[1].fiscal.spending.campaign, 9);
    expect(after.map((c) => c.sfc.gap)).toEqual(after.map(() => expect.closeTo(after[0].sfc.gap, 9)));
    expect(after[1].debtPct - after[1].sfc.cash).toBeLessThan(after[0].debtPct - after[0].sfc.cash);
    const { T, G } = peaceBudget(after[1]);
    expect([T, G].every((v) => v > 0) && T < treasury(after[1])).toBe(true);
  });

  it('a IA paga com imposto quando o juro pesa, e o próprio imposto não a faz voltar atrás', () => {
    const { s, a } = fight();
    a.pol!.groups.GC.loy = 0.8;
    a.fiscal.lastDefault = -1;
    a.debtPct = 40;
    a.mil.mob = mobCap(a);
    const modes = Array.from({ length: 6 }, () => {
      a.fiscal.spending.debt = 0.105 * peaceBudget(a).T;
      warCabinet(s, a);
      collect(s, a);
      return a.mil.finance;
    });
    expect(warTax(a)).toBeGreaterThan(0);
    expect(new Set(modes)).toEqual(new Set(['tax']));
    // O imposto custa a lealdade dos comerciantes: quem já o cobra insiste um pouco abaixo do limite de entrada
    const next = (loy: number) => ((a.pol!.groups.GC.loy = loy), warCabinet(s, a), a.mil.finance);
    expect([next(0.38), next(0.28), next(0.38), next(0.42)]).toEqual(['tax', 'bonds', 'bonds', 'tax']);
  });

  it('a emissão suspende o Padrão-Ouro e corrói o crédito', () => {
    const { s, a } = fight();
    a.currency = 'GOLD';
    a.phiCred = 0.6;
    s.playerId = a.id;
    setFinance(a, 'fiat');
    expect([a.currency, a.phiCred]).toEqual(['MET', expect.closeTo(0.5, 9)]);
    monthWars(s, rig());
    expect(a.phiCred).toBeCloseTo(0.495, 9);
  });

  it('exaustão abre o colapso da retaguarda; pedir a paz encerra a guerra do líder e tira o aliado da dele', () => {
    const { s, a, b, war } = fight(), me = s.world.countries[b.id], open = () => me.pol!.crisis?.id;
    s.playerId = b.id;
    me.pol!.crisis = null;
    only(me, 'rearCollapse');
    me.soc.minority = 0;
    me.mil.ww = 0.85;
    step(s, []);
    expect(open()).toBe('rearCollapse');
    const ally = sovs(s).find((c) => c !== a && c !== b)!, x = structuredClone(s);
    x.world.war.active[0].defenders.push(ally.id);
    sueForPeace(x, x.world.countries[ally.id], rig());
    expect(x.world.war.active[0].defenders).toEqual([b.id]);
    expect(truceOf(x.world, ally.id, a.id)).toBeDefined();
    // Quem vence é o jogador: ele decide se aceita a rendição do outro
    const y = structuredClone(s), foe = y.world.countries[b.id], player = y.world.countries[a.id];
    y.playerId = a.id;
    foe.pol!.crisis = player.pol!.crisis = null;
    y.world.war.active[0].score = 40;
    sueForPeace(y, foe, rig());
    expect([y.world.war.active.length, player.pol!.crisis]).toMatchObject([1, { id: 'peaceOffer', trigger: { win: 1, other: b.id } }]);
    expect(resolveCrisis(y, 0)).toBe(true);
    expect(y.world.war.active.length).toBe(0);
    expect(resolveCrisis(s, 0)).toBe(true);
    expect(s.world.war.active).not.toContain(war);
    expect(truceOf(s.world, a.id, b.id)).toBeDefined();
  });

  it('com a guerra cara, as reformas do Tesouro encontram menos resistência', () => {
    const { s, a } = fight(), was = decreeShock(a, 'taxPrivileged');
    a.mil.doctrine = 'LEVEE';
    a.mil.mob = mobCap(a);
    const now = decreeShock(a, 'taxPrivileged');
    expect(now.EA!).toBeCloseTo(0.4 * was.EA!, 9);
    s.world.war.active = [];
    a.mil.ws = null;
    expect(decreeShock(a, 'taxPrivileged')).toEqual(was);
  });
});

describe('paz', () => {
  it('paz dura: terra do tamanho que o vencedor governa, indenização que o perdedor levanta, trégua, e o mundo fecha', () => {
    const { s, a, b, war } = fight(41, (a, b) => a.pop > 0.6 * b.pop), w = s.world, version = w.global.borderVersion;
    war.score = 80;
    expect(acceptsPeace(s, war, 'attackers', 'harsh').ok).toBe(true);
    const provs = cession(s, war, 'attackers', 'harsh'), { pct, years } = reparation(w, war, 'attackers', 'harsh'), n = provincesOf(w, b.id).length;
    expect(provs.length).toBeGreaterThan(0);
    expect(provs.length).toBeLessThanOrEqual(n / 2);
    expect(sum(provs.map((i) => w.provinces[i].pop))).toBeLessThanOrEqual(0.25 * a.pop);
    expect(pct / years).toBeLessThanOrEqual(0.45 * treasury(b));
    signPeace(s, war, 'attackers', 'harsh', rig());
    expect(provs.every((i) => w.provinces[i].owner === a.id)).toBe(true);
    expect([w.war.active.length, w.global.borderVersion]).toEqual([0, version + 1]);
    expect(truceOf(w, a.id, b.id)!.until).toBe(s.tickIndex + 60);
    expect([b.mil.defeatUntil, a.mil.defeatUntil]).toEqual([s.tickIndex + 36, -1]);
    expect(netReparations(w, a.id)).toBeGreaterThan(0);
    expect(netReparations(w, a.id) + netReparations(w, b.id)).toBe(0);
    let paid = 0;
    for (let m = 0; m < 60; m++) sane(run(s, 1)), (paid += +(b.alive && b.fiscal.spending.reparations > 0));
    expect(paid).toBeGreaterThan(20);
    expect(netReparations(w, a.id)).toBe(0); // o prazo acabou
  });

  it('ninguém aceita o que o placar não obriga, o cansaço baixa o preço, e a norma territorial proíbe a anexação', () => {
    const { s, war, b } = fight(41, undefined, 2), w = s.world, ok = (d: Parameters<typeof acceptsPeace>[3]) => acceptsPeace(s, war, 'attackers', d).ok;
    war.score = 20;
    expect([ok('white'), ok('moderate'), ok('harsh'), ok('annex')]).toEqual([true, false, false, false]);
    b.mil.ww = 0.6;
    expect(ok('moderate')).toBe(true);
    expect(acceptsPeace(s, war, 'attackers', 'openPorts').falta.join()).toContain('portos fechados');
    war.score = 95;
    w.global.normTerritorialIntegrity = 0.8;
    expect(acceptsPeace(s, war, 'attackers', 'annex').falta.join()).toContain('norma');
    expect(cession(s, war, 'attackers', 'harsh').length).toBeLessThanOrEqual(1);
  });

  it('anexação total: o país acaba, o aliado que sobrou sai da guerra e o mundo segue', () => {
    const { s, a, b, war } = fight(41, (a, b) => b.pop < 0.5 * a.pop && topologySize(b) <= 4, 1), w = s.world, ally = sovs(s).find((c) => c !== a && c !== b)!;
    war.defenders.push(ally.id);
    war.score = 90;
    w.global.normTerritorialIntegrity = 0;
    expect(acceptsPeace(s, war, 'attackers', 'annex')).toEqual({ ok: true, falta: [] });
    signPeace(s, war, 'attackers', 'annex', rig());
    expect([b.alive, provincesOf(w, b.id).length, w.war.active.length, ally.mil.ws]).toEqual([false, 0, 0, null]);
    for (let y = 0; y < 10; y++) sane(run(s, 12));

    function topologySize(c: Country) {
      return provincesOf(newGame1771(41).world, c.id).length;
    }
  });

  it('abrir os portos, e trocar o governante por alguém da corrente do vencedor', () => {
    const { s, a, b, war } = fight(), old = b.pol!.leader.name;
    b.econ.closedPorts = true;
    war.score = 40;
    signPeace(s, war, 'attackers', 'openPorts', rig());
    expect([b.econ.closedPorts, provincesOf(s.world, b.id).length > 0, netReparations(s.world, a.id)]).toEqual([false, true, 0]);
    const events: GameEvent[] = [];
    eventHook.on = (e) => events.push(e);
    a.pol!.leader.ideology = 'liberalism';
    Object.assign(b.pol!.ideo.share, { liberalism: 0.2 });
    Object.assign(a.axes, { pol: 0.7, lib: 0.7, leg: 0.7 });
    const { lib } = b.axes;
    removeExternalLeader(s, b, a, rig());
    expect(b.pol!.leader.name).not.toBe(old);
    expect(b.pol!.leader.ideology).toBe('liberalism');
    expect(b.axes.lib).toBeCloseTo(lib + 0.08, 9);
    expect(events).toMatchObject([{ kind: 'externalRemoval', c: b.id, other: a.id, old }]);
  });

  it('a derrota derruba o autocrata por golpe e revolta, e o eleito, só pelas urnas', () => {
    const s = newGame1771(41), king = find(s, (c) => c.regime === 'Monarquia Absoluta'), risk = (c: Country, lost: boolean) => ((c.mil.defeatUntil = lost ? 36 : -1), hazards(c, 0));
    expect(risk(king, true).coup / risk(king, false).coup).toBeGreaterThan(3.5);
    expect(risk(king, true).revolt / risk(king, false).revolt).toBeGreaterThan(3.5);
    Object.assign(king.axes, { pol: 0.8, lib: 0.8, leg: 0.8, her: 0, pers: 0.2 });
    king.regime = 'Democracia Parlamentar';
    expect(risk(king, true).coup).toBeCloseTo(risk(king, false).coup, 12);
    expect(risk(king, true).abdication / risk(king, false).abdication).toBeGreaterThan(1.3);
  });
});

describe('guerra do jogador', () => {
  it('vencendo, recebe a oferta; recusar cala o inimigo por 6 meses; na derrota total, a paz é ditada', () => {
    const { s, a, b, war } = fight(41, (a, b) => a.pop > 0.6 * b.pop), offer = () => a.pol!.crisis?.id;
    s.playerId = a.id;
    a.pol!.crisis = null;
    only(a, 'peaceOffer');
    war.score = 85;
    monthWars(s, rig());
    expect(offer()).toBe('peaceOffer');
    expect(a.pol!.crisis!.trigger).toMatchObject({ war: war.id, other: b.id, win: 1 });
    expect(a.pol!.crisis!.trigger.provs).toBeGreaterThan(0);
    expect(resolveCrisis(s, 1)).toBe(true);
    for (let m = 0; m < 5; m++) s.tickIndex++, (war.score = 85), monthWars(s, rig()), expect(offer()).toBeUndefined();
    s.tickIndex++;
    war.score = 85;
    monthWars(s, rig());
    expect(offer()).toBe('peaceOffer');
    const yes = structuredClone(s), before = provincesOf(s.world, a.id).length;
    expect(resolveCrisis(yes, 0)).toBe(true);
    expect([yes.world.war.active.length, provincesOf(yes.world, a.id).length > before]).toEqual([0, true]);
    a.pol!.crisis = null;
    war.score = -100;
    a.mil.ww = 1;
    monthWars(s, rig());
    if (Math.abs(war.score) >= 100) expect(s.world.war.active.length).toBe(0);
  });

  it('comandos: declarar, financiar e propor a paz; recusa vira evento; só o líder assina', () => {
    const s = run(newGame1771(41), 12), w = s.world, [b, a] = neighbors(s, 3), events: GameEvent[] = [], send = (body: CommandBody) => step(s, [{ ...body, tickIndex: s.tickIndex }]);
    calm(s, a.id, b.id);
    w.dip.pacts = [];
    w.dip.hostility[`${a.id}>${b.id}`] = 0.6;
    s.playerId = a.id;
    only(a);
    eventHook.on = (e) => events.push(e);
    send({ kind: 'war', action: 'declare', target: b.id, warKind: 'conquest' });
    expect(w.war.active).toMatchObject([{ attackers: [a.id], defenders: expect.arrayContaining([b.id]) }]);
    const { id } = w.war.active[0];
    send({ kind: 'war', action: 'finance', mode: 'tax' });
    expect(a.mil.finance).toBe('tax');
    w.war.active[0].score = 0;
    send({ kind: 'war', action: 'peace', warId: id, demand: 'harsh' });
    expect(events.some((e) => e.kind === 'peace' && e.ok === false)).toBe(true);
    expect(w.war.active.length).toBe(1);
    w.war.active[0].score = 0; // o placar andou no mês da recusa, e a paz branca pede 0 ou mais
    send({ kind: 'war', action: 'peace', warId: id, demand: 'white' });
    expect(w.war.active.length).toBe(0);
    send({ kind: 'war', action: 'peace', warId: id, demand: 'white' }); // a guerra já acabou: nada acontece
    send({ kind: 'war', action: 'declare', target: 999, warKind: 'conquest' });
    expect(w.war.active.length).toBe(0);
  });

  it('fila: repetir a proposta cancela, mudar os termos troca, e outra guerra não interfere', () => {
    const q: Command[] = [], { rates } = newGame1771(41).world.countries[0].policy, body = (warId: number, demand: 'white' | 'harsh'): CommandBody => ({ kind: 'war', action: 'peace', warId, demand });
    const send = (warId: number, demand: 'white' | 'harsh') => (issue(q, body(warId, demand), 5, rates), q.map((c) => ({ ...c })));
    expect(send(1, 'white')).toEqual([{ ...body(1, 'white'), tickIndex: 5 }]);
    expect(send(1, 'harsh')).toEqual([{ ...body(1, 'harsh'), tickIndex: 5 }]);
    expect(send(2, 'white').length).toBe(2);
    expect(send(1, 'harsh')).toEqual([{ ...body(2, 'white'), tickIndex: 5 }]);
  });

  it('replay: guerra, paz aceita entre dois ticks, anexação e troca de país dão a mesma partida', () => {
    const base = run(newGame1771(41), 12), [b, a] = neighbors(base, 1, (b, a) => provincesOf(base.world, b.id).length <= 4 && b.pop < 0.5 * a.pop);
    calm(base);
    base.world.dip.pacts = [];
    base.playerId = b.id;
    b.pol!.crisis = null;
    only(b, 'peaceOffer');
    const war = startWar(base, a.id, b.id, 'conquest', rig());
    base.world.global.normTerritorialIntegrity = 0;
    a.pol!.leader.tMil = 1;
    expect(ambitious(a)).toBe(true);
    war.score = 90;
    monthWars(base, rig());
    expect(b.pol!.crisis!.id).toBe('peaceOffer');
    const live = deserialize(serialize(base)), log = deserialize(serialize(base)), heir = sovs(base).find((c) => c.id !== a.id && c.id !== b.id)!.id;
    expect(resolveCrisis(live, 0)).toBe(true); // o Worker resolve na hora, com a partida entre dois ticks
    expect(live.handover).not.toBeNull();
    expect(chooseCountry(live, heir)).toBe(true);
    step(live, []);
    const at = log.tickIndex;
    step(log, [{ kind: 'crisisChoice', option: 0, tickIndex: at }, { kind: 'chooseCountry', countryId: heir, tickIndex: at }]);
    expect(serialize(log)).toBe(serialize(live));
    expect(live.playerId).toBe(heir);
    run(live, 60);
    run(log, 60);
    expect(serialize(log)).toBe(serialize(live));
  });
});

describe('a IA e a guerra', () => {
  it('em 100 anos: guerras começam e acabam, democracias não se atacam, o mundo fecha, e a mesma semente repete tudo', { timeout: 90000 }, () => {
    const play = (seed: number) => {
      const s = newGame1771(seed), n: Record<string, number> = {}, started = new Map<number, number>();
      let clash = 0, longest = 0;
      eventHook.on = (e, at) => {
        n[e.kind] = (n[e.kind] ?? 0) + 1;
        if (e.kind === 'war' && !e.allied) clash += +[e.c, e.other!].every((id) => at.world.countries[id].regime.startsWith('Democracia'));
      };
      for (let m = 0; m < 1200; m++) {
        step(s, []);
        for (const x of s.world.war.active) started.set(x.id, x.started), (longest = Math.max(longest, s.tickIndex - x.started));
        if (m % 12 === 0) closed(s);
      }
      sane(s);
      return { n, clash, longest, save: serialize(s) };
    };
    const [x, y] = [play(5), play(1001)];
    for (const g of [x, y]) {
      expect(g.n.war).toBeGreaterThan(3);
      expect(g.n.peace + (g.n.annexed ?? 0)).toBeGreaterThan(3);
      expect(g.clash).toBe(0);
      expect(g.longest).toBeLessThanOrEqual(73);
    }
    expect(play(5).save).toBe(x.save);
  });

  it('o vizinho rival que se arma puxa o exército, e a derrota também', () => {
    const s = newGame1771(41), [a, b] = neighbors(s, 1);
    s.world.dip.hostility = {};
    s.world.dip.rivals = [[Math.min(a.id, b.id), Math.max(a.id, b.id)]];
    for (const c of sovs(s)) c.policy.rates.army = c.policy.target.army;
    expect(armsRace(s, a)).toBe(0);
    b.policy.rates.army += 2;
    expect(armsRace(s, a)).toBeCloseTo(1.3, 9);
    a.mil.defeatUntil = 36;
    expect(armsRace(s, a)).toBeCloseTo(2.3, 9);
  });

  it('o último soberano do mundo segue sozinho', () => {
    const s = run(newGame1771(41), 12), [last, ...rest] = sovs(s);
    for (const c of rest) transferProvinces(s, c.id, last.id, provincesOf(s.world, c.id));
    expect(sovs(s)).toEqual([last]);
    sane(run(s, 36));
  });
});
