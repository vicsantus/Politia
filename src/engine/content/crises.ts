// As 33 crises das Eras 0 a 2 e os cards informativos (doc 9 A1, A2, A6, B1, B2, B3; doc 1; doc 2 §2, §4 e §5; doc 3; doc 4 §4 e §5; doc 5; doc 6; doc 9 B4). Efeitos de design:
// docs/pesquisa/equacoes/crises-era0.md. Os textos ficam na UI (src/ui/text.ts).
import { signals } from '../economy/adapter.ts';
import { tide } from '../economy/eras.ts';
import { offGold, ownRate, setCurrency } from '../economy/money.ts';
import { leaveWay, setPhase, takeExit } from '../economy/planned.ts';
import { align, canBorrow, standBy } from '../systems/blocs.ts';
import { askComecon } from '../systems/comecon.ts';
import { abolish, grantDominion, submit } from '../systems/colonies.ts';
import { addHostility, canDip, doDip, sanctionOf, signPact } from '../systems/diplomacy.ts';
import { FA_CRIT, shock } from '../systems/groups.ts';
import { backDown, formLeague, retrench } from '../systems/hegemony.ts';
import { pulseRevolution } from '../systems/ideology.ts';
import { swapLeader } from '../systems/leaders.ts';
import { psiShock } from '../systems/psi.ts';
import { localRng, pConst } from '../systems/regime.ts';
import { affPol } from '../systems/society.ts';
import { defaultDebt, inWar, restructureDebt, startCivilWar } from '../systems/state.ts';
import { emancipate } from '../systems/territory.ts';
import { canWar, DEMANDS, joinWar, refuseCall, setFinance, signPeace, startWar, sueForPeace } from '../systems/war.ts';
import { available, type Ctx } from '../unlock.ts';
import type { Axes, Country, CrisisId, DecreeId, GameState, GroupId, War } from '../types.ts';
import { adaptsOf, type AdaptEra } from './eras.ts';
import { LEVER, TAXES } from './levers.ts';

export interface CrisisOption {
  loy?: Partial<Record<GroupId, number>>; // choque de lealdade
  axes?: Partial<Axes>;
  psi?: number; // choque em Ψ
  debt?: number; // p.p. do PIB somados à dívida
  decree?: DecreeId; // promulga o decreto; o choque vem do enactDue (não repete)
  bread?: true; // liga o subsídio do pão (o decreto alterna; aqui só liga)
  relief?: number; // alívio do serviço da dívida (a IA pesa na crise fiscal da Coroa)
  ok?: (s: Ctx, c: Country) => boolean; // trava
  hide?: (c: Country) => boolean; // fora de cogitação neste país: a carta nem a mostra
  act?: (s: GameState, c: Country, trigger: Record<string, number>) => void; // efeito que não cabe nos campos acima
}

const clip = (v: number) => Math.min(1, Math.max(0, v));
const svc = (c: Country) => signals(c).fiscalStress / 100;
const canGrant = (s: Ctx, c: Country) => available(s, c, 'autonomy').ok && !c.policy.pending.some((p) => p.id === 'autonomy');
/** Adia outra crise, sem encurtar um prazo maior. */
const hold = (c: Country, id: CrisisId, until: number) => (c.pol!.cooldown[id] = Math.max(c.pol!.cooldown[id] ?? 0, until));
/** Integridade e confiança mudam juntas numa opção de crise. */
const shiftTrust = (c: Country, trust: number, iq = 0) => {
  c.soc.trustGen = Math.min(0.95, Math.max(0.05, c.soc.trustGen + trust));
  c.fiscal.iq = Math.min(0.95, Math.max(0.05, c.fiscal.iq + iq));
};
/** Lealdade da FA a partir da qual a tropa atira na praça ou no Congresso (design). */
const LOYAL = 0.55;
const companyReset = (c: Country) => (c.econ.companyLoss = 0);
/** Quebra de bancos: some uma fração do crédito e sobe o estresse, que trava crédito e demanda por anos. */
const breakBanks = (c: Country, lost: number, stress: number) => {
  c.sfc.credit *= 1 - lost;
  c.sfc.stress += stress;
};

/** A guerra do card. Enquanto o jogador pensava, ela pode ter acabado. */
const warOf = (s: GameState, id: number): War | undefined => s.world.war.active.find((x) => x.id === id);
const rest = (c: Country, d: number) => (c.mil.ww = clip(c.mil.ww - d));

/** A colônia do card ainda é desta metrópole e ainda não está em guerra com ela. */
const rebel = (s: GameState, c: Country, col: number) => s.world.countries[col]?.metropole === c.id && !inWar(s.world.countries[col]);
const dimFinance = (s: GameState, c: Country, d: number) => {
  const mine = s.world.hegemony.triad[c.id];
  if (mine) mine[2] = clip(mine[2] - d);
};

/** Epidemia: leva mais os velhos. `f` do povo morre. */
const epidemic = (s: GameState, c: Country, f: number) => {
  const S = c.soc, was = c.pop, w = [0.2, 0.3, 0.6, 1.8, 6], all = S.ages.reduce((t, a, k) => t + a * w[k], 0);
  S.ages = S.ages.map((a, k) => a * Math.max(0.5, 1 - (f * was * w[k]) / all));
  c.pop = S.ages.reduce((a, b) => a + b, 0);
  for (const p of s.world.provinces) if (p.owner === c.id) p.pop *= c.pop / was;
};
/** Gente de fora em idade de trabalhar, `f` do povo. */
const settle = (s: GameState, c: Country, f: number) => {
  const was = c.pop;
  c.soc.ages[2] += f * was;
  c.pop = c.soc.ages.reduce((a, b) => a + b, 0);
  for (const p of s.world.provinces) if (p.owner === c.id) p.pop *= c.pop / was;
};
/** Baixa (ou sobe) a tensão entre os blocos. */
const ease = (s: GameState, d: number) => void (s.world.bloc.tension = clip(s.world.bloc.tension - d));

/** A bolha da tecnologia nova estoura (Perez): os bancos sentem, e o governo responde com uma das 3 adaptações da era. As outras seguem abertas como decreto. */
const turn = (era: AdaptEra): { cooldown: number; options: CrisisOption[] } => ({
  cooldown: 0, // `adaptYear` já impede a segunda
  options: adaptsOf(era).map((decree) => ({ decree, act: (_, c) => breakBanks(c, 0.05, 0.12) })),
});

export const CRISES: Record<CrisisId, { cooldown: number; options: CrisisOption[] }> = {
  // Doc 5, arquétipo 1: preços 40% mais altos em um ano
  hyperinflation: {
    cooldown: 24,
    options: [
      { loy: { SIN: -0.12, GC: 0.08 }, psi: 0.08, act: (_, c) => (Object.assign(c.mon, { pi: 0.25 * c.mon.pi, trend: 0.4 * c.mon.trend, independent: true, cred: Math.max(c.mon.cred, 0.55) }), (c.sfc.norm += 2)) }, // aperto: a demanda cai
      { loy: { GC: -0.05 }, psi: -0.05, act: (_, c) => Object.assign(c.mon, { pi: 0.2 * c.mon.pi, trend: 0.6 * c.mon.trend }) }, // moeda nova sem mexer na causa: volta se o déficit seguir
      { loy: { SIN: -0.15, GC: -0.1 }, act: (_, c) => (c.phiCred = clip(c.phiCred - 0.1)) },
    ],
  },
  // Arquétipo 6: preço e desemprego subindo juntos
  stagflation: {
    cooldown: 60,
    options: [
      { loy: { SIN: -0.15, GC: 0.05 }, psi: 0.05, act: (_, c) => ((c.mon.cred = Math.min(0.95, c.mon.cred + 0.3)), (c.mon.pi *= 0.7), (c.sfc.norm += 2.5)) }, // Volcker
      { loy: { GC: -0.12, SIN: 0.05 }, act: (_, c) => ((c.mon.pi *= 0.75), (c.mon.cred = clip(c.mon.cred - 0.1)), (c.mon.pfx += 0.1)) }, // tabelar preços
      { debt: 2, loy: { SIN: 0.08 }, act: (_, c) => ((c.mon.pi += 0.02), (c.mon.cred = clip(c.mon.cred - 0.08)), (c.sfc.norm -= 2)) }, // estimular
    ],
  },
  // Arquétipo 4: a bolha de crédito estoura e todos pagam dívida ao mesmo tempo
  balanceSheet: {
    cooldown: 96,
    options: [
      { debt: 6, loy: { SIN: 0.05 }, act: (_, c) => breakBanks(c, 0.1, 0.25) },
      { loy: { GC: -0.12, SIN: -0.1 }, psi: 0.06, act: (_, c) => (breakBanks(c, 0.3, 0.55), (c.phiCred = clip(c.phiCred + 0.03))) },
      { loy: { GC: 0.08, SIN: -0.05 }, ok: (_, c) => ownRate(c), act: (_, c) => (breakBanks(c, 0.12, 0.35), (c.policy.rates.policyRate = 0), (c.soc.g0 += 0.01)) },
    ],
  },
  // Doc 1, ciclo 3: salário alto demais para copiar e escola curta demais para inventar
  middleIncome: {
    cooldown: 240,
    options: [
      { debt: 1, loy: { IE: 0.08 }, act: (_, c) => ((c.policy.rates.schools = Math.min(LEVER.schools.max, c.policy.rates.schools + 1)), (c.mon.hc[0] += 0.2)) },
      { loy: { GC: 0.08, SIN: 0.03 }, act: (_, c) => ((c.policy.rates.subsidies = Math.min(LEVER.subsidies.max, c.policy.rates.subsidies + 1)), shiftTrust(c, 0, -0.01)) },
      { loy: { GC: 0.05, SIN: -0.08 }, act: (_, c) => ((c.policy.rates.customs = Math.max(0, c.policy.rates.customs - 5)), (c.econ.open = clip(c.econ.open + 0.04))) },
    ],
  },
  // Doc 1, ciclo 6: receita abaixo do mínimo e metade da economia fora da nota
  informalSpiral: {
    cooldown: 120,
    options: [
      { debt: 0.5, loy: { BUR: 0.05 }, act: (_, c) => ((c.mon.informal -= 0.04), (c.kcad = clip(c.kcad + 0.04))) },
      { loy: { SIN: 0.05, GC: 0.05 }, act: (_, c) => ((c.policy.rates.payroll = Math.max(0, c.policy.rates.payroll - 5)), (c.mon.informal -= 0.05), shiftTrust(c, 0, -0.01)) },
      { loy: { SIN: -0.1 }, psi: 0.05, act: (_, c) => (c.mon.informal -= 0.06) },
    ],
  },
  turnSteel: turn(3),
  turnOil: turn(4),
  turnInfo: turn(5),
  turnGreen: turn(6),
  // A1 (image320): receita +2,5 p.p. em 2 anos com L_adm < 0,40 e sem consentimento legislativo
  fiscalRevolt: {
    cooldown: 24,
    options: [
      { loy: { SIN: 0.05, EA: 0.05 }, act: (_, c) => TAXES.forEach((k) => (c.policy.rates[k] = Math.min(c.policy.rates[k], c.fiscal.ratesHist[0][k]))) },
      {
        loy: { SIN: -0.1 },
        act: (_, c) => {
          if (c.pol!.groups.FA.loy >= FA_CRIT) return psiShock(c, 0.05);
          psiShock(c, 0.1);
          shock(c, { FA: -0.1 });
          TAXES.forEach((k) => (c.policy.rates[k] = Math.min(c.policy.rates[k], c.fiscal.ratesHist[0][k]))); // a tropa não obedece: recua à força
        },
      },
      { axes: { leg: 0.05 }, loy: { EA: 0.1 }, act: (_, c) => (c.privest = clip(c.privest + 0.05)) },
    ],
  },
  // B1 (image174): quebra de safra > 20% com WR < 1
  subsistence: {
    cooldown: 24,
    options: [
      { loy: { SIN: 0.1 }, bread: true },
      { debt: 1, loy: { SIN: 0.1, IR: 0.05 } },
      { loy: { SIN: -0.2, FA: -0.05 }, psi: 0.1 },
      { loy: { SIN: -0.15, IE: -0.05 }, psi: 0.05 },
    ],
  },
  // B1 (image173): Comp_priv > 0,60 e custo militar colonial > lucro da companhia por 3 anos
  company: {
    cooldown: 24,
    options: [
      { debt: 3, loy: { GC: 0.05, BUR: 0.05 }, act: (_, c) => ((c.econ.comp = clip(c.econ.comp - 0.3)), companyReset(c)) },
      { loy: { GC: -0.3 }, act: (_, c) => ((c.econ.bFin = clip(c.econ.bFin - 0.1)), (c.econ.kMerc *= 0.85), companyReset(c)) },
      { debt: 5, loy: { GC: 0.1 }, act: (_, c) => ((c.phiCred = clip(c.phiCred - 0.05)), companyReset(c)) },
    ],
  },
  // B1 (image172): serviço > 45% da receita com Φ < 0,40, ou > 60% com qualquer Φ
  crownFiscal: {
    cooldown: 24,
    options: [
      {
        loy: { GC: -0.25, BUR: -0.05 },
        relief: 0.5,
        ok: (s, c) => c.fiscal.lastDefault < 0 || s.year - c.fiscal.lastDefault >= 10 || svc(c) > 0.8,
        act: (s, c) => defaultDebt(s, c),
      },
      { decree: 'taxPrivileged', relief: 0.2, ok: (s, c) => available(s, c, 'taxPrivileged').ok },
      { axes: { leg: 0.15 }, psi: -0.2, loy: { EA: -0.1, IR: -0.1, GC: 0.1, IE: 0.1 } },
      { loy: { IE: -0.1 }, relief: -0.1, act: (_, c) => (c.fiscal.coupon += 0.01) },
      { loy: { SIN: -0.15, GC: 0.05 }, psi: 0.05, relief: 0.4, ok: (_, c) => canBorrow(c), act: (s, c) => standBy(s, c) }, // C1: FMI
      // Doc 5, arquétipo 2. Na crise o alívio é na hora, e uma renegociação que já corria não desconta duas vezes
      { loy: { GC: -0.1 }, relief: 0.35, ok: (s, c) => available(s, c, 'restructure').ok, act: (s, c) => ((c.policy.pending = c.policy.pending.filter((p) => p.id !== 'restructure')), restructureDebt(s, c)) },
      { loy: { IE: -0.05, FA: 0.03 }, relief: 0.3, hide: (c) => !c.econ.plan, ok: (s, c) => available(s, c, 'askComecon').ok, act: (s, c) => askComecon(s, c) },
    ],
  },
  // A6: morte do monarca e sorteio de P(CriseSuc) (image204); golpe × 3 por 12 meses
  vacuum: {
    cooldown: 0,
    options: [
      { loy: { EA: 0.15 }, act: (s, c) => (c.pol!.vacuumUntil = Math.min(c.pol!.vacuumUntil, s.tickIndex + 6)) },
      { loy: { BUR: 0.15 }, axes: { leg: 0.05 } },
      { loy: { EA: 0.1 }, axes: { olig: 0.1, her: -0.15 } },
    ],
  },
  // Ψ > 0,60 (design): o aviso antes do 0,72 da 1789
  riot: {
    cooldown: 24,
    options: [
      {
        loy: { SIN: -0.1 },
        act: (_, c) => {
          if (c.pol!.groups.FA.loy >= FA_CRIT) return psiShock(c, -0.15), shock(c, { IE: -0.1 });
          psiShock(c, 0.05);
          shock(c, { FA: -0.1 });
        },
      },
      { loy: { SIN: 0.15 }, bread: true, act: (_, c) => (c.policy.rates.excise = Math.max(0, c.policy.rates.excise - 2)) },
      { axes: { leg: 0.05, lib: 0.05 }, loy: { EA: -0.1, IE: 0.15 } },
    ],
  },
  // A2: |ρ_mkt − ρ_legal| > 0,5 num país BIM (limiar de design; a fonte está cortada)
  gresham: {
    cooldown: 24,
    options: [
      { debt: 0.5, act: (s, c) => (c.fiscal.legalRatio = s.world.global.globalMetallicRatio) },
      { loy: { GC: -0.05 }, act: (_, c) => (c.currency = 'MET') },
      { act: (_, c) => ((c.econ.bFin = clip(c.econ.bFin - 0.05)), (c.phiCred = clip(c.phiCred - 0.03))) },
    ],
  },
  // B2 (image201): a fábrica cresce rápido com o salário real parado
  luddite: {
    cooldown: 24,
    options: [
      {
        loy: { SIN: -0.1 },
        act: (_, c) => {
          if (c.pol!.groups.FA.loy >= FA_CRIT) return psiShock(c, 0.05);
          psiShock(c, 0.1);
          shock(c, { FA: -0.1 });
        },
      },
      { decree: 'protectGuilds', ok: (s, c) => available(s, c, 'protectGuilds').ok },
      { debt: 1, loy: { SIN: 0.1, GC: -0.05 } },
    ],
  },
  // Doc 2 §2 (GER, design): minorias de 10% ou mais com a lealdade regional radicalizada. Quem racha o país é a guerra civil longa (territory.ts)
  regional: {
    cooldown: 36,
    options: [
      {
        loy: { GER: -0.1 },
        act: (_, c) => {
          if (c.pol!.groups.FA.loy >= FA_CRIT) return psiShock(c, 0.05);
          psiShock(c, 0.1);
          shock(c, { FA: -0.1 });
        },
      },
      { decree: 'autonomy', ok: canGrant },
      { loy: { GER: 0.15 }, ok: (_, c) => c.policy.rates.land >= 2, act: (_, c) => (c.policy.rates.land -= 2) },
    ],
  },
  // Doc 1 (hiato de crédito) e A2 (gêmeas sob o ouro). Bagehot: emprestar sem limite, contra garantia boa
  bankingCrisis: {
    cooldown: 36,
    options: [
      { ok: (_, c) => c.sfc.lolr, debt: 2, loy: { GC: 0.05 }, act: (_, c) => breakBanks(c, 0.08, 0.2) },
      { debt: 5, loy: { GC: 0.1, SIN: -0.1 }, act: (_, c) => breakBanks(c, 0.15, 0.35) },
      { loy: { GC: -0.2 }, act: (_, c) => ((c.econ.bFin = clip(c.econ.bFin - 0.05)), breakBanks(c, 0.2, 0.5)) },
    ],
  },
  // A2 (image384) e doc 1, ciclo 5: o crédito externo seca e o metal foge
  suddenStop: {
    cooldown: 36,
    options: [
      { loy: { SIN: -0.15, GC: 0.05 }, act: (_, c) => breakBanks(c, 0.1, 0.4) },
      { decree: 'leaveGold', ok: (s, c) => available(s, c, 'leaveGold').ok },
      { loy: { GC: -0.1 }, ok: (_, c) => c.policy.rates.customs < 38, act: (_, c) => ((c.policy.rates.customs = Math.min(LEVER.customs.max, c.policy.rates.customs + 3)), breakBanks(c, 0, 0.2)) },
      { loy: { SIN: -0.12, GC: 0.05 }, ok: (_, c) => canBorrow(c), act: (s, c) => standBy(s, c) }, // C1: FMI
      { loy: { IE: -0.05, FA: 0.03 }, hide: (c) => !c.econ.plan, ok: (s, c) => available(s, c, 'askComecon').ok, act: (s, c) => askComecon(s, c) },
    ],
  },
  // Doc 3 §1: coorte jovem grande e sem trabalho na cidade
  youthRevolt: {
    cooldown: 36,
    options: [
      { loy: { SIN: -0.1, IE: -0.1 }, act: (_, c) => (c.pol!.groups.FA.loy >= FA_CRIT ? psiShock(c, 0.05) : (psiShock(c, 0.12), shock(c, { FA: -0.1 }))) },
      { debt: 1.5, loy: { SIN: 0.1, IE: 0.05 }, act: (_, c) => (c.sfc.u *= 0.85) },
      { debt: 1, loy: { SIN: 0.08, IR: 0.05 }, bread: true },
    ],
  },
  // Doc 2 §4 e doc 3 §5: a imprensa que ainda fala mostra a corrupção
  corruptionScandal: {
    cooldown: 48,
    options: [
      { debt: 0.5, loy: { BUR: -0.1, EA: -0.1, IE: 0.1 }, act: (_, c) => shiftTrust(c, 0.03, 0.06) },
      {
        loy: { IE: -0.15, GC: -0.05 },
        psi: 0.05,
        ok: (_, c) => c.policy.rates.censorship < 100,
        act: (_, c) => ((c.policy.rates.censorship = Math.min(100, c.policy.rates.censorship + 20)), shiftTrust(c, -0.04, -0.04)),
      },
      { loy: { BUR: -0.12, GC: -0.05 }, psi: -0.05, act: (_, c) => shiftTrust(c, -0.02) },
    ],
  },
  // Doc 2 §5 e doc 3 §2: região excluída e pobre num país polarizado. O cooldown conta da abertura e a guerra dura até 60 meses:
  // com 60, metade das guerras recomeçava em menos de 2 anos. Nenhuma opção deixa a revolta regional abrir logo em seguida
  ethnicCivilWar: {
    cooldown: 120,
    options: [
      {
        loy: { GER: -0.15 },
        psi: 0.08,
        act: (s, c) => {
          startCivilWar(c, s.tickIndex, Math.round(24 + 36 * c.soc.rq));
          hold(c, 'regional', c.soc.civilWarUntil + 12);
          if (c.pol!.groups.FA.loy < FA_CRIT) shock(c, { FA: -0.05 });
        },
      },
      {
        loy: { EA: -0.1, BUR: -0.05 },
        decree: 'autonomy',
        ok: canGrant,
        act: (s, c) => {
          hold(c, 'regional', s.tickIndex + 12);
          if (!c.pol!.coalition.includes('GER')) c.pol!.coalition = [...c.pol!.coalition, 'GER']; // cópia: a lista é a constante COALITION
        },
      },
      { debt: 3, loy: { GER: 0.2, EA: -0.1 }, act: (s, c) => (hold(c, 'regional', s.tickIndex + 12), (c.soc.cc = Math.min(0.95, c.soc.cc + 0.04))) },
    ],
  },
  // Doc 3 §5 (Kuran): sob censura o descontentamento some da vista até transbordar de uma vez. Sem motim no ano seguinte
  cascade: {
    cooldown: 48,
    options: [
      {
        axes: { lib: 0.08, leg: 0.08 },
        psi: -0.15,
        loy: { IE: 0.15, SIN: 0.1, EA: -0.1 },
        act: (s, c) => (hold(c, 'riot', s.tickIndex + 12), (c.policy.rates.censorship = Math.max(0, c.policy.rates.censorship - 30))),
      },
      {
        loy: { SIN: -0.15, IE: -0.15 },
        act: (s, c) => {
          hold(c, 'riot', s.tickIndex + 12);
          shiftTrust(c, -0.06);
          if (c.pol!.groups.FA.loy >= FA_CRIT) return psiShock(c, 0.08);
          psiShock(c, 0.18);
          shock(c, { FA: -0.12 });
        },
      },
      { debt: 2, bread: true, psi: -0.1, loy: { SIN: 0.12 }, act: (s, c) => hold(c, 'riot', s.tickIndex + 12) },
    ],
  },
  // B3 (1848): a revolução de um grande país acende as praças dos outros. Toda saída garante 12 meses sem motim
  wave1848: {
    cooldown: 120,
    options: [
      {
        ok: (_, c) => c.pol!.groups.FA.loy >= LOYAL,
        axes: { lib: 0.1, leg: 0.1, pol: 0.03 },
        psi: -0.18,
        loy: { FA: 0.05, EA: -0.05, IE: -0.1, SIN: -0.1 },
        act: (s, c) => ((c.econ.serfdom = false), hold(c, 'riot', s.tickIndex + 12)),
      },
      {
        axes: { pol: 0.12, lib: 0.15, leg: 0.2, pers: -0.25 },
        psi: -0.25,
        loy: { EA: -0.2, IR: -0.15, GC: 0.15, IE: 0.2, SIN: 0.15 },
        act: (s, c) => {
          c.privest = clip(c.privest - 0.3);
          c.econ.serfdom = false;
          c.policy.rates.censorship = Math.min(40, c.policy.rates.censorship);
          hold(c, 'riot', s.tickIndex + 12);
        },
      },
      {
        act: (s, c) => {
          const a = c.axes;
          hold(c, 'riot', s.tickIndex + 12);
          if (c.pol!.groups.FA.loy >= LOYAL) {
            c.policy.rates.censorship = Math.min(100, c.policy.rates.censorship + 20);
            psiShock(c, -0.05);
            shiftTrust(c, -0.06);
            return shock(c, { IE: -0.2, SIN: -0.15 });
          }
          // Sem tropa, o regime cai
          a.her = 0;
          a.pol = Math.max(a.pol, 0.52);
          a.lib = clip(a.lib + 0.22);
          a.leg = a.leg < 0.35 ? 0.38 : Math.max(a.leg, 0.6);
          c.pol!.leader.gain = 0;
          a.pers = 0.2;
          c.econ.serfdom = false;
          c.privest = clip(c.privest - 0.5);
          c.policy.rates.censorship = Math.min(30, c.policy.rates.censorship);
          psiShock(c, -0.2);
          swapLeader(s, c, undefined, 'revolution');
          pulseRevolution(s, c);
        },
      },
    ],
  },
  // Doc 2 (presidencialismo de coalizão): a base se desfaz num país polarizado, e algo serve de estopim
  impeachment: {
    cooldown: 60,
    options: [
      { debt: 1.5, axes: { leg: -0.05 }, loy: { GC: 0.1, EA: 0.08, IE: -0.12 }, act: (_, c) => shiftTrust(c, 0, -0.05) },
      { psi: -0.12, act: (s, c) => (shiftTrust(c, affPol(c) > 0.6 ? -0.06 : -0.02), swapLeader(s, c)) },
      {
        ok: (_, c) => c.pol!.groups.FA.loy >= 0.5 && c.pol!.leader.tPers >= 0.4,
        act: (s, c) => {
          const a = c.axes;
          // Instituições fortes ou tropa indecisa: o golpe falha e o presidente cai
          if (c.pol!.groups.FA.loy < LOYAL || c.fiscal.iq >= 0.55) return shiftTrust(c, -0.05), swapLeader(s, c);
          a.leg = 0.1;
          a.lib = clip(a.lib - 0.25);
          a.pol = 0.3;
          a.pers = 0.72;
        },
      },
    ],
  },
  // Doc 2 (erosão democrática): quem foi eleito desmonta as regras um degrau por vez
  autogolpe: {
    cooldown: 18, // com 36, o segundo degrau quase nunca cabia no mesmo mandato
    options: [
      {
        axes: { pers: 0.18 },
        loy: { IE: -0.15, BUR: -0.1 },
        act: (s, c) => {
          const a = c.axes;
          if (tide(s.world.global) < 0) (a.leg = clip(a.leg - 0.25)), (a.pol = clip(a.pol - 0.2)); // no entreguerras a queda é de uma vez
          else if (a.leg > 0.45) a.leg = clip(a.leg - 0.25);
          else if (a.lib > 0.4) (a.lib = clip(a.lib - 0.25)), (c.policy.rates.censorship = Math.min(100, c.policy.rates.censorship + 20));
          else a.pol = clip(a.pol - 0.2);
        },
      },
      {
        ok: (_, c) => c.fiscal.iq >= 0.4 || c.pol!.groups.BUR.loy >= 0.4,
        axes: { pers: -0.15, lib: 0.05 },
        psi: -0.08,
        loy: { IE: 0.1, BUR: 0.1 },
        act: (_, c) => (shiftTrust(c, 0.03), (c.pol!.leader.tPers = Math.max(0, c.pol!.leader.tPers - 0.25))),
      },
      { axes: { pers: -0.1 }, psi: -0.1, act: (s, c) => swapLeader(s, c) },
    ],
  },
  // B3: depois de 4 anos os generais podem negociar a volta aos quartéis. É a única saída regular da Ditadura Militar
  juntaExit: {
    cooldown: 24,
    options: [
      {
        act: (s, c) => {
          const a = c.axes, r = localRng(s, c), free = (pConst(c) >= 0.45 || c.era >= 1) && (tide(s.world.global) >= 0 || r.next() < 0.25);
          a.mil = 0.28;
          a.pol = free ? 0.52 : 0.35;
          a.lib = free ? 0.46 : 0.35;
          a.leg = r.next() < 0.55 ? 0.35 : 0.6;
          c.pol!.leader.gain = 0;
          a.pers = 0.25;
          c.policy.rates.censorship = Math.min(30, c.policy.rates.censorship);
          swapLeader(s, c, r);
        },
      },
      { psi: 0.08, loy: { IE: -0.1, SIN: -0.1, FA: 0.05 }, act: (_, c) => shiftTrust(c, -0.04) },
    ],
  },
  // Doc 9 C3: sem reserva de mão de obra, o capital do plano deixa de render
  planStagnation: {
    cooldown: 48,
    options: [
      {
        loy: { FA: -0.15, BUR: -0.15, IE: 0.1 },
        act: (_, c) => {
          const p = c.econ.plan;
          c.policy.rates.army = Math.max(0, c.policy.rates.army - 2);
          if (p) (p.sigma = Math.min(0.65, p.sigma + 0.1)), (p.low = 0);
        },
      },
      {
        axes: { lib: 0.12 },
        loy: { GC: 0.15, BUR: -0.2, SIN: -0.15 },
        act: (s, c) => {
          leaveWay(s, c);
          c.sfc.norm += 3; // a demanda cai em relação à normal: hiato de uns −6% no primeiro ano
        },
      },
      { psi: 0.1, loy: { BUR: 0.08, FA: 0.05 }, act: (_, c) => c.econ.plan && (c.econ.plan.low = 2) },
      // Doc 8: as duas saídas que não largam o caminho
      { loy: { GC: 0.1, EA: 0.1, BUR: -0.08, SIN: -0.05 }, ok: (_, c) => !!c.econ.way && c.econ.way.phase <= 2 && !c.econ.way.exit, act: (s, c) => (c.econ.plan && (c.econ.plan.low = 0), takeExit(s, c, 'dual')) },
      { loy: { SIN: 0.12, BUR: -0.2 }, ok: (_, c) => !!c.econ.way && c.econ.way.phase <= 2 && !c.econ.way.exit, act: (s, c) => takeExit(s, c, 'self') },
    ],
  },
  // Doc 8: abolir o que ainda se precisa. `from`: a fase de antes do salto
  warCommunism: {
    cooldown: 60,
    options: [
      { psi: 0.18, loy: { FA: 0.05, SIN: -0.12, EA: -0.15 } },
      { psi: 0.05, loy: { BUR: -0.05, IE: 0.04 }, act: (s, c, { from }) => c.econ.way && setPhase(s, c, from as 1 | 2 | 3) },
      { loy: { EA: 0.12, GC: 0.05, BUR: -0.08 }, act: (s, c, { cut }) => { if (!c.econ.way) return; takeExit(s, c, 'dual'); c.econ.plan!.a *= 1 + (0.3 * cut) / 100; } }, // a NEP devolveu um terço em poucos anos
    ],
  },
  // Doc 8: a crise da tesoura de 1923. O campo planta para si
  scissors: {
    cooldown: 48,
    options: [
      { loy: { EA: 0.12, SIN: -0.05 }, act: (_, c) => c.econ.way && ((c.policy.rates.farmQuota = Math.min(30, c.policy.rates.farmQuota)), (c.econ.way.scissors -= 1)) },
      { psi: 0.12, loy: { EA: -0.25, FA: 0.03, IE: -0.08 }, act: (_, c) => (shiftTrust(c, -0.05), c.econ.way && (c.econ.way.scissors -= 0.4), (c.econ.aAgr *= 0.96)) },
      { debt: 2, loy: { SIN: 0.03 }, act: (_, c) => (c.sfc.res *= 0.7) },
    ],
  },
  // Doc 8: energia, pisos ou conselhos já não sustentam a fase
  planRetreat: {
    cooldown: 24,
    options: [
      { psi: 0.03, loy: { IE: -0.05, GC: 0.05 }, act: (s, c) => c.econ.way && c.econ.way.phase > 1 && setPhase(s, c, (c.econ.way.phase - 1) as 1 | 2 | 3) },
      { psi: 0.15, loy: { SIN: -0.1, BUR: 0.05 }, act: (_, c) => c.econ.plan && (c.econ.plan.a *= 0.97) },
      { loy: { EA: 0.08, GC: 0.08, BUR: -0.08 }, act: (s, c) => c.econ.way && takeExit(s, c, 'dual') },
    ],
  },
  // Doc 4 §4: a retaliação custa aos dois, e o parceiro neutro ganha o comércio desviado
  tradeWar: {
    cooldown: 48,
    options: [
      {
        loy: { GC: 0.05, SIN: -0.05 },
        act: (s, c, { other }) => {
          c.policy.rates.customs = Math.min(LEVER.customs.max, c.policy.rates.customs + 4);
          doDip(s, c.id, other, 'sanction', null, 'tariff');
          addHostility(s.world, c.id, other, 0.25);
        },
      },
      {
        loy: { GC: -0.08 },
        act: (s, c, { other }) => {
          c.policy.rates.customs = Math.max(0, c.policy.rates.customs - 4);
          if (sanctionOf(s.world, c.id, other)?.reason === 'tariff') doDip(s, c.id, other, 'liftSanction', null);
          addHostility(s.world, c.id, other, -0.2);
        },
      },
      { debt: 0.5, loy: { GC: -0.05 } },
    ],
  },
  // Doc 4 §5: os refugiados atravessam a fronteira da guerra ou da fome
  refugeeWave: {
    cooldown: 48,
    options: [
      { debt: 0.6, loy: { SIN: -0.08 }, act: (_, c) => shiftTrust(c, 0.02) },
      { debt: 1, psi: 0.06, act: (_, c) => (c.soc.crime = Math.min(0.95, c.soc.crime + 0.03)) },
      { loy: { IE: -0.1, EA: 0.05 } },
    ],
  },
  // Doc 4 (ATOP): 3 em cada 4 aliados honram o chamado; quem não honra perde o pacto e o crédito
  callToArms: {
    cooldown: 0,
    options: [
      { loy: { FA: 0.05 }, act: (s, c, { war }) => void (warOf(s, war)?.called.includes(c.id) && joinWar(s, warOf(s, war)!, c.id)) },
      { loy: { FA: -0.05 }, act: (s, c, { war }) => void (warOf(s, war)?.called.includes(c.id) && refuseCall(s, warOf(s, war)!, c.id)) },
    ],
  },
  // A5 (image128, image134): o cansaço vira motim, ou o campo sem braços deixa de alimentar as cidades
  rearCollapse: {
    cooldown: 18,
    options: [
      { loy: { FA: -0.1 }, act: (s, c) => sueForPeace(s, c, localRng(s, c)) },
      { loy: { SIN: -0.15, FA: -0.05 }, psi: 0.12, act: (_, c) => rest(c, 0.1) },
      { axes: { lib: 0.05, leg: 0.05 }, loy: { SIN: 0.1, EA: -0.1 }, act: (_, c) => rest(c, 0.2) },
    ],
  },
  // A5: o outro lado oferece ou exige a paz. `win`: o jogador é quem ganha com ela
  peaceOffer: {
    cooldown: 6,
    options: [
      {
        act: (s, c, { war, demand, win }) => {
          const x = warOf(s, war);
          if (!x) return;
          const mine = x.attackers.includes(c.id) ? 'attackers' : 'defenders', theirs = mine === 'attackers' ? 'defenders' : 'attackers';
          signPeace(s, x, win ? mine : theirs, DEMANDS[demand], localRng(s, c));
        },
      },
      {},
    ],
  },
  // A5 (image164): dívida acima de 130% do PIB com o crédito no chão
  warDebtSpiral: {
    cooldown: 24,
    options: [
      { loy: { GC: -0.25, BUR: -0.05 }, act: (s, c) => defaultDebt(s, c) },
      { ok: (_, c) => c.mil.finance !== 'tax', loy: { GC: -0.1, EA: -0.05 }, act: (_, c) => setFinance(c, 'tax') },
      { ok: (_, c) => c.mil.finance !== 'fiat', loy: { SIN: -0.1 }, act: (_, c) => setFinance(c, 'fiat') },
    ],
  },
  // B4: a colônia rompe. Na metrópole
  colonialRevolt: {
    cooldown: 0,
    options: [
      { loy: { FA: 0.05 }, act: (s, c, { col }) => void (rebel(s, c, col) && startWar(s, col, c.id, 'independence', localRng(s, c))) },
      { loy: { GC: -0.05, IE: 0.05 }, act: (s, c, { col }) => void (rebel(s, c, col) && grantDominion(s, s.world.countries[col])) },
      { loy: { FA: -0.08, GC: -0.05 }, act: (s, c, { col }) => void (rebel(s, c, col) && emancipate(s, s.world.countries[col], localRng(s, c), true)) },
    ],
  },
  // B4, modelo Haiti: os escravizados já estão livres na prática. Na metrópole
  slaveRevolt: {
    cooldown: 0,
    options: [
      { loy: { EA: 0.05 }, act: (s, c, { col }) => void (rebel(s, c, col) && (abolish(s, s.world.countries[col], 'revolt'), startWar(s, col, c.id, 'independence', localRng(s, c)))) },
      { loy: { EA: -0.15, GC: -0.1, IE: 0.1 }, act: (s, c, { col }) => void (rebel(s, c, col) && (abolish(s, s.world.countries[col], 'revolt'), emancipate(s, s.world.countries[col], localRng(s, c), true))) },
    ],
  },
  // A mesma revolta, na colônia do jogador
  slaveUprising: {
    cooldown: 0,
    options: [
      { act: (s, c) => void (c.col && (abolish(s, c, 'revolt'), startWar(s, c.id, c.metropole, 'independence', localRng(s, c)))) },
      { debt: 1, act: (s, c) => void (abolish(s, c, 'gradual'), c.col && (c.col.agitate = clip(c.col.agitate + 0.2))) },
    ],
  },
  // Gallagher e Robinson: do informal ao formal
  protectorateDemand: {
    cooldown: 0,
    options: [
      { act: (s, c, { other }) => submit(s, c, s.world.countries[other]) },
      { loy: { FA: 0.05, IE: 0.05 }, act: (s, c, { other }) => void (c.pol && s.world.countries[other]?.pol && startWar(s, other, c.id, 'colonial', localRng(s, c))) },
    ],
  },
  // Doc 6, freio rápido: ninguém compra os títulos do hegêmona perdulário
  bondVigilantes: {
    cooldown: 36,
    options: [
      { loy: { GC: 0.06, SIN: -0.06 }, act: (_, c) => ((c.policy.rates.customs = Math.min(c.policy.rates.customs, c.policy.target.customs)), (c.policy.rates.army = Math.max(0, c.policy.rates.army - 0.5))) },
      { ok: (_, c) => c.centralBank, act: (s, c) => ((c.phiCred = clip(c.phiCred - 0.08)), dimFinance(s, c, 0.06)) },
      { act: (_, c) => ((c.fiscal.coupon += 0.012), (c.sfc.stress += 0.12), (c.phiCred = clip(c.phiCred - 0.1))) },
    ],
  },
  // Doc 6, freio lento: a sobre-extensão de Kennedy
  imperialFatigue: {
    cooldown: 60,
    options: [
      { act: (s, c) => retrench(s.world, c) },
      {
        loy: { FA: -0.06 },
        act: (s, c) => {
          const w = s.world, h = w.hegemony, foe = w.countries.filter((o) => o.pol && o !== c).sort((a, b) => (h.triad[b.id]?.[0] ?? 0) - (h.triad[a.id]?.[0] ?? 0))[0];
          h.unequal = [];
          h.overstretch = clip(h.overstretch - 0.25);
          if (foe) addHostility(w, foe.id, c.id, -0.3), addHostility(w, c.id, foe.id, -0.3);
        },
      },
      {
        loy: { FA: 0.08 },
        psi: 0.08,
        act: (s, c) => {
          const h = s.world.hegemony;
          c.policy.rates.army = Math.min(LEVER.army.max, c.policy.rates.army + 0.5);
          h.overstretch = clip(h.overstretch + 0.1);
          h.weaponized = clip(h.weaponized + 0.1);
        },
      },
    ],
  },
  // Doc 5, arquétipo 7
  energyShock: {
    cooldown: 60,
    options: [
      { debt: 3, loy: { IE: 0.04 }, act: (_, c) => (c.econ.thrift = Math.min(0.9, c.econ.thrift + 0.3)) },
      { loy: { SIN: 0.05, GC: -0.06 }, act: (_, c) => ((c.policy.rates.energy = Math.min(LEVER.energy.max, c.policy.rates.energy + 1)), (c.mon.pfx += 0.1), (c.mon.pi -= 0.01)) },
      { loy: { SIN: -0.1, GC: 0.03 }, psi: 0.05, act: (_, c) => ((c.econ.thrift = Math.min(0.9, c.econ.thrift + 0.15)), (c.mon.pi += 0.015)) },
    ],
  },
  // Arquétipo 9: o fornecedor de quem se depende entrou em guerra
  chokepoint: {
    cooldown: 120,
    options: [
      { debt: 2, loy: { GC: 0.04 }, act: (_, c) => ((c.econ.open = clip(c.econ.open - 0.02)), (c.econ.aInd *= 1.01)) },
      { loy: { SIN: -0.06 }, act: (_, c) => ((c.sfc.norm += 1.5), (c.mon.pi += 0.01)) },
      { debt: 1, loy: { FA: 0.06 }, act: (s, c, { other }) => addHostility(s.world, other, c.id, 0.1) },
    ],
  },
  // Arquétipo 14: governo e Congresso param um ao outro
  constitutionalImpasse: {
    cooldown: 96,
    options: [
      { psi: -0.04, act: (s, c) => (c.pol!.nextVote = s.tickIndex + 3) },
      { axes: { leg: 0.05 }, loy: { BUR: -0.05 }, act: (_, c) => (c.policy.rates.transfers = Math.max(0, c.policy.rates.transfers - 1)) },
      { axes: { pers: 0.1, leg: -0.1 }, loy: { IE: -0.12, FA: 0.05 }, psi: 0.06, act: (_, c) => shiftTrust(c, -0.03) },
    ],
  },
  // Arquétipo 15: perdeu, e não aceita. O governante só cai se aceitar o resultado
  contestedElection: {
    cooldown: 60,
    options: [
      { loy: { IE: 0.05 }, act: (s, c) => (shiftTrust(c, 0.02), swapLeader(s, c)) },
      { psi: 0.05, act: (s, c) => (shiftTrust(c, -0.02), (c.pol!.nextVote = s.tickIndex + 4)) },
      { axes: { pers: 0.15, lib: -0.12, pol: -0.1 }, loy: { IE: -0.2, SIN: -0.08 }, psi: 0.12, act: (_, c) => shiftTrust(c, -0.06, -0.02) },
    ],
  },
  // Arquétipo 17
  generalStrike: {
    cooldown: 60,
    options: [
      { loy: { SIN: 0.15, GC: -0.1 }, act: (_, c) => ((c.policy.rates.minWage = Math.min(LEVER.minWage.max, c.policy.rates.minWage + 5)), (c.mon.pi += 0.01)) },
      { debt: 1, loy: { SIN: 0.08, GC: 0.03, BUR: 0.03 }, act: (_, c) => ((c.policy.rates.unions = Math.min(LEVER.unions.max, c.policy.rates.unions + 10)), shiftTrust(c, 0.01)) },
      { loy: { SIN: -0.15, FA: -0.03 }, axes: { lib: -0.04 }, act: (_, c) => psiShock(c, c.pol!.groups.FA.loy >= FA_CRIT ? 0.05 : 0.14) },
    ],
  },
  // Arquétipo 19. `sev` 0–1 é a doença, `ready` o que os hospitais seguram
  pandemic: {
    cooldown: 60,
    options: [
      { psi: 0.04, act: (s, c, { sev, ready }) => (epidemic(s, c, 0.012 * sev * (1 - 0.6 * ready)), shiftTrust(c, -0.03)) },
      { loy: { GC: -0.04 }, act: (s, c, { sev, ready }) => (epidemic(s, c, 0.006 * sev * (1 - 0.6 * ready)), (c.sfc.norm += 1.5 * sev)) },
      { debt: 4, loy: { SIN: 0.04 }, act: (s, c, { sev, ready }) => (epidemic(s, c, 0.003 * sev * (1 - 0.6 * ready)), (c.sfc.norm += 2.5 * sev), (c.mon.pi += 0.02)) },
    ],
  },
  // Arquétipo 20 e a metrópole de consumo do doc 3
  housingCrisis: {
    cooldown: 96,
    options: [
      { loy: { SIN: 0.08, EA: -0.05, GC: -0.04 }, act: (_, c) => (c.soc.housing = clip(c.soc.housing - 0.08)) },
      { debt: 3, loy: { SIN: 0.06 }, act: (_, c) => (c.soc.housing = clip(c.soc.housing - 0.28)) },
      { loy: { EA: -0.05, GC: 0.06, IE: -0.04 }, act: (_, c) => (c.soc.housing = clip(c.soc.housing - 0.16)) },
    ],
  },
  // Arquétipo 25: apostar numa guerra para salvar o governo
  diversionaryWar: {
    cooldown: 96,
    options: [
      { loy: { FA: 0.08 }, psi: -0.1, act: (s, c, { other }) => { const o = s.world.countries[other]; if (o.pol && canWar(s, c, o, 'conquest').ok) startWar(s, c.id, o.id, 'conquest', localRng(s, c)); } },
      { debt: 1, loy: { FA: 0.06, SIN: -0.04 }, psi: -0.03, act: (_, c) => (c.policy.rates.army = Math.min(LEVER.army.max, c.policy.rates.army + 1)) },
      { loy: { FA: -0.06, IE: 0.04 }, act: (_, c) => shiftTrust(c, 0.01) },
    ],
  },
  // Arquétipo 26: enchente, vazamento, usina
  ecoCatastrophe: {
    cooldown: 60,
    options: [
      { loy: { GC: 0.03, IE: -0.08 }, act: (_, c, { cost }) => ((c.econ.kMerc *= 1 - 0.02 * cost), shiftTrust(c, -0.05, -0.02)) },
      { debt: 2, act: (_, c, { cost }) => (c.econ.kMerc *= 1 - 0.015 * cost) },
      { debt: 4, loy: { IE: 0.06 }, act: (s, c, { cost }) => ((c.econ.kMerc *= 1 - 0.01 * cost), shiftTrust(c, 0.02), hold(c, 'ecoCatastrophe', s.tickIndex + 240)) },
    ],
  },
  // Doc 3: inverno demográfico
  demographicWinter: {
    cooldown: 180,
    options: [
      { loy: { SIN: 0.06, IE: 0.04 }, act: (_, c) => ((c.policy.rates.transfers = Math.min(LEVER.transfers.max, c.policy.rates.transfers + 1)), (c.soc.kTfr *= 1.08), (c.soc.lowTfr = 0)) },
      { loy: { GC: 0.05 }, act: (s, c) => ((c.soc.nativism = clip(c.soc.nativism + 0.12)), settle(s, c, 0.015)) },
      { loy: { GC: 0.06, SIN: -0.06 }, act: (_, c) => (c.econ.aInd *= 1.02) },
    ],
  },
  // Doc 3: quem vota se aposenta, e quem paga não vota
  pensionLock: {
    cooldown: 120,
    options: [
      { loy: { SIN: -0.14 }, psi: 0.05, act: (_, c) => (c.policy.rates.transfers = Math.max(0, c.policy.rates.transfers - 2)) },
      { loy: { GC: -0.06, IE: -0.04 }, act: (_, c) => (c.policy.rates.payroll = Math.min(LEVER.payroll.max, c.policy.rates.payroll + 4)) },
      { debt: 4, loy: { SIN: 0.03 } },
    ],
  },
  // C1: os dois líderes à beira do abismo. `luck` (0–1) é sorteado na abertura, para a escolha do jogador não usar o rng do mundo
  brink: {
    cooldown: 0,
    options: [
      { loy: { FA: -0.1 }, psi: 0.04, act: (s) => ease(s, 0.3) },
      {
        loy: { FA: 0.06 },
        act: (s, c, { other, luck }) => {
          const foe = s.world.countries[other];
          if (luck < 0.7) return void (ease(s, 0.2), psiShock(c, -0.06), foe.pol && shock(foe, { FA: -0.08 }));
          if (luck < 0.995) return void (ease(s, -0.1), psiShock(c, 0.1), foe.pol && psiShock(foe, 0.1)); // ninguém cede
          if (foe.pol && !inWar(c) && !inWar(foe)) startWar(s, c.id, foe.id, 'conquest', localRng(s, c));
        },
      },
      {
        loy: { FA: -0.15, IE: 0.08, SIN: 0.04 },
        act: (s, c, { other }) => {
          ease(s, 0.4);
          for (const x of [c, s.world.countries[other]]) x.mil.nukes = Math.round(x.mil.nukes * 0.7);
          addHostility(s.world, other, c.id, -0.2), addHostility(s.world, c.id, other, -0.2);
        },
      },
    ],
  },
  // Convites que só o jogador recebe
  blocInvite: {
    cooldown: 60,
    options: [
      { act: (s, c, { side }) => align(s, c, side) },
      { loy: { IE: 0.04 }, act: (s, c) => align(s, c, 2) },
      { act: () => {} },
    ],
  },
  pactOffer: {
    cooldown: 36,
    options: [
      { act: (s, c, { other, fta }) => { const o = s.world.countries[other], kind = fta ? 'fta' : 'ally'; if (canDip(s, o, c, kind).ok) signPact(s, o, c, kind); } },
      { act: (s, c, { other }) => addHostility(s.world, other, c.id, 0.04) },
    ],
  },
  // Doc 9 D1: acima de 35% do PIB do mundo e em conquista, os outros se juntam
  coalitionWarning: {
    cooldown: 60,
    options: [
      { loy: { FA: -0.08 }, act: (s, c) => backDown(s, c, localRng(s, c)) },
      { loy: { FA: 0.05 }, act: (s, c) => formLeague(s, c, localRng(s, c)) },
    ],
  },
  // Cards informativos do país do jogador: só "Continuar"
  successor: { cooldown: 0, options: [{}] },
  revolution: { cooldown: 0, options: [{}] },
  bonaparte: { cooldown: 0, options: [{}] },
  militaryCoup: { cooldown: 0, options: [{}] },
};
