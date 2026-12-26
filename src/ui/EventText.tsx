import type { Country, GameEvent } from '../engine/types.ts';
import { eventText } from './text.ts';

const A = '\u0001', B = '\u0002';
/** Texto do acontecimento partido nos nomes dos países que ele cita: cada pedaço é texto ou um país. */
export function eventParts(e: GameEvent, countries: Country[]): (string | Country)[] {
  const other = countries[e.other ?? -1];
  return eventText(e, A, other && B).split(/([\u0001\u0002])/).filter(Boolean).map((s) => (s === A ? countries[e.c] : s === B ? other! : s));
}

/** O acontecimento, com o nome de cada país levando até ele no mapa. Um país extinto não está mais no mapa: fica só o nome. */
export function EventText({ e, countries, onSelect }: { e: GameEvent; countries: Country[]; onSelect: (id: number) => void }) {
  return eventParts(e, countries).map((p, i) =>
    typeof p === 'string' ? p : p.alive ? <button key={i} className="link" onClick={() => onSelect(p.id)}>{p.name}</button> : p.name,
  );
}
