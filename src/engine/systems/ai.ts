// IA mínima dos países (docs/specs/ia-minima.md). Mesmas alavancas, decretos e travas do jogador.
import { CRISES } from '../content/crises.ts';
import { FISCAL_START, LEVER } from '../content/levers.ts';
import { signals } from '../economy/adapter.ts';
import { coalAccess, takeoff } from '../economy/industry.ts';
import type { Rng } from '../rng.ts';
import { available, coloniesOf, isDemocracy, rateCap, SABOTAGE, slavesOf } from '../unlock.ts';
import type { Country, CrisisId, GameState, GroupId, IdeologyId, LeverId, Tax, War } from '../types.ts';
import { canColonize, canProtect, demandProtectorate, grantDominion, pSubmit, TRIBUTE_STEP } from './colonies.ts';
import { optionLoy, optionOk } from './crises.ts';
import { accepts, addHostility, canDip, cinc, commonThreat, doDip, hostilityOf, ideoDistance, isRival, pactCount, pactOf, rivalCount, RUPTURE, sanctionOf, tariffSurge, threat } from './diplomacy.ts';
import { FA_CRIT, strongest } from './groups.ts';
import { canUnequal, imposeUnequal } from './hegemony.ts';
import { banIdeology } from './ideology.ts';
import { topology } from './geo.ts';
import { isPopulist } from './leaders.ts';
import { decree, setLever } from './policy.ts';
import { eviMean, pConst } from './regime.ts';
import { ruling } from './skills.ts';
import { inAnyWar, inTrap, inWar, peaceBudget, rationed, revenueOf } from './state.ts';
import { colonizeFrontier } from './territory.ts';
import { gravity, type Gravity } from './trade.ts';
import { canWar, odds, setFinance, startWar } from './war.ts';

/** Chance anual, por era, de fundar o banco central quando ele está liberado (design; calibra o BC% do D1). */
const P_BANK = [0.007, 0.02, 0.02];
/** Depois que as máquinas baratas se espalham (`mach`), o banco central vira moda (regra 14; design, calibra 1900 e 1913). */
const MODERN_WORLD = 0.15, P_CONSOLIDATE = 0.14, P_BANK_MODERN = 0.04;
/** Chance anual de criar o emprestador de última instância e de adotar o ouro quando liberados (design). */
const P_LOLR = 0.3, P_GOLD = 0.15;
/** Chance anual de ampliar o voto com pressão máxima (design; calibra a faixa de democracias do D1 em 1850 e 1870). */
const P_VOTE = 0.22;
/** Pressão cambial acima da qual a IA larga o ouro em vez de defendê-lo (design); a parada súbita abre em 20. */
const P_LEAVE = 22;
/** Grupo pressionado → alavanca aliviada (regra 5). */
const RELIEF: Partial<Record<GroupId, [LeverId, number]>> = { FA: ['army', 1], IR: ['tithe', -1], EA: ['land', -1], SIN: ['excise', -1] };

// Famílias por comportamento da IA (design, regra 13)
/** Reformam o Estado: cadastro, arrendamento, servidão e privilégio. */
const MODERN: IdeologyId[] = ['liberalism', 'nationalism', 'socialism', 'socialDemocracy', 'christianDemocracy', 'leninism', 'developmentalism'];
/** Abrem a imprensa e negociam. */
const OPEN: IdeologyId[] = ['liberalism', 'socialDemocracy', 'christianDemocracy', 'ecologism', 'anarchism'];
/** Não dividem o poder: nem constituição, nem voto. */
const CLOSED: IdeologyId[] = ['leninism', 'fascism'];
const HAWKS: IdeologyId[] = ['nationalism', 'fascism', 'leninism'];
/** Tentados a governar sem o Congresso (gatilho e escolha do autogolpe). */
export const STRONGMAN: IdeologyId[] = ['populism', 'fascism', 'leninism'];
/** Chance anual de abolir o arrendamento fiscal: governo reformista ou com a capacidade no limite, país com indústria ou Parlamento, e os demais (design). */
const P_FARMING = [0.3, 0.18, 0.08];
/** Chance de a IA negociar a guerra civil sem motivo especial, e de abrir a imprensa na cascata com a pressão liberal alta (design). */
const P_PEACE = 0.18, P_THAW = 0.6;

/** Teto do gasto com escolas (% do PIB) por era (design; com mais, a alfabetização de 1870 passa da faixa do D1). */
const SCHOOLS = [0.1, 0.2, 0.6];

/** Chance anual de um país calmo e folgado procurar uma guerra, vantagem mínima e guerras no mundo que o fazem esperar (regra 18; design, calibra 10 a 40 por século). */
const P_WAR = 0.06, EDGE = 1.25, MAX_WARS = 4;

/** Regra 17, a corrida armamentista (Collier e Hoeffler, doc 4 §3): p.p. do PIB que o exército dos vizinhos perigosos e uma derrota somam ao alvo. */
export function armsRace(s: GameState, c: Country, power = cinc(s.world)): number {
  const w = s.world, foes = [...topology(s.seed, w).adj[c.id]].map((id) => w.countries[id]).filter((o) => o.pol && (isRival(w, c.id, o.id) || threat(s, o, c, power) >= 0.55));
  const excess = Math.max(0, ...foes.map((o) => o.policy.rates.army - o.policy.target.army));
  return 0.65 * excess + (c.mil.defeatUntil >= 0 ? 1 : 0);
}

/** Quem faz da guerra um negócio: quer tudo o que a vitória permite. Os outros se contentam com a fronteira. */
export const ambitious = (c: Country) => HAWKS.includes(ruling(c)) || (c.pol?.leader.tMil ?? 0) > 0.6;

/** Regra 17 em guerra, na declaração e a cada trimestre: como pagar, e a conscrição de quem está perdendo. */
export function warCabinet(s: GameState, c: Country) {
  if (!c.pol) return; // a colônia em revolta só tem títulos
  // O juro sobre a receita aperta muito antes de a dívida chegar a 90% do PIB: um Estado agrário arrecada 8%.
  // Receita de paz: com o imposto de guerra na conta, ele mesmo aliviaria o aperto, e o governo trocaria de financiamento todo mês
  const broke = rationed(s, c) || c.debtPct > 130, heavy = c.debtPct >= 90 || c.fiscal.spending.debt >= 0.1 * peaceBudget(c).T;
  // O imposto custa a lealdade dos comerciantes: quem já o cobra só desiste bem abaixo do limite de entrada
  setFinance(c, broke ? 'fiat' : heavy && c.pol.groups.GC.loy >= (c.mil.finance === 'tax' ? 0.3 : 0.4) ? 'tax' : 'bonds');
  if (c.mil.ws !== null && c.mil.ws < 0) decree(s, c, 'conscription');
}

/** Um aliado honra o chamado em cerca de 3 de cada 4 vezes (ATOP, doc 4): mais entre democracias ou contra um inimigo comum, menos exausto ou endividado. */
export function honorsAlliance(s: GameState, c: Country, war: War, r: Rng): boolean {
  const w = s.world, friend = w.countries[war.defenders[0]], foe = w.countries[war.attackers[0]];
  const kin = isDemocracy(c) && isDemocracy(friend), scared = isRival(w, c.id, foe.id) || threat(s, foe, c) >= 0.55, spent = inAnyWar(c) || c.mil.ww > 0.35 || signals(c).fiscalStress > 30;
  return r.next() < Math.min(0.95, Math.max(0.15, 0.72 + 0.12 * +kin + 0.1 * +scared - 0.25 * +spent));
}

/** Regras 1–6 e 8–18, em janeiro, depois da economia. As 19 a 21 estão em empireYear. */
export function aiYear(s: GameState, c: Country, r: Rng, flows = gravity(s), power = cinc(s.world)) {
  const rates = c.policy.rates, T = c.policy.target, g = c.pol!.groups;
  const m = signals(c);
  // O orçamento de paz: cobrir a guerra com imposto comum dava recessão e quebra de bancos (state.ts)
  const { T: income, G: outlay } = peaceBudget(c), svc = m.fiscalStress / 100, deficit = outlay - income;
  // Sem crédito não há soldo extra: o exército só desce enquanto o crédito estiver racionado (state.ts)
  const move = (k: LeverId, dir: number) => !(k === 'army' && dir > 0 && rationed(s, c)) && setLever(s, c, k, rates[k] + dir * LEVER[k].step);
  /** Receita a mais com +1 p.p.: desconta vazamento, base e contrabando. */
  const gain = (k: Tax) => revenueOf(s, { ...c, policy: { ...c.policy, rates: { ...rates, [k]: rates[k] + 1 } } }, k) - revenueOf(s, c, k);
  // 3. Correção fiscal: o tributo que mais rende ainda abaixo do teto; senão, corta o exército
  if (svc > 0.35 || deficit > 2) {
    const room = (['land', 'customs', 'excise', 'income'] as Tax[]).filter((k) => available(s, c, k).ok && rates[k] + 1 <= rateCap(c, k, LEVER[k].max));
    if (room.length) move(room.reduce((a, b) => (gain(b) > gain(a) ? b : a)), 1);
    else if (g.FA.loy >= FA_CRIT && rates.army > FISCAL_START[c.archetype].army[0]) move('army', -1);
  } else {
    // 1–2. Rumo ao alvo, 1 passo por ano; só desce com folga fiscal. O alvo da alfândega desconta o IR que a substituiu (regra 10)
    // 17. A corrida armamentista só com folga: com o Tesouro no aperto, ela dobrava as crises fiscais da Coroa
    const race = svc < 0.15 && deficit < -1 ? Math.min(LEVER.army.max - T.army, Math.round(2 * armsRace(s, c, power)) / 2) : 0;
    for (const k of ['land', 'tithe', 'customs', 'excise', 'army'] as LeverId[]) {
      const goal = k === 'customs' ? Math.min(T.customs, Math.max(10, T.customs - rates.income)) : k === 'army' ? T.army + race : T[k];
      if (rates[k] < goal || (rates[k] > goal && svc < 0.25 && deficit < 0)) move(k, Math.sign(goal - rates[k]));
    }
    // Superávit folgado vira exército (design: assim o Tesouro não acumula sem fim)
    if (svc < 0.1 && deficit < -1 && rates.army < FISCAL_START[c.archetype].army[1]) move('army', 1);
  }
  // 4. Subsistência
  const harvest = 0.6 + (0.6 * m.harvest) / 100;
  if (!c.policy.subsidy && c.wageRatio < 1 && harvest < 0.9) c.policy.subsidy = true;
  else if (c.policy.subsidy && c.wageRatio >= 1.1) c.policy.subsidy = false;
  // 5. Pressão dos grupos: FA primeiro abaixo de 0,45; depois o mais insatisfeito abaixo do limiar de radicalização
  const pressed = g.FA.loy < FA_CRIT ? 'FA' : (Object.keys(RELIEF) as GroupId[]).filter((k) => g[k].loy < SABOTAGE).sort((a, b) => g[a].loy - g[b].loy)[0];
  if (pressed) move(...RELIEF[pressed]!);
  // 6. Decretos e cadastro. 14. Bancos centrais modernos
  const { mach } = s.world.global, late = mach > MODERN_WORLD;
  if (available(s, c, 'consolidateDebt').ok && (svc > 0.3 || (late && r.next() < P_CONSOLIDATE))) decree(s, c, 'consolidateDebt');
  if (available(s, c, 'centralBank').ok && r.next() < P_BANK[c.era] + (late ? P_BANK_MODERN * Math.min(1.5, Math.sqrt(mach)) : 0)) decree(s, c, 'centralBank');
  // Cadastro: com folga, ou quando a terra bate no teto de 5% sem cadastro (A1: a reforma que destrava a terra)
  const landCapped = rates.land >= rateCap(c, 'land', LEVER.land.max);
  // Quem ainda arrenda os impostos precisa do cadastro para cobrá-los direto
  const farmed = c.fiscal.taxFarming && svc < 0.35 && deficit < 1;
  if (c.kcad < 0.4 && (deficit < 0 || landCapped || farmed) && rates.cadastre < (landCapped ? 0.6 : farmed ? 0.4 : 0.3)) move('cadastre', 1);
  else if ((c.kcad >= 0.4 || (deficit > 2 && !landCapped)) && rates.cadastre > 0) move('cadastre', -1);
  // 8. Indústria: só aposta quem já tem metade do retorno exigido. Os canais são o primeiro gasto a cair no aperto
  const t = takeoff(s, c), near = t.irr > 0.5 * t.hurdle, full = coalAccess(c) >= 1 || c.econ.canals >= 0.95;
  if (rates.canals > 0 && (svc > 0.35 || deficit > 2 || rationed(s, c) || full)) move('canals', -1);
  else if (near && !full && rates.canals < 2 && svc < 0.3 && deficit <= 0 && !rationed(s, c)) move('canals', 1);
  if (near) decree(s, c, 'patents');
  if (c.gguild > 0.6 && t.irr < t.hurdle) {
    const free = takeoff(s, { ...c, gguild: c.gguild - 0.5 });
    if (free.irr > free.hurdle) decree(s, c, 'abolishGuilds');
  }
  decree(s, c, 'infantIndustry');
  // 9. Sociedade: escolas com folga de verdade, e as primeiras a cair depois dos canais. Cercamentos para quem pode se industrializar
  if (rates.schools > 0 && rates.canals === 0 && (svc > 0.35 || deficit > 2 || rationed(s, c))) move('schools', -1);
  else if (rates.schools < SCHOOLS[c.era] && svc < 0.2 && deficit <= -0.5 && !rationed(s, c)) move('schools', 1);
  if (near && c.econ.enclosure < 1 && c.econ.enclosing === 'free') decree(s, c, 'promoteEnclosures');
  // 10. Moeda e IR: troca alfândega por IR, como Peel em 1842, se o grande capital aguenta. Sair do ouro, só na parada súbita
  if (available(s, c, 'income').ok && rates.income < 5 && rates.customs > 10 && g.GC.loy > 0.45) move('income', 1), move('customs', -1);
  if (available(s, c, 'lolr').ok && r.next() < P_LOLR) decree(s, c, 'lolr');
  if (available(s, c, 'adoptGold').ok && r.next() < P_GOLD) decree(s, c, 'adoptGold');
  // 11. Instituições (4a): reforma com o Tesouro folgado, abertura com o país calmo, e censura quando Ψ sobe num regime fechado.
  // Nunca revoga a autonomia. O arrendamento sai aos poucos, e só quando o cadastro sustenta o imposto da terra
  const now = ruling(c), modern = MODERN.includes(now), settled = c.era >= 1 || c.axes.leg >= 0.45;
  // Com arrendatários a capacidade estatal definha, e abaixo de 0,25 não há mais quem cobre no lugar deles: perto disso, age logo
  const closing = c.cest < 0.33;
  if (available(s, c, 'abolishTaxFarming').ok && svc < 0.4 && (c.kcad > 0.4 || rates.land <= 5 || closing) && r.next() < P_FARMING[modern || closing ? 0 : settled ? 1 : 2])
    decree(s, c, 'abolishTaxFarming', modern || closing || c.era >= 1 || (c.kcad > 0.4 && svc < 0.32));
  if (available(s, c, 'civilService').ok && svc < 0.3 && settled && r.next() < (modern ? 0.08 : 0.05)) decree(s, c, 'civilService');
  if (available(s, c, 'abolishSerfdom').ok && g.EA.loy >= SABOTAGE && (near || c.era >= 1 || c.axes.lib >= 0.35 || r.next() < (modern ? 0.12 : 0.015))) decree(s, c, 'abolishSerfdom', modern);
  if (inTrap(c) && available(s, c, 'bigBangReform').ok && r.next() < 0.03) decree(s, c, 'bigBangReform');
  // 12. Regime (4b): constituição de cima quando a pressão e o governante ajudam, voto aos poucos, e a sucessão e a purga de quem é autocrata
  const p = c.pol!, L = p.leader, a = c.axes, psi = p.psi.v, reform = p.reformWindowUntil >= 0;
  const share = CLOSED.includes(now) ? 0 : OPEN.includes(now) ? 1.5 : now === 'conservatism' && a.pers > 0.6 ? 0.8 : 1; // vontade de dividir o poder
  if (available(s, c, 'grantConstitution').ok && a.leg < 0.5 && pConst(c) >= 0.5 && (L.tEdu > 0.3 || L.tWest > 0.5 || svc >= 0.45 || reform) && r.next() < share * (0.032 + (reform ? 0.06 : 0) + (L.tWest > 0.5 ? 0.03 : 0)))
    decree(s, c, 'grantConstitution', true);
  if (available(s, c, 'expandSuffrage').ok && a.leg >= 0.5 && a.pol < 0.8 && g.EA.loy >= 0.3) {
    const press = 0.3 * Math.min(1, (g.GC.w + g.SIN.w) / 0.45) + 0.3 * c.demo.literacy + 0.25 * eviMean(c) + 0.15 * L.tWest;
    if (r.next() < share * P_VOTE * press * Math.max(0.04, 1 - a.olig) * Math.max(0.35, 1 - g.EA.w) * [1, 1.4, 1.8][c.era] * (reform ? 1.5 : 1)) decree(s, c, 'expandSuffrage', true);
  }
  if (available(s, c, 'formalizeSuccession').ok && g.EA.loy >= 0.45 && r.next() < 0.012) decree(s, c, 'formalizeSuccession');
  if (available(s, c, 'groomSuccessor').ok && L.age >= 50 && L.heir < 2 && r.next() < 0.04) decree(s, c, 'groomSuccessor');
  if (!isDemocracy(c) && a.pers >= 0.5 && a.pers < 0.85 && L.tPers > 0.65 && psi > 0.5 && r.next() < 0.03) decree(s, c, 'purgeCircle');
  // 13. Ideologia: privilégio, guildas, planificação, imprensa e proscrição
  if (modern && available(s, c, 'taxPrivileged').ok && (g.EA.loy >= 0.45 || svc > 0.35) && r.next() < 0.15) decree(s, c, 'taxPrivileged', svc > 0.35);
  if ((now === 'liberalism' || now === 'neoliberalism') && c.gguild > 0.3 && g.SIN.loy >= 0.4 && r.next() < 0.1) decree(s, c, 'abolishGuilds');
  decree(s, c, now === 'leninism' ? 'centralPlanning' : 'marketReform');
  const open = OPEN.includes(now), { share: strength, banned } = p.ideo;
  if (open) for (const m of banned) if (!CLOSED.includes(m)) banIdeology(s, c, m);
  if (!isDemocracy(c) && a.pol < 0.3 && rates.censorship >= 50 && !open) {
    const rivals: IdeologyId[] = CLOSED.includes(now) ? ['liberalism', 'socialDemocracy'] : ['socialism', 'anarchism', 'leninism'];
    const foe = rivals.find((m) => m !== now && strength[m] >= 0.08 && !banned.includes(m));
    if (foe && r.next() < 0.25) banIdeology(s, c, foe);
  }
  if (open && rates.censorship > 20) move('censorship', -1);
  else if (psi > 0.55 && c.axes.lib < 0.3) move('censorship', 1);
  else if ((c.axes.lib >= 0.5 && rates.censorship > 20) || (psi < 0.45 && rates.censorship > T.censorship)) move('censorship', -1);
  // 15. Portos e propaganda. Fechar custa 85% da alfândega: só a autocracia rural, com o Tesouro em ordem e um industrial à vista
  const quiet = c.econ.theta < 0.05 && c.econ.open <= 0.14 && svc < 0.25 && deficit <= 0;
  if (c.econ.closedPorts) {
    if (a.lib >= 0.35 || c.era >= 1 || svc > 0.45) decree(s, c, 'openPorts');
  } else if (quiet && a.lib < 0.18 && a.leg < 0.25 && s.world.countries.some((o) => o.alive && o.econ.theta >= 0.15) && r.next() < 0.015) decree(s, c, 'closePorts');
  const loud = power.get(c.id)! >= 0.06 && now !== 'conservatism' ? 0.6 : 0.4;
  if (rates.propaganda > 0 && (svc > 0.3 || deficit > 1.5)) move('propaganda', -1);
  else if (rates.propaganda < loud && svc < 0.18 && deficit <= -0.5 && !rationed(s, c)) move('propaganda', 1);
  if (c.mil.conscription && !inAnyWar(c) && c.mil.defeatUntil < 0 && r.next() < 0.3) decree(s, c, 'endConscription');
  abroadYear(s, c, r, flows, power, svc);
}

/**
 * Regras 15, 16 e 18: guerras, acordos, tarifas, alianças, rivais, sanções e operações secretas. Usa as travas do jogador (canDip) e pede o aceite do outro.
 * Nunca propõe pacto ao jogador: numa guerra, a aliança o arrastaria sem ele ter escolhido.
 */
function abroadYear(s: GameState, c: Country, r: Rng, flows: Gravity, power: Map<number, number>, svc: number) {
  const w = s.world, me = c.id, others = w.countries.filter((o) => o.pol && o !== c), peers = others.filter((o) => o.id !== s.playerId);
  if (!others.length) return;
  const act = (o: Country, action: Parameters<typeof doDip>[3], reason?: Parameters<typeof doDip>[5]) => doDip(s, me, o.id, action, r, reason);
  const dep = (o: Country) => flows.dep[flows.idx[me]][flows.idx[o.id]];
  // 15. Tarifa agressiva de um parceiro esfria a relação (a crise tradeWar decide a resposta); baixada a tarifa, a sanção cai
  for (const o of others) {
    if (tariffSurge(o)) dep(o) >= 0.05 && addHostility(w, me, o.id, 0.12);
    else if (sanctionOf(w, me, o.id)?.reason === 'tariff') act(o, 'liftSanction');
  }
  if (!c.econ.closedPorts && pactCount(w, me, 'fta') < 3 && r.next() < 0.06) {
    const fit = peers.filter((o) => dep(o) >= 0.02 && canDip(s, c, o, 'fta').ok && accepts(s, o, c, 'fta', power, flows).ok);
    if (fit.length) act(fit[Math.floor(r.next() * fit.length)], 'fta');
  }
  // 16. Balanceamento de Walt: rivaliza com quem mais ameaça e se alia a quem teme o mesmo país
  const fear = new Map(others.map((o) => [o, threat(s, o, c, power)])), [foe, top] = [...fear].reduce((x, y) => (y[1] > x[1] ? y : x));
  if (top >= 0.62 && rivalCount(w, me) < 2 && canDip(s, c, foe, 'rival').ok && r.next() < 0.18) act(foe, 'rival');
  for (const o of others) {
    if (isRival(w, me, o.id) && ((isDemocracy(c) && isDemocracy(o)) || (fear.get(o)! < 0.38 && hostilityOf(w, me, o.id) < 0.12))) act(o, 'endRival');
    const pact = pactOf(w, me, o.id, 'ally');
    if (!pact) continue;
    const stale = s.tickIndex - pact.since >= 180 && !(top >= 0.55 && o !== foe && threat(s, foe, o, power) >= 0.45);
    if (ideoDistance(c, o) >= RUPTURE || hostilityOf(w, me, o.id) >= 0.25 || (stale && r.next() < 0.1)) act(o, 'breakAlly');
  }
  if (top >= 0.62 && pactCount(w, me, 'ally') < 2 && r.next() < 0.06) {
    const fit = peers.filter((o) => o !== foe && pactCount(w, o.id, 'ally') < 2 && ideoDistance(c, o) <= 0.15 && canDip(s, c, o, 'ally').ok);
    // O mais assustado pelo mesmo inimigo assina primeiro
    const best = fit.map((o) => ({ o, t: accepts(s, o, c, 'ally', power).ok ? (commonThreat(s, o, c, power)?.t ?? 0) : 0 })).reduce((x, y) => (y.t > x.t ? y : x), { o: c, t: 0 });
    if (best.t > 0) act(best.o, 'ally');
  }
  // As 5 maiores potências punem o rival de outra ideologia e agem em segredo
  const great = [...power.values()].filter((x) => x > power.get(me)!).length < 5, rivals = others.filter((o) => isRival(w, me, o.id)).sort((x, y) => fear.get(y)! - fear.get(x)!);
  if (great && !c.econ.closedPorts) {
    const target = rivals.find((o) => ideoDistance(c, o) >= 0.15 && canDip(s, c, o, 'sanction', 'ideology').ok);
    if (target && r.next() < 0.05) act(target, 'sanction', 'ideology');
    if (rivals.length && c.cest >= 0.45 && svc < 0.2 && r.next() < 0.025) act(rivals[0], 'covert');
  }
  for (const o of others) {
    const x = sanctionOf(w, me, o.id);
    if (x && x.reason !== 'tariff' && s.tickIndex - x.since >= 96 && (!isRival(w, me, o.id) || r.next() < 0.15)) act(o, 'liftSanction');
  }
  // 18. Guerra: só com a casa em ordem e vantagem clara. O sorteio vem antes da procura, que é cara. Democracias não se atacam
  if (inAnyWar(c) || svc >= 0.12 || rationed(s, c) || c.mil.ww >= 0.25 || c.pol!.psi.v >= 0.62 || w.war.active.filter((x) => x.kind === 'conquest' || x.kind === 'openPorts').length >= MAX_WARS) return;
  const L = c.pol!.leader, now = ruling(c), dem = isDemocracy(c), u = r.next();
  // Quem vive de fábrica e crédito perde mais com a guerra na porta de casa, e procura terra além-mar (regra 20)
  const mood = P_WAR * (c.era >= 2 ? 0.4 : 1) * (L.tMil > 0.5 ? 1.25 : 1) * (L.tWest > 0.5 && !dem ? 0.7 : 1) * (HAWKS.includes(now) ? 1.35 : OPEN.includes(now) ? 0.65 : 1);
  if (u >= 1.6 * mood) return;
  const plans = others.flatMap((o) => {
    const kind = o.econ.closedPorts && c.era >= 1 ? 'openPorts' as const : 'conquest' as const;
    if ((dem && isDemocracy(o)) || u >= mood * (kind === 'openPorts' ? 1.6 : 1) || !canWar(s, c, o, kind, power).ok) return [];
    const edge = odds(s, c, o);
    return edge >= EDGE ? [{ o, kind, want: Math.min(3, edge) + (isRival(w, me, o.id) ? 2 : 0) + 2 * hostilityOf(w, me, o.id) }] : [];
  });
  if (!plans.length) return;
  const best = plans.reduce((x, y) => (y.want > x.want ? y : x));
  startWar(s, me, best.o.id, best.kind, r);
}

/** Regra 19 (design): tributo que a IA cobra no máximo, em % do PIB da colônia. */
const AI_TRIBUTE = 2;
/** Regra 20: chance anual de colonizar uma fronteira (os demais; marítimos e industriais), de exigir um protetorado e de ir à guerra por ele (Eras 0 e 1; Era 2), vantagem mínima e guerras coloniais no mundo que fazem esperar (design; calibram a área colonial do D1). */
const P_COLONIZE = [0.15, 0.25], P_DEMAND = [0.03, 0.05], P_COLONIAL = [0.015, 0.04], COLONIAL_EDGE = 2, MAX_COLONIAL = 3;
/** Regra 21: chance anual de um tratado desigual. */
const P_UNEQUAL = 0.1;

/** Regras 19 a 21, em janeiro, na fase 5 do tick: é a única hora em que um país pode virar dependência ou deixar de ser. */
export function empireYear(s: GameState, c: Country, r: Rng, power: Map<number, number>, flows: Gravity) {
  const w = s.world, mine = coloniesOf(w, c.id).filter((o) => !inWar(o)), { T, G } = peaceBudget(c), deficit = G - T, svc = signals(c).fiscalStress / 100;
  const open = OPEN.includes(ruling(c));
  // 19. Tributo: sobe no aperto, na colônia mais calma, e cede onde a revolta está perto
  if (svc > 0.35 || deficit > 1.5) {
    const calm = mine.filter((o) => o.col!.indep < 0.55 && o.col!.taxRate + TRIBUTE_STEP <= AI_TRIBUTE && !(open && o.colonyType === 'povoamento' && o.col!.indep >= 0.45));
    if (calm.length) calm.reduce((a, b) => (b.col!.indep < a.col!.indep ? b : a)).col!.taxRate += TRIBUTE_STEP;
  } else if (svc < 0.15) for (const o of mine) if (o.col!.indep >= 0.55 && o.col!.taxRate > 0) o.col!.taxRate = Math.max(0, o.col!.taxRate - TRIBUTE_STEP);
  const generous = open || isDemocracy(c) ? 0.3 : svc > 0.3 || inWar(c) ? 0.2 : 0;
  for (const o of mine) if (generous && o.colonyType === 'povoamento' && !o.col!.dominion && o.col!.indep >= 0.5 && r.next() < generous) grantDominion(s, o);
  // Abolição: com indenização se o Tesouro aguenta; sem ela, só um governo radical ou revolucionário
  const free = slavesOf(w, c).some((o) => !o.freeing), pushed = w.global.abolitionPressure >= 0.4 || (open && c.axes.lib >= 0.4);
  if (free && pushed) {
    const radical = c.pol!.revSince >= 0 || (open && c.pol!.groups.EA.w < 0.15), u = r.next();
    if (radical && u < 0.08) decree(s, c, 'abolitionImmediate', true);
    else if (c.era >= 1 && svc < 0.22 && c.debtPct < 80) u < 0.12 && decree(s, c, 'abolitionCompensated', true);
    else if (u < 0.1) decree(s, c, 'abolitionGradual', true);
  }
  // 20. Fronteiras: custam pouco, e o Tesouro só precisa não estar em crise
  const topo = topology(s.seed, w), near = (a: Country, b: Country) => topo.dist[c.id][a.id] - topo.dist[c.id][b.id];
  if (svc < 0.35 && deficit <= 0.5 && r.next() < P_COLONIZE[+(c.archetype === 'maritimo' || c.era >= 1)]) {
    const land = w.countries.filter((f) => f.archetype === 'fronteira' && canColonize(s, c, f).ok).sort(near)[0];
    if (land) colonizeFrontier(s, c, land);
  }
  // Protetorados, e guerra a quem não se curva
  if (svc < 0.18 && !rationed(s, c) && !inAnyWar(c) && c.mil.ww < 0.2 && w.war.active.filter((x) => x.kind === 'colonial').length < MAX_COLONIAL) {
    const late = +(c.era >= 2), u = r.next();
    if (u < P_DEMAND[late] + P_COLONIAL[late]) {
      const all = w.countries.filter((o) => o !== c && canWar(s, c, o, 'colonial', power).ok).map((o) => ({ o, edge: odds(s, c, o) })).filter((x) => x.edge >= COLONIAL_EDGE);
      const weak = u < P_DEMAND[late] ? all.filter(({ o }) => canProtect(s, c, o, power).ok) : [], pick = (weak.length ? weak : u < P_DEMAND[late] ? [] : all).sort((x, y) => y.edge / topo.dist[c.id][y.o.id] - x.edge / topo.dist[c.id][x.o.id])[0];
      if (pick) weak.length ? demandProtectorate(s, c, pick.o, r) : startWar(s, c.id, pick.o.id, 'colonial', r);
    }
  }
  // 21. O hegêmona que não é liberal abre mercados à força, até o desgaste pesar
  if (c.pol && c.id === w.hegemony.id && !open && w.hegemony.weaponized < 0.25 && r.next() < P_UNEQUAL) {
    const i = flows.idx[c.id], to = w.countries.filter((o) => canUnequal(s, c, o).ok && (flows.dep[i]?.[flows.idx[o.id]] ?? 0) >= 0.03).sort(near)[0];
    if (to) imposeUnequal(s, c, to);
  }
}

/** Regra 19: a colônia rompe, ou os escravizados se levantam. Quem está fraco ou é aberto cede; os demais lutam (design). */
function answerRevolt(s: GameState, c: Country, r: Rng, slaves: boolean): number {
  const weak = inAnyWar(c) || signals(c).fiscalStress > 40 || c.mil.ww > 0.4 || rationed(s, c) || c.pol!.revSince >= 0, open = OPEN.includes(ruling(c)), u = r.next();
  if (slaves) return u < (weak ? 0.5 : open ? 0.3 : 0.1) ? 1 : 0;
  if (weak) return u < 0.35 ? 2 : u < 0.7 ? 1 : 0;
  return open ? (u < 0.65 ? 1 : u < 0.8 ? 2 : 0) : u < 0.75 ? 0 : u < 0.95 ? 1 : 2;
}

/**
 * Regra 7, quando a crise abre: menor custo para o grupo mais forte da coalizão; na crise fiscal da Coroa soma o alívio. Empate pelo rng. Nas crises
 * financeiras a lealdade esconde o custo: com emprestador de última instância usa-o, e sob muita pressão suspende o ouro. Na revolta
 * regional todas empatam: pela coalizão, quase ninguém daria autonomia (EA −0,05) e a revolta voltaria a cada 3 anos (design).
 * Na onda de 1848, na saída da junta e no autogolpe decidem a tropa, o tempo no poder e as instituições (regra 12). Na cascata, na guerra
 * civil e na estagnação do plano decide a ideologia (regra 13), e também na guerra comercial e nos refugiados (regra 15). Nas crises de guerra decide
 * o placar (regra 18).
 */
export function aiChoose(s: GameState, c: Country, id: CrisisId, r: Rng, trigger: Record<string, number> = {}): number {
  // Regras 19 a 21. Vêm antes de `pol`: a colônia que o jogador deixou não tem
  if (id === 'peaceOffer' || id === 'slaveUprising') return 0;
  if (id === 'colonialRevolt' || id === 'slaveRevolt') return answerRevolt(s, c, r, id === 'slaveRevolt');
  if (id === 'protectorateDemand') return r.next() < pSubmit(s, c, trigger.edge ?? 2.2) ? 0 : 1;
  if (id === 'bondVigilantes') return isDemocracy(c) || c.debtPct > 110 ? 0 : optionOk(s, c, id, 1) && c.phiCred >= 0.5 ? 1 : 2;
  if (id === 'imperialFatigue') return s.world.hegemony.overstretch >= 0.7 || signals(c).fiscalStress > 30 ? 0 : OPEN.includes(ruling(c)) ? 1 : HAWKS.includes(ruling(c)) ? 2 : 0;
  if (id === 'coalitionWarning') return r.next() < (HAWKS.includes(ruling(c)) ? 0.6 : 0.3) ? 1 : 0;
  if (id === 'bankingCrisis' && optionOk(s, c, id, 0)) return 0;
  if (id === 'suddenStop' && optionOk(s, c, id, 1) && signals(c).pressure >= P_LEAVE) return 1;
  const p = c.pol!;
  if (id === 'wave1848') return optionOk(s, c, id, 0) ? 0 : r.next() < 0.9 ? 1 : 2; // sem tropa, reprimir derruba o regime
  if (id === 'juntaExit') return p.psi.v > 0.35 || s.tickIndex - p.juntaSince >= 96 || r.next() < 0.5 ? 0 : 1;
  const now = ruling(c), open = OPEN.includes(now), disloyal = p.groups.FA.loy < FA_CRIT, svc = signals(c).fiscalStress / 100;
  if (id === 'autogolpe') {
    const held = c.fiscal.iq >= 0.55 && p.groups.BUR.loy >= 0.55, bold = c.axes.pers >= 0.35 || STRONGMAN.includes(now) || isPopulist(c);
    if (held && r.next() < 0.25) return 1;
    if (open && optionOk(s, c, id, 1) && r.next() < 0.65) return 1;
    return r.next() < (bold ? 0.85 : 0.5) ? 0 : 2;
  }
  // Só chegam à IA quando o jogador deixa o país com o card aberto
  if (id === 'callToArms') {
    const war = s.world.war.active.find((x) => x.called.includes(c.id));
    return war && honorsAlliance(s, c, war, r) ? 0 : 1;
  }
  if (id === 'rearCollapse') return disloyal || (c.mil.ws ?? 0) < -20 ? 0 : open ? 2 : 1;
  if (id === 'warDebtSpiral') return optionOk(s, c, id, 1) && p.groups.GC.loy >= 0.4 ? 1 : optionOk(s, c, id, 2) ? 2 : 0;
  if (id === 'tradeWar') return open ? 1 : HAWKS.includes(now) || c.econ.merc >= 0.6 ? 0 : 2;
  if (id === 'refugeeWave') return open ? 0 : HAWKS.includes(now) || c.axes.lib < 0.25 ? 2 : 1;
  if (id === 'planStagnation') return now !== 'leninism' ? 1 : p.psi.v > 0.55 || r.next() < 0.5 ? 0 : 2;
  if (id === 'cascade') {
    if (open || disloyal || (pConst(c) >= 0.45 && p.ideo.share.liberalism >= 0.1 && r.next() < P_THAW)) return 0;
    return svc < 0.35 && r.next() < 0.35 ? 2 : 1;
  }
  if (id === 'ethnicCivilWar') {
    const hawk = HAWKS.includes(now) || c.regime === 'Ditadura Militar';
    const peace = open ? 1 : hawk ? 0 : disloyal ? 0.7 : svc > 0.4 ? 0.5 : P_PEACE;
    return r.next() < peace ? (optionOk(s, c, id, 1) ? 1 : 2) : 0;
  }
  const g = strongest(c);
  let best: number[] = [], top = -Infinity;
  CRISES[id].options.forEach((o, k) => {
    if (!optionOk(s, c, id, k)) return;
    if (id === 'crownFiscal' && svc > 0.55 && (o.relief ?? 0) < 0) return; // sem espiral de antecipações
    if (id === 'regional' && svc >= 0.35 && k === 2) return; // Tesouro apertado não abre mão do imposto da terra
    const score = id === 'regional' ? 0 : +((optionLoy(id, k)[g] ?? 0) + (id === 'crownFiscal' ? (o.relief ?? 0) : 0)).toFixed(9);
    if (score > top) (top = score), (best = [k]);
    else if (score === top) best.push(k);
  });
  return best.length > 1 ? best[Math.floor(r.next() * best.length)] : best[0] ?? 0;
}
