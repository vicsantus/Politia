import type { CommandBody } from '../engine/commands.ts';
import { canColonial } from '../engine/systems/colonies.ts';
import { canUnequal } from '../engine/systems/hegemony.ts';
import { accepts, canDip, ftaGain, hostilityOf, ideoDistance, isRival, pactOf, sanctionOf, threat, type DipAction } from '../engine/systems/diplomacy.ts';
import { enemies } from '../engine/systems/geo.ts';
import { gravity } from '../engine/systems/trade.ts';
import { canWar, odds, truceOf, willing } from '../engine/systems/war.ts';
import { aidCost, canBloc, type BlocAction } from '../engine/systems/blocs.ts';
import type { Country } from '../engine/types.ts';
import type { Unlock } from '../engine/unlock.ts';
import type { PlayerView } from './Indicator.tsx';
import { t } from './lang/index.ts';
import { BLOC, COLONIAL, DECLARE, DIP, fmt, n2, tickDate } from './text.ts';

/** Uma ordem sobre outro país: rótulo, botão, efeito e o que falta para valer. */
export function Action({ label, button, effect, lock, when, onClick }: { label: string; button: string; effect: string; lock: Unlock; when: number | undefined; onClick: () => void }) {
  return (
    <li>
      <div className="lever decree">
        <span>{label}</span>
        <button disabled={when === undefined && !lock.ok} onClick={onClick}>{when !== undefined ? 'Cancelar' : button}</button>
      </div>
      {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
      <p className="muted">{effect}</p>
      {!lock.ok && <p className="muted">Travada: exige {lock.falta.join(' e ')}.</p>}
    </li>
  );
}

/** O que o jogador pode fazer com outro soberano, com a trava de cada ação e se o outro aceitaria o pacto. */
export function Diplomacy({ view, other, onOrder }: { view: PlayerView; other: Country; onOrder: (body: CommandBody) => void }) {
  const { seed, world, clock, c, data } = view, s = { seed, tickIndex: clock.tickIndex, year: clock.year, world }, a = c.id, b = other.id;
  const g = gravity(s), i = g.idx[a], j = g.idx[b];
  const gain = (x: Country, y: Country) => fmt(100 * ftaGain(g, x, y), 2);
  const actions: DipAction[] = [
    pactOf(world, a, b, 'ally') ? 'breakAlly' : 'ally',
    pactOf(world, a, b, 'fta') ? 'breakFta' : 'fta',
    isRival(world, a, b) ? 'endRival' : 'rival',
    sanctionOf(world, a, b) ? 'liftSanction' : 'sanction',
    'covert',
  ];
  const backward = other.era === 0 && (other.archetype === 'agrario' || other.archetype === 'continental'); // o resto da regra está em canWar
  const war = enemies(world, a, b), truce = truceOf(world, a, b), friends = war ? [] : willing({ ...s, playerId: a }, c, other);
  // Só aparecem quando fazem sentido: armas a quem luta, ajuda a quem é bem mais pobre, ogivas contra um inimigo
  const extra: Exclude<BlocAction, 'align'>[] = [...(other.gdpPerCap < 0.6 * c.gdpPerCap && c.era >= 3 ? ['aid' as const] : []), ...(other.mil.ws !== null && !war && c.era >= 2 ? ['arm' as const] : []), ...(war && c.mil.nukes > 0 ? ['strike' as const] : [])];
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
        {!war && (['conquest', ...(other.econ.closedPorts ? ['openPorts' as const] : []), ...(backward ? ['colonial' as const] : [])] as const).map((warKind) => {
          const order = data.queue.find((q) => q.kind === 'war' && q.action === 'declare' && q.target === b && q.warKind === warKind), joint = order?.kind === 'war' && order.action === 'declare' && !!order.joint;
          return <Action key={warKind} {...DECLARE[warKind]} button="Declarar" lock={canWar(s, c, other, warKind)} when={joint ? undefined : order?.tickIndex} onClick={() => onOrder({ kind: 'war', action: 'declare', target: b, warKind })} />;
        })}
        {friends.length > 0 && canWar(s, c, other, 'conquest').ok && (
          <Action label="Guerra em coalizão" button="Declarar" effect={`Atacam com você: ${friends.map((o) => o.name).join(', ')}. São aliados seus com motivo próprio contra ${other.name}. Quem lidera e negocia a paz é você.`} lock={{ ok: true, falta: [] }} when={data.queue.find((q) => q.kind === 'war' && q.action === 'declare' && q.target === b && !!q.joint)?.tickIndex} onClick={() => onOrder({ kind: 'war', action: 'declare', target: b, warKind: 'conquest', joint: true })} />
        )}
        {extra.map((action) => (
          <Action key={action} label={BLOC[action].label} button={BLOC[action].button} effect={BLOC[action].effect + (action === 'aid' ? ` Custa ${fmt(aidCost(c, other), 2)}% do seu PIB por ano.` : '')} lock={canBloc(s, c, action, b)} when={data.queue.find((q) => q.kind === 'bloc' && q.action === action && q.target === b)?.tickIndex} onClick={() => onOrder({ kind: 'bloc', action, target: b })} />
        ))}
        {!war && backward && (
          <Action {...COLONIAL.protectorate} lock={canColonial(s, c, 'protectorate', other)} when={data.queue.find((q) => q.kind === 'colonial' && q.action === 'protectorate' && q.target === b)?.tickIndex} onClick={() => onOrder({ kind: 'colonial', action: 'protectorate', target: b })} />
        )}
        {world.hegemony.id === a && (
          <Action label="Tratado desigual" button="Impor" effect="Os seus produtos entram lá sem tarifa, e o comércio entre os dois cresce. Sobe a hostilidade dele e desgasta o seu poder (+0,10)." lock={canUnequal(s, c, other)} when={data.queue.find((q) => q.kind === 'hegemony' && q.target === b)?.tickIndex} onClick={() => onOrder({ kind: 'hegemony', action: 'unequalTreaty', target: b })} />
        )}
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
              {action === 'fta' && <p className="muted">{t.trade.gain(gain(c, other), gain(other, c), other.name)}</p>}
              {!lock.ok && <p className="muted">Travada: exige {lock.falta.join(' e ')}.</p>}
              {will && <p className={will.ok ? 'due' : 'muted'}>{will.ok ? `${other.name} aceitaria hoje.` : `${other.name} recusa: exige ${will.falta.join(' e ')}.`}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
