import { useState } from 'react';
import type { Country, GameState, World } from '../engine/types.ts';
import { playable } from '../engine/unlock.ts';

/** O país do jogador foi anexado: o jogo espera ele escolher outro. Os botões travam depois do clique até o snapshot fechar o card. */
export function HandoverCard({ world, handover, onChoose }: { world: World; handover: NonNullable<GameState['handover']>; onChoose: (country: number) => void }) {
  const [sent, setSent] = useState(false);
  const { lostName, annexerId } = handover, winner = world.countries[annexerId];
  const rest = world.countries.filter((c) => playable(c) && c !== winner).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const lists: [string, Country[]][] = [['Outro Estado soberano', rest.filter((c) => c.pol)], ['Uma colônia, para lutar pela independência', rest.filter((c) => c.col)]];
  const pick = (id: number) => (setSent(true), onChoose(id));
  return (
    <div className="crisis-backdrop">
      <section className="card crisis" role="dialog" aria-modal="true" aria-labelledby="handover-title">
        <h2 id="handover-title">{lostName} deixou de existir</h2>
        <p>{winner.name} anexou todo o território. O mundo segue: escolha o país que você governa a partir de agora.</p>
        <div className="crisis-options">
          {winner.pol && (
            <button className="primary" disabled={sent} onClick={() => pick(winner.id)}>
              Governar {winner.name}, que ficou com o seu povo e as suas terras
            </button>
          )}
        </div>
        <div className="country-list">
          {lists.filter(([, list]) => list.length > 0).map(([title, list]) => (
            <div key={title}>
              <h3>{title}</h3>
              {list.map((c) => (
                <button key={c.id} disabled={sent} onClick={() => pick(c.id)}>
                  {c.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
