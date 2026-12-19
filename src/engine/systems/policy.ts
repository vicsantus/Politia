// Execução de alavancas e decretos (A1, B1, B3, A3). Mesmas regras para jogador e IA.
import { DECREE, DECREE_DEBT, DECREE_SHOCK, LEVER, RIVAL } from '../content/levers.ts';
import { logEvent } from '../events.ts';
import { available, rateCap, sovereign } from '../unlock.ts';
import type { Country, DecreeId, GameState, LeverId } from '../types.ts';
import { shock } from './groups.ts';
import { adjustDebt } from './state.ts';

/**
 * Menor e maior valor que uma ordem de hoje alcança. A censura anda 1 passo por trimestre (design): solta, cairia só para o jogador
 * espiar os números e voltaria sem custo. As opções de crise não passam por aqui.
 */
export function leverRange(c: Country, lever: LeverId): [number, number] {
  const { max, step } = LEVER[lever], cap = rateCap(c, lever, max), now = c.policy.rates[lever];
  return lever === 'censorship' ? [Math.max(0, now - step), Math.min(cap, now + step)] : [0, cap];
}

/** Ajusta uma alavanca −/+ dentro do passo, do teto e dos pré-requisitos. Devolve false se recusada. */
export function setLever(s: GameState, c: Country, lever: LeverId, value: number): boolean {
  const def = LEVER[lever];
  if (!sovereign(c) || !available(s, c, lever).ok || !Number.isFinite(value)) return false;
  const stepped = Math.round(value / def.step) * def.step, [lo, hi] = leverRange(c, lever);
  c.policy.rates[lever] = Math.min(hi, Math.max(lo, +stepped.toFixed(2)));
  return true;
}

/** Promulga um decreto: entra na fila com o prazo do decreto. O subsídio do pão é liga/desliga imediato. */
export function decree(s: GameState, c: Country, id: DecreeId): boolean {
  if (!sovereign(c) || !available(s, c, id).ok || c.policy.pending.some((p) => p.id === id)) return false;
  if (id === 'breadSubsidy') {
    c.policy.subsidy = !c.policy.subsidy;
    return true;
  }
  // Decretos opostos (cercamentos, ouro) se substituem, inclusive na fila
  c.policy.pending = c.policy.pending.filter((p) => p.id !== RIVAL[id]);
  c.policy.pending.push({ id, due: s.tickIndex + DECREE[id].delay });
  if (DECREE[id].delay === 0) enactDue(s, c);
  return true;
}

const clip = (v: number) => Math.min(1, Math.max(0, v));

/** Aplica os decretos cujo prazo venceu, com o choque imediato nos grupos (DECREE_SHOCK). */
export function enactDue(s: GameState, c: Country) {
  const due = c.policy.pending.filter((p) => p.due <= s.tickIndex);
  if (!due.length) return;
  c.policy.pending = c.policy.pending.filter((p) => p.due > s.tickIndex);
  for (const { id } of due) {
    shock(c, DECREE_SHOCK[id] ?? {});
    adjustDebt(c, DECREE_DEBT[id] ?? 0);
    logEvent(s, { t: s.tickIndex, c: c.id, kind: 'decree', decree: id }, c.id === s.playerId);
    switch (id) {
      case 'consolidateDebt': // B1: exige ceder o orçamento ao Legislativo (ConfLeg +0,20)
        c.fiscal.consolidated = true;
        c.axes.leg = clip(c.axes.leg + 0.2);
        break;
      case 'centralBank':
        c.centralBank = true;
        c.econ.bFin = clip(c.econ.bFin + 0.1);
        break;
      case 'abolishGuilds': // B1: −0,50
        c.gguild = clip(c.gguild - 0.5);
        break;
      case 'protectGuilds':
        c.gguild = clip(c.gguild + 0.2);
        break;
      case 'navigationActs':
        c.econ.merc = clip(c.econ.merc + 0.3);
        c.econ.comp = clip(c.econ.comp + 0.2);
        break;
      case 'taxPrivileged': // B3: Priv_est −0,40
        c.privest = clip(c.privest - 0.4);
        break;
      case 'breadSubsidy':
        break;
      case 'patents': // B2
        c.econ.patents = true;
        break;
      case 'infantIndustry': // B2: protege kMerc e aMan; barreira e salário em industry.ts e organic.ts
        c.econ.infant = true;
        c.econ.merc = clip(c.econ.merc + 0.2);
        break;
      case 'promoteEnclosures':
        c.econ.enclosing = 'promoted';
        break;
      case 'banEnclosures':
        c.econ.enclosing = 'banned';
        break;
      case 'autonomy':
        c.soc.autonomy = true;
        break;
      case 'lolr':
        c.sfc.lolr = true;
        break;
      case 'adoptGold': // A2: juro, comércio e aperto em state.ts e sfc.ts
        c.currency = 'GOLD';
        break;
      case 'leaveGold':
        c.currency = 'MET';
        c.phiCred = clip(c.phiCred - 0.1);
        break;
      case 'abolishTaxFarming': // A1: o Tesouro cobra direto, sem a parte do arrendatário
        c.fiscal.taxFarming = false;
        break;
      case 'civilService':
        c.fiscal.civilService = true;
        break;
      case 'bigBangReform': // doc 3 §3: 10 anos fora da armadilha
        c.fiscal.bigBangUntil = s.tickIndex + 120;
        break;
      case 'abolishSerfdom':
        c.econ.serfdom = false;
        c.privest = clip(c.privest - 0.2);
        break;
      case 'revokeAutonomy':
        c.soc.autonomy = false;
        c.soc.cc = Math.max(0.1, c.soc.cc - 0.05);
        break;
    }
  }
}
