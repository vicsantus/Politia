// generateWorld1950 — doc 9 C1 a C4, Tabela A3.2 e Anexo 2. O que a fonte não fixa é design e calibração: docs/pesquisa/equacoes/mundo1950.md.
// Cada país nasce parado: produto, filhos, vida, escola e orçamento já estão na própria meta, e o mundo só se move pelo que vier depois.
import { FISCAL_START, noModern } from '../content/levers.ts';
import { IDEOLOGIES } from '../content/skills.ts';
import { industrialShare } from '../economy/eras.ts';
import { initIndustry } from '../economy/industry.ts';
import { emptyMoney, expected, informalGoal, NEUTRAL, socialNorm } from '../economy/money.ts';
import { placeOil } from '../economy/oil.ts';
import { gdp, initEconomy } from '../economy/organic.ts';
import { activatePlan } from '../economy/plan.ts';
import { initSfc, reserveGoal, settleTrade } from '../economy/sfc.ts';
import { int, mulberry32, pick, range, shuffle, type Rng } from '../rng.ts';
import { modernBudget } from '../systems/ai.ts';
import { AID, aidCost, canAid, emptyBloc } from '../systems/blocs.ts';
import { initClasses, initGini } from '../systems/classes.ts';
import { initColony } from '../systems/colonies.ts';
import { addHostility, emptyDip } from '../systems/diplomacy.ts';
import { pumpOil } from '../systems/energy.ts';
import { GROUPS, target, weigh } from '../systems/groups.ts';
import { emptyHegemony, industryShare, measureTriads } from '../systems/hegemony.ts';
import { emptyLegacy } from '../systems/modern.ts';
import { updatePsi } from '../systems/psi.ts';
import { coalitionOf, initCountryPolitics, regimeLabel } from '../systems/regime.ts';
import { anchorSociety, initCulture, initPeoples, initSociety, stable } from '../systems/society.ts';
import { collect, emptyFiscal, emptyMil, fillHistory, initFiscal, initInstitutions, iqTarget, peaceBudget, solventDebt } from '../systems/state.ts';
import { colonyTypeOf } from '../systems/territory.ts';
import { gravity } from '../systems/trade.ts';
import { emptyWar } from '../systems/war.ts';
import { isDemocracy, MINORITY } from '../unlock.ts';
import { SCHEMA_VERSION, type Archetype1950, type Axes, type BlocSide, type ColonyType, type Country, type Era, type GameState, type IdeologyId, type World } from '../types.ts';
import { allocate, fitQuotas, seeder } from './allocate.ts';
import { generateGeography } from './geography.ts';
import { makeName } from './names.ts';

type R2 = [number, number];
/** Quem a tabela C4.1 lista: os 7 soberanos dela e o arquétipo 8, que se divide em colônia tardia e recém-independente. */
export type Kind1950 = Archetype1950 | 'colonia';
interface Spec {
  count: R2; prov: R2; pop: R2; gdp: R2; cest: R2; kcad: R2; debt: R2; pol: R2; lib: R2; pers: R2; part: R2; // C4.1
  urban: R2; literacy: R2; tfr: R2; e0: R2; gini: R2; // A3.2
  // Design: indústria (θ), gente no campo, campo no PIB, bancos, comércio, privilégio, corporações e castas de ofício, inflação e tarifa
  theta: R2; farm: R2; sAgr: R2; bFin: R2; open: R2; privest: R2; gguild: R2; pi: R2; customs: number; know: R2;
}

export const C41: Record<Kind1950, Spec> = {
  superCapital: { count: [1, 1], prov: [18, 24], pop: [130, 180], gdp: [16500, 19000], cest: [0.8, 0.9], kcad: [0.85, 0.95], debt: [90, 115], pol: [0.72, 0.72], lib: [0.75, 0.75], pers: [0.15, 0.15], part: [0.05, 0.05], urban: [0.6, 0.68], literacy: [0.93, 0.98], tfr: [2.8, 3.4], e0: [66, 69], gini: [0.34, 0.39], theta: [0.54, 0.55], farm: [0.12, 0.15], sAgr: [0.06, 0.08], bFin: [0.6, 0.68], open: [0.18, 0.24], privest: [0, 0.05], gguild: [0, 0], pi: [0.015, 0.025], customs: 10, know: [0.98, 1] },
  superPlano: { count: [1, 1], prov: [20, 26], pop: [160, 220], gdp: [3800, 4800], cest: [0.7, 0.82], kcad: [0.75, 0.85], debt: [15, 30], pol: [0.06, 0.06], lib: [0.08, 0.08], pers: [0.75, 0.75], part: [0.95, 0.95], urban: [0.38, 0.46], literacy: [0.85, 0.95], tfr: [2.7, 3.1], e0: [57, 62], gini: [0.24, 0.3], theta: [0.26, 0.3], farm: [0.46, 0.52], sAgr: [0.24, 0.28], bFin: [0.25, 0.35], open: [0.08, 0.1], privest: [0, 0], gguild: [0, 0], pi: [0, 0.02], customs: 10, know: [0.9, 0.95] },
  ocidental: { count: [5, 6], prov: [4, 7], pop: [10, 60], gdp: [7000, 14500], cest: [0.75, 0.9], kcad: [0.8, 0.95], debt: [60, 180], pol: [0.68, 0.84], lib: [0.7, 0.86], pers: [0.1, 0.1], part: [0.05, 0.05], urban: [0.5, 0.68], literacy: [0.88, 0.98], tfr: [2.2, 3.2], e0: [62, 69], gini: [0.3, 0.39], theta: [0.42, 0.54], farm: [0.14, 0.28], sAgr: [0.08, 0.15], bFin: [0.48, 0.62], open: [0.28, 0.4], privest: [0, 0.08], gguild: [0, 0], pi: [0.02, 0.045], customs: 11, know: [0.95, 1] },
  satelite: { count: [4, 5], prov: [4, 7], pop: [8, 35], gdp: [2300, 4800], cest: [0.55, 0.72], kcad: [0.65, 0.8], debt: [10, 25], pol: [0.08, 0.14], lib: [0.1, 0.18], pers: [0.35, 0.35], part: [0.9, 0.9], urban: [0.35, 0.46], literacy: [0.8, 0.95], tfr: [2.7, 3.3], e0: [56, 63], gini: [0.24, 0.3], theta: [0.22, 0.32], farm: [0.42, 0.54], sAgr: [0.24, 0.3], bFin: [0.2, 0.32], open: [0.12, 0.18], privest: [0, 0], gguild: [0, 0], pi: [0, 0.02], customs: 10, know: [0.85, 0.93] },
  semiperiferia: { count: [5, 6], prov: [6, 11], pop: [15, 65], gdp: [2700, 9500], cest: [0.42, 0.6], kcad: [0.4, 0.65], debt: [25, 60], pol: [0.25, 0.49], lib: [0.25, 0.5], pers: [0.42, 0.5], part: [0.25, 0.25], urban: [0.35, 0.55], literacy: [0.45, 0.8], tfr: [3.5, 6.8], e0: [48, 60], gini: [0.46, 0.58], theta: [0.15, 0.36], farm: [0.38, 0.6], sAgr: [0.18, 0.3], bFin: [0.28, 0.42], open: [0.14, 0.22], privest: [0.12, 0.35], gguild: [0, 0.15], pi: [0.06, 0.16], customs: 28, know: [0.78, 0.9] },
  asiatico: { count: [3, 4], prov: [5, 9], pop: [10, 85], gdp: [1200, 3800], cest: [0.5, 0.72], kcad: [0.65, 0.85], debt: [20, 50], pol: [0.18, 0.49], lib: [0.22, 0.5], pers: [0.42, 0.48], part: [0.35, 0.35], urban: [0.18, 0.38], literacy: [0.55, 0.95], tfr: [3.5, 5.8], e0: [46, 60], gini: [0.31, 0.38], theta: [0.05, 0.16], farm: [0.5, 0.66], sAgr: [0.3, 0.4], bFin: [0.22, 0.38], open: [0.26, 0.34], privest: [0.05, 0.15], gguild: [0, 0.1], pi: [0.03, 0.09], customs: 14, know: [0.82, 0.95] },
  oligarquia: { count: [6, 7], prov: [3, 7], pop: [3, 30], gdp: [1300, 10000], cest: [0.22, 0.42], kcad: [0.15, 0.4], debt: [15, 45], pol: [0.1, 0.3], lib: [0.12, 0.28], pers: [0.5, 0.6], part: [0.2, 0.2], urban: [0.15, 0.35], literacy: [0.15, 0.45], tfr: [5.8, 7], e0: [38, 48], gini: [0.48, 0.62], theta: [0, 0.08], farm: [0.55, 0.7], sAgr: [0.3, 0.45], bFin: [0.1, 0.24], open: [0.3, 0.42], privest: [0.35, 0.55], gguild: [0.2, 0.45], pi: [0.02, 0.07], customs: 18, know: [0.62, 0.76] },
  colonia: { count: [4, 5], prov: [16, 24], pop: [5, 120], gdp: [600, 2200], cest: [0.18, 0.35], kcad: [0.1, 0.35], debt: [10, 35], pol: [0.08, 0.3], lib: [0.1, 0.35], pers: [0.4, 0.4], part: [0.3, 0.3], urban: [0.08, 0.18], literacy: [0.1, 0.25], tfr: [5.8, 6.9], e0: [35, 43], gini: [0.36, 0.48], theta: [0, 0.02], farm: [0.72, 0.85], sAgr: [0.45, 0.58], bFin: [0.05, 0.12], open: [0.16, 0.24], privest: [0.4, 0.55], gguild: [0.45, 0.7], pi: [0, 0.03], customs: 15, know: [0.5, 0.62] },
  recente: { count: [2, 3], prov: [9, 16], pop: [5, 120], gdp: [600, 2200], cest: [0.22, 0.35], kcad: [0.1, 0.35], debt: [10, 35], pol: [0.12, 0.45], lib: [0.15, 0.4], pers: [0.4, 0.46], part: [0.3, 0.3], urban: [0.08, 0.18], literacy: [0.1, 0.25], tfr: [5.8, 6.9], e0: [35, 43], gini: [0.36, 0.48], theta: [0, 0.04], farm: [0.72, 0.84], sAgr: [0.45, 0.58], bFin: [0.08, 0.16], open: [0.1, 0.17], privest: [0.35, 0.52], gguild: [0.45, 0.7], pi: [0.02, 0.06], customs: 18, know: [0.5, 0.62] },
};
export const KINDS1950 = Object.keys(C41) as Kind1950[];
/** Ordem de alocação: quem precisa de lugar certo primeiro. */
const PLACE: Kind1950[] = ['superPlano', 'satelite', 'superCapital', 'ocidental', 'colonia', 'recente', 'oligarquia', 'asiatico', 'semiperiferia'];
/** Quem fica com a terra que sobra: as colônias primeiro (D1: área colonial de 18% a 55%). */
const ABSORB: Kind1950[] = ['colonia', 'recente', 'superPlano', 'superCapital', 'semiperiferia', 'oligarquia', 'asiatico', 'ocidental', 'satelite'];
/** Províncias que as colônias tardias pedem, somadas: perto de um quarto da terra, com 4 ou com 5 delas (D1: 18% a 55%). */
const EMPIRES: R2 = [84, 104];
/** Povo de uma recém-independente gigante, em milhões (âncora: Índia e China), e quantas há (design; segura PIB, leitura e fecundidade do mundo nas faixas de 1950). */
const GIANT: R2 = [250, 400], GIANTS: R2 = [1, 2];
/** Democracias além das ocidentais, entre a semiperiferia e os desenvolvimentistas, com os tetos da C4.1 (design: sem elas o D1 de 1950 fica no piso). */
const VOTERS: R2 = [1, 3];

/** Ideias em disputa no país (C4.1 e Anexo 2), e quem pode começar no governo: é ele que sustenta o modelo econômico do arquétipo. */
const IDEAS: Record<Archetype1950, { share: Partial<Record<IdeologyId, number>>; rulers: [IdeologyId, number][] }> = {
  superCapital: { share: { liberalism: 0.36, conservatism: 0.32, socialDemocracy: 0.12, christianDemocracy: 0.08, nationalism: 0.08 }, rulers: [['liberalism', 0.55], ['conservatism', 0.45]] },
  superPlano: { share: { leninism: 0.72, socialism: 0.12, nationalism: 0.08, conservatism: 0.04, liberalism: 0.04 }, rulers: [['leninism', 1]] },
  ocidental: { share: { socialDemocracy: 0.24, christianDemocracy: 0.24, conservatism: 0.24, liberalism: 0.18, socialism: 0.06, leninism: 0.04 }, rulers: [['socialDemocracy', 0.5], ['christianDemocracy', 0.35], ['conservatism', 0.15]] },
  satelite: { share: { leninism: 0.62, socialism: 0.14, nationalism: 0.1, christianDemocracy: 0.06, liberalism: 0.05 }, rulers: [['leninism', 1]] },
  semiperiferia: { share: { nationalism: 0.3, populism: 0.18, conservatism: 0.16, developmentalism: 0.14, socialism: 0.1, liberalism: 0.08 }, rulers: [['nationalism', 0.5], ['populism', 0.3], ['socialism', 0.2]] },
  asiatico: { share: { developmentalism: 0.42, conservatism: 0.24, nationalism: 0.14, liberalism: 0.1, socialism: 0.08 }, rulers: [['developmentalism', 1]] },
  oligarquia: { share: { conservatism: 0.5, nationalism: 0.24, liberalism: 0.1, developmentalism: 0.08, socialism: 0.06 }, rulers: [['conservatism', 0.75], ['nationalism', 0.25]] },
  recente: { share: { nationalism: 0.42, socialism: 0.24, conservatism: 0.16, liberalism: 0.1, leninism: 0.06 }, rulers: [['nationalism', 0.65], ['socialism', 0.35]] },
};
/** Força com que uma família disputa o poder (ideology.ts). */
const ACTIVE = 0.15;

/** Filhos por mulher que a meta de um país de TFR alta já tem a menos que o dado: a transição demográfica estava contratada, e a estatística ainda não a mostrava (design; calibra a fecundidade de 1990 a 2025). */
const SMALLER = 2;

/** Quanto a geração anterior tinha a mais de filhos e a menos de vida (design). */
const BEFORE = { tfr: 0.8, e0: 11 };

/** Mês em que o jogo abre: fevereiro de 1950. Janeiro é o mês em que o motor fecha o ano, e quem fecha o de 1950 é este gerador. */
export const T1950 = (1950 - 1771) * 12 + 1;
/** Déficit de paz com que um país pode nascer, em % do PIB (design). */
const AFFORD = 2.5;
/** Meses de carência das crises que o motor abre em qualquer mês: até a virada para 1951. */
const GRACE = 11;

/** Instalação da Era 4 na superpotência capitalista: dá o relógio técnico do mundo (Era 5 perto de 1970). */
const FRONT = 4.62;
/** Invenções acumuladas que essa fronteira pede (a curva de economy/eras.ts), e quanto as máquinas já baratearam. */
const INVENTED = 1620, MACHINES = 1.8;
/** Produto por operário nas Eras 0 a 2 em 1950, e quanto as Eras 3 e 4 já instaladas o multiplicam (economy/eras.ts). */
const WORKER = 13200, ERA_GAIN = [1, 1, 1, 1.5, 2.12];
/** Parcela da indústria no PIB, além de 0,9 por ponto de θ: 0,30 em geral. Fábrica moderna num país pobre rende o salto asiático; a do satélite rende menos do que o plano diz (design; calibra a Tabela C3.1). */
const FACTORY: Partial<Record<Kind1950, number>> = { asiatico: 0.45, satelite: 0.22 };

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const at = (k: R2, t: number) => k[0] + (k[1] - k[0]) * t;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

function sampleCounts(r: Rng): Record<Kind1950, number> {
  for (;;) {
    const c = Object.fromEntries(KINDS1950.map((k) => [k, int(r, ...C41[k].count)])) as Record<Kind1950, number>, total = sum(Object.values(c));
    if (total >= 34 && total <= 38) return c;
  }
}

/** Era e tecnologia instalada que combinam com a indústria do país. A capitalista abre a fronteira, e a socialista acabou de entrar na mesma era (C4). */
function eraOf(r: Rng, kind: Kind1950, theta: number, literacy: number): { era: Era; inst: number } {
  if (kind === 'superCapital') return { era: 4, inst: FRONT - 4 };
  if (kind === 'superPlano') return { era: 4, inst: range(r, 0, 0.12) };
  if (kind === 'ocidental') { const e = 3.55 + 0.75 * clip((theta - 0.42) / 0.12) * range(r, 0.8, 1); return { era: Math.floor(e) as Era, inst: e % 1 }; }
  if (kind === 'satelite') return { era: 3, inst: range(r, 0.1, 0.42) };
  if (theta >= 0.25 && literacy >= 0.45) return { era: 3, inst: range(r, 0, 0.45) };
  // Quem já tem ferrovia e quer fábrica está na Era 2, e é nela que o subsídio à indústria se abre. O desenvolvimentista domina a técnica antes de ter as fábricas (design; C3.1)
  if (kind === 'asiatico') return { era: 2, inst: range(r, 0.75, 0.98) };
  if (theta >= 0.22 || kind === 'semiperiferia') return { era: 2, inst: range(r, 0.3, 0.8) };
  return { era: theta >= 0.05 ? 1 : 0, inst: 0 };
}

/** Os 9 eixos: a C4.1 dá quatro, e a forma de governo (design) dá os outros. */
function axesOf(r: Rng, kind: Kind1950, s: Spec, voter: boolean): Axes {
  const v = (k: R2) => range(r, ...k);
  const a: Axes = { pol: at(s.pol, r.next() ** 1.4), lib: at(s.lib, r.next() ** 1.4), leg: range(r, 0.08, 0.28), pers: v(s.pers), mil: range(r, 0.3, 0.5), part: v(s.part), cler: range(r, 0.05, 0.2), olig: range(r, 0.55, 0.74), her: 0 };
  switch (kind) {
    case 'superCapital': return { ...a, leg: 0.48, mil: 0.25, olig: 0.3 };
    case 'ocidental': return { ...a, leg: range(r, 0.58, 0.85), mil: range(r, 0.1, 0.25), olig: range(r, 0.15, 0.35), her: r.next() < 0.4 ? range(r, 0.6, 0.85) : 0 };
    case 'superPlano':
    case 'satelite': return { ...a, leg: range(r, 0.02, 0.08), mil: range(r, 0.35, 0.55), cler: range(r, 0, 0.05), olig: range(r, 0.15, 0.3) };
    case 'semiperiferia':
    case 'asiatico':
      if (voter) return { ...a, pol: kind === 'asiatico' ? range(r, 0.52, 0.65) : range(r, 0.5, 0.55), lib: kind === 'asiatico' ? range(r, 0.45, 0.65) : range(r, 0.42, 0.5), leg: range(r, 0.35, 0.65), pers: range(r, 0.3, 0.42), mil: range(r, 0.15, 0.35) };
      return a;
    case 'oligarquia': {
      const u = r.next();
      if (u < 0.3) return { ...a, her: range(r, 0.8, 0.95), cler: range(r, 0.3, 0.6), olig: range(r, 0.5, 0.7), leg: range(r, 0, 0.12) }; // casa real
      if (u < 0.5) return { ...a, mil: range(r, 0.82, 0.92) }; // junta
      if (u < 0.75) return { ...a, olig: range(r, 0.76, 0.88), pol: range(r, 0.1, 0.19), pers: 0.5 }; // meia dúzia de famílias
      return a;
    }
    default: return a;
  }
}

/** As viradas que o país já viveu (Perez): cada uma deixou a sua lei, e a carta dela não abre de novo. */
function pastTurns(c: Country) {
  const e = c.econ, done = (era: number) => c.era > era || (c.era === era && e.inst >= 0.5);
  if (done(3)) (e.adapt[c.axes.lib >= 0.5 ? 'progressiveReform' : 'publicPower'] = 1912), (e.adaptYear[0] = 1912);
  if (done(4)) (e.adapt.fordistPact = 1935), (e.adaptYear[1] = 1935);
}
/** A geração que a guerra levou: fração que sobrou de quem tem de 25 a 44 anos. O povo do país não muda. */
function scar(c: Country, left: number) {
  const { ages } = c.soc, was = c.pop, now = was - (1 - left) * ages[2];
  c.soc.ages = ages.map((p, k) => (p * (k === 2 ? left : 1) * was) / now);
}
/** Metal do mundo (C4, regra 4): a superpotência capitalista guarda bem mais da metade. Os outros começam na escassez de dólar do pós-guerra e acham o próprio nível em `settleTrade`. */
const HOARD = 0.57, SCARCE = 0.75, YEARS = 12;
function hoard(countries: Country[], us: Country) {
  const rest = sum(countries.filter((c) => c !== us).map((c) => (c.sfc.res / 100) * gdp(c)));
  us.sfc.res = Math.max(reserveGoal(us), (100 * rest * HOARD) / (1 - HOARD) / gdp(us));
}

export const generateWorld1950 = (seed: number): World => newGame1950(seed).world;

export function newGame1950(seed: number): GameState {
  const { geometry, provinces } = generateGeography(seed), { centroids } = geometry;
  placeOil(provinces, centroids, seed); // sorteio próprio, e as oligarquias procuram as jazidas
  const r = mulberry32((seed ^ 0x19501950) >>> 0), { seeds, dist, placeSeed } = seeder(r, centroids);
  const counts = sampleCounts(r), v = (k: R2) => range(r, ...k);

  // ── Mapa ────────────────────────────────────────────────────────
  const land = provinces.flatMap((p, i) => (p.land ? [i] : [])), P = (i: number) => provinces[i];
  const core = land.filter((i) => P(i).continent === 0), north = core.filter((i) => P(i).biome === 0), warm = core.filter((i) => P(i).biome > 0), abroad = land.filter((i) => P(i).continent > 0);
  const mild = (c: number) => abroad.filter((i) => P(i).continent === c && P(i).biome === 0).length;
  const far = [...new Set(abroad.map((i) => P(i).continent))].sort((a, b) => mild(b) - mild(a) || a - b)[0], newWorld = abroad.filter((i) => P(i).continent === far);
  const or = (a: number[], b: number[]) => (a.length ? a : b), port = (a: number[]) => a.filter((i) => P(i).coastal), hot = [...warm, ...abroad.filter((i) => P(i).biome > 0 && P(i).continent !== far)];
  const claims: { kind: Kind1950; seed: number; quota: number }[] = [];
  const settle = (kind: Kind1950, cands: number[], fit?: (i: number) => number) => {
    const open = (list: number[]) => list.filter((i) => !seeds.includes(i)), s = placeSeed(or(open(cands), open(land)), fit);
    claims.push({ kind, seed: s, quota: kind === 'colonia' ? Math.round(range(r, ...EMPIRES) / counts.colonia) : int(r, ...C41[kind].prov) });
    return s;
  };
  let red = -1; // sede da superpotência socialista
  for (const kind of PLACE)
    for (let k = 0; k < counts[kind]; k++) {
      if (kind === 'superPlano') red = settle(kind, or(north.filter((i) => !P(i).coastal), core));
      // Os satélites cercam a superpotência, e o ocidente fica do outro lado
      else if (kind === 'satelite') settle(kind, core.filter((i) => dist(i, red) > 75).sort((a, b) => dist(a, red) - dist(b, red)).slice(0, 34));
      else if (kind === 'superCapital') settle(kind, or(port(newWorld.filter((i) => P(i).biome === 0)), port(newWorld)));
      else if (kind === 'ocidental') settle(kind, or(port(north), port(core)), (i) => clip(dist(i, red) / 400));
      else if (kind === 'colonia') settle(kind, port(hot));
      else if (kind === 'recente') settle(kind, hot);
      else if (kind === 'oligarquia') settle(kind, k < 3 ? or(land.filter((i) => P(i).oil >= 0.3 && P(i).biome > 0), hot) : [...hot, ...newWorld]);
      else if (kind === 'asiatico') settle(kind, port(core));
      else settle(kind, k % 2 ? [...newWorld, ...abroad] : core);
    }
  fitQuotas(provinces, claims);
  allocate(provinces, geometry, claims, { rank: (e) => ABSORB.indexOf(e.kind), heir: (e) => e.kind === 'colonia' || e.kind === 'recente' });

  // ── Países ──────────────────────────────────────────────────────
  const used = new Set<string>(), supply = claims.map((_, id) => provinces.reduce((t, p) => t + (p.owner === id ? p.oil : 0), 0));
  const kinds = (...k: Kind1950[]) => claims.flatMap((e, id) => (k.includes(e.kind) ? [id] : []));
  const voters = new Set(shuffle(r, kinds('semiperiferia', 'asiatico')).slice(0, int(r, ...VOTERS)));
  const giants = new Set(kinds('recente').slice(0, int(r, ...GIANTS)));
  // As oligarquias donas das jazidas são as ricas (C4.1: até US$ 10.000)
  const drillers = kinds('oligarquia').sort((a, b) => supply[b] - supply[a]), powers = kinds('ocidental');
  const settlers = new Set(kinds('colonia').sort((a, b) => P(claims[a].seed).settlerMortality - P(claims[b].seed).settlerMortality).slice(0, int(r, 1, 2)));
  const metropoles = shuffle(r, [...powers]);
  const starts: { theta: number; farm: number; q: number; inst: number }[] = [];
  const countries: Country[] = claims.map(({ kind, seed: capital }, id) => {
    const s = C41[kind], colony = kind === 'colonia', q = kind === 'oligarquia' ? clip(1 - drillers.indexOf(id) / Math.max(1, drillers.length - 1) + range(r, -0.1, 0.1)) ** 1.6 : voters.has(id) ? range(r, 0.35, 1) : r.next();
    const near = (k: R2) => at(k, clip(q + range(r, -0.25, 0.25))), away = (k: R2) => at(k, clip(1 - q + range(r, -0.25, 0.25))); // o que cresce e o que cai com a renda
    const theta = near(s.theta), literacy = near(s.literacy), axes = axesOf(r, kind, s, voters.has(id)), { era, inst } = eraOf(r, kind, theta, literacy);
    const type: ColonyType | null = colony ? (settlers.has(id) ? 'povoamento' : ((t) => (t === 'povoamento' ? 'entreposto' : t))(colonyTypeOf(P(capital)))) : null, mine = provinces.filter((p) => p.owner === id);
    const gdpPerCap = Math.round(at(s.gdp, q));
    starts[id] = { theta, farm: away(s.farm), q, inst };
    return {
      id, alive: true, name: makeName(r, used), archetype: kind, capital,
      metropole: colony ? metropoles[kinds('colonia').indexOf(id) % Math.min(3, metropoles.length)] : -1,
      colonyType: type,
      pop: giants.has(id) ? v(GIANT) : v(s.pop),
      gdpPerCap,
      cest: near(s.cest), kcad: near(s.kcad),
      coal: Math.max(...mine.map((p) => p.coal)),
      uknow: near(s.know),
      era,
      gguild: away(s.gguild), privest: away(s.privest),
      wageRatio: Math.max(0.7, 0.95 * (gdpPerCap / 1500) ** 0.85 * range(r, 0.92, 1.08)), // mediana dos mundos que o motor leva de 1771 a 1950
      phiCred: 0, forcedLabor: 0,
      regime: colony ? (type === 'povoamento' ? 'Dependente (Assembleia local)' : 'Dependente') : '',
      currency: colony ? 'METROPOLE' : kind === 'superPlano' || kind === 'satelite' ? 'FIAT' : 'BW',
      centralBank: !colony && (kind === 'oligarquia' ? r.next() < 0.25 : kind === 'recente' ? r.next() < 0.2 : true),
      debtPct: at(s.debt, r.next() ** 1.7), // poucos saem da guerra devendo quase o dobro do PIB
      axes,
      demo: { urban: near(s.urban), literacy, tfr: away(s.tfr), e0: near(s.e0), gini: v(s.gini) },
      policy: { rates: { land: 0, tithe: 0, customs: 0, excise: 0, income: 0, army: 0, cadastre: 0, canals: kind === 'colonia' ? 0 : 1.5, schools: 0, censorship: 0, propaganda: 0, ...noModern() }, subsidy: false, pending: [], target: null! },
      pol: null, mil: emptyMil(), col: null, freeing: false, lessons: null,
      soc: null!, sfc: null!, mon: { ...emptyMoney(), pi: v(s.pi) }, econ: null!, fiscal: null!, classes: null!,
    } satisfies Country;
  });
  const of = (k: Kind1950) => countries.filter((c) => c.archetype === k), [us] = of('superCapital'), [ussr] = of('superPlano');
  const spec = (c: Country) => C41[c.archetype as Kind1950], planned = (c: Country) => c === ussr || c.archetype === 'satelite';

  // ── Mundo: conferência, Bretton Woods e blocos (C1) ─────────────
  const world: World = {
    global: { perezEra: 4, yFrontier: Math.max(18600, us.gdpPerCap), mach: MACHINES, normTerritorialIntegrity: 0.85, normDecolonization: 0.42, globalMetallicRatio: 15.5, globalWaveRev: 0, borderVersion: 0, abolitionPressure: 0.95, front: FRONT, ideas: INVENTED, conference: 1945, bretton: 1945, anchor: us.id, indus: industrialShare(countries), oil: 1 },
    countries, provinces, dip: emptyDip(), war: emptyWar(), hegemony: { ...emptyHegemony(), id: us.id, phase: 1, since: T1950 },
    bloc: { ...emptyBloc(), lead: [us.id, ussr.id], since: 1947, tension: 0.62, last: [us.gdpPerCap, ussr.gdpPerCap] },
    comecon: { lead: ussr.id, since: T1950 - 12 },
  };
  const s: GameState = { schemaVersion: SCHEMA_VERSION, scenario: '1950', seed, tickIndex: T1950, rng: (seed ^ 0x5bd1e995) >>> 0, year: 1950, month: 2, playerId: -1, world, events: [], history: [], quarters: [], legacy: emptyLegacy(), handover: null };
  const side: Partial<Record<Kind1950, () => BlocSide | undefined>> = { ocidental: () => 0, asiatico: () => 0, satelite: () => 1, recente: () => 2, semiperiferia: () => (r.next() < 0.5 ? 0 : undefined), oligarquia: () => (r.next() < 0.3 ? 0 : undefined) };
  for (const c of countries) { const k = side[c.archetype as Kind1950]?.(); if (k !== undefined) world.bloc.side[c.id] = k; }

  // ── Produção, Tesouro vazio e povo ──────────────────────────────
  for (const c of countries) {
    const k = spec(c), { theta, farm, q, inst } = starts[c.id], Y = c.gdpPerCap;
    const mine = provinces.filter((p) => p.owner === c.id), weight = mine.map((p) => p.arable + 0.2), total = sum(weight);
    mine.forEach((p, i) => (p.pop = (c.pop * weight[i]) / total));
    // O operário rende o que a era dele permite, sem que a fábrica passe do que cabe no produto do país
    const worker = WORKER * (c.era >= 3 ? ERA_GAIN[3] ** (c.era === 3 ? inst ** 1.5 : 1) : 1) * (c.era >= 4 ? ERA_GAIN[4] ** (inst ** 1.5) : 1);
    const aInd = theta > 0 ? Math.min(worker, (Math.min(0.78, (FACTORY[c.archetype as Kind1950] ?? 0.3) + 0.9 * theta) * Y) / theta) : WORKER;
    initEconomy(c, provinces, provinces[c.capital].coastal, 0, c.archetype === 'semiperiferia' ? 0.5 : range(r, 0.15, 0.35), v(k.bFin), {
      sAgr: at(k.sAgr, clip(1 - q)), theta, aInd, agrLabor: clip(farm / (1 - theta), 0.08, 0.94), kY: 0.05, open: v(k.open), enclosure: clip(1.3 * c.cest - 0.15),
    });
    Object.assign(c.econ, { inst, canals: clip(1.1 * c.cest), patents: c.cest >= 0.4, energy: 0.3 * (FRONT - 3) });
    c.phiCred = clip(Math.cbrt(c.axes.leg * c.axes.lib * c.econ.bFin) + range(r, -0.03, 0.08), 0.28, 0.85);
    pastTurns(c);
    if (c.archetype === 'colonia') {
      initFiscal(s, c, r); // a assembleia da colônia arrecada como a de 1771
      continue;
    }
    c.regime = regimeLabel(c);
    c.fiscal = emptyFiscal(c, 1.5);
    c.fiscal.coupon = 0.02 + 0.045 * (1 - c.phiCred); // capital preso e juro tabelado (repressão financeira, A2)
    initInstitutions(c);
    c.fiscal.consolidated = c.cest > 0.35;
    c.fiscal.civilService = c.cest >= 0.6;
    c.fiscal.iq = c.fiscal.iq0 = iqTarget(c);
    c.policy.target = { ...c.policy.rates, army: v(FISCAL_START[c.archetype].army), customs: k.customs };
    collect(s, c);
  }
  for (const c of countries) c.regime ||= regimeLabel(c);
  initIndustry(world);
  // Salário subindo 2% ao ano e fábrica crescendo: sem isso, todo país nasceria "com o salário parado há 3 anos"
  for (const c of countries) c.econ.hist = c.econ.hist.map(([theta, wage], i) => [Math.max(0, theta - 0.004 * (3 - i)), wage * 1.02 ** (i - 3)]);
  initPeoples(provinces, centroids, seed);
  for (const c of countries) {
    initClasses(c, world.global.yFrontier);
    initSociety(c, provinces);
    c.soc.autonomy = (c === us || c === ussr) && c.soc.minority >= MINORITY; // terra de muitos povos: as duas nascem federações
    // A pirâmide é a de quem nasceu uma geração antes, com mais filhos e menos anos de vida: a de hoje daria aos ricos de 1950 os idosos de 2020
    c.soc.ages = stable(c.demo.tfr + BEFORE.tfr, c.demo.e0 - BEFORE.e0).ages.map((p) => p * c.pop);
    // A guerra levou parte de quem tinha de 25 a 44 anos nas potências do velho mundo
    if (c === ussr || c.archetype === 'ocidental' || c.archetype === 'satelite') scar(c, 0.9);
    initSfc(s, c);
    initCulture(c);
    c.mon.informal = informalGoal(c);
  }

  // ── Colônias, exércitos e governos ──────────────────────────────
  for (const c of of('colonia')) c.col = { ...initColony(c), indep: range(r, 0.35, 0.7), cooldown: { colonialRevolt: T1950 + GRACE } };
  Object.assign(us.mil, { nukes: int(r, 100, 160) });
  Object.assign(ussr.mil, { nukes: int(r, 8, 12) });
  for (const c of countries) {
    if (c.archetype === 'colonia') continue;
    const { share, rulers } = IDEAS[c.archetype as Archetype1950], u = r.next();
    let acc = 0;
    const ruler = rulers.find(([, w]) => u < (acc += w))?.[0] ?? rulers[0][0];
    const force = Object.fromEntries(IDEOLOGIES.map((m) => [m, share[m] ?? 0.004])) as Record<IdeologyId, number>, all = sum(Object.values(force));
    for (const m of IDEOLOGIES) force[m] /= all;
    c.mil.doctrine = c.mil.nukes ? 'NUC' : c.era >= 3 && c.econ.theta >= 0.3 && c.cest >= 0.55 ? 'TOTAL' : c.era >= 1 ? 'LEVEE' : 'PROF';
    // Com uma só família na disputa, o governante é dela; as outras entram logo depois
    initCountryPolitics(s, c, r, T1950, { share: force, active: [ruler], banned: planned(c) ? IDEOLOGIES.filter((m) => m !== 'leninism' && m !== 'socialism') : [], pulse: -1, pts: {}, owned: [] }, 'normal', [38, 72]);
    const p = c.pol!;
    p.ideo.active = IDEOLOGIES.filter((m) => m === ruler || force[m] >= ACTIVE);
    if (c.axes.her > 0.5) p.leader.heir = 2; // nenhuma casa real começa o jogo em disputa
    for (const id of ['hyperinflation', 'stagflation', 'balanceSheet', 'contestedElection'] as const) p.cooldown[id] = T1950 + GRACE;
    if (c.regime === 'Ditadura Militar') p.juntaSince = T1950 - int(r, 12, 36);
    if (isDemocracy(c)) p.rule = c.archetype === 'ocidental' ? pick(r, ['pr', 'pr', 'twoRound', 'smd'] as const) : c === us ? 'smd' : pick(r, ['pr', 'smd'] as const);
    if (planned(c)) activatePlan(s, c), (c.econ.way!.comecon = true);
    c.mon.fund = c.centralBank && !planned(c);
  }

  // ── Pactos, embargo e ajuda ─────────────────────────────────────
  const { dip, war } = world, [lo, hi] = [us.id, ussr.id].sort((a, b) => a - b);
  const biggest = (list: Country[]) => [...list].sort((a, b) => gdp(b) - gdp(a)).slice(0, 3); // o limite de alianças da regra do jogo
  for (const [lead, friends] of [[us, of('ocidental')], [ussr, of('satelite')]] as const)
    for (const o of biggest(friends)) dip.pacts.push({ a: Math.min(lead.id, o.id), b: Math.max(lead.id, o.id), kind: 'ally', since: T1950 - 10 });
  dip.rivals.push([lo, hi]);
  for (const [a, b] of [[us, ussr], [ussr, us]]) {
    dip.sanctions.push({ from: a.id, to: b.id, since: T1950 - 24, reason: 'ideology' });
    addHostility(world, a.id, b.id, 0.55);
  }
  let given = 0;
  for (const o of of('ocidental').sort((a, b) => a.gdpPerCap - b.gdpPerCap)) {
    if (!canAid(world, us, o).ok || given + aidCost(us, o) > AID.cap) continue;
    given += aidCost(us, o);
    war.reparations.push({ from: us.id, to: o.id, annualUsd: (AID.rate / 100) * gdp(o), until: T1950 + 12 * int(r, 3, 4), aid: true });
  }
  pumpOil(world);

  // ── Orçamento: a própria regra da IA, até parar ─────────────────
  const free = countries.filter((c) => c.pol);
  for (let pass = 0; pass < 2; pass++) {
    for (const c of free) {
      for (let i = 0; i < 24; i++) modernBudget(s, c, 0, 0, true);
      Object.assign(c.policy.rates, { capControl: c.era >= 3 && c.centralBank && c.cest > 0.35 ? (c.currency === 'BW' ? 60 : 50) : 0, policyRate: c.currency === 'FIAT' && c.centralBank ? Math.round(200 * (NEUTRAL + expected(c))) / 2 : 0 });
      collect(s, c);
      c.debtPct = Math.min(c.debtPct, solventDebt(c));
      collect(s, c);
      // Quem não arrecada para tanto corta antes de o jogo abrir, com a austeridade da mesma regra
      for (let i = 0; i < 6 && ((b) => b.G - b.T > AFFORD)(peaceBudget(c)); i++) modernBudget(s, c, 1, 0), collect(s, c);
    }
    for (const c of countries) {
      initSfc(s, c);
      initCulture(c);
      c.mon.informal = informalGoal(c);
      collect(s, c);
    }
  }
  const norm = socialNorm(world.global);
  for (const c of countries) {
    const m = c.mon, R = c.policy.rates, { T, G } = peaceBudget(c), learnt = c.era >= 3 ? clip((R.schools + R.health) / (norm.schools + norm.health), 0, 2) : 1;
    if (c.pol) c.policy.target = { ...R, army: c.policy.target.army, customs: c.policy.target.customs }; // a meta do exército é a de paz: a IA soma a da corrida
    anchorSociety(c, world.global, clip(c.demo.literacy + 0.35 * (1 - c.demo.literacy), 0, 0.99), { e0: 0, tfr: -SMALLER * clip((c.demo.tfr - 3.5) / 3) });
    initSfc(s, c);
    initGini(c);
    Object.assign(m, { trend: m.pi, cred: clip(0.32 + 0.28 * c.fiscal.iq - 5 * Math.max(0, m.pi - 0.03), 0.05, 0.95), nairu: c.sfc.u, stance: G - T, hc: [learnt, learnt], fx: clip(0.45 - 0.35 * c.phiCred - 0.2 * c.econ.bFin, 0.04, 0.45) });
    fillHistory(c);
  }
  for (const c of countries) c.sfc.res *= SCARCE;
  settleTrade(s, 4 * YEARS, () => hoard(countries, us));

  // ── Grupos, Ψ e hegemonia com o mundo já no lugar ───────────────
  for (const c of free) {
    const p = c.pol!;
    weigh(s, c);
    p.coalition = coalitionOf(c);
    for (const g of GROUPS) p.groups[g].loy = target(s, c, g);
    updatePsi(c);
  }
  measureTriads(s, gravity(s), { lp: 1, lc: 1, lf: 1 });
  world.hegemony.peak = industryShare(world, us);
  return s;
}
