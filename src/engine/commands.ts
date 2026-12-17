import type { DecreeId, LeverId } from './types.ts';

/** Ações do jogador. Agem sobre `playerId`; a IA usa as mesmas regras direto no tick. */
export type CommandBody =
  | { kind: 'noop' }
  | { kind: 'setLever'; lever: LeverId; value: number }
  | { kind: 'decree'; id: DecreeId }
  | { kind: 'crisisChoice'; option: number };
export type Command = CommandBody & { tickIndex: number };

/** Insere mantendo a ordem por tickIndex (estável para o mesmo tick). */
export function enqueue(queue: Command[], cmd: Command) {
  let i = queue.length;
  while (i > 0 && queue[i - 1].tickIndex > cmd.tickIndex) i--;
  queue.splice(i, 0, cmd);
}

/** Remove e devolve os comandos com tickIndex <= tick. */
export function takeDue(queue: Command[], tick: number): Command[] {
  let n = 0;
  while (n < queue.length && queue[n].tickIndex <= tick) n++;
  return queue.splice(0, n);
}
