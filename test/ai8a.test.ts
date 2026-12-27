// Fase 8a: a IA que persegue o próximo passo, compra habilidades e aprende com os próprios erros (regras 27 a 29).
import { describe, expect, it } from 'vitest';
import { COST, SKILL } from '../src/engine/content/skills.ts';
import { rupture, setPhase, takeExit } from '../src/engine/economy/planned.ts';
import { newGame1950 } from '../src/engine/gen/world1950.ts';
import { newGame1771 } from '../src/engine/gen/world1771.ts';
import { mulberry32, type Rng } from '../src/engine/rng.ts';
import { serialize } from '../src/engine/save.ts';
import { aiChoose, modernBudget } from '../src/engine/systems/ai.ts';
import { learnSkill, wayGoals, wayYear } from '../src/engine/systems/aiWay.ts';
import { eager, noteDecision, opinion, rethink, scold, yearLessons } from '../src/engine/systems/lessons.ts';
import { skillMods } from '../src/engine/systems/skills.ts';
import { readiness } from '../src/engine/systems/ways.ts';
import { step } from '../src/engine/tick.ts';
import type { Country, GameState } from '../src/engine/types.ts';
import { keepPeace } from './helpers.ts';

const market = (seed = 5) => { const s = newGame1950(seed), c = s.world.countries.find((o) => o.archetype === 'ocidental')!; return { s, c }; };
/** Sempre abaixo de qualquer chance, ou sempre acima. */
const sure = (): Rng => ({ ...mulberry32(1), next: () => 0 }), never = (): Rng => ({ ...mulberry32(1), next: () => 0.999 });
/** `n` janeiros em que a renda cresce `g` por ano, em log. */
const years = (c: Country, from: number, n: number, g: number) => {
  for (let i = 0; i < n; i++) {
    for (const k of ['aAgr', 'yAgr', 'yMan', 'yMerc', 'yInd'] as const) c.econ[k] *= Math.exp(g);
    yearLessons(c, from + i);
  }
};

describe('29. lições', () => {
  it('compara com o próprio ritmo de antes: crescer como sempre não é acerto nem erro', () => {
    for (const g of [0.002, 0.04]) {
      const { c } = market();
      years(c, 1950, 6, g);
      noteDecision(c, 'nationalize');
      years(c, 1956, 5, g);
      expect(Math.abs(opinion(c, 'nationalize'))).toBeLessThan(0.02);
    }
  });

  it('piorar ensina a não repetir, melhorar anima, e a memória some em uma geração', () => {
    const note = (after: number) => { const { c } = market(); years(c, 1950, 6, 0.02); noteDecision(c, 'nationalize'); years(c, 1956, 5, after); return c; };
    const bad = note(-0.03), good = note(0.06);
    expect(opinion(bad, 'nationalize')).toBeLessThan(-0.5);
    expect(eager(good, 'nationalize')).toBeGreaterThan(1.5);
    years(bad, 1961, 50, 0.02);
    expect(opinion(bad, 'nationalize')).toBe(0);
  });

  it('a mesma crise de volta em menos de 10 anos faz tentar outra resposta; muito depois, não', () => {
    const { c } = market();
    expect(rethink(c, 'riot', 0, [0, 1, 2], 100)).toBe(0);
    expect(rethink(c, 'riot', 0, [0, 1, 2], 160)).not.toBe(0);
    const d = market().c;
    rethink(d, 'riot', 0, [0, 1, 2], 100);
    expect(rethink(d, 'riot', 0, [0, 1, 2], 400)).toBe(0);
    rethink(d, 'riot', 0, [0], 410);
    expect(rethink(d, 'riot', 0, [0], 420)).toBe(0); // sem outra saída, repete
  });

  it('ninguém aprende com o vizinho: mudar o mundo inteiro em volta não muda nota nem escolha', () => {
    const twin = (shake: boolean) => {
      const { s, c } = market();
      years(c, 1950, 6, 0.02);
      noteDecision(c, 'nationalize');
      if (shake) for (const o of s.world.countries) if (o !== c && o.pol) {
        o.gdpPerCap *= 0.3, (o.econ.yInd *= 0.2), (o.pol.psi.v = 0.95);
        scold(o, 'nationalize', -1), scold(o, 'riot:1', -1);
        if (!o.econ.way) rupture(s, o);
      }
      years(c, 1956, 5, 0.01);
      return { note: c.lessons, pick: rethink(c, 'riot', 1, [0, 1, 2], 100) };
    };
    expect(twin(true)).toEqual(twin(false));
  });

  it('sem decisão nenhuma, as notas de um mundo inteiro não pendem para um lado em época nenhuma', () => {
    const s = keepPeace(newGame1771(12)), up: Record<string, [number, number]> = {};
    while (s.year < 1900) {
      step(s, []);
      if (s.month !== 1 || s.year % 5) continue;
      for (const c of s.world.countries) {
        if (!c.pol || !c.lessons) continue;
        const era = s.year < 1840 ? 'antes' : 'depois', o = opinion(c, 'nada'), box = (up[era] ??= [0, 0]);
        if (o) (box[1]++, (box[0] += +(o > 0)));
        delete c.lessons.score.nada;
        noteDecision(c, 'nada');
      }
    }
    for (const [era, [pos, all]] of Object.entries(up)) expect(pos / all > 0.3 && pos / all < 0.7, `${era}: ${pos}/${all}`).toBe(true);
  });

  it('o jogador não recebe lições, e a resposta dele não muda sozinha', () => {
    const { s, c } = market();
    s.playerId = c.id;
    aiChoose(s, c, 'riot', mulberry32(3));
    expect(c.lessons).toBeNull();
  });
});

describe('28. habilidades', () => {
  it('compra um nó por ano, com os pontos da família no poder, e quem está no caminho prefere o que ajuda', () => {
    const { s, c } = market();
    c.pol!.leader.ideology = 'leninism';
    c.pol!.ideo.pts.leninism = COST[0] * 3;
    rupture(s, c);
    learnSkill(s, c);
    expect(c.pol!.ideo.owned).toEqual(['len_literacy']); // escola: forma técnicos
    expect(c.pol!.ideo.pts.leninism).toBe(COST[0] * 2);
  });

  it('a soma guardada acompanha compra, troca de família e troca da lista', () => {
    const { c } = market(), I = c.pol!.ideo;
    c.pol!.leader.ideology = 'liberalism';
    const base = skillMods(c).iq;
    I.owned.push('lib_press');
    const one = skillMods(c).iq;
    expect(one).toBeGreaterThan(base);
    expect(skillMods(c)).toBe(skillMods(c)); // a mesma conta, sem refazer
    c.pol!.leader.ideology = 'conservatism';
    expect(skillMods(c).iq).toBe(base);
    c.pol!.leader.ideology = 'liberalism';
    I.owned = ['lib_press', 'lib_judges'];
    expect(skillMods(c).iq).toBeGreaterThan(one);
    expect(SKILL.get('lib_judges')!.req).toBe('lib_press');
  });
});

describe('27. o próximo passo', () => {
  const left = (seed = 5) => { const { s, c } = market(seed); c.pol!.leader.ideology = 'socialism'; for (const g of Object.values(c.pol!.groups)) g.loy = 0.9; return { s, c }; };
  const pending = (c: Country) => c.policy.pending.map((p) => p.id);

  it('começa com a ruptura, e a lição ruim tira a vontade', () => {
    const { s, c } = left();
    wayYear(s, c, never());
    expect(pending(c)).toEqual([]);
    wayYear(s, c, sure());
    expect(pending(c)).toEqual(['nationalize']);
    const d = left();
    scold(d.c, 'nationalize', -1);
    wayYear(d.s, d.c, sure());
    expect(pending(d.c)).toEqual([]);
  });

  it('leva o orçamento ao que está mais atrasado', () => {
    const { s, c } = left();
    rupture(s, c);
    Object.assign(c.econ.way!, { heights: 0.8, techs: 0.3 });
    expect(wayGoals(s, c).schools).toBe(5);
    c.policy.rates.schools = 2;
    c.debtPct = 20;
    modernBudget(s, c, 0, 0);
    expect(c.policy.rates.schools).toBeGreaterThan(2);
  });

  it('não salta com o país calmo; um leninista em apuros salta, e depois do desastre não repete', () => {
    const { s, c } = left();
    rupture(s, c);
    setPhase(s, c, 2);
    expect(readiness(s, c, 'labourVouchers')!.missing.length).toBeGreaterThan(0);
    c.pol!.psi.v = 0.3;
    c.econ.way!.councils = true;
    wayYear(s, c, sure());
    expect(pending(c)).not.toContain('labourVouchers');
    c.pol!.leader.ideology = 'leninism';
    c.pol!.psi.v = 0.7;
    wayYear(s, c, sure());
    expect(pending(c)).toContain('labourVouchers');
    c.policy.pending = [];
    aiChoose(s, c, 'warCommunism', mulberry32(2), { cut: 40, missing: 3, from: 2 });
    wayYear(s, c, sure());
    expect(pending(c)).not.toContain('labourVouchers');
  });

  it('quem herda o plano sem acreditar nele pode seguir por um tempo ou largar', () => {
    const { s, c } = left();
    rupture(s, c);
    c.pol!.leader.ideology = 'liberalism';
    wayYear(s, c, never());
    expect(pending(c)).toEqual([]);
    wayYear(s, c, sure());
    expect(pending(c)).toEqual(['marketReform']);
  });

  it('nunca escolhe uma opção travada', () => {
    const { s, c } = left();
    rupture(s, c), setPhase(s, c, 3);
    for (let i = 0; i < 200; i++) (c.lessons = null), expect([0, 1, 2]).toContain(aiChoose(s, c, 'planStagnation', mulberry32(i)));
    takeExit(s, c, 'dual');
    for (let i = 0; i < 200; i++) (c.lessons = null), expect([0, 1, 2]).toContain(aiChoose(s, c, 'planStagnation', mulberry32(i)));
  });

  it('repetição: o mesmo mundo, com a IA inteira ligada', () => {
    const go = (): GameState => { const s = newGame1950(9); for (let m = 0; m < 180; m++) step(s, []); return s; };
    expect(serialize(go())).toBe(serialize(go()));
  });
});
