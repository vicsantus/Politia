import { useState } from 'react';
import type { CommandBody } from '../engine/commands.ts';
import { ELECTION_DECREES, POLITICAL_DECREES } from '../engine/content/levers.ts';
import { censored, seenPol } from '../engine/observed.ts';
import { groupsOf, target, terms } from '../engine/systems/groups.ts';
import { pLose } from '../engine/systems/elections.ts';
import { hazards, isPopulist } from '../engine/systems/leaders.ts';
import { POLY, recentCrises } from '../engine/systems/modern.ts';
import { vetoPlayers } from '../engine/systems/policy.ts';
import { icn, leaderTitle, oPol, pConst } from '../engine/systems/regime.ts';
import { ruling } from '../engine/systems/skills.ts';
import type { Axes } from '../engine/types.ts';
import { isDemocracy, votes } from '../engine/unlock.ts';
import { Ideologies } from './Ideologies.tsx';
import { Causes, Indicator, type PlayerView } from './Indicator.tsx';
import { Decrees, Levers } from './Orders.tsx';
import { AXIS, band, fmt, GROUP, HEIR, IDEOLOGY, n2, RULE_NAME, signed, TERM, tickDate, TRAIT } from './text.ts';

/** Aba Política: o regime e os grupos, ou as ideologias. */
export function Politics(props: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const [ideas, setIdeas] = useState(false);
  return (
    <section className="card" aria-label="Política">
      <nav className="subtabs" aria-label="Política">
        <button aria-pressed={!ideas} onClick={() => setIdeas(false)}>Regime e grupos</button>
        <button aria-pressed={ideas} onClick={() => setIdeas(true)}>Ideologias</button>
      </nav>
      {ideas ? <Ideologies {...props} /> : <Government {...props} />}
    </section>
  );
}

/** Quem governa, o que o regime é, quem pode barrar o governo, os grupos, a imprensa e os decretos políticos. */
function Government({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { world, clock, c } = view, p = c.pol!, L = p.leader, ctx = { year: clock.year, world }, democracy = isDemocracy(c);
  const blind = censored(c); // nenhum número abaixo pode entregar Ψ ou lealdade exatos
  const years = Math.floor((clock.tickIndex - L.since) / 12);
  const marks = [...(democracy && c.axes.lib > 0.8 ? ['liberal'] : []), ...(!blind && isPopulist(c) ? ['governo populista'] : [])]; // o populismo depende da polarização, que a censura esconde
  return (
    <>
      <p>
        {leaderTitle(c, world)} <strong>{L.name}</strong>, {Math.floor(L.age)} anos, {years < 1 ? 'no cargo há menos de um ano' : `no cargo há ${years} ${years === 1 ? 'ano' : 'anos'}`}
        {democracy ? '' : `, ${HEIR[L.heir]}`}
        {p.groomed && ', sucessor preparado'}.
      </p>
      <p>
        {c.regime} · {IDEOLOGY[ruling(c)]}
        {marks.map((m) => ` · ${m}`)}
      </p>
      {world.global.globalWaveRev > 0.5 && <p className="due">Uma revolução em uma grande potência agita o mundo. Um país fechado e com stress político acima de 0,45 pode ser o próximo.</p>}
      {p.reformWindowUntil >= 0 && <p className="due">A morte do último governante abriu uma janela de reforma até {tickDate(p.reformWindowUntil)}.</p>}
      {votes(c) && <p>Próxima eleição em {p.nextVote >= 0 ? tickDate(p.nextVote) : 'data a marcar'}, por voto {RULE_NAME[p.rule]}. {blind ? 'A censura esconde as pesquisas.' : `Chance de o governo perder se fosse hoje: ${fmt(100 * pLose(c, 12 * hazards(c, clock.tickIndex).abdication))}%.`}</p>}
      {recentCrises(c, clock.tickIndex) >= POLY.count && <p className="due">Policrise: {recentCrises(c, clock.tickIndex)} crises em 24 meses. Cada nova crise pesa mais no stress político enquanto durar.</p>}
      {p.juntaSince >= 0 && <p className="due">Os militares governam desde {tickDate(p.juntaSince)}. Depois de 4 anos podem negociar a volta aos quartéis.</p>}

      <details className="why">
        <summary className="ind-label">Perfil do governante</summary>
        <dl>
          {(Object.keys(TRAIT) as (keyof typeof TRAIT)[]).map((k) => {
            const signedTrait = k === 'tEdu' || k === 'tChar'; // vão de −1 a 1
            return (
              <div key={k}>
                <dt>{TRAIT[k]}</dt>
                <dd><meter min={signedTrait ? -1 : 0} max={1} value={L[k]} aria-label={TRAIT[k]} /> {signedTrait ? signed(L[k], 2) : n2(L[k])}</dd>
              </div>
            );
          })}
        </dl>
        <p className="muted">Formação ocidental e competência econômica ajudam a passar reformas. Personalismo alto pede poder e atrai golpes e atentados.</p>
      </details>

      <details className="why">
        <summary className="ind-label">Regime e freios ao governo</summary>
        <dl>
          {(Object.keys(AXIS) as (keyof Axes)[]).map((k) => (
            <div key={k}>
              <dt>{AXIS[k]}</dt>
              <dd><meter min={0} max={1} value={c.axes[k]} aria-label={AXIS[k]} /> {n2(c.axes[k])}</dd>
            </div>
          ))}
          <div>
            <dt>Pressão por constituição</dt>
            <dd><meter min={0} max={1} value={pConst(c)} aria-label="Pressão por constituição" /> {n2(pConst(c))}</dd>
          </div>
          <div>
            <dt>Abertura política</dt>
            <dd><meter min={0} max={1} value={oPol(c)} aria-label="Abertura política" /> {n2(oPol(c))}</dd>
          </div>
          <div>
            <dt>Pode vetar</dt>
            <dd>{vetoPlayers(c).map((g) => GROUP[g]).join(', ')}{c.regime === 'República Presidencial' && ', Congresso'}</dd>
          </div>
          {c.regime === 'República Presidencial' && (
            <div>
              <dt>Conflito com o Congresso</dt>
              <dd>{blind ? 'a censura esconde' : `${fmt(icn(c))} (acima de 35 e com a coalizão abaixo de 0,50, barra decretos políticos)`}</dd>
            </div>
          )}
        </dl>
        <p className="muted">
          É democracia com participação a partir de 0,50 e liberdades a partir de 0,40. Com pressão por constituição a partir de 0,50, nem um governante forte a barra. Com abertura abaixo de 0,35, uma onda revolucionária no mundo pode chegar. Quem pode vetar só veta o decreto que o prejudica, e com lealdade abaixo de 0,45.
        </p>
      </details>

      <Indicator k="psi" view={view}>
        <p className="muted">
          {!blind && `Massas ${n2(p.psi.mass)}, elites ${n2(p.psi.elite)}, Estado ${n2(p.psi.state)}. `}Acima de 0,60 abre um motim. Acima de 0,72, com o exército desleal, pode vir a revolução.
        </p>
      </Indicator>
      <h3>Grupos de interesse (peso · lealdade)</h3>
      <p className="muted">Abaixo de 0,30 o grupo sabota o governo. ★ marca a coalizão no poder.</p>
      {blind && <p className="due">Com a censura acima de 50%, os relatórios chegam otimistas: menos stress e mais lealdade que na vida real. A faixa pequena mostra entre que valores o número real está.</p>}
      {groupsOf(c).map((g) => {
        const { w, loy } = p.groups[g], goal = target(ctx, c, g), guess = seenPol(view.seed, clock.year, c, g);
        return (
          <details className="why" key={g}>
            <summary className="ind group">
              <span className="ind-label">
                {GROUP[g]}
                {p.coalition.includes(g) && ' ★'}
              </span>
              <span>{fmt(100 * w)}%</span>
              <meter min={0} max={1} low={0.3} high={0.45} optimum={1} value={guess.value} aria-label={`Lealdade: ${GROUP[g]}`} />
              <span className="ind-value">
                <strong>{n2(guess.value)}</strong>
                {blind && <small title="O valor real está nesta faixa">{band('psi', guess)}</small>}
              </span>
            </summary>
            <p className="muted">
              {blind
                ? 'O que pesa na lealdade, do maior ao menor:'
                : `${Math.abs(goal - loy) < 0.015 ? 'Estável em' : goal > loy ? 'Subindo para' : 'Caindo para'} ${n2(goal)}${goal === 0.05 || goal === 0.95 ? ' (limite)' : ''}. O que forma essa meta:`}
            </p>
            <Causes digits={2} blind={blind} items={terms(ctx, c, g).filter(([k]) => !blind || k !== 'base').map(([k, v]) => [TERM[k], v])} />
          </details>
        );
      })}
      <h3>Imprensa</h3>
      <Levers ids={['censorship']} view={view} onOrder={onOrder} />
      <h3>Decretos políticos</h3>
      <Decrees ids={POLITICAL_DECREES} view={view} onOrder={onOrder} />
      {votes(c) && <>
        <h3>Eleições</h3>
        <Decrees ids={ELECTION_DECREES} view={view} onOrder={onOrder} />
      </>}
    </>
  );
}
