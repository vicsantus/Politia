import { MODERN_SPENDS, MODERN_TAXES, noModern, REGIME_DECREES } from '../src/engine/content/levers.ts';
import { SERIES } from '../src/engine/explain.ts';
import { COALITION } from '../src/engine/systems/groups.ts';

/** Tira de um save os campos da v6 (decolagem industrial), para testar as migrações. Devolve o próprio objeto. */
export function stripIndustry(s: any) {
  delete s.world.global.mach;
  for (const c of s.world.countries) {
    delete c.era;
    delete c.fiscal.spending.canals;
    for (const r of [c.policy.rates, c.policy.target]) if (r) delete r.canals;
    for (const k of ['theta', 'aInd', 'yInd', 'canals', 'ga', 'ga0', 'patents', 'infant', 'hist']) delete c.econ[k];
  }
  return s;
}

/** Trégua sem fim entre todos, e colônias sem revolta: ninguém declara guerra, nenhum Estado morre e nenhuma colônia muda de dono. Para simular a partida que um save antigo teria tido. */
export function keepPeace<T extends { world: any }>(s: T): T {
  s.world.global.normDecolonization = 0.5; // nem guerra colonial nem protetorado
  for (const c of s.world.countries) if (c.col) Object.assign(c.col, { dominion: true, cooldown: { slaveRevolt: 1e9 } });
  const n = s.world.countries.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (s.world.countries[a].pol && s.world.countries[b].pol) s.world.war.truces.push({ a, b, until: 1e9 });
  return s;
}

/** Tira de um save os campos da v20 (conformidade dos grupos). */
export function stripConformity(s: any) {
  for (const c of s.world.countries) for (const g of Object.values(c.pol?.groups ?? {}) as any[]) delete g.calm, delete g.sore;
  return s;
}

/** Tira de um save os campos da v19 (transição socialista, COMECON e lições), e os da v20. */
export function stripWays(s: any) {
  stripConformity(s);
  delete s.world.comecon;
  delete s.legacy?.comSince;
  for (const c of s.world.countries) {
    delete c.econ?.way;
    delete c.lessons;
    if (c.fiscal) delete c.fiscal.spending.planNet;
    for (const r of [c.policy?.rates, c.policy?.target]) if (r) for (const k of ['farmQuota', 'planNet']) delete r[k];
  }
  return s;
}

/** Tira de um save os campos da v18 (petróleo, eleições, sociedade moderna e legado), e os da v19. */
export function stripModern(s: any) {
  stripWays(s);
  delete s.legacy;
  delete s.world.global?.oil;
  for (const p of s.world.provinces ?? []) delete p.oil;
  for (const c of s.world.countries) {
    if (c.econ) for (const k of ['rent', 'fund', 'saving', 'thrift']) delete c.econ[k];
    if (c.fiscal) delete c.fiscal.oilRev;
    if (c.soc) for (const k of ['housing', 'nativism', 'net', 'lowTfr', 'urb0']) delete c.soc[k];
    if (c.pol) for (const k of ['rule', 'nextVote', 'popYears', 'recent']) delete c.pol[k];
  }
  return s;
}

/** Tira de um save os campos da v17 (blocos, armas nucleares e FMI), e os da v18. */
export function stripBlocs(s: any) {
  stripModern(s);
  delete s.world.bloc;
  for (const c of s.world.countries) {
    if (c.mil) for (const k of ['nukes', 'nukeProg']) delete c.mil[k];
    if (c.mon) for (const k of ['fund', 'program']) delete c.mon[k];
    if (c.fiscal) delete c.fiscal.spending.nukes;
    for (const k of ['brink', 'blocInvite', 'pactOffer']) delete c.pol?.cooldown[k];
  }
  return s;
}

/** Tira de um save os campos da v16 (moeda e Estado modernos), e os da v17. */
export function stripMoney(s: any) {
  stripBlocs(s);
  for (const k of ['bretton', 'anchor', 'indus']) delete s.world.global?.[k];
  for (const c of s.world.countries) {
    delete c.mon;
    for (const r of [c.policy?.rates, c.policy?.target]) if (r) for (const k of Object.keys(noModern())) delete r[k];
    if (c.fiscal) for (const k of MODERN_SPENDS) delete c.fiscal.spending[k];
    for (const r of [c.fiscal?.revenue, ...(c.fiscal?.ratesHist ?? [])]) if (r) for (const k of MODERN_TAXES) delete r[k];
    for (const k of ['hyperinflation', 'stagflation', 'balanceSheet', 'middleIncome', 'informalSpiral']) delete c.pol?.cooldown[k];
  }
  if (s.history) s.history = s.history.map((row: number[]) => row.slice(0, 1 + SERIES.indexOf('inflation')));
  return s;
}

/** Tira de um save os campos da v15 (Eras 3 a 6), e os da v16. */
export function stripEras(s: any) {
  stripMoney(s);
  for (const k of ['front', 'ideas', 'conference']) delete s.world.global?.[k];
  for (const c of s.world.countries) {
    for (const k of ['inst', 'energy', 'adapt', 'adaptYear']) delete c.econ?.[k];
    delete c.soc?.fem;
  }
  return s;
}

/** Tira de um save os campos da v14 (colônias, abolição e hegemonia), e os da v15. */
export function stripColonies(s: any) {
  stripEras(s);
  delete s.world.hegemony;
  delete s.world.global?.abolitionPressure;
  for (const c of s.world.countries) {
    delete c.col;
    delete c.freeing;
    delete c.fiscal.colonialRev;
    delete c.fiscal.spending.empire;
    if (c.policy) c.policy.pending = c.policy.pending.filter((p: any) => !p.id.startsWith('abolition'));
    for (const k of ['bondVigilantes', 'imperialFatigue', 'coalitionWarning']) delete c.pol?.cooldown[k];
  }
  return s;
}

/** Tira de um save os campos da v13 (guerra e Estados que morrem), e os da v14. Só faz sentido com todos os países vivos. */
export function stripWar(s: any) {
  stripColonies(s);
  delete s.world.war;
  delete s.handover;
  for (const c of s.world.countries) {
    delete c.alive;
    delete c.mil;
    delete c.fiscal.spending.campaign;
    delete c.fiscal.spending.reparations;
    delete c.soc?.civilWarSince;
    if (c.policy) c.policy.pending = c.policy.pending.filter((p: any) => !['conscription', 'endConscription'].includes(p.id));
    for (const k of ['callToArms', 'rearCollapse', 'peaceOffer', 'warDebtSpiral']) delete c.pol?.cooldown[k];
  }
  return s;
}

/** Tira de um save os campos da v12 (diplomacia, portos, propaganda, migração e o crédito das colônias). Aceita um mundo só com países. Também tira os da v13. */
export function stripDiplomacy(s: any) {
  stripWar(s);
  delete s.world.dip;
  delete s.world.global?.borderVersion;
  const born = ['closePorts', 'openPorts'];
  for (const c of s.world.countries) {
    delete c.econ.closedPorts;
    delete c.fiscal.spending.propaganda;
    for (const r of [c.policy?.rates, c.policy?.target]) if (r) delete r.propaganda;
    if (c.policy) c.policy.pending = c.policy.pending.filter((p: any) => !born.includes(p.id));
    for (const k of ['migRate', 'brainDrain']) delete c.soc?.[k];
    for (const k of ['tradeWar', 'refugeeWave']) delete c.pol?.cooldown[k];
    if (!c.sfc) continue;
    delete c.sfc.remit;
    delete c.sfc.access;
    if (!c.pol) c.sfc = { gap: 0, norm: 0, credit: 0, trend: 0, stress: 0, cash: 0, res: 0, prev: [0, 0], ext: 0, nx: 0, ca: 0, u: 0, lolr: false };
  }
  return s;
}

/** Tira de um save os campos da v11 (ideologias, habilidades e planificação), e os da v12. */
export function stripIdeologies(s: any) {
  stripDiplomacy(s);
  for (const { pol, econ, fiscal, policy } of s.world.countries) {
    delete econ.plan;
    delete fiscal.spending.plan;
    policy.pending = policy.pending.filter((p: any) => !['centralPlanning', 'marketReform'].includes(p.id));
    if (!pol) continue;
    delete pol.ideo;
    delete pol.leader.ideology;
    delete pol.cooldown.planStagnation;
  }
  return s;
}

/** Tira de um save os campos da v10 (traços do líder, golpes, junta e sufrágio), e os da v11. Os rótulos novos voltam a um que os saves antigos tinham. */
export function stripRegimes(s: any) {
  stripIdeologies(s);
  for (const { pol, policy, ...c } of s.world.countries) {
    if (!pol) continue;
    for (const k of ['tMil', 'tWest', 'tChar', 'tPers', 'tDyn', 'gain']) delete pol.leader[k];
    for (const k of ['lastCoup', 'reformWindowUntil', 'juntaSince', 'suffrageUntil', 'groomed']) delete pol[k];
    for (const k of ['wave1848', 'impeachment', 'autogolpe', 'juntaExit']) delete pol.cooldown[k];
    policy.pending = policy.pending.filter((p: any) => !REGIME_DECREES.includes(p.id));
    if (!(c.regime in COALITION)) Object.assign(s.world.countries[c.id], { regime: 'República Oligárquica' }), (pol.coalition = [...COALITION['República Oligárquica']]);
  }
  return s;
}

/** Tira de um save os campos da v9 (integridade, cultura, servidão e censura), e os da v10 e v11. */
export function stripInstitutions(s: any) {
  stripRegimes(s);
  for (const c of s.world.countries) {
    for (const k of ['iq', 'iq0', 'taxFarming', 'civilService', 'bigBangUntil']) delete c.fiscal[k];
    delete c.fiscal.spending.war;
    delete c.econ.serfdom;
    if (c.soc) for (const k of ['sec', 'evi', 'ancSec', 'ancEvi', 'trustGen', 'trust0', 'crime', 'crime0', 'cc', 'civilWarUntil']) delete c.soc[k];
    for (const r of [c.policy.rates, c.policy.target]) if (r) delete r.censorship;
    c.policy.pending = c.policy.pending.filter((p: any) => !['abolishTaxFarming', 'civilService', 'bigBangReform', 'abolishSerfdom', 'revokeAutonomy'].includes(p.id));
    for (const k of ['corruptionScandal', 'ethnicCivilWar', 'cascade']) delete c.pol?.cooldown[k];
  }
  s.history = (s.history ?? []).map((row: number[]) => row.slice(0, 16));
  return s;
}

/** Tira de um save os campos da v8 (crédito, IR e Padrão-Ouro), e os da v9. */
export function stripSfc(s: any) {
  stripInstitutions(s);
  for (const c of s.world.countries) {
    delete c.sfc;
    delete c.soc?.g0;
    for (const r of [c.policy.rates, c.policy.target, c.fiscal.revenue, ...(c.fiscal.ratesHist ?? [])]) if (r) delete r.income;
    c.policy.pending = c.policy.pending.filter((p: any) => !['lolr', 'adoptGold', 'leaveGold'].includes(p.id));
    if (c.currency === 'GOLD') c.currency = 'MET';
    for (const k of ['bankingCrisis', 'suddenStop', 'youthRevolt']) delete c.pol?.cooldown[k];
  }
  s.history = (s.history ?? []).map((row: number[]) => row.slice(0, 12));
  return s;
}

/** Tira de um save os campos da v7 (sociedade), e os da v8 e v9, e devolve a população das províncias à repartição antiga, pela terra arável. */
export function stripSociety(s: any) {
  stripSfc(s);
  const { countries, provinces } = s.world;
  for (const c of countries) {
    delete c.soc;
    delete c.fiscal.spending.schools;
    delete c.econ.enclosure;
    delete c.econ.enclosing;
    for (const r of [c.policy.rates, c.policy.target]) if (r) delete r.schools;
    if (c.pol) {
      delete c.pol.groups.GER;
      delete c.pol.cooldown.regional;
      c.pol.coalition = c.pol.coalition.filter((g: string) => g !== 'GER');
    }
    const mine = provinces.filter((p: any) => p.owner === c.id), w = mine.map((p: any) => p.arable + 0.2);
    const sum = w.reduce((a: number, b: number) => a + b, 0);
    mine.forEach((p: any, k: number) => (p.pop = (c.pop * w[k]) / sum));
  }
  for (const p of provinces) delete p.people, delete p.urb;
  s.history = (s.history ?? []).map((row: number[]) => row.slice(0, 8));
  return s;
}
