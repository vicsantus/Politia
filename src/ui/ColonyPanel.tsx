import type { CommandBody } from '../engine/commands.ts';
import { breaks, canColonial, type ColonialAction } from '../engine/systems/colonies.ts';
import { inWar, tributeUsd } from '../engine/systems/state.ts';
import { revoltOdds } from '../engine/systems/war.ts';
import { gdp } from '../engine/economy/organic.ts';
import type { PlayerView } from './Indicator.tsx';
import { COLONIAL, fmt, n2, tickDate } from './text.ts';

const OWN: ColonialAction[] = ['agitate', 'petition', 'declare', 'freeWomb', 'freeSlaves'];

/** Aba Independência, no lugar da Política: a relação com a metrópole e o caminho até o país próprio. */
export function ColonyPanel({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c, data, seed } = view, k = c.col!, m = world.countries[c.metropole], s = { seed, tickIndex: clock.tickIndex, year: clock.year, world };
  const meters: [string, number][] = [['Desejo de independência', k.indep], ['Representação no império', k.repImp], ['Agitação', k.agitate], ['Exemplo de outras colônias', k.contagion]];
  const rows: [string, string][] = [
    ['Metrópole', m.name],
    ['Situação', k.dominion ? 'Domínio, com governo próprio' : c.colonyType ? 'Colônia' : 'Protetorado'],
    ['Tributo que ela cobra', `${fmt((100 * tributeUsd(c)) / gdp(c), 2)}% do PIB por ano`],
    ...(c.forcedLabor > 0 ? ([['Trabalho forçado', `${fmt(100 * c.forcedLabor)}% da força de trabalho${c.freeing ? ', caindo 8% ao ano' : ''}`]] as [string, string][]) : []),
    ...(k.shockUntil >= 0 ? ([['Metrópole abalada', `até ${tickDate(k.shockUntil)}`]] as [string, string][]) : []),
    ...(inWar(c) ? [] : ([['Sua força numa revolta', `${fmt(revoltOdds(s, c, m), 1)}× a da expedição que ela mandaria hoje; a milícia cresce durante a guerra`]] as [string, string][])),
  ];
  return (
    <section className="card" aria-label="Independência">
      <h2>Independência</h2>
      <dl>
        {rows.map(([label, v]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        {meters.map(([label, v]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><meter min={0} max={1} value={v} aria-label={label} /> {n2(v)}</dd>
          </div>
        ))}
      </dl>
      <p className="muted">
        O desejo sobe com tributo novo sem voz no império, com leitores e cidades, e quando a metrópole entra em guerra ou revolução. A partir de 0,50 você pode romper.
        {breaks(c) && ' O povo já está pronto para pegar em armas.'}
      </p>
      <ul className="orders">
        {OWN.filter((a) => (a !== 'freeWomb' && a !== 'freeSlaves') || c.forcedLabor > 0).map((action) => {
          const lock = canColonial(s, c, action, c), when = data.queue.find((q) => q.kind === 'colonial' && q.action === action)?.tickIndex;
          return (
            <li key={action}>
              <div className="lever decree">
                <span>{COLONIAL[action].label}</span>
                <button disabled={when === undefined && !lock.ok} onClick={() => onOrder({ kind: 'colonial', action, target: c.id })}>
                  {when !== undefined ? 'Cancelar' : COLONIAL[action].button}
                </button>
              </div>
              {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
              <p className="muted">{COLONIAL[action].effect}</p>
              {!lock.ok && <p className="muted">Travada: exige {lock.falta.join(' e ')}.</p>}
            </li>
          );
        })}
      </ul>
      <p className="muted">Com representação de 0,25 ou mais, a assembleia local decide no Tesouro sobre terra, excise, cadastro, canais e escolas. O resto é da metrópole.</p>
    </section>
  );
}
