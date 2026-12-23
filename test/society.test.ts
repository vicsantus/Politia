// Fase 3b: coortes, escola, cidades, cercamentos, povos, GER e revolta regional.
import { afterEach, describe, expect, it } from 'vitest';
import type { Command } from '../src/engine/commands.ts';
import { takeoff } from '../src/engine/economy/industry.ts';
import { output } from '../src/engine/economy/organic.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain, SERIES, VALUE } from '../src/engine/explain.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { dataError, seen, seenPol, type SeenKey } from '../src/engine/observed.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { GROUPS, target } from '../src/engine/systems/groups.ts';
import { decree, enactDue, setLever } from '../src/engine/systems/policy.ts';
import { ageYear, informal, lifeExpectancy, quarterCities, stable, yearRegions, yearSociety } from '../src/engine/systems/society.ts';
import { quarterFiscal, revenueOf, spending } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type GameState } from '../src/engine/types.ts';
import { paint } from '../src/ui/lenses.ts';
import { keepPeace, stripSociety } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const find = (s: GameState, ok: (c: Country) => boolean) => s.world.countries.find((c) => c.pol && ok(c))!;
const own = (s: GameState, c: Country) => s.world.provinces.filter((p) => p.owner === c.id);
const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
/** Roda meses resolvendo as crises do jogador com a primeira opção livre. */
function run(s: GameState, months: number, cmds: (t: number) => Command[] = () => []) {
  for (let m = 0; m < months; m++) {
    if (s.world.countries[s.playerId]?.pol?.crisis) for (let k = 0; !resolveCrisis(s, k); k++);
    step(s, cmds(s.tickIndex));
  }
}
/** Partida com um soberano dividido: minoria de pelo menos 15%. */
function divided(seed = 5) {
  const s = newGame1771(seed), c = find(s, (c) => c.soc.minority > 0.15 && c.cest > 0.2 && c.policy.rates.land >= 2);
  s.playerId = c.id;
  return { s, c };
}

describe('coortes (doc 3 §1)', () => {
  it('a população de 5 caixas vive o que a tábua promete', () => {
    // População parada: nascimentos = mortes, então pessoas ÷ nascimentos = expectativa de vida
    for (const e0 of [25, 32, 40, 60]) {
      let ages = [1, 1, 1, 1, 1];
      for (let t = 0; t < 600; t++) {
        const next = ageYear(ages, 0, e0);
        next[0] += 1;
        ages = next;
      }
      expect(sum(ages)).toBeCloseTo(e0, 1);
    }
    expect(lifeExpectancy(1)).toBeLessThan(lifeExpectancy(0.5));
  });

  it('TFR 5 com e0 30 cresce ~0,5% ao ano, com ~28% de jovens entre os adultos', () => {
    const { growth, ages } = stable(5, 30);
    expect(growth).toBeGreaterThan(0.003);
    expect(growth).toBeLessThan(0.007);
    expect(ages[1] / (1 - ages[0])).toBeCloseTo(0.28, 1);
  });

  it('salário alto faz a população crescer mais; fome mata por cima sem negativos', () => {
    const grow = (wage: number, famine = 0) => {
      const s = newGame1771(4), c = find(s, (c) => c.archetype === 'agrario'), p0 = c.pop;
      c.econ.kappa *= wage;
      output(c, false);
      for (let y = 0; y < 30; y++) yearSociety(c, s.world.provinces, famine, s.world.global);
      expect(c.soc.ages.every((p) => p > 0)).toBe(true);
      expect(sum(c.soc.ages)).toBeCloseTo(c.pop, 9);
      return c.pop / p0;
    };
    expect(grow(1.3)).toBeGreaterThan(grow(1) * 1.05);
    expect(grow(0.7)).toBeLessThan(grow(1) * 0.95);
    expect(grow(1, 0.04)).toBeLessThan(grow(1) * 0.4);
  });

  it('a partida nasce parada: TFR, e0 e urbanização nos alvos', () => {
    const s = newGame1771(8);
    for (const c of s.world.countries) {
      const d = { ...c.demo };
      quarterCities(c);
      yearSociety(c, s.world.provinces, 0, s.world.global);
      expect(c.demo.urban, c.name).toBeCloseTo(d.urban, 9);
      expect(c.demo.tfr, c.name).toBeCloseTo(d.tfr, 9);
      expect(c.demo.e0, c.name).toBeCloseTo(d.e0, 9);
      expect(informal(c) + c.sfc.u).toBeCloseTo(0.25, 9); // sem emprego formal
    }
  });
});

describe('escola', () => {
  const school = (spend: number, years: number) => {
    const s = newGame1771(6), c = find(s, (c) => c.archetype === 'agrario');
    c.fiscal.spending.schools = spend;
    for (let y = 0; y < years; y++) yearSociety(c, s.world.provinces, 0, s.world.global);
    return { young: c.soc.lit[1], old: c.soc.lit[4], adults: c.demo.literacy };
  };

  it('muda os jovens em 20 anos, os adultos depois e os velhos por último', () => {
    const a = school(0, 20), b = school(2, 20), late = school(2, 60);
    expect(b.young - a.young).toBeGreaterThan(0.08);
    expect(b.adults - a.adults).toBeLessThan(0.7 * (b.young - a.young));
    expect(b.old - a.old).toBeLessThan(0.15 * (b.young - a.young));
    expect(late.adults).toBeGreaterThan(b.adults + 0.1);
  });

  it('1% do PIB em escolas custa 1% do PIB', () => {
    const s = newGame1771(6), c = find(s, (c) => c.cest > 0.2), before = spending(c);
    expect(setLever(s, c, 'schools', 1)).toBe(true);
    quarterFiscal(s, c);
    expect(c.fiscal.spending.schools).toBe(1);
    expect(spending(c) - before).toBeCloseTo(1, 1);
  });
});

describe('cidades (Harris–Todaro)', () => {
  it('mais emprego na cidade cria também mais informais', () => {
    const s = newGame1771(6), c = find(s, (c) => c.archetype === 'maritimo');
    const before = informal(c) * c.demo.urban;
    c.econ.theta = 0.2;
    output(c, true);
    for (let q = 0; q < 80; q++) quarterCities(c);
    expect(c.soc.jobs).toBeGreaterThan(0.75 * 0.15);
    expect(informal(c) * c.demo.urban).toBeGreaterThan(before);
  });

  it('províncias somam a população sempre e os urbanos em janeiro, com a cidade crescendo ou encolhendo', () => {
    for (const urban of [0.85, 0.6, 0.04]) {
      const s = newGame1771(7);
      for (const c of s.world.countries) {
        c.demo.urban = urban;
        s.world.provinces[c.capital].urb = 0.95; // save de antes do teto estrito
        yearRegions(c, s.world.provinces);
        const mine = own(s, c);
        expect(sum(mine.map((p) => p.pop)) / c.pop, c.name).toBeCloseTo(1, 9);
        expect(sum(mine.map((p) => p.pop * p.urb)) / c.pop, c.name).toBeCloseTo(urban, 9);
        expect(mine.every((p) => p.pop > 0 && p.urb >= 0 && p.urb <= 0.9 + 1e-9), c.name).toBe(true);
      }
    }
  });

  it('100 anos de partida: somas certas, nada negativo, coortes = população', () => {
    const s = newGame1771(31);
    for (let m = 0; m < 1200; m++) {
      step(s, []);
      if (m % 50) continue;
      for (const c of s.world.countries.filter((c) => c.alive)) {
        expect(sum(own(s, c).map((p) => p.pop)) / c.pop, c.name).toBeCloseTo(1, 6);
        expect(sum(c.soc.ages) / c.pop, c.name).toBeCloseTo(1, 9);
      }
    }
    expect(s.world.provinces.every((p) => !p.land || (p.pop > 0 && p.urb >= 0 && p.urb <= 0.9 + 1e-9))).toBe(true);
    expect(finite(s)).toBe(true);
  });
});

describe('cercamentos (B2)', () => {
  it('terra cercada: +15% no campo, −5% no salário; com 0 nada muda', () => {
    const s = newGame1771(6), c = find(s, () => true);
    output(c, true);
    const { yAgr } = c.econ, w = c.wageRatio;
    c.econ.enclosure = 1;
    output(c, true);
    expect(c.econ.yAgr / yAgr).toBeCloseTo(1.15, 9);
    expect(c.wageRatio / w).toBeCloseTo(0.95, 9);
  });

  it('proibir freia a indústria a 60% e tira a promoção da fila; promover tira a proibição', () => {
    const s = newGame1771(6), c = find(s, (c) => c.cest > 0.2 && takeoff(s, c).irr > takeoff(s, c).hurdle);
    const free = takeoff(s, c).dTheta;
    expect(decree(s, c, 'promoteEnclosures')).toBe(true);
    expect(decree(s, c, 'banEnclosures')).toBe(true);
    expect([c.econ.enclosing, c.policy.pending]).toEqual(['banned', []]);
    expect(takeoff(s, c).dTheta).toBeCloseTo(0.6 * free, 9);
    expect(decree(s, c, 'promoteEnclosures')).toBe(true);
    s.tickIndex += 12;
    enactDue(s, c);
    expect(c.econ.enclosing).toBe('promoted');
  });

  it('aparece no "Por quê?" do salário, e as causas fecham o total', () => {
    const s = newGame1771(6), c = find(s, (c) => c.cest > 0.2);
    s.playerId = c.id;
    c.econ.enclosing = 'promoted';
    run(s, 25);
    const a = s.quarters[0], b = s.quarters.at(-1)!;
    // Só os cercamentos mudam: a única causa é a terra comum
    const only = { ...structuredClone(a), econ: { ...structuredClone(a.econ), enclosure: b.econ.enclosure } };
    output(only, s.world.provinces[c.capital].coastal);
    const e = explain('wage', s, [a, only], only)!;
    expect(e.drivers[0].key).toBe('commons');
    expect(e.drivers[0].delta).toBeLessThan(0);
    expect(sum(e.drivers.map((d) => d.delta))).toBeCloseTo(e.total, 9);
  });
});

describe('povos e GER', () => {
  it('peso 0 sem minoria; nenhum soberano nasce em revolta', () => {
    let divided = 0;
    for (let seed = 100; seed < 130; seed++)
      for (const c of newGame1771(seed).world.countries) {
        if (!c.pol) continue;
        const g = c.pol.groups.GER;
        if (c.soc.minority === 0) expect(g.w).toBe(0);
        else expect(g.w).toBeGreaterThan(0);
        if (c.soc.minority >= 0.1) divided++;
        expect(g.loy, c.name).toBeGreaterThanOrEqual(0.3);
        expect(c.soc.rq).toBeGreaterThanOrEqual(0);
        expect(c.soc.rq).toBeLessThanOrEqual(1);
      }
    expect(divided).toBeGreaterThan(100);
  }, 20_000); // gera 30 mundos, com os outros arquivos disputando a CPU

  it('terra acima do costume, centralização e escola oficial irritam; autonomia acalma', () => {
    const { s, c } = divided();
    const base = target(s, c, 'GER');
    c.policy.rates.land += 3;
    expect(target(s, c, 'GER')).toBeCloseTo(base - 0.1, 9);
    c.policy.rates.schools = 1;
    expect(target(s, c, 'GER')).toBeCloseTo(base - 0.15, 9);
    c.soc.autonomy = true;
    expect(target(s, c, 'GER')).toBeGreaterThanOrEqual(base + 0.05 - 1e-9);
  });

  it('autonomia e sabotagem das regiões custam imposto da terra', () => {
    const { s, c } = divided(), full = revenueOf(s, c, 'land');
    c.soc.autonomy = true;
    expect(revenueOf(s, c, 'land') / full).toBeCloseTo(1 - 0.25 * c.soc.minority, 9);
    c.soc.autonomy = false;
    c.pol!.groups.GER.loy = 0.2;
    expect(revenueOf(s, c, 'land')).toBeLessThan(full);
  });

  it('a revolta abre pelo step, respeita a trava e a opção 2 trava com autonomia na fila ou concedida', () => {
    const { s, c } = divided();
    const quiet = () => GROUPS.forEach((g) => (c.pol!.groups[g].loy = g === 'GER' ? 0.1 : 0.7));
    for (const k of Object.keys(c.pol!.cooldown)) c.pol!.cooldown[k as 'riot'] = 1e6;
    quiet();
    step(s, []);
    expect(c.pol!.crisis).toBeNull(); // carência de 12 meses
    c.pol!.cooldown.regional = 0;
    quiet();
    step(s, []);
    expect(c.pol!.crisis?.id).toBe('regional');
    expect(resolveCrisis(s, 1)).toBe(true);
    expect(c.policy.pending.map((p) => p.id)).toEqual(['autonomy']);
    expect(optionOk(s, c, 'regional', 1)).toBe(false); // na fila
    quiet();
    step(s, []);
    expect(c.pol!.crisis).toBeNull(); // trava de 36 meses
    s.tickIndex += 6;
    enactDue(s, c);
    expect(c.soc.autonomy).toBe(true);
    expect(optionOk(s, c, 'regional', 1)).toBe(false); // concedida
    c.policy.rates.land = 1;
    expect([0, 2].map((k) => optionOk(s, c, 'regional', k))).toEqual([true, false]);
  });
});

describe('estado observado', () => {
  const KEYS: SeenKey[] = ['gdp', 'wage', 'pop', 'urban', 'literacy', 'tfr', 'e0', 'unemp', 'gini', 'iq', 'trust', 'crime'];

  it('a faixa contém o valor real em qualquer semente, até com o desvio no limite, e nada muda no estado', () => {
    const s = newGame1771(16), c = find(s, (c) => c.archetype === 'agrario'), before = serialize(s);
    let widest = 0;
    for (let seed = 0; seed < 200; seed++)
      for (const k of KEYS) {
        const real = VALUE[k](c), { value, lo, hi } = seen(seed, 1780, c, k);
        expect(lo).toBeLessThanOrEqual(real * (1 + 1e-12));
        expect(hi).toBeGreaterThanOrEqual(real * (1 - 1e-12));
        widest = Math.max(widest, Math.abs(Math.log(value / real)) / dataError(c));
      }
    expect(widest).toBeGreaterThan(0.99);
    expect(serialize(s)).toBe(before);
  });

  it('o cadastro estreita a faixa; proporções não passam de 100%; a estimativa não salta de um ano para o outro', () => {
    const c = structuredClone(find(newGame1771(16), (c) => c.archetype === 'agrario')), wide = dataError(c);
    for (let y = 1771; y < 1870; y++) expect(Math.abs(seen(16, y + 1, c, 'gdp').value / seen(16, y, c, 'gdp').value - 1)).toBeLessThan(0.2 * wide + 0.01);
    c.demo.literacy = 0.99;
    for (let seed = 0; seed < 50; seed++) expect(seen(seed, 1780, c, 'literacy').hi).toBeLessThanOrEqual(1);
    c.kcad = 1;
    expect(dataError(c)).toBeLessThan(wide);
    c.fiscal.lAdm = 1;
    expect(dataError(c)).toBeCloseTo(0.01, 12);
  });

  it('o histórico guarda a estimativa da época; Tesouro e dívida ficam exatos, e Ψ é o relatório sob censura', () => {
    const s = newGame1771(16), c = find(s, (c) => c.archetype === 'agrario');
    s.playerId = c.id;
    step(s, []);
    const row = s.history[0].slice(1);
    expect(c.policy.rates.censorship).toBeGreaterThan(50);
    SERIES.forEach((k, i) => expect(row[i], k).toBe(k === 'psi' ? seenPol(s.seed, 1771, c, k).value : KEYS.includes(k as SeenKey) ? seen(s.seed, 1771, c, k as SeenKey).value : VALUE[k](c)));
  });
});

describe('lentes da sociedade', () => {
  it('Identidade separa o povo da capital das minorias, e Agitação mostra a região desleal sem pintar o núcleo', () => {
    const s = newGame1771(17), { provinces: P } = s.world, c = find(s, (c) => c.soc.minority > 0.2);
    const id = paint('identidade', s.world, [], 17, 1771);
    P.forEach((p, i) => p.land && expect(id.fill[i] === id.legend[0].color).toBe(p.people === P[s.world.countries[p.owner].capital].people));
    c.policy.rates.censorship = 50; // até aqui a lente lê o valor real
    c.pol!.psi.v = 0.2;
    c.pol!.groups.GER.loy = 0.25;
    const heat = paint('agitacao', s.world, [], 17, 1771);
    P.forEach((p, i) => p.owner === c.id && expect(heat.fill[i]).toBe(heat.legend[p.people === P[c.capital].people ? 1 : 4].color));
    const urb = paint('urbanizacao', s.world, [], 17, 1771);
    P.forEach((p, i) => p.land && expect(urb.legend.map((l) => l.color)).toContain(urb.fill[i]));
  });
});

describe('saves (v7)', () => {
  it('v6 com indústria: mesma economia, cidades paradas, GER e carência; segue sem NaN', () => {
    const s = keepPeace(newGame1771(15)); // semente em que nenhum Estado morre até 1831
    s.playerId = find(s, (c) => c.soc.minority > 0.1).id;
    run(s, 720);
    const old: any = { ...stripSociety(JSON.parse(serialize(s))), schemaVersion: 6 }, v6 = structuredClone(old);
    const m = migrate(v6);
    expect(m.schemaVersion).toBe(SCHEMA_VERSION);
    expect(m.world.countries.some((c) => c.econ.theta > 0.1)).toBe(true);
    m.world.countries.forEach((c, i) => {
      const o = old.world.countries[i];
      expect([c.gdpPerCap, c.wageRatio, c.pop, c.demo.urban, c.demo.literacy]).toEqual([o.gdpPerCap, o.wageRatio, o.pop, o.demo.urban, o.demo.literacy]);
      if (c.soc.j0 > 0) {
        quarterCities(c);
        expect(c.demo.urban, c.name).toBeCloseTo(o.demo.urban, 9);
      }
      if (c.pol) expect(c.pol.cooldown.regional).toBe(m.tickIndex + 12);
      if (c.pol) expect(sum(GROUPS.map((g) => c.pol!.groups[g].w))).toBeCloseTo(1, 9);
    });
    expect(m.history.every((row) => row.length === 1 + SERIES.length && row.slice(8, -1).every((v) => v > 0))).toBe(true);
    run(m, 60);
    expect(finite(m)).toBe(true);
  });

  it('replay determinístico e save < 1 MB', () => {
    const play = () => {
      const s = newGame1771(15);
      s.playerId = find(s, (c) => c.cest > 0.2).id;
      run(s, 120, (t) => (t === 5 ? [{ kind: 'setLever', lever: 'schools', value: 0.5, tickIndex: 5 }, { kind: 'decree', id: 'promoteEnclosures', tickIndex: 5 }] : []));
      return s;
    };
    const a = play(), json = serialize(a);
    expect(json).toBe(serialize(play()));
    expect(json.length).toBeLessThan(1_000_000);
    expect(deserialize(json)).toEqual(a);
  });
});
