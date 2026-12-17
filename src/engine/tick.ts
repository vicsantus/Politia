import type { Command } from './commands.ts';
import { quarterEconomy, yearEconomy } from './economy/organic.ts';
import { mulberry32 } from './rng.ts';
import { yearClasses } from './systems/classes.ts';
import { decree, enactDue, setLever } from './systems/policy.ts';
import { quarterFiscal, yearFiscal } from './systems/state.ts';
import type { GameState } from './types.ts';

function apply(s: GameState, cmd: Command) {
  const c = s.world.countries[s.playerId];
  if (!c) return;
  switch (cmd.kind) {
    case 'noop':
      return;
    case 'setLever':
      setLever(s, c, cmd.lever, cmd.value);
      return;
    case 'decree':
      decree(s, c, cmd.id);
      return;
  }
}

/**
 * Avança 1 mês. Os comandos são os do tickIndex atual. Muta o estado.
 * Relógio multi-escala (PLANO5 §2): trimestral = economia e Tesouro; anual (janeiro) = safra, população,
 * classes, cadastro e Φ_cred. Países em ordem fixa de id, com o rng do estado: determinístico.
 */
export function step(s: GameState, cmds: Command[]) {
  const r = mulberry32(s.rng);
  const { countries, provinces } = s.world;
  const coastal = (c: (typeof countries)[number]) => provinces[c.capital].coastal;
  // 1. Economia e demografia
  if (s.month === 1) for (const c of countries) yearEconomy(c, provinces, coastal(c), r);
  if (s.tickIndex % 3 === 0) for (const c of countries) quarterEconomy(c, coastal(c));
  // 2. Decisões (jogador; a IA entra na 2b)
  for (const cmd of cmds) apply(s, cmd);
  // 3. Execução estatal
  for (const c of countries) enactDue(s, c);
  if (s.tickIndex % 3 === 0) for (const c of countries) quarterFiscal(s, c);
  if (s.month === 1)
    for (const c of countries) {
      yearFiscal(c);
      yearClasses(c, s.world.global.yFrontier);
    }
  // 4–5. Reação dos grupos e rupturas: Fase 2b
  s.rng = r.state;
  s.tickIndex++;
  s.month++;
  if (s.month > 12) {
    s.month = 1;
    s.year++;
  }
}
