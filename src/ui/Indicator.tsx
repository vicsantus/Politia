import type { ReactNode } from 'react';
import { explain, EXPLAINED, SERIES, VALUE, type Explained, type Series } from '../engine/explain.ts';
import { censored, isSeen, seen, seenPol } from '../engine/observed.ts';
import type { Country, Scenario, World } from '../engine/types.ts';
import type { Clock, PlayerData } from '../worker/protocol.ts';
import { band, DRIVER, INDICATOR, signed, tickDate } from './text.ts';

/** O que as abas do jogador leem. */
export interface PlayerView { seed: number; scenario: Scenario; world: World; clock: Clock; c: Country; data: PlayerData }

const W = 96, H = 24, PAD = 4;

/** Uma série: linha discreta e o valor atual em destaque. O número ao lado já diz o valor; o título dá o período e a faixa. */
function Sparkline({ k, history }: { k: Series; history: number[][] }) {
  if (history.length < 2) return <span />; // 1º mês e saves da 2b
  const col = 1 + SERIES.indexOf(k), xs = history.map((r) => r[0]), ys = history.map((r) => r[col]);
  const t0 = xs[0], t1 = xs[xs.length - 1], lo = Math.min(...ys), hi = Math.max(...ys);
  const x = (t: number) => PAD + ((W - 2 * PAD) * (t - t0)) / (t1 - t0);
  const y = (v: number) => (hi > lo ? H - PAD - ((H - 2 * PAD) * (v - lo)) / (hi - lo) : H / 2);
  const label = `De ${tickDate(t0)} a ${tickDate(t1)}: mínimo ${INDICATOR[k].value(lo)}, máximo ${INDICATOR[k].value(hi)}`;
  return (
    <svg className="spark" width={W} height={H} role="img" aria-label={label}>
      <title>{label}</title>
      <polyline points={xs.map((t, i) => `${x(t).toFixed(1)},${y(ys[i]).toFixed(1)}`).join(' ')} />
      <circle cx={x(t1)} cy={y(ys[ys.length - 1])} r={3} />
    </svg>
  );
}

/** Lista de causas com sinal. Some o que arredonda para zero. `blind`: sob censura, só o sentido, da maior causa para a menor. */
export function Causes({ items, digits, blind }: { items: [string, number][]; digits: number; blind?: boolean }) {
  const shown = items.filter(([, v]) => Math.abs(v) >= 0.5 * 10 ** -digits);
  if (blind) shown.sort(([, a], [, b]) => Math.abs(b) - Math.abs(a));
  if (!shown.length) return <p className="muted">Sem mudança relevante.</p>;
  return (
    <ul className="causes">
      {shown.map(([label, v]) => (
        <li key={label}>
          <span>{label}</span>
          {blind ? <strong role="img" aria-label={v > 0 ? 'faz subir' : 'faz cair'}>{v > 0 ? '▲' : '▼'}</strong> : <strong>{signed(v, digits)}</strong>}
        </li>
      ))}
    </ul>
  );
}

const explained = (k: Series): k is Explained => (EXPLAINED as readonly string[]).includes(k);

/** Valor (ou estimativa com a faixa), histórico e, onde o motor sabe explicar, o "Por quê?" dos últimos 12 meses. */
export function Indicator({ k, view, children }: { k: Series; view: PlayerView; children?: ReactNode }) {
  const { world, clock, c, data } = view, I = INDICATOR[k], real = VALUE[k](c);
  const blind = k === 'psi' && censored(c);
  const guess = blind ? seenPol(view.seed, clock.year, c, 'psi') : isSeen(k) ? seen(view.seed, clock.year, c, k) : null;
  const head = (
    <>
      <span className="ind-label">{I.label}</span>
      <Sparkline k={k} history={data.history} />
      <span className="ind-value">
        <strong>{I.value(guess ? guess.value : real)}</strong>
        {guess && <small title="O valor real está nesta faixa">{band(k, guess)}</small>}
      </span>
    </>
  );
  if (!explained(k)) return <div className="ind">{head}</div>;
  const why = explain(k, { year: clock.year, world }, data.quarters, c);
  const scale = guess && real > 0 ? guess.value / real : 1; // as causas fecham com o número estimado
  // O último fechamento é o último múltiplo de 3 já executado
  const since = Math.floor((clock.tickIndex - 1) / 3) * 3 - 3 * (data.quarters.length - 1);
  return (
    <details className="why">
      <summary className="ind">{head}</summary>
      {children}
      {why ? (
        <>
          <p className="muted">
            Por quê? Desde {tickDate(since)}{blind ? ', sem valores: com esta censura, ninguém os conta ao governo.' : `: ${signed(scale * why.total, I.digits)} ${I.unit}`}
          </p>
          <Causes digits={I.digits} blind={blind} items={why.drivers.map((d) => [DRIVER[d.key], scale * d.delta])} />
        </>
      ) : (
        <p className="muted">A explicação aparece depois do primeiro trimestre completo.</p>
      )}
    </details>
  );
}
