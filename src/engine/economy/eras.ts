// Eras 2 a 6 (doc 5 §3, Perez; doc 9 D1): a tecnologia de cada era se instala aos poucos, rende no desdobramento, e quem chega depois corre mais.
// Equações, design e calibração: docs/pesquisa/equacoes/eras-6a.md.
import { ADAPT, ADAPTS } from '../content/eras.ts';
import { logEvent } from '../events.ts';
import type { AdaptId, Country, Era, GameState, Global } from '../types.ts';
import { reach } from './organic.ts';

const clip = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * Anos que um país capaz e na frente leva para instalar a tecnologia da era, e quanto ela multiplica o produto por trabalhador. O ganho da Era 4 era 2,12 até
 * a 8a: as habilidades que a IA passou a comprar deixavam o mundo 7% mais rico em 2000, e o ganho comum cedeu o mesmo tanto.
 */
const YEARS = [0, 0, 46, 36, 60, 42, 42], GAIN = [1, 1, 1, 1.5, 1.93, 1.27, 1.1];
/** Paradoxo do dínamo (David): com expoente acima de 1, o ganho vem depois da instalação. */
const DYNAMO = 1.5;
/** Quanto a distância até o líder, em eras, acelera quem copia. */
const CATCH_UP = 0.5, SLACK = 0.3;
/** Parte do ganho da indústria que chega aos ofícios e serviços e ao campo, e gente que o campo solta por ponto de ganho. */
const CRAFTS = 0.6, FARMS = 1.05, RELEASE = 1;
/** Empregos formais na cidade por pessoa que sai do campo. */
const CITY_JOBS = 0.62;
/** Difusão básica (adubo, remédio, motor) para quem está nas Eras 0 a 2: crescimento por ano, no máximo. */
const SPILL = 0.12;
/** Energia importada por era do líder acima da 3: petróleo e eletricidade no lugar da bacia de carvão. */
const ENERGY = 0.3;
/** O que a Era 3 pede: indústria (menos quando o mundo já passou da Era 4) e leitura. */
export const ERA3 = { theta: 0.35, late: 0.25, literacy: 0.45 };

/**
 * Estoque de invenções que cada era pede (Kremer e Jones: mais gente que lê, mais ideias, com retorno decrescente; design, da mediana dos mundos em 1820,
 * 1872, 1908, 1971 e 2010). Segura o pioneiro precoce e empurra o mundo atrasado, sem data marcada.
 */
const IDEAS = [0, 150, 305, 705, 1056, 1960, 2780, 4000], CROWDING = 0.4, INVENT = 3;
function ahead(g: Global): number {
  const k = Math.max(2, Math.min(6, Math.floor(g.front))), need = IDEAS[k] + (IDEAS[k + 1] - IDEAS[k]) * Math.max(0, g.front - k);
  return g.ideas / need;
}
/** O mesmo, como ritmo de instalação da era. */
export const science = (g: Global) => clip(ahead(g) ** INVENT, 0.35, 2.5);
/** Estoque a partir do qual as máquinas barateiam mesmo sem dois países industriais: por volta de 1885. */
export const MACHINE_AGE = 825;

/** Quanto a dependência aproveita da capacidade dela: a metrópole fica com o resto. */
const TUTELAGE = 0.45;
const ability = (c: Country) => clip(1.25 * (0.08 * (c.mon.hc[1] - 1) + 0.35 * c.demo.literacy + 0.25 * c.cest + 0.2 * c.fiscal.iq + 0.1 * c.econ.bFin + 0.1 * Math.min(1, 2 * reach(c))) + wired(c), 0.05, 1.25);
/** A rede do plano espalha a técnica nova, onde a nomenklatura não a tranca. */
const wired = (c: Country) => (c.econ.way && c.era >= 4 && (c.econ.way.councils || c.econ.way.nomen < 0.5) ? 0.15 * c.econ.way.net : 0);
/** Capacidade de absorver tecnologia (Abramovitz): escola, Estado, integridade, bancos e abertura. A dependência absorve menos da metade. */
export const capability = (c: Country) => ability(c) * (c.col ? TUTELAGE : 1);
/** Quanto da medicina, da escola de massa e da técnica modernas já existe no mundo, 0–1: do começo da Era 3 ao da 5. */
export const modernity = (g: Global) => clip((g.front - 3.1) / 2.3);
/** Maré democrática (Huntington; design): recuo na instalação da Era 4, como no entreguerras, e terceira onda na Era 5. Entre as duas, a segunda onda reabre os países já industriais. */
export const tide = (g: Global, era = 0): -1 | 0 | 1 =>
  (g.front >= 5 && g.front < 6) || (g.conference >= 0 && g.front < 4.75 && era >= 1) ? 1 : g.front >= 4 && g.conference < 0 ? -1 : 0;
/** O que um país alcança delas. */
export const access = (c: Country) => 0.35 + 0.4 * c.demo.literacy + 0.35 * c.cest;
/**
 * Capital e máquinas dos industriais atrás de quem ainda não as tem (design; Hobson, e o convoy de Rodrik ao contrário): com poucos países industriais
 * sobra oferta e o próximo decola antes; com muitos, a concorrência o segura. Sem isso, a parte industrial do mundo em 1950 ia de 7% a 55% entre sementes.
 */
export const outlet = (g: Global) => (g.front < 3 ? 1 : clip(((0.11 + 0.17 * (g.front - 3)) / Math.max(0.02, g.indus)) ** THIRST, 0.4, 3));
const THIRST = 1;
/**
 * Quem se industrializa depois compra máquinas prontas (Gerschenkron): multiplica o ritmo de θ. Antes da Era 3, só num mundo que já inventou bem mais do
 * que usa: sem isso, em 8 de 100 mundos o pioneiro só aparecia no século XX.
 */
export const lateBoost = (g: Global, c: Country) => (g.front < 3 ? clip(ahead(g) ** 3 / 2, 1, 4) : 1 + outlet(g) * (c.era <= 3 ? 20 * clip(g.front - 3, 0, 1.2) * capability(c) * (1 - 0.9 * clip((g.front - 4.7) / 0.9)) : 0));

export const inForce = (c: Country, id: AdaptId) => c.econ.adapt[id] !== undefined;
const product = (c: Country, k: 'pace' | 'gain') => ADAPTS.reduce((t, id) => (ADAPT[id].era === c.era && inForce(c, id) ? t * ADAPT[id][k] : t), 1);

/** Espalha um ganho `dl` (em log) para fora da fábrica: ofícios e campo rendem mais, e o campo solta braços para a cidade. */
function spread(c: Country, dl: number) {
  const e = c.econ, farm = e.agrLabor;
  e.aMan *= Math.exp(CRAFTS * dl);
  e.aAgr *= Math.exp(FARMS * dl);
  e.agrLabor *= Math.exp(-RELEASE * dl);
  c.soc.j0 += CITY_JOBS * (farm - e.agrLabor);
}

/** Os trinta gloriosos (design): da conferência ao começo da Era 5, a regra comum de comércio e câmbio espalha a técnica mais rápido, e mais a quem está longe da fronteira. */
const golden = (g: Global) => (g.conference >= 0 ? 0.33 * clip((5.3 - g.front) / 0.3) : 0);

/** Trimestral, antes do ritmo da indústria: instala a tecnologia da era e passa à seguinte. */
export function quarterEra(s: GameState, c: Country) {
  const e = c.econ, g = s.world.global, can = capability(c);
  e.energy = ENERGY * Math.max(0, g.front - 3);
  if (c.era < 3) {
    const room = clip(Math.log(g.yFrontier / c.gdpPerCap) / 2 - 0.7), dl = (SPILL * (clip(g.front - 3) + golden(g)) * can * ability(c) * room) / 4;
    if (dl > 0) spread(c, dl);
  }
  if (c.era < 2) return;
  const was = e.inst, gap = g.front - (c.era + was);
  e.inst = Math.min(1, was + (science(g) * can * (1 + CATCH_UP * Math.max(0, gap - SLACK)) * product(c, 'pace')) / YEARS[c.era] / 4);
  // Perto da fronteira de renda há menos a copiar
  const room = clip(Math.log((1.6 * g.yFrontier) / c.gdpPerCap) / 0.6, 0.3, 1.3);
  const dl = Math.log(GAIN[c.era]) * (e.inst ** DYNAMO - was ** DYNAMO) * room * product(c, 'gain');
  if (dl) {
    if (e.plan) e.plan.a *= Math.exp(dl);
    else e.aInd *= Math.exp(dl);
    spread(c, dl);
  }
  if (e.inst < 1 || c.era === 6) return;
  if (c.era === 2 && (e.theta < (g.front > 4 ? ERA3.late : ERA3.theta) || c.demo.literacy < ERA3.literacy)) return;
  const era = (c.era + 1) as Era, first = !s.world.countries.some((o) => o.alive && o.era >= era);
  c.era = era;
  e.inst = 0;
  logEvent(s, { t: s.tickIndex, c: c.id, kind: 'era', era, ...(first && { first }) });
}
export const industrialShare = (alive: Country[]) => alive.reduce((t, c) => t + (c.era >= 2 ? c.pop : 0), 0) / Math.max(1, alive.reduce((t, c) => t + c.pop, 0));
/** O líder tecnológico do mundo (era mais o quanto dela já instalou; nunca desce) e as invenções do trimestre. */
export function updateFront(g: Global, alive: Country[]) {
  g.front = Math.max(g.front, ...alive.map((c) => c.era + c.econ.inst));
  g.indus = industrialShare(alive);
  g.ideas += alive.reduce((t, c) => t + c.pop * c.demo.literacy, 0) ** CROWDING / 4;
}
