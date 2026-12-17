import type { Command } from './commands.ts';
import type { GameState } from './types.ts';

function apply(_s: GameState, cmd: Command) {
  switch (cmd.kind) {
    case 'noop':
      return;
  }
}

/** Avança 1 mês. Os comandos são os do tickIndex atual. Muta o estado. */
export function step(s: GameState, cmds: Command[]) {
  for (const c of cmds) apply(s, c);
  s.tickIndex++;
  s.month++;
  if (s.month > 12) {
    s.month = 1;
    s.year++;
  }
}
