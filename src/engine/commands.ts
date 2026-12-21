import { RIVAL } from './content/levers.ts';
import type { DipAction } from './systems/diplomacy.ts';
import type { DecreeId, IdeologyId, LeverId, Policy } from './types.ts';

/** Ações do jogador. Agem sobre `playerId`; a IA usa as mesmas regras direto no tick. */
export type CommandBody =
  | { kind: 'noop' }
  | { kind: 'setLever'; lever: LeverId; value: number }
  | { kind: 'decree'; id: DecreeId; negotiate?: boolean } // negotiate: paga para passar por um veto (policy.ts)
  | { kind: 'buySkill'; id: string }
  | { kind: 'banIdeology'; id: IdeologyId } // proscreve ou legaliza
  | { kind: 'diplomacy'; action: DipAction; target: number }
  | { kind: 'crisisChoice'; option: number };
export type Command = CommandBody & { tickIndex: number };

/** Insere mantendo a ordem por tickIndex (estável para o mesmo tick). */
export function enqueue(queue: Command[], cmd: Command) {
  let i = queue.length;
  while (i > 0 && queue[i - 1].tickIndex > cmd.tickIndex) i--;
  queue.splice(i, 0, cmd);
}

/** Imposto, gasto e subsídio do pão só mudam no trimestre, junto com a arrecadação: não dá para oscilar entre dois pagamentos. */
const quarterly = (b: CommandBody) => b.kind === 'setLever' || (b.kind === 'decree' && b.id === 'breadSubsidy');
const sameOrder = (a: CommandBody, b: CommandBody) =>
  (a.kind === 'setLever' && b.kind === 'setLever' && a.lever === b.lever) ||
  (a.kind === 'diplomacy' && b.kind === 'diplomacy' && a.action === b.action && a.target === b.target) ||
  (a.kind === b.kind && 'id' in a && 'id' in b && a.id === b.id);

const negotiates = (b: CommandBody) => b.kind === 'decree' && !!b.negotiate;

/**
 * Ordem do jogador. Substitui a da mesma alavanca e a do decreto oposto; voltar ao valor vigente ou repetir a ordem na fila cancela.
 * Passar a negociar o decreto que já está na fila (ou deixar de negociar) troca a ordem.
 * `rates` são as alíquotas em vigor.
 */
export function issue(queue: Command[], body: CommandBody, tick: number, rates: Policy['rates']) {
  const i = queue.findIndex((q) => sameOrder(q, body));
  const old = i >= 0 ? queue.splice(i, 1)[0] : undefined;
  if (body.kind === 'setLever' ? body.value === rates[body.lever] : old && negotiates(old) === negotiates(body)) return;
  const rival = body.kind === 'decree' ? queue.findIndex((q) => q.kind === 'decree' && q.id === RIVAL[body.id]) : -1;
  if (rival >= 0) queue.splice(rival, 1);
  enqueue(queue, { ...body, tickIndex: quarterly(body) ? Math.ceil(tick / 3) * 3 : tick });
}

/**
 * Depois de uma escolha de crise: descarta as ordens que desfariam a escolha, ou seja, alavancas que ela mudou e o
 * liga/desliga do subsídio quando ela o ligou (`bread`), mesmo que já estivesse ligado.
 */
export function dropStale(queue: Command[], before: Policy['rates'], after: Policy['rates'], bread: boolean): Command[] {
  return queue.filter((q) => !(q.kind === 'setLever' && before[q.lever] !== after[q.lever]) && !(bread && q.kind === 'decree' && q.id === 'breadSubsidy'));
}

/** Remove e devolve os comandos com tickIndex <= tick. */
export function takeDue(queue: Command[], tick: number): Command[] {
  let n = 0;
  while (n < queue.length && queue[n].tickIndex <= tick) n++;
  return queue.splice(0, n);
}
