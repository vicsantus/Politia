import type { GameEvent, World } from '../engine/types.ts';
import { eventText, tickDate } from './text.ts';

/** Últimos 50 eventos do mundo (o que o motor guarda), os do jogador primeiro. */
export function EventFeed({ world, events, playerId }: { world: World; events: GameEvent[]; playerId: number }) {
  const recent = [...events].reverse();
  const mine = (e: GameEvent) => e.c === playerId || e.other === playerId;
  const shown = [...recent.filter(mine), ...recent.filter((e) => !mine(e))];
  if (!shown.length) return <p className="muted">Nada aconteceu ainda.</p>;
  return (
    <section className="card" aria-label="Acontecimentos">
      <h3>Acontecimentos</h3>
      <ul className="feed">
        {shown.map((e, i) => (
          <li key={`${e.t}-${e.c}-${e.kind}-${i}`} className={mine(e) ? 'mine' : ''}>
            <span className="muted">{tickDate(e.t)}</span> {eventText(e, world.countries[e.c].name, world.countries[e.other ?? -1]?.name)}
          </li>
        ))}
      </ul>
    </section>
  );
}
