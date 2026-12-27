import type { Command } from './commands.ts';
import { quarterIndustry, yearIndustry } from './economy/industry.ts';
import { applyTfp, output, quarterEconomy, yearEconomy } from './economy/organic.ts';
import { modernity } from './economy/eras.ts';
import { quarterSfc } from './economy/sfc.ts';
import { leaveWay, yearWay } from './economy/planned.ts';
import { record } from './explain.ts';
import { mulberry32, normal, type Rng } from './rng.ts';
import { aiYear } from './systems/ai.ts';
import { doBloc, monthNukes } from './systems/blocs.ts';
import { capGini, yearClasses } from './systems/classes.ts';
import { doColonial, monthColonies } from './systems/colonies.ts';
import { yearComecon } from './systems/comecon.ts';
import { checkCrises, resolveCrisis, yearCompany, type Abroad } from './systems/crises.ts';
import { cinc, doDip, neighborWarDrag, tradeWars, yearDiplomacy } from './systems/diplomacy.ts';
import { logEvent } from './events.ts';
import { yearOil } from './systems/energy.ts';
import { monthGroups, weigh } from './systems/groups.ts';
import { canRetrench, canUnequal, imposeUnequal, monthHegemony, overstretchDrag, retrench, yearHegemony } from './systems/hegemony.ts';
import { banIdeology, yearIdeologies } from './systems/ideology.ts';
import { monthLeader, tfpEffect, yearLeader } from './systems/leaders.ts';
import { yearMigration } from './systems/migration.ts';
import { chokepoints, yearLegacy, yearModern } from './systems/modern.ts';
import { decree, enactDue, setLever } from './systems/policy.ts';
import { updatePsi } from './systems/psi.ts';
import { checkRegime, syncRegime } from './systems/regime.ts';
import { buySkill, skillMods, yearSkills } from './systems/skills.ts';
import { quarterCities, socialTfp, yearRegions, yearSociety } from './systems/society.ts';
import { yearFiscal } from './systems/state.ts';
import { checkSecession, chooseCountry } from './systems/territory.ts';
import { gravity, type Gravity } from './systems/trade.ts';
import { acceptsPeace, canWar, monthWars, setFinance, sideOf, signPeace, startWar, willing } from './systems/war.ts';
import type { GameState } from './types.ts';

function apply(s: GameState, cmd: Command, r: Rng) {
  const c = s.world.countries[s.playerId];
  if (!c?.alive) return; // sem país, ou anexado: espera a escolha. O que só um soberano ordena, a regra de cada ordem recusa
  switch (cmd.kind) {
    case 'noop':
    case 'crisisChoice': // fase 0
    case 'chooseCountry':
      return;
    case 'setLever':
      setLever(s, c, cmd.lever, cmd.value);
      return;
    case 'decree':
      decree(s, c, cmd.id, cmd.negotiate);
      return;
    case 'buySkill':
      buySkill(s, c, cmd.id);
      return;
    case 'banIdeology':
      banIdeology(s, c, cmd.id);
      return;
    case 'war': {
      const w = s.world, war = cmd.action === 'peace' ? w.war.active.find((x) => x.id === cmd.warId) : undefined, side = war && sideOf(war, c.id);
      if (cmd.action === 'finance') setFinance(c, cmd.mode);
      else if (cmd.action === 'declare') {
        const foe = w.countries[cmd.target];
        if (foe && canWar(s, c, foe, cmd.warKind).ok) startWar(s, c.id, foe.id, cmd.warKind, r, cmd.joint ? willing(s, c, foe).map((o) => o.id) : []);
      } else if (war && side && war[side][0] === c.id) {
        const foe = war[side === 'attackers' ? 'defenders' : 'attackers'][0];
        if (acceptsPeace(s, war, side, cmd.demand).ok) signPeace(s, war, side, cmd.demand, r);
        else logEvent(s, { t: s.tickIndex, c: c.id, other: foe, kind: 'peace', ok: false });
      }
      return;
    }
    case 'colonial':
      doColonial(s, c, cmd.action, cmd.target, cmd.value, r);
      return;
    case 'hegemony': {
      const to = s.world.countries[cmd.target];
      if (cmd.action === 'retrench') canRetrench(s.world, c).ok && retrench(s.world, c);
      else if (to && canUnequal(s, c, to).ok) imposeUnequal(s, c, to);
      return;
    }
    case 'bloc':
      doBloc(s, c, cmd.action, cmd.target, r);
      return;
    case 'diplomacy': // o mundo pode ter mudado desde o clique: a regra e o aceite valem de novo aqui
      if (!doDip(s, c.id, cmd.target, cmd.action, r) && (cmd.action === 'ally' || cmd.action === 'fta') && c.pol && s.world.countries[cmd.target]?.pol)
        logEvent(s, { t: s.tickIndex, c: c.id, other: cmd.target, kind: 'pact', pact: cmd.action, ok: false });
      return;
  }
}

/**
 * Avança 1 mês. Os comandos são os do tickIndex atual. Muta o estado.
 * Relógio multi-escala (PLANO5 §2): trimestral = indústria, economia, Tesouro, crédito, comércio e Ψ; anual (janeiro) = safra, população,
 * classes, cadastro, Φ_cred, pesos dos grupos e IA de alavancas. Fases na ordem do doc 2 §6.
 * Países em ordem fixa de id, com o rng do estado: determinístico.
 */
export function step(s: GameState, cmds: Command[]) {
  const r = mulberry32(s.rng);
  const { countries, provinces, global: g } = s.world;
  const coastal = (c: (typeof countries)[number]) => provinces[c.capital].coastal;
  const sovereigns = () => countries.filter((c) => c.pol);
  const jan = s.month === 1, quarter = s.tickIndex % 3 === 0;
  // 0. Jogador: a escolha de crise e a de país vêm antes de tudo, na ordem em que foram feitas, como no Worker entre dois ticks (replay = partida ao vivo)
  for (const cmd of cmds) {
    if (cmd.kind === 'crisisChoice') resolveCrisis(s, cmd.option);
    else if (cmd.kind === 'chooseCountry') chooseCountry(s, cmd.countryId);
  }
  // Prazos que vencem neste mês: quem os lê testa só >= 0
  for (const { fiscal, soc, pol, mil } of sovereigns()) {
    if (s.tickIndex >= mil.defeatUntil) mil.defeatUntil = -1;
    if (s.tickIndex >= fiscal.bigBangUntil) fiscal.bigBangUntil = -1;
    if (s.tickIndex >= soc.civilWarUntil) soc.civilWarUntil = -1;
    if (s.tickIndex >= pol!.reformWindowUntil) pol!.reformWindowUntil = -1;
    if (s.tickIndex >= pol!.suffrageUntil) pol!.suffrageUntil = -1;
  }
  for (const { col } of countries) if (col && s.tickIndex >= col.shockUntil) col.shockUntil = -1;
  g.globalWaveRev = Math.max(0, g.globalWaveRev - 1 / 24); // a onda de 1848 some em 2 anos
  // As ordens valem antes da economia para o custo e o salário do subsídio do pão mudarem no mesmo trimestre
  for (const cmd of cmds) apply(s, cmd, r);
  // As fronteiras, e quem é soberano, só mudam nas ordens acima e na fase 5: até lá, as duas listas valem. Quem nasce na fase 5 entra na economia no mês seguinte
  let sov = sovereigns();
  const living = countries.filter((c) => c.alive);
  // 1. Economia e demografia
  g.globalMetallicRatio += 0.01 * (15.5 - g.globalMetallicRatio) + 0.05 * normal(r); // ρ_mkt (economia-era0.md)
  let flows: Gravity | undefined, abroad: Abroad | undefined;
  if (jan) {
    flows = gravity(s);
    const { idx, sanctionLoss } = flows;
    const famines = countries.map((c) => {
      if (!c.alive) return 0;
      // Competência do líder (A6), capital social (4a), habilidades e sanções (5a), antes de recalcular o produto
      if (c.pol) applyTfp(c, tfpEffect(c) + socialTfp(c, g) + skillMods(c).tfp + overstretchDrag(s.world, c) - 0.03 * sanctionLoss[idx[c.id]] * Math.min(1.2, Math.max(0.25, 2 * c.econ.open)));
      // A guerra ao lado corta insumo e comércio, não a lavoura: 1,1% por ano na terra apagava 11 anos de progresso agrícola e derrubava o salário de vez.
      // shortcut: na fonte a queda é temporária, e nos ofícios e fábricas ela fica; rever se um vizinho de guerra longa não se recuperar
      if (c.pol) applyTfp(c, neighborWarDrag(s, c), false);
      const famine = yearEconomy(c, coastal(c), r);
      yearSociety(c, provinces, famine, g);
      return famine;
    });
    abroad = { refugees: yearMigration(s, famines), tradeWars: new Map(), choke: new Map() };
    for (const c of living) output(c, coastal(c)); // a mão de obra mudou
  }
  if (quarter) {
    quarterIndustry(s);
    for (const c of living) {
      quarterEconomy(c, coastal(c));
      quarterCities(c);
    }
  }
  if (jan) for (const c of living) yearRegions(c, provinces);
  // 2. Decisões da IA (janeiro)
  if (jan) {
    yearDiplomacy(s);
    abroad!.tradeWars = tradeWars(s, flows!);
    abroad!.choke = chokepoints(s.world, flows!);
    const power = cinc(s.world);
    for (const c of sov) if (c.id !== s.playerId) aiYear(s, c, r, flows!, power);
  }
  // 3. Execução estatal
  for (const c of living) enactDue(s, c);
  if (quarter) {
    flows = quarterSfc(s);
    for (const c of living) capGini(c);
  }
  if (jan) {
    yearOil(s, r);
    yearModern(s, r);
    yearLegacy(s);
    yearIndustry(s.world);
    yearComecon(s, flows!);
    for (const c of living)
      if (yearWay(c, s.year)) {
        leaveWay(s, c); // o preço duplo cresceu para fora do plano: capitalismo de Estado
        logEvent(s, { t: s.tickIndex, c: c.id, kind: 'way', ended: true, ok: true });
      }
    for (const c of living) {
      yearFiscal(c, g.mach, modernity(g), s.year);
      yearClasses(c, g.yFrontier);
    }
  }
  // 4. Ideologias e pontos no ano; grupos: pesos no ano, lealdade no mês, Ψ no trimestre
  if (jan) {
    yearHegemony(s, flows!);
    yearIdeologies(s, flows);
  }
  for (const c of sov) {
    if (jan) {
      yearSkills(c);
      weigh(s, c);
      yearLeader(c, r);
      yearCompany(s, c);
    }
    monthGroups(s, c);
    if (quarter) updatePsi(c);
  }
  // 5. Rupturas: guerra → impérios → hegemonia → secessão → regime → líder → crises. Uma crise pode acabar com um país no meio do laço
  const borders = g.borderVersion;
  monthNukes(s, r);
  monthWars(s, r);
  monthColonies(s, r, g.borderVersion === borders ? flows : undefined); // com a fronteira mudada, os fluxos do trimestre já não têm as mesmas linhas
  monthHegemony(s, r);
  checkSecession(s, r);
  sov = sovereigns();
  for (const c of sov) {
    if (!c.pol || checkRegime(s, c, r)) continue;
    monthLeader(s, c, r);
    checkCrises(s, c, r, abroad);
  }
  for (const c of sov) if (c.pol) syncRegime(s, c); // quem mudou de eixos fora de decreto e crise
  record(s);
  s.rng = r.state;
  s.tickIndex++;
  s.month++;
  if (s.month > 12) {
    s.month = 1;
    s.year++;
  }
}
