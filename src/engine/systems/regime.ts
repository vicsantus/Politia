// Revolução tipo 1789 e janela bonapartista (doc 9 B3). Design: docs/pesquisa/equacoes/regime-b3.md.
import { signals } from '../economy/adapter.ts';
import { logEvent } from '../events.ts';
import { range, type Rng } from '../rng.ts';
import type { Country, GameState } from '../types.ts';
import { openCrisis } from './crises.ts';
import { COALITION, FA_CRIT } from './groups.ts';
import { newLeader } from './leaders.ts';

const clip = (v: number) => Math.min(1, Math.max(0, v));
const WINDOW = 36; // meses: "caso o caos ultrapasse 36 meses"
/**
 * Caos pós-revolucionário: média geométrica de MMP e SFD. Sai o EMP porque a abolição do privilégio abre os cargos e
 * zera a disputa de elites; com o Ψ inteiro, a deriva bonapartista nunca ocorria (design, regime-b3.md).
 */
const CHAOS = 0.75;
const chaos = (c: Country) => Math.sqrt(c.pol!.psi.mass * c.pol!.psi.state);

/** Gatilho completo da B3: serviço > 45%, Priv_est > 0,55 (image216), Ψ > 0,72 (image218), FA < 0,45. */
export function revolutionTrigger(c: Country): Record<string, number> | null {
  const p = c.pol!, svc = signals(c).fiscalStress;
  const fa = p.groups.FA.loy;
  return svc > 45 && c.privest > 0.55 && p.psi.v > 0.72 && fa < FA_CRIT ? { svc, priv: c.privest, psi: p.psi.v, fa } : null;
}

function setRegime(c: Country, regime: string) {
  c.regime = regime;
  c.pol!.coalition = COALITION[regime];
}

/** Mensal (fase 5, antes do líder e das crises). Devolve true se houve ruptura neste mês. */
export function checkRegime(s: GameState, c: Country, r: Rng): boolean {
  const p = c.pol!, t = s.tickIndex, a = c.axes, g = p.groups;
  if (p.revSince >= 0) {
    if (t - p.revSince < WINDOW) return false;
    p.revSince = -1;
    if (chaos(c) <= CHAOS) return logEvent(s, { t, c: c.id, kind: 'consolidated' }), false;
    // Deriva bonapartista: um general toma o poder
    a.pers = 0.75;
    a.mil = clip(a.mil + 0.3);
    a.pol = clip(a.pol - 0.3);
    a.lib = clip(a.lib - 0.15);
    c.policy.rates.censorship = Math.max(c.policy.rates.censorship, 70);
    setRegime(c, 'Império Bonapartista');
    p.leader = newLeader(r, range(r, 30, 50), false, t);
    g.FA.loy = Math.max(g.FA.loy, 0.7);
    logEvent(s, { t, c: c.id, kind: 'bonaparte', leader: p.leader.name });
    if (c.id === s.playerId) openCrisis(s, c, 'bonaparte', { chaos: chaos(c), mass: p.psi.mass, state: p.psi.state }, r);
    return true;
  }
  const trigger = revolutionTrigger(c);
  if (!trigger) return false;
  a.her = 0;
  a.pol = Math.max(a.pol, range(r, 0.45, 0.6));
  a.lib = clip(a.lib + 0.25);
  a.leg = Math.max(a.leg, 0.6);
  a.pers = 0.2;
  a.cler = clip(a.cler - 0.3);
  a.olig = clip(a.olig - 0.25);
  c.privest = 0;
  c.gguild = 0;
  c.econ.serfdom = false;
  for (const r of [c.policy.rates, c.policy.target]) r.censorship = Math.min(r.censorship, 30); // o costume também muda
  setRegime(c, 'República Revolucionária');
  g.EA.loy = g.IR.loy = 0.1;
  g.GC.loy = g.IE.loy = g.SIN.loy = 0.7;
  g.FA.loy = clip(g.FA.loy - 0.1);
  p.leader = newLeader(r, range(r, 30, 50), false, t);
  p.vacuumUntil = -1;
  p.revSince = t;
  logEvent(s, { t, c: c.id, kind: 'revolution', leader: p.leader.name });
  if (c.id === s.playerId) openCrisis(s, c, 'revolution', trigger, r);
  return true;
}
