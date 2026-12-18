import type { ReactNode } from 'react';
import { explain, SERIES, VALUE, type Explained, type Series } from '../engine/explain.ts';
import type { Country, World } from '../engine/types.ts';
import type { Clock, PlayerData } from '../worker/protocol.ts';
import { DRIVER, INDICATOR, signed, tickDate } from './text.ts';

/** O que as abas do jogador leem. */
export interface PlayerView { world: World; clock: Clock; c: Country; data: PlayerData }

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

/** Lista de causas com sinal. Some o que arredonda para zero. */
export function Causes({ items, digits }: { items: [string, number][]; digits: number }) {
  const shown = items.filter(([, v]) => Math.abs(v) >= 0.5 * 10 ** -digits);
  if (!shown.length) return <p className="muted">Sem mudança relevante.</p>;
  return (
    <ul className="causes">
      {shown.map(([label, v]) => (
        <li key={label}>
          <span>{label}</span>
          <strong>{signed(v, digits)}</strong>
        </li>
      ))}
    </ul>
  );
}

const explained = (k: Series): k is Explained => k !== 'debt' && k !== 'pop' && k !== 'theta';

/** Valor, histórico e, onde o motor sabe explicar, o "Por quê?" dos últimos 12 meses. */
export function Indicator({ k, view, children }: { k: Series; view: PlayerView; children?: ReactNode }) {
  const { world, clock, c, data } = view, I = INDICATOR[k];
  const head = (
    <>
      <span className="ind-label">{I.label}</span>
      <Sparkline k={k} history={data.history} />
      <strong className="ind-value">{I.value(VALUE[k](c))}</strong>
    </>
  );
  if (!explained(k)) return <div className="ind">{head}</div>;
  const why = explain(k, { year: clock.year, world }, data.quarters, c);
  // O último fechamento é o último múltiplo de 3 já executado
  const since = Math.floor((clock.tickIndex - 1) / 3) * 3 - 3 * (data.quarters.length - 1);
  return (
    <details className="why">
      <summary className="ind">{head}</summary>
      {children}
      {why ? (
        <>
          <p className="muted">
            Por quê? Desde {tickDate(since)}: {signed(why.total, I.digits)} {I.unit}
          </p>
          <Causes digits={I.digits} items={why.drivers.map((d) => [DRIVER[d.key], d.delta])} />
        </>
      ) : (
        <p className="muted">A explicação aparece depois do primeiro trimestre completo.</p>
      )}
    </details>
  );
}
