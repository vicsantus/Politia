import type { CommandBody } from '../engine/commands.ts';
import { COST, IDEOLOGIES, SKILL, SKILLS } from '../engine/content/skills.ts';
import { banShock, canBan, ideoStatus } from '../engine/systems/ideology.ts';
import { canBuySkill, GOALS, ruling, skillIncome } from '../engine/systems/skills.ts';
import type { Country, GroupId, IdeologyId } from '../engine/types.ts';
import type { PlayerView } from './Indicator.tsx';
import { fmt, GROUP, IDEOLOGY, IDEO_STATUS, signed, skillEffects, tickDate } from './text.ts';

const points = (v: number) => fmt(v, 2);

/** Quem disputa o poder, quem está proscrito e a árvore de habilidades da família no governo. */
export function Ideologies({ view, onOrder }: { view: PlayerView; onOrder: (body: CommandBody) => void }) {
  const { c, data } = view, I = c.pol!.ideo, now = ruling(c);
  const due = (id: string) => data.queue.find((q) => (q.kind === 'buySkill' || q.kind === 'banIdeology') && q.id === id)?.tickIndex;
  // Compras na fila já gastaram os pontos: sem isso, dois nós pediriam os mesmos 12
  const spent = data.queue.reduce((t, q) => t + (q.kind === 'buySkill' ? COST[SKILL.get(q.id)!.tier] : 0), 0);
  const have = (I.pts[now] ?? 0) - spent;
  const after: Country = { ...c, pol: { ...c.pol!, ideo: { ...I, pts: { ...I.pts, [now]: have } } } };
  const rank = [...IDEOLOGIES].sort((a, b) => +(b === now) - +(a === now) || I.share[b] - I.share[a]);
  const loud = rank.filter((m) => ideoStatus(c, m) !== 'latent' || I.banned.includes(m)), quiet = rank.filter((m) => !loud.includes(m));
  const asleep = IDEOLOGIES.filter((m) => m !== now && ((I.pts[m] ?? 0) > 0 || I.owned.some((id) => SKILL.get(id)!.ideology === m)));

  const family = (m: IdeologyId) => {
    const banned = I.banned.includes(m), { ok, falta } = canBan(c, m), when = due(m);
    const shock = Object.entries(banShock(c, m)) as [GroupId, number][];
    return (
      <li key={m}>
        <div className="lever decree">
          <span>
            {IDEOLOGY[m]} <small className="muted">{m === now ? 'no poder' : banned ? 'proscrita' : IDEO_STATUS[ideoStatus(c, m)]}</small>
            <br />
            <meter min={0} max={1} value={I.share[m]} aria-label={`Força: ${IDEOLOGY[m]}`} /> {fmt(100 * I.share[m])}%
          </span>
          {m !== now && (
            <button disabled={!ok} onClick={() => onOrder({ kind: 'banIdeology', id: m })}>
              {when !== undefined ? 'Cancelar' : banned ? 'Legalizar' : 'Proscrever'}
            </button>
          )}
        </div>
        {when !== undefined && <p className="due">Na fila: {banned ? 'legalizada' : 'proscrita'} em {tickDate(when)}.</p>}
        {m !== now && !ok && <p className="muted">Para proscrever, exige {falta.join(' e ')}.</p>}
        {m !== now && ok && !banned && <p className="muted">Proscrever: lealdade {shock.map(([g, v]) => `${GROUP[g]} ${signed(v, 2)}`).join(', ')}.</p>}
      </li>
    );
  };

  return (
    <>
      <h3>Famílias políticas</h3>
      <p className="muted">
        Com 15% de força (12% numa onda revolucionária) a família disputa o poder e pode vir com o próximo governante. Elas crescem com o que o país é, e com o que os vizinhos parecidos e os parceiros de comércio pensam. Proscrever freia, mas num país industrial sem voto empurra a esquerda para a clandestinidade.
      </p>
      <ul className="orders">{loud.map(family)}</ul>
      <details className="why">
        <summary className="ind-label">Sem presença na vida pública ({quiet.length})</summary>
        <ul className="orders">{quiet.map(family)}</ul>
      </details>

      <h3>Habilidades: {IDEOLOGY[now]}</h3>
      <p>
        <strong>{points(have)}</strong> pontos{spent > 0 && ` (${spent} já na fila)`}, {signed(skillIncome(c), 2)} em janeiro.
      </p>
      <ul className="causes">
        {GOALS[now].map(([label, done]) => (
          <li key={label}>
            <span>{label}</span>
            <strong>{done(c) ? '✓ +0,75' : 'não cumprida'}</strong>
          </li>
        ))}
      </ul>
      <p className="muted">Só a família no poder ganha pontos. As habilidades dela dormem quando o governo muda e voltam com ela.</p>
      {COST.map((cost, tier) => (
        <div key={tier}>
          <h3>Camada {tier + 1} · {cost} pontos cada</h3>
          <ul className="orders">
            {SKILLS.filter((k) => k.ideology === now && k.tier === tier).map((k) => {
              const when = due(k.id), owned = I.owned.includes(k.id), { ok, falta } = canBuySkill(after, k.id);
              return (
                <li key={k.id}>
                  <div className="lever decree">
                    <span>{k.label}</span>
                    {!owned && (
                      <button disabled={!ok && when === undefined} onClick={() => onOrder({ kind: 'buySkill', id: k.id })}>
                        {when !== undefined ? 'Cancelar' : 'Adquirir'}
                      </button>
                    )}
                  </div>
                  {when !== undefined && <p className="due">Na fila: vale em {tickDate(when)}.</p>}
                  <p className="muted">{skillEffects(k)}</p>
                  {owned ? <p className="muted">Já em vigor.</p> : when === undefined && !ok && <p className="muted">Travada: exige {falta.join(' e ')}.</p>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {asleep.length > 0 && (
        <>
          <h3>Fora do poder</h3>
          <dl>
            {asleep.map((m) => (
              <div key={m}>
                <dt>{IDEOLOGY[m]}</dt>
                <dd>
                  {points(I.pts[m] ?? 0)} pontos
                  {I.owned.filter((id) => SKILL.get(id)!.ideology === m).map((id) => ` · ${SKILL.get(id)!.label}`)}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </>
  );
}
