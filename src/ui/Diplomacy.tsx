import type { CommandBody } from '../engine/commands.ts';
import { accepts, canDip, hostilityOf, ideoDistance, isRival, pactOf, sanctionOf, threat, type DipAction } from '../engine/systems/diplomacy.ts';
import { enemies } from '../engine/systems/geo.ts';
import { gravity } from '../engine/systems/trade.ts';
import { canWar, odds, truceOf } from '../engine/systems/war.ts';
import type { Country } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { DECLARE, DIP, fmt, n2, tickDate } from './text.ts';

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
  const war = enemies(world, a, b), truce = truceOf(world, a, b);
  const state = [
    war && 'em guerra com você',
    truce && `trégua até ${tickDate(truce.until)}`,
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
        {!war && (
          <div>
            <dt>Sua força se atacar</dt>
            <dd>{fmt(odds(s, c, other), 1)}× a dele em casa, com os aliados</dd>
          </div>
        )}
        {meters.map(([label, v]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><meter min={0} max={1} value={v} aria-label={label} /> {n2(v)}</dd>
          </div>
        ))}
      </dl>
      <ul className="orders">
        {!war && (['conquest', ...(other.econ.closedPorts ? ['openPorts' as const] : [])] as const).map((warKind) => {
          const lock = canWar(s, c, other, warKind), when = data.queue.find((q) => q.kind === 'war' && q.action === 'declare' && q.target === b && q.warKind === warKind)?.tickIndex;
          return (
            <li key={warKind}>
              <div className="lever decree">
                <span>{DECLARE[warKind].label}</span>
                <button disabled={when === undefined && !lock.ok} onClick={() => onOrder({ kind: 'war', action: 'declare', target: b, warKind })}>
                  {when !== undefined ? 'Cancelar' : 'Declarar'}
                </button>
              </div>
              {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
              <p className="muted">{DECLARE[warKind].effect}</p>
              {!lock.ok && <p className="muted">Travada: exige {lock.falta.join(' e ')}.</p>}
            </li>
          );
        })}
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
