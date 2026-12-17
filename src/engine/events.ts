import type { GameEvent, GameState } from './types.ts';

/** Gancho para ferramentas (o sim conta tudo). Fora do estado: não afeta o determinismo. */
export const eventHook: { on?: (e: GameEvent, s: GameState) => void } = {};

/** Registra um evento. `feed` = vai para o ring buffer de 50 que a UI mostra. */
export function logEvent(s: GameState, e: GameEvent, feed = true) {
  eventHook.on?.(e, s);
  if (!feed) return;
  s.events.push(e);
  if (s.events.length > 50) s.events.shift();
}
