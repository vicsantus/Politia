import type { EventKind, GameEvent } from '../engine/types.ts';

/** O que outro país faz contra você, e o que derruba o seu governo por dentro. */
const AGAINST: EventKind[] = ['war', 'rival', 'sanction', 'pact', 'covert', 'strike', 'secession', 'independence'];
const WITHIN: EventKind[] = ['coup', 'junta', 'revolt', 'assassination', 'revolution', 'bonaparte', 'externalRemoval'];

/** Aviso que pausa o jogo, se a opção estiver ligada. Um pacto só alarma quando acaba; rivalidade e sanção, quando começam. */
export function alarms(e: GameEvent, me: number): boolean {
  if (e.c === me) return WITHIN.includes(e.kind);
  if (e.other !== me || !AGAINST.includes(e.kind)) return false;
  return e.kind === 'pact' ? !!e.ended : !e.ended;
}
