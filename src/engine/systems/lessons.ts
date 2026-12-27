// O que um país da IA aprende com as próprias decisões (regra 29, docs/specs/ia-completa.md). Só recebe o próprio país, nunca o mundo: ninguém aprende
// olhando o vizinho. Números de design.
import type { Country, CrisisId, Lessons } from '../types.ts';
import { incomeBase } from './classes.ts';

/** Anos até julgar uma decisão, e quanto da nota sobra por ano: some em perto de 30 anos. */
const SPAN = 5, FADE = 0.92, FORGET = 0.02;
/** Decisões à espera de nota. */
const DESK = 12;
/** Nota a partir da qual o país não repete a escolha, e meses em que a volta da mesma crise mostra que ela não resolveu. */
export const REGRET = -0.35;
const RELAPSE = 120;

const clip = (v: number, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, v));
const round = (v: number) => +v.toFixed(4);
const book = (c: Country): Lessons => (c.lessons ??= { at: -1, past: [], score: {}, pending: [], last: {} });

/** Mistura a nota nova com a que já havia. */
function grade(L: Lessons, key: string, note: number) {
  const was = L.score[key];
  L.score[key] = round(was === undefined ? note : (was + note) / 2);
}

/** Janeiro: anota a renda, esquece um pouco e julga o que já tem 5 anos. Um ano pulado (o jogador governava) recomeça a conta. */
export function yearLessons(c: Country, year: number) {
  const L = book(c), y = round(Math.log(incomeBase(c)));
  if (L.at !== year - 1) (L.past = []), (L.pending = []);
  L.at = year;
  L.past = [...L.past.slice(-SPAN), y];
  for (const k in L.score) if (Math.abs((L.score[k] = round(L.score[k] * FADE))) < FORGET) delete L.score[k];
  // A régua é o próprio ritmo de antes: com uma taxa fixa, tudo pareceria erro em 1800 e acerto em 1960
  for (const p of L.pending) if (p.due <= year) grade(L, p.key, clip(5 * (y - p.y - p.was) - 2 * (c.pol!.psi.v - p.psi)));
  L.pending = L.pending.filter((p) => p.due > year);
}

/** Guarda uma decisão para julgar daqui a 5 anos. Sem 5 anos de renda anotados não há com o que comparar. */
export function noteDecision(c: Country, key: string) {
  const L = book(c);
  if (L.past.length <= SPAN || L.pending.length >= DESK || L.pending.some((p) => p.key === key)) return;
  L.pending.push({ key, due: L.at + SPAN, y: L.past[SPAN], was: round(L.past[SPAN] - L.past[0]), psi: round(c.pol!.psi.v) });
}
/** Um desastre que ninguém precisa de 5 anos para julgar. */
export const scold = (c: Country, key: string, note: number) => grade(book(c), key, note);
/** Nota de uma decisão, −1 a 1. */
export const opinion = (c: Country, key: string) => c.lessons?.score[key] ?? 0;
/** O quanto a experiência muda a vontade de repetir, 0–2. */
export const eager = (c: Country, key: string) => 1 + opinion(c, key);

/** A resposta de sempre a uma crise, ou outra das possíveis se aquela já deu errado aqui: nota ruim, ou a mesma crise de volta em menos de 10 anos. */
export function rethink(c: Country, id: CrisisId, k: number, options: number[], t: number): number {
  const L = book(c), last = L.last[id], key = (o: number) => `${id}:${o}`;
  const failed = (o: number) => opinion(c, key(o)) < REGRET || (last?.opt === o && t - last.t < RELAPSE);
  let pick = k;
  if (failed(k)) {
    const rest = options.filter((o) => o !== k && !failed(o));
    if (rest.length) pick = rest.reduce((a, b) => (opinion(c, key(b)) > opinion(c, key(a)) ? b : a));
  }
  L.last[id] = { opt: pick, t };
  noteDecision(c, key(pick));
  return pick;
}
