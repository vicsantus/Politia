import { useState } from 'react';
import type { GameState, World } from '../engine/types.ts';

/** O país do jogador foi anexado: o jogo espera ele escolher outro. Os botões travam depois do clique até o snapshot fechar o card. */
export function HandoverCard({ world, handover, onChoose }: { world: World; handover: NonNullable<GameState['handover']>; onChoose: (country: number) => void }) {
  const [sent, setSent] = useState(false);
  const { lostName, annexerId } = handover, winner = world.countries[annexerId];
  const others = world.countries.filter((c) => c.pol && c !== winner).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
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
        {others.length > 0 && (
          <div className="country-list">
            <div>
              <h3>Outro Estado soberano</h3>
              {others.map((c) => (
                <button key={c.id} disabled={sent} onClick={() => pick(c.id)}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
