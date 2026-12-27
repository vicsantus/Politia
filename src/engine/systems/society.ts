// Sociedade (doc 3): coortes, escola, cidades, povos, valores, confiança e crime. Equações e design: docs/pesquisa/equacoes/sociedade-3b.md
// e instituicoes-4a.md.
import { access, modernity } from '../economy/eras.ts';
import { socialNorm } from '../economy/money.ts';
import { THETA2 } from '../economy/limits.ts';
import { wageBase } from '../economy/organic.ts';
import { mulberry32 } from '../rng.ts';
import type { Country, Global, Province } from '../types.ts';
import { sovereign } from '../unlock.ts';
import { skillMods } from './skills.ts';
import { cens, efficiency, inAnyWar, inCivilWar, inTrap } from './state.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Coortes 0–14, 15–24, 25–44, 45–64 e 65+: fração que envelhece e mortalidade de referência, por ano. */
const AGEING = [1 / 15, 1 / 10, 1 / 20, 1 / 20, 0];
const MORTALITY = [0.042, 0.009, 0.013, 0.028, 0.105];
/** Meninas por nascimento ÷ anos férteis: converte TFR em nascimentos por pessoa de 15 a 44 anos. */
const BIRTHS = 0.488 / 30;
/** Ajuste anual de TFR e e0 rumo ao alvo (doc 3: TFR(t) = 0,88·TFR + 0,12·TFR*). */
const ADJUST = 0.12;

/** Expectativa de vida das 5 caixas quando a mortalidade é `f` × a de referência. */
export function lifeExpectancy(f: number): number {
  let reach = 1, e0 = 0;
  for (let k = 0; k < 5; k++) {
    const out = AGEING[k] + f * MORTALITY[k];
    e0 += reach / out;
    reach *= AGEING[k] / out;
  }
  return e0;
}

/** Fator de mortalidade que dá a expectativa de vida pedida. */
function mortalityFor(e0: number): number {
  let lo = 0.05, hi = 6;
  for (let i = 0; i < 30; i++) {
    const f = (lo + hi) / 2;
    if (lifeExpectancy(f) > e0) lo = f;
    else hi = f;
  }
  return lo;
}

/** Um ano de nascimentos, envelhecimento e mortes (as saídas são simultâneas, como em `lifeExpectancy`). */
export function ageYear(ages: number[], tfr: number, e0: number): number[] {
  const f = mortalityFor(e0), births = BIRTHS * tfr * (ages[1] + ages[2]);
  return ages.map((p, k) => p * (1 - AGEING[k] - f * MORTALITY[k]) + (k ? ages[k - 1] * AGEING[k - 1] : births));
}

/** Pirâmide estável (soma 1) e crescimento anual de uma TFR e uma e0 fixas. */
export function stable(tfr: number, e0: number): { ages: number[]; growth: number } {
  let ages = [0.36, 0.18, 0.26, 0.15, 0.05], growth = 0;
  for (let t = 0; t < 200; t++) {
    const next = ageYear(ages, tfr, e0), total = sum(next);
    growth = total - 1;
    ages = next.map((p) => p / total);
  }
  return { ages, growth };
}

/** TFR, dentro da faixa, que faz a população crescer `growth` por ano. */
export function tfrFor([lo, hi]: [number, number], e0: number, growth: number): number {
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (stable(m, e0).growth > growth) hi = m;
    else lo = m;
  }
  return lo;
}

/** Produto por trabalhador fora do campo sobre o salário rural. */
export const cityReturn = (c: Country) => (c.econ.yMan + c.econ.yInd) / (c.pop * (1 - c.econ.agrLabor * (1 - c.econ.theta))) / wageBase(c);
/** Todaro: o campo para de mandar gente quando o prêmio urbano esperado iguala `REST` (image8). */
const PREMIUM = 1.2, REST = 0.4;
const pull = (premium: number) => (premium - REST) / (1 - REST);
/** Parte do emprego urbano que é formal na partida (o resto é o setor informal). */
const FORMAL = 1 / pull(PREMIUM);
/** Empregos formais por habitante: os de antes da indústria encolhem com ela, e cada ponto de θ cria 0,6. */
const formalJobs = (j0: number, theta: number) => j0 * (1 - 0.5 * theta) + 0.6 * theta;

/** Fixa os empregos formais de hoje e o `j0` que os explica (terra que muda de país). */
export function setJobs(c: Country, jobs: number) {
  c.soc.j0 = Math.max(0, (jobs - 0.6 * c.econ.theta) / (1 - 0.5 * c.econ.theta));
  c.soc.jobs = jobs;
}

/**
 * Fração dos moradores da cidade no setor informal: sem emprego formal e sem estar desempregado (sfc.ts).
 * `jobs` é o emprego formal estrutural: numa crise aguda o desemprego pode comer parte dele, e o informal fica em 0.
 */
export const informal = (c: Country) => Math.max(0, 1 - c.soc.jobs / c.demo.urban - c.sfc.u);
/** Coorte de 15 a 24 anos sobre os adultos. */
export const youthShare = (c: Country) => c.soc.ages[1] / (sum(c.soc.ages) - c.soc.ages[0]);
/** A mesma coorte contra a de referência (1 = 28%). Entra em Ψ. */
export const youth = (c: Country) => clip(youthShare(c) / 0.28, 0.7, 1.4);

const ENCLAVE = 0.8; // fora do núcleo, parte da província que é do povo local
/** Parte da província que não pertence ao povo da capital. */
export const minorityShare = (p: Province, core: number) => (p.people === core ? 0 : ENCLAVE);

/** Estado social de partida: nasce nos alvos e com a urbanização parada. Não muda produto nem salário. */
export function initSociety(c: Country, provinces: Province[]) {
  const d = c.demo, w = wageBase(c);
  c.soc = {
    ages: stable(d.tfr, d.e0).ages.map((p) => p * c.pop),
    lit: [1, 1, 1, 1, 1].map(() => d.literacy),
    school0: d.literacy - 0.3 * d.urban,
    kTfr: (d.tfr + 1.5 * d.literacy + 2 * d.urban) / (w ** 0.2 * d.e0 ** -0.3),
    kE0: (d.e0 + 8 * d.urban) / (w ** 0.25 * (1 + 0.25 * c.uknow)),
    // Com indústria no save, j0 é o que sobra dos empregos que θ já explica
    j0: Math.max(0, (FORMAL * d.urban - 0.6 * c.econ.theta) / (1 - 0.5 * c.econ.theta)),
    jobs: FORMAL * d.urban,
    rho0: cityReturn(c),
    minority: 0,
    rq: 0,
    ineq: 0,
    autonomy: false,
    g0: 0, // initGini
    sec: [], evi: [], ancSec: 0, ancEvi: 0, trustGen: 0, trust0: 0, crime: 0, crime0: 0, cc: 0, civilWarUntil: -1, civilWarSince: -1, migRate: 0, brainDrain: 0, housing: 0.2, nativism: 0.1, net: 0, lowTfr: 0, urb0: 0, fem: 0.7 * d.literacy, // initCulture
  };
  yearRegions(c, provinces);
}

/** Média dos adultos de um valor guardado por coorte. */
export function adultMean(c: Country, v: number[]): number {
  const { ages } = c.soc;
  let total = 0, pop = 0;
  for (let k = 1; k < 5; k++) (total += v[k] * ages[k]), (pop += ages[k]);
  return total / pop;
}
/** Secularismo médio dos adultos. */
export const secMean = (c: Country) => adultMean(c, c.soc.sec);

/** Segurança existencial (doc 3 §5): salário e PIB/cap sem a safra do ano, e o crime. */
function security(c: Country): number {
  const e = c.econ, y = (e.yAgr / e.harvest + e.yMan + e.yMerc + e.yInd) / c.pop;
  return 0.45 * clip((wageBase(c) - 0.6) / 3) + 0.3 * clip(Math.log(y / 700) / Math.log(15000 / 700)) + 0.25 * (1 - c.soc.crime);
}
/** Metas dos valores seculares e de autoexpressão. A censura corta a conversão de renda e escola em autoexpressão (Foa–Mounk–Klassen). */
export const secTarget = (c: Country) =>
  clip(0.35 * security(c) + 0.25 * c.demo.literacy + 0.15 * Math.min(1, c.econ.theta / 0.35) + 0.25 * c.soc.ancSec, 0.05, 0.95);
export const eviTarget = (c: Country) =>
  clip((0.4 * security(c) + 0.25 * c.demo.literacy + 0.15 * (1 - cens(c))) * (1 - 0.5 * cens(c)) + 0.2 * c.soc.ancEvi, 0.05, 0.95);
/** Clivagens cruzadas de Selway (doc 3 §2). */
export const ccTarget = (c: Country) =>
  clip(0.35 + 0.3 * c.demo.urban + 0.25 * (1 - c.privest) + 0.15 * c.econ.theta - 0.5 * c.soc.ineq - 0.15 * c.soc.rq, 0.1, 0.95);
/** Confiança generalizada (doc 3 §3). */
export const trustTarget = (c: Country) => clip(0.45 * c.fiscal.iq + 0.35 * (1 - c.demo.gini) + 0.2 * c.soc.cc - 0.2 * c.soc.rq + skillMods(c).trust, 0.05, 0.95);
export const crimeTarget = (c: Country, gap = c.sfc.gap) =>
  clip(0.12 + 0.55 * c.demo.gini + 0.4 * youthShare(c) + 0.15 * informal(c) - 0.35 * c.fiscal.iq - 0.25 * c.soc.trustGen + 0.3 * Math.max(0, -gap), 0.05, 0.95);
/** Fosso geracional: autoexpressão dos jovens menos a dos idosos. */
export const valGap = (c: Country) => c.soc.evi[1] - c.soc.evi[4];
/** O voto proporcional e o segundo turno obrigam a conversar: quanto baixam a polarização (doc 2; design). */
const TAME = { smd: 0, twoRound: 0.02, pr: 0.05 };
/** Polarização afetiva dos soberanos (doc 3 §2). Sem memória, então não vai para o estado. */
export const affPol = (c: Country) =>
  clip(0.35 * (1 - c.soc.cc) + 0.25 * c.pol!.psi.elite + 0.18 * Math.abs(valGap(c)) + 0.12 * (1 - c.soc.trustGen) + (inAnyWar(c) ? 0.1 : 0) - TAME[c.pol!.rule] + 0.22 * c.soc.net * (1 - c.soc.trustGen) + 0.25 * Math.max(0, c.soc.nativism - 0.15));
/**
 * Efeito da confiança (mais forte onde as instituições são fracas, Knack–Keefer) e do crime na PTF, em fração por ano (design). Com a técnica moderna o
 * retorno da confiança cai a 40%: composto por 250 anos no ritmo da Era 0, ele sozinho movia o PIB em mais de 25%.
 */
export const socialTfp = (c: Country, g: Global) =>
  (c.era >= 3 ? 0.0025 * (c.mon.kg[1] - 1) - 0.004 * c.mon.unrest : 0) + 0.004 * (1 - 0.6 * modernity(g)) * (c.soc.trustGen - c.soc.trust0) * (1.2 - 0.6 * c.fiscal.iq) - 0.003 * Math.max(0, c.soc.crime - c.soc.crime0);

/** Cultura e coesão de partida: cada uma nasce na própria meta, sem o hiato do ano. Depois do crédito (o informal lê o desemprego). */
export function initCulture(c: Country) {
  const S = c.soc;
  S.civilWarUntil = -1;
  S.ancSec = 1 - c.axes.cler;
  S.ancEvi = c.axes.lib;
  S.cc = ccTarget(c);
  S.trustGen = S.trust0 = trustTarget(c);
  S.crime = S.crime0 = crimeTarget(c, 0);
  S.sec = S.ages.map(() => secTarget(c));
  S.evi = S.ages.map(() => eviTarget(c));
}

/** Janeiro, só soberanos: valores dos jovens mudam em anos e os dos adultos em décadas (Inglehart); depois coesão, confiança e crime. */
function yearCulture(c: Country) {
  const S = c.soc, sec = secTarget(c), evi = eviTarget(c), pace = (k: number) => (k < 2 ? 0.15 : 0.015);
  S.sec = S.sec.map((v, k) => v + pace(k) * (sec - v));
  S.evi = S.evi.map((v, k) => v + pace(k) * (evi - v));
  S.cc += 0.06 * (ccTarget(c) - S.cc);
  const goal = trustTarget(c), war = inAnyWar(c) ? 0.04 : 0, civil = inCivilWar(c) ? 0.04 : 0;
  S.trustGen += (goal < S.trustGen ? 0.18 : c.fiscal.bigBangUntil >= 0 ? 0.07 : 0.035 * (inTrap(c) ? 0.3 : 1)) * (goal - S.trustGen);
  // Choques: recessão forte, sem contar de novo os 4% que a guerra civil tira do produto, e a própria guerra. Safra ruim não entra
  S.trustGen = clip(S.trustGen - 0.5 * Math.max(0, -c.sfc.gap - civil - 0.03) - war, 0.05, 0.95);
  S.crime = 0.86 * S.crime + 0.14 * crimeTarget(c);
}

/** Salário a partir do qual ganhar mais não muda filhos nem anos de vida, da Era 3 em diante (o teto de `MacroSignals.wage`). */
const WAGE_CAP = 4;
/** Anos de vida e filhos por mulher que a medicina moderna muda onde chega inteira (os filhos, só quando ela já chegou à maioria: ao cubo), e o que a escola das meninas acima da metade tira da fecundidade (design). */
const MEDICINE = 34, CLINICS = 0.5, CONTRACEPTION = 2.8, GIRLS = 0.7;
/** Quase todo mundo ainda quer um filho: abaixo de 2, a meta desce cada vez mais devagar, até perto de 1,15 (design). */
const few = (v: number) => (v >= 2 ? Math.min(8, v) : 1.15 + 0.85 * Math.exp((v - 2) / 0.85));
/** Vida a partir da qual viver mais não tira filhos: a mortalidade cai décadas antes da fecundidade (transição demográfica; design). */
const LONG_LIFE = 42;
/** Escola de massa: o que a norma mundial soma à meta (Meyer), conforme o Estado (design). */
const SCHOOLING = 0.85;
/** Meta da escola das meninas (doc 3 §1): a escola do país, aberta a elas por valores seculares, liberdades e pela norma do mundo. */
const femTarget = (c: Country, M: number) => c.soc.lit[0] * clip(0.4 + 0.35 * secMean(c) + 0.25 * c.axes.lib + 0.3 * M);

// Metas do ano. `k` é a constante que o país traz do dia em que nasceu
/** Salário que muda filhos e anos de vida. */
const living = (c: Country) => (c.era >= 3 ? Math.min(WAGE_CAP, wageBase(c)) : wageBase(c));
const lifeGoal = (c: Country, g: Global, k: number) => { const M = modernity(g); return k * living(c) ** 0.25 * (1 + 0.25 * c.uknow) + MEDICINE * (M * access(c)) + CLINICS * (c.policy.rates.health - socialNorm(g).health) * M - 8 * c.demo.urban - 3 * Math.max(0, c.soc.crime - c.soc.crime0); };
const kidsGoal = (c: Country, g: Global, k: number) => { const d = c.demo, S = c.soc, reached = modernity(g) * access(c); return k * living(c) ** 0.2 * Math.min(LONG_LIFE, d.e0) ** -0.3 - 1.5 * d.literacy - 2 * d.urban - CONTRACEPTION * reached ** 3 - GIRLS * Math.max(0, S.fem - 0.5) - (S.lowTfr >= 5 ? 0.15 : 0) - 0.4 * Math.max(0, S.housing - 0.6); };
const schoolGoal = (c: Country, g: Global, k: number) => k + 0.3 * c.demo.urban + (0.35 * efficiency(c) * (1 + skillMods(c).school) * c.fiscal.spending.schools * c.cest) / 0.5 + SCHOOLING * modernity(g) ** 1.5 * (0.4 + c.cest);

/**
 * Prende o país às metas de hoje, para quem nasce já no mundo moderno (1950): a TFR, a vida e a escola que ele tem são as que ele quer. Depois do orçamento e
 * da cultura, que as metas leem. `kids` é a escola das crianças; a dos adultos é a alfabetização do país. `ahead`: quanto a meta já está à frente do dado,
 * porque a mortalidade caía mais rápido do que a estatística mostra.
 */
export function anchorSociety(c: Country, g: Global, kids: number, ahead = { e0: 0, tfr: 0 }) {
  const S = c.soc, d = c.demo;
  /** `goal` é uma reta em k. */
  const solve = (goal: (k: number) => number, want: number) => (want - goal(0)) / (goal(1) - goal(0));
  S.lit[0] = kids;
  S.fem = femTarget(c, modernity(g));
  S.urb0 = d.urban;
  S.kE0 = solve((k) => lifeGoal(c, g, k), d.e0 + ahead.e0);
  S.kTfr = solve((k) => kidsGoal(c, g, k), d.tfr + ahead.tfr);
  // Sem piso, a escola paga de um país rico daria um `school0` de −1,3, e cortar a verba derrubaria a alfabetização de uma vez
  S.school0 = Math.max(0, kids - schoolGoal(c, g, 0));
}

/** Janeiro, depois da safra: fecundidade, mortalidade, coortes, escola e cultura. A fome mata por cima, em todas as idades. */
export function yearSociety(c: Country, provinces: Province[], famine: number, g: Global) {
  const d = c.demo, S = c.soc, before = c.pop, M = modernity(g);
  S.fem += 0.03 * (femTarget(c, M) - S.fem);
  d.e0 += ADJUST * (clip(lifeGoal(c, g, S.kE0), 20, 85) - d.e0);
  d.tfr += ADJUST * (few(kidsGoal(c, g, S.kTfr)) - d.tfr);
  // Só quem faz 15 anos traz a escola de hoje; as outras coortes levam a instrução e os valores consigo
  const grow = (a: number[]) =>
    a.map((v, k) => {
      if (!k) return v;
      const stay = S.ages[k] * (1 - AGEING[k]), enter = S.ages[k - 1] * AGEING[k - 1];
      return (stay * v + enter * a[k - 1]) / (stay + enter);
    });
  const lit = grow(S.lit);
  S.sec = grow(S.sec);
  S.evi = grow(S.evi);
  lit[0] += 0.06 * (clip(schoolGoal(c, g, S.school0)) - lit[0]);
  S.lit = lit;
  S.ages = ageYear(S.ages, d.tfr, d.e0).map((p) => p * (1 - famine));
  c.pop = sum(S.ages);
  d.literacy = sum(S.ages.slice(1).map((p, k) => p * lit[k + 1])) / (c.pop - S.ages[0]);
  if (sovereign(c)) yearCulture(c);
  const growth = c.pop / before;
  for (const p of provinces) if (p.owner === c.id) p.pop *= growth;
  // Colônia de povoamento tem fronteira aberta: a terra acompanha parte do crescimento (design)
  if (c.colonyType === 'povoamento') c.econ.x *= 1 + 0.7 * Math.max(0, growth - 1);
}

/** Trimestral (Harris–Todaro, image8): a cidade cresce até o prêmio esperado, e cada emprego atrai mais de um migrante. A servidão corta o ritmo à metade. */
export function quarterCities(c: Country) {
  const S = c.soc, d = c.demo;
  S.jobs = formalJobs(S.j0, c.econ.theta);
  const premium = clip(PREMIUM * Math.sqrt(cityReturn(c) / S.rho0), 1.05, 3);
  d.urban += ((c.econ.serfdom ? 0.075 : 0.15) / 4) * (clip(S.jobs * pull(premium), 0.01, 0.8) - d.urban);
}

/** Janeiro, depois das cidades: leva a urbanização do país ao mapa e refaz minoria, polarização e desigualdade regional. */
export function yearRegions(c: Country, provinces: Province[]) {
  const mine = provinces.filter((p) => p.owner === c.id), capital = provinces[c.capital], e = c.econ;
  const urban = mine.map((p) => p.pop * p.urb), now = sum(urban), goal = c.demo.urban * c.pop;
  const field = mine.map((p) => (p.pop * (1 - p.urb) * (c.pop - goal)) / (c.pop - now)); // o que sobra do campo de cada província
  // Teto de 90%: cidade até 9× o campo que sobrou. O que passa dele entra no rateio abaixo
  urban.forEach((u, i) => (urban[i] = Math.min(goal < now ? (u * goal) / now : u, 9 * field[i])));
  // Quem chega vai para a capital, os portos, os rios e, com a indústria, as bacias de carvão
  const weight = (p: Province) => p.pop * ((p === capital ? 8 : 1) + (p.coastal ? 3 : 0) + 2 * p.river + 6 * p.coal * Math.min(1, e.theta / THETA2));
  for (let left = goal - sum(urban); left > 1e-12; ) {
    const open = mine.map((p, i) => i).filter((i) => urban[i] < 9 * field[i] - 1e-12);
    if (!open.length) break;
    const total = sum(open.map((i) => weight(mine[i])));
    let spill = 0;
    for (const i of open) {
      const add = Math.min((left * weight(mine[i])) / total, 9 * field[i] - urban[i]);
      urban[i] += add;
      spill += (left * weight(mine[i])) / total - add;
    }
    left = spill;
  }
  mine.forEach((p, i) => {
    p.pop = field[i] + urban[i];
    p.urb = urban[i] / p.pop;
  });

  // Povos: peso de cada um na população (image13) e renda da minoria contra a do núcleo
  const farm = e.agrLabor * (1 - e.theta), city = clip((((e.yMan + e.yMerc + e.yInd) / (1 - farm)) * farm) / e.yAgr, 1, 4);
  const pi = new Map<number, number>();
  let min = 0, minY = 0, coreY = 0;
  for (const p of mine) {
    const q = minorityShare(p, capital.people), y = 1 - p.urb + p.urb * city;
    min += q * p.pop;
    minY += q * p.pop * y;
    coreY += (1 - q) * p.pop * y;
    pi.set(p.people, (pi.get(p.people) ?? 0) + q * p.pop);
    pi.set(capital.people, (pi.get(capital.people) ?? 0) + (1 - q) * p.pop);
  }
  c.soc.minority = min / c.pop;
  c.soc.rq = clip(4 * sum([...pi.values()].map((v) => (v / c.pop) ** 2 * (1 - v / c.pop))));
  c.soc.ineq = min > 0 ? clip(1 - minY / min / (coreY / (c.pop - min))) : 0;
}

/** Povos no mapa: ~1 por 12 províncias de terra, em sedes distantes. Rng próprio: o mapa e os países não mudam. */
export function initPeoples(provinces: Province[], centroids: [number, number][], seed: number) {
  const r = mulberry32((seed ^ 0x7f4a7c15) >>> 0);
  const land = provinces.map((p, i) => (p.land ? i : -1)).filter((i) => i >= 0);
  const dist = (a: number, b: number) => Math.hypot(centroids[a][0] - centroids[b][0], centroids[a][1] - centroids[b][1]);
  const near = provinces.map(() => Infinity); // distância à sede mais próxima
  for (const p of provinces) (p.people = -1), (p.urb = 0); // initSociety põe as cidades no mapa
  for (let k = 0; k < Math.round(land.length / 12); k++) {
    let seat = land[0], best = -1;
    for (const i of land) {
      const score = Math.min(near[i], 1e6) * (0.4 + 0.6 * r.next());
      if (score > best) (best = score), (seat = i);
    }
    for (const i of land) {
      const d = dist(i, seat);
      if (d < near[i]) (near[i] = d), (provinces[i].people = k);
    }
  }
}
