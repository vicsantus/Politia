import type { Command } from './commands.ts';
import { quarterIndustry, yearIndustry } from './economy/industry.ts';
import { applyTfp, output, quarterEconomy, yearEconomy } from './economy/organic.ts';
import { quarterSfc } from './economy/sfc.ts';
import { record } from './explain.ts';
import { mulberry32, normal } from './rng.ts';
import { aiYear } from './systems/ai.ts';
import { capGini, yearClasses } from './systems/classes.ts';
import { checkCrises, resolveCrisis, yearCompany } from './systems/crises.ts';
import { monthGroups, weigh } from './systems/groups.ts';
import { banIdeology, yearIdeologies } from './systems/ideology.ts';
import { monthLeader, tfpEffect, yearLeader } from './systems/leaders.ts';
import { decree, enactDue, setLever } from './systems/policy.ts';
import { updatePsi } from './systems/psi.ts';
import { checkRegime, syncRegime } from './systems/regime.ts';
import { buySkill, skillMods, yearSkills } from './systems/skills.ts';
import { quarterCities, socialTfp, yearRegions, yearSociety } from './systems/society.ts';
import { yearFiscal } from './systems/state.ts';
import type { GameState } from './types.ts';

function apply(s: GameState, cmd: Command) {
  const c = s.world.countries[s.playerId];
  if (!c) return;
  switch (cmd.kind) {
    case 'noop':
    case 'crisisChoice': // fase 0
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
  const sov = countries.filter((c) => c.pol);
  const jan = s.month === 1, quarter = s.tickIndex % 3 === 0;
  // 0. Jogador: a escolha de crise vem antes de tudo, como o Worker faz entre dois ticks (replay = partida ao vivo)
  for (const cmd of cmds) if (cmd.kind === 'crisisChoice') resolveCrisis(s, cmd.option);
  // Prazos que vencem neste mês: quem os lê testa só >= 0
  for (const { fiscal, soc, pol } of sov) {
    if (s.tickIndex >= fiscal.bigBangUntil) fiscal.bigBangUntil = -1;
    if (s.tickIndex >= soc.civilWarUntil) soc.civilWarUntil = -1;
    if (s.tickIndex >= pol!.reformWindowUntil) pol!.reformWindowUntil = -1;
    if (s.tickIndex >= pol!.suffrageUntil) pol!.suffrageUntil = -1;
  }
  g.globalWaveRev = Math.max(0, g.globalWaveRev - 1 / 24); // a onda de 1848 some em 2 anos
  // As ordens valem antes da economia para o custo e o salário do subsídio do pão mudarem no mesmo trimestre
  for (const cmd of cmds) apply(s, cmd);
  // 1. Economia e demografia
  g.globalMetallicRatio += 0.01 * (15.5 - g.globalMetallicRatio) + 0.05 * normal(r); // ρ_mkt (economia-era0.md)
  if (jan)
    for (const c of countries) {
      if (c.pol) applyTfp(c, tfpEffect(c) + socialTfp(c) + skillMods(c).tfp); // competência do líder (A6), capital social (4a) e habilidades, antes de recalcular o produto
      yearSociety(c, provinces, yearEconomy(c, coastal(c), r));
      output(c, coastal(c)); // a mão de obra mudou
    }
  if (quarter) {
    quarterIndustry(s);
    for (const c of countries) {
      quarterEconomy(c, coastal(c));
      quarterCities(c);
    }
  }
  if (jan) for (const c of countries) yearRegions(c, provinces);
  // 2. Decisões da IA (janeiro)
  if (jan) for (const c of sov) if (c.id !== s.playerId) aiYear(s, c, r);
  // 3. Execução estatal
  for (const c of countries) enactDue(s, c);
  if (quarter) {
    quarterSfc(s);
    for (const c of countries) capGini(c);
  }
  if (jan) {
    yearIndustry(s.world);
    for (const c of countries) {
      yearFiscal(c);
      yearClasses(c, g.yFrontier);
    }
  }
  // 4. Ideologias e pontos no ano; grupos: pesos no ano, lealdade no mês, Ψ no trimestre
  if (jan) yearIdeologies(s);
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
  // 5. Rupturas: regime → líder → crises
  for (const c of sov) {
    if (checkRegime(s, c, r)) continue;
    monthLeader(s, c, r);
    checkCrises(s, c, r);
  }
  for (const c of sov) syncRegime(s, c); // quem mudou de eixos fora de decreto e crise
  record(s);
  s.rng = r.state;
  s.tickIndex++;
  s.month++;
  if (s.month > 12) {
    s.month = 1;
    s.year++;
  }
}
