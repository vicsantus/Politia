import type { CommandBody } from '../engine/commands.ts';
import { accepts, canDip, hostilityOf, ideoDistance, isRival, pactOf, sanctionOf, threat, type DipAction } from '../engine/systems/diplomacy.ts';
import { gravity } from '../engine/systems/trade.ts';
import type { Country } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { DIP, fmt, n2, tickDate } from './text.ts';

/** O que o jogador pode fazer com outro soberano, com a trava de cada ação e se o outro aceitaria o pacto. */
export function Diplomacy({ view, other, onOrder }: { view: PlayerView; other: Country; onOrder: (body: CommandBody) => void }) {
  const { seed, world, clock, c, data } = view, s = { seed, tickIndex: clock.tickIndex, world }, a = c.id, b = other.id;
  const g = gravity(s), i = g.idx[a], j = g.idx[b];
  const actions: DipAction[] = [
    pactOf(world, a, b, 'ally') ? 'breakAlly' : 'ally',
    pactOf(world, a, b, 'fta') ? 'breakFta' : 'fta',
    isRival(world, a, b) ? 'endRival' : 'rival',
    sanctionOf(world, a, b) ? 'liftSanction' : 'sanction',
    'covert',
  ];
  const state = [
    pactOf(world, a, b, 'ally') && 'aliados',
    pactOf(world, a, b, 'fta') && 'acordo de comércio',
    isRival(world, a, b) && 'rivais',
    sanctionOf(world, a, b) && 'você sanciona',
    sanctionOf(world, b, a) && 'sanciona você',
  ].filter(Boolean);
  const meters: [string, number][] = [
    ['Ameaça a você', threat(s, other, c)],
    ['Hostilidade a você', Math.max(0, hostilityOf(world, b, a))],
    ['Sua hostilidade', Math.max(0, hostilityOf(world, a, b))],
    ['Distância ideológica', ideoDistance(c, other)],
  ];
  return (
    <section className="card" aria-label={`Diplomacia com ${other.name}`}>
      <h3>Diplomacia com {other.name}</h3>
      <dl>
        <div>
          <dt>Relação</dt>
          <dd>{state.join(', ') || 'neutra'}</dd>
        </div>
        <div>
          <dt>Comércio entre os dois</dt>
          <dd>{fmt(100 * g.dep[i][j], 1)}% do seu PIB · {fmt(100 * g.dep[j][i], 1)}% do dele</dd>
        </div>
        {meters.map(([label, v]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><meter min={0} max={1} value={v} aria-label={label} /> {n2(v)}</dd>
          </div>
        ))}
      </dl>
      <ul className="orders">
        {actions.map((action) => {
          const lock = canDip(s, c, other, action), when = data.queue.find((q) => q.kind === 'diplomacy' && q.action === action && q.target === b)?.tickIndex;
          const will = lock.ok && (action === 'ally' || action === 'fta') ? accepts(s, other, c, action, undefined, g) : null;
          return (
            <li key={action}>
              <div className="lever decree">
                <span>{DIP[action].label}</span>
                <button disabled={when === undefined && (!lock.ok || will?.ok === false)} onClick={() => onOrder({ kind: 'diplomacy', action, target: b })}>
                  {when !== undefined ? 'Cancelar' : DIP[action].button}
                </button>
              </div>
              {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
              <p className="muted">{DIP[action].effect}</p>
              {!lock.ok && <p className="muted">Travada: exige {lock.falta.join(' e ')}.</p>}
              {will && <p className={will.ok ? 'due' : 'muted'}>{will.ok ? `${other.name} aceitaria hoje.` : `${other.name} recusa: exige ${will.falta.join(' e ')}.`}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
