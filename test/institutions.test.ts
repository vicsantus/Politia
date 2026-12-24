// Fase 4a: integridade, capacidade estatal, valores por coorte, confiança, crime, censura, 5 decretos, 3 crises e save v9.
import { afterEach, describe, expect, it } from 'vitest';
import { CRISES } from '../src/engine/content/crises.ts';
import { TAXES } from '../src/engine/content/levers.ts';
import { takeoff } from '../src/engine/economy/industry.ts';
import { output } from '../src/engine/economy/organic.ts';
import { quarterSfc } from '../src/engine/economy/sfc.ts';
import { eventHook } from '../src/engine/events.ts';
import { explain, SERIES, shown, VALUE } from '../src/engine/explain.ts';
import { MODERN_TAXES } from '../src/engine/content/levers.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { censored, seenPol } from '../src/engine/observed.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { deserialize, migrate, serialize } from '../src/engine/save.ts';
import { checkCrises, optionOk, resolveCrisis } from '../src/engine/systems/crises.ts';
import { COALITION, GROUPS, target } from '../src/engine/systems/groups.ts';
import { decree, enactDue, setLever } from '../src/engine/systems/policy.ts';
import { psiParts, updatePsi } from '../src/engine/systems/psi.ts';
import { checkRegime } from '../src/engine/systems/regime.ts';
import { crimeTarget, eviTarget, quarterCities, trustTarget, yearSociety } from '../src/engine/systems/society.ts';
import { defaultDebt, emptyMil, inTrap, iqTarget, leak, quarterFiscal, revenueOf, treasury, yearFiscal } from '../src/engine/systems/state.ts';
import { step } from '../src/engine/tick.ts';
import { SCHEMA_VERSION, type Country, type CrisisId, type DecreeId, type GameState } from '../src/engine/types.ts';
import { available } from '../src/engine/unlock.ts';
import { keepPeace, stripInstitutions } from './helpers.ts';

afterEach(() => (eventHook.on = undefined));

const finite = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : !v || typeof v !== 'object' || Object.values(v).every(finite));
const find = (s: GameState, ok: (c: Country) => boolean = () => true) => s.world.countries.find((c) => c.pol && ok(c))!;
/** Primeiro soberano que serve, em várias sementes. */
function pick(ok: (c: Country) => boolean, seed = 1000): { s: GameState; c: Country } {
  for (; seed < 1100; seed++) {
    const s = newGame1771(seed), c = find(s, ok);
    if (c) return { s, c };
  }
  throw new Error('nenhum país serve');
}
const FREE = { lib: 0.8, leg: 0.7 };
/** Todas as crises travadas, menos uma. */
const only = (c: Country, id: CrisisId) => (c.pol!.cooldown = Object.fromEntries(Object.keys(CRISES).filter((k) => k !== id).map((k) => [k, 1e9])));
const enact = (s: GameState, c: Country, id: DecreeId) => {
  expect(decree(s, c, id, true), id).toBe(true); // negocia: quem perde com o decreto pode vetar (regime4b.test.ts)
  s.tickIndex = c.policy.pending.find((p) => p.id === id)!.due;
  enactDue(s, c);
};

describe('partida', () => {
  it('ninguém nasce em revolta, e integridade, confiança e crime nascem na própria meta', () => {
    for (let seed = 1000; seed < 1030; seed++)
      for (const c of newGame1771(seed).world.countries) {
        if (!c.pol) continue;
        expect(c.pol.groups.IE.loy, `${seed} ${c.name} IE`).toBeGreaterThanOrEqual(0.3);
        if (c.soc.minority > 0) expect(c.pol.groups.GER.loy, `${seed} ${c.name} GER`).toBeGreaterThanOrEqual(0.3);
        expect([c.fiscal.iq, c.soc.trustGen, c.soc.crime]).toEqual([iqTarget(c), trustTarget(c), crimeTarget(c)]);
      }
  }, 20_000); // gera 30 mundos, com os outros arquivos disputando a CPU
});

describe('integridade e capacidade estatal', () => {
  /** Δiq de um ano com a integridade `off` acima ou abaixo da meta. */
  const year = (c: Country, off: number) => {
    const x = structuredClone(c), from = iqTarget(c) + off;
    x.fiscal.iq = from;
    yearFiscal(x);
    return (x.fiscal.iq - from) / (iqTarget(x) - from);
  };

  it('cai mais de 3 vezes mais rápido do que sobe, e a armadilha freia a subida', () => {
    const { c } = pick((c) => iqTarget(c) > 0.35 && iqTarget(c) < 0.45 && c.soc.trustGen > 0.25);
    expect(year(c, 0.2)).toBeCloseTo(0.16, 9);
    expect(year(c, -0.2)).toBeCloseTo(0.045, 9);
    c.soc.trustGen = 0.1;
    expect(year(c, -0.2)).toBeCloseTo(0.3 * 0.045, 9);
    c.fiscal.bigBangUntil = 1e9;
    expect(year(c, -0.2)).toBeCloseTo(0.1, 9);
  });

  it('o Big Bang rende mais de 0,05 em 10 anos, e parte se perde depois', () => {
    let n = 0;
    for (let seed = 1000; seed < 1010; seed++)
      for (const c of newGame1771(seed).world.countries) {
        if (!c.pol || !inTrap(c)) continue;
        const run = (x: Country) => { for (let y = 0; y < 10; y++) yearFiscal(x); return x.fiscal.iq; };
        const still = structuredClone(c), reform = structuredClone(c);
        reform.fiscal.bigBangUntil = 1e9;
        const peak = run(reform);
        expect(peak - run(still), c.name).toBeGreaterThan(0.05);
        reform.fiscal.bigBangUntil = -1;
        expect(run(reform)).toBeLessThan(peak);
        n++;
      }
    expect(n).toBeGreaterThan(10);
  });

  it('guerra e burocracia sabotando nunca levam a capacidade estatal abaixo de 0,20 nem a receita a zero', () => {
    const { s, c } = pick((c) => c.cest < 0.3);
    c.soc.civilWarUntil = 1e9;
    for (let y = 0; y < 60; y++) (c.pol!.groups.BUR.loy = 0.1), yearFiscal(c), quarterFiscal(s, c), expect(c.cest).toBeGreaterThanOrEqual(0.2);
    expect(treasury(c)).toBeGreaterThan(0);
  });
});

describe('confiança, valores e guerra', () => {
  const year = (s: GameState, c: Country, prep: (c: Country) => void) => {
    const x = structuredClone(c);
    prep(x);
    yearSociety(x, structuredClone(s.world.provinces), 0, s.world.global);
    return x.soc;
  };

  it('safra ruim não derruba a confiança; recessão forte e calote derrubam; a guerra não conta em dobro', () => {
    const { s, c } = pick((c) => c.soc.trustGen > 0.3), coastal = s.world.provinces[c.capital].coastal;
    const base = year(s, c, () => {}).trustGen, drop = (prep: (c: Country) => void) => base - year(s, c, prep).trustGen;
    expect(drop((x) => ((x.econ.harvest = 0.7), output(x, coastal)))).toBeCloseTo(0, 9);
    expect(drop((x) => (x.sfc.gap = -0.02))).toBeCloseTo(0, 9);
    expect(drop((x) => (x.sfc.gap = -0.1))).toBeCloseTo(0.035, 9);
    expect(drop((x) => ((x.sfc.gap = -0.04), (x.soc.civilWarUntil = 1e9)))).toBeCloseTo(0.04, 9);
    const before = c.soc.trustGen;
    defaultDebt(s, c);
    expect(c.soc.trustGen).toBeCloseTo(before - 0.05, 9);
  });

  it('a guerra tira 4% do produto, sem o hiato sair da faixa', () => {
    const peace = newGame1771(1003), war = newGame1771(1003);
    for (const c of war.world.countries) if (c.pol) c.soc.civilWarUntil = 1e9;
    quarterSfc(peace), quarterSfc(war);
    war.world.countries.forEach((c, i) => {
      if (!c.pol) return;
      expect(c.sfc.gap).toBeGreaterThanOrEqual(-0.12);
      expect(c.sfc.gap).toBeLessThan(peace.world.countries[i].sfc.gap - 0.03);
      expect(c.fiscal.spending.war).toBe(1.5);
    });
  });

  it('os valores mudam primeiro nos jovens, e a censura freia a autoexpressão', () => {
    const { s, c } = pick((c) => c.archetype === 'continental');
    c.econ.theta = 0.35;
    c.soc.lit = c.soc.lit.map(() => 0.9);
    c.demo.literacy = 0.9;
    const from = structuredClone(c.soc);
    for (let y = 0; y < 5; y++) yearSociety(c, s.world.provinces, 0, s.world.global);
    for (const k of ['sec', 'evi'] as const) {
      expect(c.soc[k][0] - from[k][0]).toBeGreaterThan(3 * (c.soc[k][3] - from[k][3]));
      expect(c.soc[k][3]).toBeGreaterThan(from[k][3]);
    }
    const at = (v: number) => ((c.policy.rates.censorship = v), eviTarget(c));
    expect(at(80)).toBeLessThan(0.75 * at(0));
  });
});

describe('censura', () => {
  it('subir cala as massas, agrada a Igreja, e custa integridade e intelectuais', () => {
    const { s, c } = pick((c) => c.policy.rates.censorship === 50 || c.policy.rates.censorship === 40);
    const at = (v: number) => ((c.policy.rates.censorship = v), { mass: psiParts(c).mass, iq: iqTarget(c), ie: target(s, c, 'IE'), ir: target(s, c, 'IR') });
    const [free, shut] = [at(0), at(100)];
    expect(shut.mass).toBeLessThan(free.mass);
    expect(shut.iq).toBeLessThan(free.iq);
    expect(shut.ie).toBeLessThan(free.ie);
    expect(shut.ir).toBeGreaterThan(free.ir);
  });

  it('a alavanca anda no máximo 10 p.p. por ordem', () => {
    const { s, c } = pick((c) => c.policy.rates.censorship === 80);
    const order = (v: number) => (setLever(s, c, 'censorship', v), c.policy.rates.censorship);
    expect([order(10), order(100), order(100), order(100), order(100)]).toEqual([70, 80, 90, 100, 100]);
  });

  it('até 50% tudo é exato; acima, a faixa contém o valor real, e Ψ e lealdades erram para o lado bom', () => {
    const { c } = pick((c) => c.soc.minority > 0.1);
    const keys = ['psi', ...GROUPS] as const;
    let psi = 0, loy = 0, n = 0;
    for (let seed = 0; seed < 100; seed++)
      for (const v of [0, 50, 60, 80, 100])
        for (const k of keys) {
          const x = ((seed * 37) % 100) / 99, real = k === 'psi' ? (c.pol!.psi.v = x) : (c.pol!.groups[k].loy = x);
          c.policy.rates.censorship = v;
          const g = seenPol(seed, 1771 + seed, c, k);
          if (!censored(c)) expect(g).toEqual({ value: real, lo: real, hi: real });
          else {
            expect(g.lo, `${k} ${v}`).toBeLessThanOrEqual(real + 1e-12);
            expect(g.hi, `${k} ${v}`).toBeGreaterThanOrEqual(real - 1e-12);
            expect(g.hi).toBeGreaterThan(g.lo);
            if (k === 'psi') psi += g.value - real;
            else loy += g.value - real;
            n++;
          }
        }
    expect(n).toBe(100 * 3 * keys.length);
    expect(psi).toBeLessThan(0);
    expect(loy).toBeGreaterThan(0);
    const off = keys.map((k) => (k === 'psi' ? (c.pol!.psi.v = 0.5) : (c.pol!.groups[k].loy = 0.5), seenPol(7, 1800, c, k).value.toFixed(6)));
    expect(new Set(off).size).toBe(keys.length); // cada um com o seu desvio
  });

  it('as crises abrem pelo valor real, mesmo com o relatório abaixo do limiar', () => {
    const { s, c } = pick((c) => !c.centralBank);
    s.playerId = c.id;
    c.policy.rates.censorship = 100;
    c.pol!.psi.v = 0.61;
    s.seed = Array.from({ length: 100 }, (_, k) => k).find((k) => seenPol(k, s.year, c, 'psi').value < 0.58)!;
    only(c, 'riot');
    checkCrises(s, c, mulberry32(1));
    expect(c.pol!.crisis?.id).toBe('riot');
  });

  it('a revolução abre a imprensa e acaba com a servidão', () => {
    const { s, c } = pick((c) => c.econ.serfdom && c.privest > 0.55);
    c.fiscal.spending.debt = 0.7 * treasury(c);
    c.pol!.psi.v = 0.8;
    c.pol!.groups.FA.loy = 0.2;
    expect(checkRegime(s, c, mulberry32(1))).toBe(true);
    expect([c.econ.serfdom, c.policy.rates.censorship <= 30, c.policy.target.censorship <= 30]).toEqual([false, true, true]);
  });
});

describe('decretos', () => {
  it('abolir o arrendamento corta o vazamento da terra e da excise e custa 2 p.p. de dívida', () => {
    const { s, c } = pick((c) => c.fiscal.taxFarming && c.kcad > 0.25 && c.cest > 0.25);
    c.pol!.groups.EA.loy = 0.8; // o choque não pode virar sabotagem, que também vaza
    const [land, excise, customs] = (['land', 'excise', 'customs'] as const).map((k) => leak(c, k));
    const debt = c.debtPct, seen: string[] = [];
    eventHook.on = (e) => e.kind === 'decree' && seen.push(e.decree!);
    enact(s, c, 'abolishTaxFarming');
    expect(leak(c, 'land')).toBeCloseTo(land - 0.12, 9);
    expect(leak(c, 'excise')).toBeCloseTo(excise - 0.12, 9);
    expect(leak(c, 'customs')).toBe(customs);
    expect(c.debtPct).toBeCloseTo(debt + 2, 9);
    expect(seen).toEqual(['abolishTaxFarming']); // também o dos outros países, para a ferramenta conferir as contas
    expect(s.events).toEqual([]); // mas o feed só mostra os do jogador
    expect(decree(s, c, 'abolishTaxFarming')).toBe(false);
  });

  it('o cadastro abole o arrendamento onde a capacidade não chega, e quem o paga sempre chega lá', () => {
    const { s, c } = pick((c) => c.fiscal.taxFarming), can = (cest: number, kcad: number) => available(s, Object.assign(c, { cest, kcad }), 'abolishTaxFarming');
    expect([can(0.22, 0.41).ok, can(0.22, 0.36).ok, can(0.26, 0.3).ok]).toEqual([true, false, true]);
    expect(can(0.22, 0.2).falta).toEqual(['capacidade estatal > 0,25 ou cadastro > 0,40']);
    // Pior caso: capacidade no piso, burocracia sabotando, quase ninguém lê e o dinheiro some no caminho
    c.policy.rates.cadastre = 1;
    c.kcad = 0.15;
    let years = 0;
    for (; !can(0.2, c.kcad).ok && years < 50; years++) {
      c.pol!.groups.BUR.loy = 0.1, c.demo.literacy = 0.05, c.fiscal.iq = 0.05, c.fiscal.iq0 = 0.9;
      yearFiscal(c);
    }
    expect(years).toBeGreaterThan(5);
    expect(years).toBeLessThanOrEqual(20);
  });

  it('serviço civil e Big Bang sobem a meta da integridade; o pacote dura 120 meses', () => {
    const { s, c } = pick((c) => !c.fiscal.civilService && c.cest > 0.36 && c.demo.literacy > 0.2 && c.fiscal.iq < 0.5);
    const iq = iqTarget(c);
    enact(s, c, 'civilService');
    expect(iqTarget(c)).toBeCloseTo(iq + 0.06, 9);
    enact(s, c, 'bigBangReform');
    expect(iqTarget(c)).toBeCloseTo(iq + 0.21, 9);
    expect(c.fiscal.bigBangUntil).toBe(s.tickIndex + 120);
  });

  it('abolir a servidão libera a cidade e a fábrica', () => {
    const { s, c } = pick((c) => c.econ.serfdom && c.cest > 0.26), priv = c.privest;
    Object.assign(c, { wageRatio: 4, coal: 1, gguild: 0 }); // máquinas que compensam
    c.demo.urban *= 0.8;
    const pace = (x: Country) => { const y = structuredClone(x); quarterCities(y); return y.demo.urban - x.demo.urban; };
    const city = pace(c), factory = takeoff(s, c).dTheta;
    expect(factory).toBeGreaterThan(0);
    enact(s, c, 'abolishSerfdom');
    expect(pace(c)).toBeCloseTo(2 * city, 12);
    expect(takeoff(s, c).dTheta).toBeCloseTo(factory / 0.75, 12);
    expect(c.privest).toBeCloseTo(priv - 0.2, 12);
  });

  it('autonomia e revogação são rivais na fila; revogar devolve a base da terra e revolta as regiões', () => {
    const { s, c } = pick((c) => c.soc.minority > 0.2);
    enact(s, c, 'autonomy');
    const land = revenueOf(s, c, 'land'), ger = c.pol!.groups.GER.loy;
    expect(decree(s, c, 'revokeAutonomy')).toBe(true);
    c.soc.autonomy = false;
    expect(decree(s, c, 'autonomy')).toBe(true);
    expect(c.policy.pending.map((p) => p.id)).toEqual(['autonomy']);
    c.policy.pending = [];
    c.soc.autonomy = true;
    enact(s, c, 'revokeAutonomy');
    expect(c.soc.autonomy).toBe(false);
    expect(revenueOf(s, c, 'land')).toBeGreaterThan(land);
    expect(c.pol!.groups.GER.loy).toBeCloseTo(Math.max(0, ger - 0.35), 9);
  });
});

describe('crises', () => {
  it('escândalo só onde há corrupção; abafar trava com a censura em 100%', () => {
    const { s, c } = pick((c) => !c.centralBank);
    s.playerId = c.id;
    Object.assign(c.axes, FREE);
    c.policy.rates.censorship = 0;
    only(c, 'corruptionScandal');
    const opens = (iq: number) => {
      let n = 0;
      for (let k = 0; k < 400; k++) (c.fiscal.iq = iq), (s.month = 1), checkCrises(s, c, mulberry32(k * 7919)), (n += +(c.pol!.crisis?.id === 'corruptionScandal')), (c.pol!.crisis = null);
      return n / 400;
    };
    expect(opens(0.55)).toBe(0);
    expect(opens(0.15)).toBeGreaterThan(0.05);
    expect(opens(0.15)).toBeLessThan(0.16);
    expect(optionOk(s, c, 'corruptionScandal', 1)).toBe(true);
    c.policy.rates.censorship = 100;
    expect(optionOk(s, c, 'corruptionScandal', 1)).toBe(false);
  });

  /** País pronto para a guerra civil, com o card aberto. */
  const onTheBrink = () => {
    const { s, c } = pick((c) => c.soc.minority > 0.15 && !c.pol!.coalition.includes('GER') && !c.centralBank);
    keepPeace(s);
    s.playerId = c.id;
    Object.assign(c.soc, { rq: 0.8, ineq: 0.3, cc: 0.3 });
    c.pol!.groups.GER.loy = 0.1;
    only(c, 'ethnicCivilWar');
    return { s, c };
  };

  it('a guerra civil pede exclusão, polarização e poucos laços, dura o que RQ manda e não emenda outra', () => {
    const { s, c } = onTheBrink();
    for (const [k, v] of [['cc', 0.5], ['rq', 0.6], ['minority', 0.1]] as const) {
      const keep = c.soc[k];
      c.soc[k] = v;
      checkCrises(s, c, mulberry32(1));
      expect(c.pol!.crisis, k).toBeNull();
      c.soc[k] = keep;
    }
    checkCrises(s, c, mulberry32(1));
    expect(c.pol!.crisis?.id).toBe('ethnicCivilWar');
    const months = Math.round(24 + 36 * 0.8), t0 = s.tickIndex;
    expect(resolveCrisis(s, 0)).toBe(true);
    let active = 0;
    for (let m = 0; m < 70; m++) {
      c.pol!.crisis = null;
      c.soc.civilWarSince = s.tickIndex; // o país só racha depois de um ano de guerra civil (territory.ts)
      step(s, []);
      active += +(c.soc.civilWarUntil >= 0);
    }
    expect(active).toBe(months);
    expect(c.fiscal.spending.war).toBe(0);
    expect(c.pol!.cooldown.regional).toBeGreaterThanOrEqual(t0 + months + 12);
    expect(c.pol!.cooldown.ethnicCivilWar! - (t0 + months)).toBeGreaterThanOrEqual(60);
  });

  it('o pacto de autonomia põe as regiões na coalizão sem mexer na coalizão padrão dos outros países', () => {
    const { s, c } = onTheBrink(), before = structuredClone(COALITION);
    checkCrises(s, c, mulberry32(1));
    expect(resolveCrisis(s, 1)).toBe(true);
    expect(c.pol!.coalition).toContain('GER');
    expect(COALITION).toEqual(before);
    expect(c.policy.pending.map((p) => p.id)).toEqual(['autonomy']);
    expect([c.soc.civilWarUntil, c.pol!.cooldown.regional! >= s.tickIndex + 12]).toEqual([-1, true]);
    expect(optionOk(s, c, 'ethnicCivilWar', 1)).toBe(false);
  });

  it('a cascata pede censura de 70% e Ψ acima de 0,65, e nenhuma saída deixa o motim abrir no ano seguinte', () => {
    for (const k of [0, 1, 2]) {
      const { s, c } = pick((c) => !c.centralBank);
      s.playerId = c.id;
      c.pol!.psi.v = 0.7;
      only(c, 'cascade');
      c.policy.rates.censorship = 60;
      checkCrises(s, c, mulberry32(1));
      expect(c.pol!.crisis).toBeNull();
      c.policy.rates.censorship = 70;
      c.pol!.cooldown.riot = 0;
      checkCrises(s, c, mulberry32(1));
      expect(c.pol!.crisis?.id).toBe('cascade');
      expect(resolveCrisis(s, k)).toBe(true);
      expect(c.pol!.cooldown.riot).toBe(s.tickIndex + 12);
      expect(c.policy.rates.censorship).toBe(k === 0 ? 40 : 70);
    }
  });

  it('em 50 anos as três acontecem, e nenhuma guerra recomeça em 24 meses', () => {
    const n: Partial<Record<CrisisId, number>> = {}, end = new Map<string, number>();
    for (let seed = 1000; seed < 1010; seed++) {
      const s = newGame1771(seed);
      eventHook.on = (e) => {
        if (e.kind !== 'crisis') return;
        n[e.crisis!] = (n[e.crisis!] ?? 0) + 1;
        const c = s.world.countries[e.c], id = `${seed}:${e.c}`;
        if (e.crisis === 'corruptionScandal') expect(c.fiscal.iq).toBeLessThan(0.62); // abriu abaixo de 0,55; a auditoria soma 0,06
        if (e.crisis === 'regional') expect(e.t).toBeGreaterThanOrEqual((end.get(id) ?? -1e9) + 12);
        if (e.crisis === 'ethnicCivilWar' && e.option === 0) {
          expect(e.t - (end.get(id) ?? -1e9)).toBeGreaterThan(24);
          end.set(id, c.soc.civilWarUntil);
        }
      };
      for (let m = 0; m < 600; m++) step(s, []);
    }
    for (const id of ['corruptionScandal', 'ethnicCivilWar', 'cascade'] as const) expect(n[id] ?? 0, id).toBeGreaterThan(0);
  }, 60_000); // 10 mundos × 50 anos, com os outros arquivos disputando a CPU
});

describe('"Por quê?" da 4a', () => {
  it('a receita atribui corrupção e arrendamento a "integridade"', () => {
    const { s, c } = pick((c) => c.fiscal.taxFarming && c.policy.rates.land > 0);
    quarterFiscal(s, c);
    const a = structuredClone(c);
    c.fiscal.taxFarming = false;
    c.fiscal.iq += 0.1;
    quarterFiscal(s, c);
    const why = explain('revenue', s, [a, structuredClone(c)], c)!;
    expect(why.total).toBeGreaterThan(0);
    expect(why.drivers[0]).toMatchObject({ key: 'integrity' });
    expect(why.drivers[0].delta).toBeCloseTo(why.total, 9);
  });

  it('Ψ atribui a "censura" só o que a distância do costume explica', () => {
    const { s, c } = pick((c) => c.policy.rates.censorship === 80 && c.pol!.psi.v > 0.05);
    updatePsi(c);
    const a = structuredClone(c);
    c.policy.rates.censorship = 100;
    updatePsi(c);
    const why = explain('psi', s, [a, structuredClone(c)], c)!;
    expect(why.drivers.map((d) => d.key)).toEqual(['censorship', 'other']);
    expect(why.drivers[0].delta).toBeLessThan(0);
    expect(why.drivers[1].delta).toBeCloseTo(0, 9);
    // Como na 1789: a censura e o costume caem juntos, e ninguém pode culpá-la
    Object.assign(c.policy.rates, { censorship: 30 }), Object.assign(c.policy.target, { censorship: 30 });
    updatePsi(c);
    expect(explain('psi', s, [a, structuredClone(c)], c)!.drivers.map((d) => d.key)).toEqual(['other']);
  });
});

describe('save v8 → v10', () => {
  const old = (s: GameState): any => ({ ...stripInstitutions(JSON.parse(serialize(s))), schemaVersion: 8 });

  it('mesma partida e mesma receita, 3 séries novas, Ψ sem salto, carência das crises e nenhum NaN', () => {
    const s = newGame1771(1002), me = find(s, (c) => c.policy.rates.censorship >= 80);
    s.playerId = me.id;
    for (let m = 0; m < 240; m++) (me.pol!.crisis = null), step(s, []);
    const v8 = old(s), m = migrate(structuredClone(v8)), psi = 1 + SERIES.indexOf('psi');
    const c = m.world.countries[m.playerId];
    expect([m.schemaVersion, m.quarters]).toEqual([SCHEMA_VERSION, []]);
    m.world.countries.forEach((x, i) => {
      const o = v8.world.countries[i];
      expect([x.gdpPerCap, x.wageRatio, x.debtPct, x.cest, x.fiscal.revenue, x.pol?.psi]).toEqual([o.gdpPerCap, o.wageRatio, o.debtPct, o.cest, { ...Object.fromEntries(MODERN_TAXES.map((k) => [k, 0])), ...o.fiscal.revenue }, o.pol?.psi ?? undefined]);
      // Sem arrendamento e com a integridade na de partida, o vazamento é o da v8
      const plain = { ...x, fiscal: { ...x.fiscal, iq: 0, iq0: 0 } };
      for (const k of TAXES) expect(revenueOf(m, x, k)).toBe(revenueOf(m, plain, k));
      if (x.pol) expect((['corruptionScandal', 'ethnicCivilWar', 'cascade'] as const).map((k) => x.pol!.cooldown[k])).toEqual([0, 1, 2].map(() => m.tickIndex + 12));
    });
    expect(censored(c)).toBe(true);
    expect(m.history.every((row) => row.length === 1 + SERIES.length)).toBe(true);
    const shift = shown(m, c, 'psi') - VALUE.psi(c);
    m.history.forEach((row, i) => expect(row[psi]).toBeCloseTo(Math.min(1, Math.max(0, v8.history[i][psi] + shift)), 12));
    expect(finite(m)).toBe(true);
    expect(deserialize(serialize(m))).toEqual(m);
    const twin = structuredClone(m);
    for (const x of [m, twin]) for (let t = 0; t < 60; t++) (x.world.countries[x.playerId].pol!.crisis = null), step(x, []);
    expect(finite(m)).toBe(true);
    expect(serialize(twin)).toBe(serialize(m));
  });

  it('migrar num ano de safra ruim e recessão não enviesa crime nem valores; sem país escolhido também migra', () => {
    const base = newGame1771(1005), good = old(base), bad = structuredClone(good);
    for (const c of bad.world.countries) (c.econ.harvest = 0.75), (c.mil = emptyMil()), output(c, base.world.provinces[c.capital].coastal, c.pol ? -0.06 : 0);
    const [a, b] = [good, bad].map((o) => migrate(structuredClone(o)));
    expect([a.playerId, a.history]).toEqual([-1, []]);
    a.world.countries.forEach((c, i) => {
      const x = b.world.countries[i].soc;
      expect(x.crime0, c.name).toBeCloseTo(c.soc.crime0, 9);
      expect(x.trust0, c.name).toBeCloseTo(c.soc.trust0, 9);
      expect(x.sec[0], c.name).toBeCloseTo(c.soc.sec[0], 9);
      expect(x.evi[4], c.name).toBeCloseTo(c.soc.evi[4], 9);
    });
  });
});
