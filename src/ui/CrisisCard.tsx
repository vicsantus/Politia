import { useState } from 'react';
import { CRISES } from '../engine/content/crises.ts';
import { crisisOf, optionOk } from '../engine/systems/crises.ts';
import type { Country, World } from '../engine/types.ts';
import { crisisText, tickDate } from './text.ts';

/** Crise pendente do jogador: pausa o jogo até a escolha. Os botões travam depois do clique até o snapshot fechar o card. */
export function CrisisCard({ world, year, country, onChoose }: { world: World; year: number; country: Country; onChoose: (k: number) => void }) {
  const crisis = crisisOf(country)!;
  const [sent, setSent] = useState(-1); // o card remonta a cada crise (key no App)
  const t = crisisText(crisis.id, crisis.opened);
  return (
    <div className="crisis-backdrop">
      <section className="card crisis" role="dialog" aria-modal="true" aria-labelledby="crisis-title">
        <p className="muted">{country.name} · {tickDate(crisis.opened)}</p>
        <h2 id="crisis-title">{t.name}</h2>
        <p>{t.cause(crisis.trigger, (id) => world.countries[id]?.name ?? 'outro país')}</p>
        <div className="crisis-options">
          {t.options.map((label, k) => {
            if (CRISES[crisis.id].options[k].hide?.(country)) return null;
            const ok = optionOk({ year, world }, country, crisis.id, k);
            return (
              <button key={k} className={k === 0 && t.options.length === 1 ? 'primary' : ''} disabled={!ok || sent >= 0} aria-busy={sent === k} onClick={() => (setSent(k), onChoose(k))}>
                {label}
                {!ok && t.locked?.[k] && <span className="muted"> — travada: {t.locked[k]}</span>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
