// PolicyUnlockGraph das Eras 0 a 2 (doc 9 A1, B2 + Anexo 1). Limiares cortados nas imagens do doc são design:
// docs/pesquisa/equacoes/fiscal-a1.md.
import { ADAPT, ADAPT_YEARS, isAdapt } from './content/eras.ts';
import { metallic } from './economy/money.ts';
import { THETA2 } from './economy/limits.ts';
import { canEmbargo } from './economy/oil.ts';
import { reserveGoal } from './economy/sfc.ts';
import { rationEnd, serviceShare, TALKS_AT } from './systems/state.ts';
import { canFoundComecon, comeconHelps } from './systems/comecon.ts';
import type { Country, DecreeId, GameState, GroupId, LeverId, World } from './types.ts';

export interface Unlock { ok: boolean; falta: string[] }
/** O que as regras leem do estado (o gerador passa só ano e mundo). */
export type Ctx = Pick<GameState, 'year' | 'world'>;

/** `now`: o valor de hoje, só para índices que a tela mostra exatos. Alfabetização, integridade e afins são estimativas (observed.ts), e aqui sairia o real. */
const need = (falta: string[], cond: boolean, msg: string, now?: number) => {
  if (!cond) falta.push(now === undefined ? msg : `${msg} (hoje ${now.toFixed(2).replace('.', ',')})`);
};

/** Fatia de minorias a partir da qual há autonomia a conceder e revolta regional. */
export const MINORITY = 0.1;
/** Pressão abolicionista a partir da qual manter a escravidão custa caro, em casa e no comércio (design). */
export const ABOLITION = 0.45;

/** O que não existe numa economia sem dinheiro. */
const MONEY = new Set<LeverId | DecreeId>(['land', 'tithe', 'customs', 'excise', 'income', 'payroll', 'corp', 'lvt', 'wealth', 'vat', 'transfers', 'jobless', 'audit', 'minWage', 'policyRate', 'consolidateDebt', 'adoptGold', 'leaveGold', 'issueFiat', 'floatCurrency', 'joinBretton', 'centralBank', 'lolr', 'bankIndependence', 'endIndependence', 'taxPrivileged', 'abolishTaxFarming', 'breadSubsidy', 'joinFund']);
/** Pré-requisitos institucionais de uma alavanca ou decreto. Só lê o estado, então muda sozinho com ele. */
export function available(s: Ctx, c: Country, id: LeverId | DecreeId): Unlock {
  const f: string[] = [];
  const cest = () => need(f, c.cest > 0.15, 'capacidade estatal > 0,15', c.cest);
  const w = c.econ?.way; // o gerador ainda não tem economia
  if (w && w.phase >= 3 && MONEY.has(id)) return { ok: false, falta: ['economia com dinheiro'] };
  if (isAdapt(id)) {
    // Uma lei em vigor também passa por aqui: promulgar de novo a revoga
    const { era } = ADAPT[id], last = c.econ.adaptYear[era - 3], left = last < 0 ? 0 : last + ADAPT_YEARS - s.year;
    need(f, c.era > era || (c.era === era && c.econ.inst >= 0.5), c.era < era ? `Era ${era}` : 'metade da tecnologia da era instalada');
    need(f, left <= 0, `${left === 1 ? 'mais 1 ano' : `mais ${left} anos`} desde a última mudança nas leis desta era`);
    return { ok: f.length === 0, falta: f };
  }
  switch (id) {
    case 'land':
    case 'customs':
    case 'cadastre':
    case 'canals':
    case 'schools':
      cest();
      break;
    case 'tithe':
      need(f, c.axes.cler >= 0.25, 'tutela clerical ≥ 0,25');
      break;
    case 'excise':
      cest();
      need(f, c.demo.urban >= 0.1, 'urbanização ≥ 10%');
      need(f, c.fiscal.lAdm >= 0.35, 'legibilidade administrativa ≥ 0,35');
      break;
    case 'income':
      need(f, c.era >= 1, 'Era 1 (mecanização)');
      need(f, c.cest > 0.45, 'capacidade estatal > 0,45', c.cest);
      need(f, c.demo.literacy > 0.3, 'alfabetização > 30%');
      break;
    // Doc 1 e Anexo 1 do doc 9. Os limiares cortados na fonte são design
    case 'payroll':
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.cest > 0.4, 'capacidade estatal > 0,40', c.cest);
      need(f, c.mon.informal < 0.5, 'economia informal abaixo de 50%');
      break;
    case 'corp':
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.cest > 0.35, 'capacidade estatal > 0,35', c.cest);
      break;
    case 'lvt':
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.kcad > 0.5, 'cadastro > 0,50', c.kcad);
      break;
    case 'wealth':
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.kcad > 0.6, 'cadastro > 0,60', c.kcad);
      need(f, c.cest > 0.5, 'capacidade estatal > 0,50', c.cest);
      break;
    case 'vat':
      need(f, s.world.global.front >= 4, 'algum país na Era 4 (petróleo e produção em massa)');
      need(f, c.kcad >= 0.5, 'cadastro ≥ 0,50', c.kcad);
      need(f, c.cest > 0.4, 'capacidade estatal > 0,40', c.cest);
      need(f, c.demo.literacy > 0.6, 'alfabetização > 60%');
      break;
    case 'health':
    case 'transfers':
    case 'admin':
      need(f, s.world.global.front >= 3, 'algum país na Era 3 (aço e eletricidade)');
      need(f, c.cest > 0.25, 'capacidade estatal > 0,25', c.cest);
      break;
    case 'jobless':
    case 'minWage':
    case 'epl':
    case 'unions':
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.cest > 0.35, 'capacidade estatal > 0,35', c.cest);
      break;
    case 'subsidies':
    case 'energy':
      need(f, c.era >= (id === 'energy' ? 3 : 2), id === 'energy' ? 'Era 3 (aço e eletricidade)' : 'Era 2 (vapor e ferrovias)');
      cest();
      break;
    case 'audit':
      need(f, s.world.global.front >= 5, 'algum país na Era 5 (informação)');
      need(f, c.kcad > 0.4, 'cadastro > 0,40', c.kcad);
      break;
    case 'policyRate':
      need(f, c.centralBank, 'banco central');
      need(f, c.currency === 'FIAT' || c.currency === 'FLOAT', 'papel-moeda ou câmbio flutuante: no metal e no câmbio fixo, quem manda no juro é a paridade');
      need(f, !c.mon.independent, 'banco central sem autonomia: o autônomo decide o juro sozinho');
      break;
    case 'capControl':
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.centralBank, 'banco central');
      need(f, c.cest > 0.35, 'capacidade estatal > 0,35', c.cest);
      break;
    case 'issueFiat':
      need(f, metallic(c), 'moeda ainda presa ao metal');
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.centralBank, 'banco central');
      break;
    case 'joinBretton':
      need(f, s.world.global.bretton >= 0, 'o acordo de Bretton Woods em vigor');
      need(f, c.currency !== 'BW', 'ainda fora do acordo');
      need(f, c.centralBank, 'banco central');
      need(f, !c.econ.plan, 'economia de mercado');
      need(f, c.mon.trend < 0.1, 'inflação média abaixo de 10%');
      break;
    case 'floatCurrency':
      need(f, c.currency === 'BW' || c.currency === 'FIAT', 'papel-moeda ou Bretton Woods');
      need(f, c.centralBank, 'banco central');
      need(f, c.econ.bFin > 0.35, 'profundidade bancária > 0,35', c.econ.bFin);
      need(f, c.cest > 0.4, 'capacidade estatal > 0,40', c.cest);
      break;
    case 'bankIndependence':
      need(f, c.centralBank && !c.mon.independent, 'banco central ainda sem autonomia');
      need(f, !metallic(c), 'papel-moeda, Bretton Woods ou câmbio flutuante');
      break;
    case 'endIndependence':
      need(f, c.mon.independent, 'banco central autônomo');
      break;
    case 'army':
    case 'censorship':
      break;
    case 'propaganda':
      need(f, !c.econ.closedPorts, 'portos abertos');
      need(f, c.cest > 0.25, 'capacidade estatal > 0,25', c.cest);
      need(f, c.era >= 1 || c.demo.literacy >= 0.25, 'Era 1 ou alfabetização ≥ 25%');
      break;
    case 'consolidateDebt':
      need(f, !c.fiscal.consolidated, 'dívida ainda não consolidada');
      need(f, c.econ.bFin > 0.3, 'profundidade bancária > 0,30', c.econ.bFin);
      cest();
      need(f, c.fiscal.lastDefault < 0 || s.year - c.fiscal.lastDefault >= 10, '10 anos sem calote');
      break;
    case 'centralBank':
      need(f, !c.centralBank, 'ainda sem banco central');
      cest();
      // Depois da conferência mundial ele é parte do que é ser um Estado: basta algum sistema bancário
      if (s.world.global.conference >= 0) need(f, c.econ.bFin > 0.1, 'profundidade bancária > 0,10', c.econ.bFin);
      else {
        need(f, c.econ.bFin > 0.4, 'profundidade bancária > 0,40', c.econ.bFin);
        need(f, c.fiscal.consolidated, 'dívida consolidada');
      }
      break;
    case 'abolishGuilds':
      need(f, c.gguild > 0, 'guildas existentes');
      break;
    case 'protectGuilds':
      need(f, c.gguild < 1, 'guildas abaixo do monopólio pleno');
      break;
    case 'navigationActs':
      need(f, s.world.provinces[c.capital].coastal, 'capital no litoral');
      need(f, c.econ.merc < 1, 'índice mercantilista abaixo de 1');
      break;
    case 'taxPrivileged':
      need(f, c.privest > 0, 'privilégio estamental existente');
      break;
    case 'breadSubsidy':
      break;
    case 'patents':
      need(f, !c.econ.patents, 'lei ainda não promulgada');
      need(f, c.axes.lib >= 0.2, 'liberdades ≥ 0,20');
      need(f, c.demo.literacy > 0.15, 'alfabetização > 15%');
      break;
    case 'infantIndustry':
      need(f, !c.econ.infant, 'ainda não promulgada');
      need(f, c.econ.theta < THETA2, 'indústria abaixo de 22%');
      need(f, c.econ.bFin > 0.3, 'profundidade bancária > 0,30', c.econ.bFin);
      need(f, s.world.countries.some((o) => o.alive && o.econ.theta >= 0.1 && o.econ.theta > c.econ.theta), 'um país à frente com indústria ≥ 10%');
      break;
    case 'promoteEnclosures':
      need(f, c.econ.enclosing !== 'promoted', 'ainda não promovidos');
      cest();
      break;
    case 'banEnclosures':
      need(f, c.econ.enclosing !== 'banned', 'ainda não proibidos');
      break;
    case 'autonomy':
      need(f, !c.soc.autonomy, 'ainda não concedida');
      need(f, c.soc.minority >= MINORITY, 'minorias com 10% da população');
      break;
    case 'lolr':
      need(f, !c.sfc.lolr, 'ainda não criado');
      need(f, c.era >= 2, 'Era 2 (vapor e ferrovias)');
      need(f, c.centralBank, 'banco central');
      need(f, c.econ.bFin > 0.5, 'profundidade bancária > 0,50', c.econ.bFin);
      break;
    case 'adoptGold':
      need(f, c.currency !== 'GOLD', 'ainda fora do Padrão-Ouro');
      need(f, c.currency !== 'BW', 'fora de Bretton Woods');
      need(f, c.mil.ws === null || c.mil.finance !== 'fiat', 'nenhuma guerra paga com emissão');
      need(f, c.era >= 1, 'Era 1 (mecanização)');
      need(f, c.centralBank, 'banco central');
      need(f, c.sfc.res >= 8, 'reservas ≥ 8% do PIB');
      need(f, c.fiscal.lastDefault < 0 || s.year - c.fiscal.lastDefault >= 10, '10 anos sem calote');
      break;
    case 'leaveGold':
      need(f, c.currency === 'GOLD', 'Padrão-Ouro em vigor');
      break;
    case 'abolishTaxFarming':
      need(f, c.fiscal.taxFarming, 'arrendamento fiscal em vigor');
      // Com arrendatários a capacidade para perto de 0,24: quem conhece a terra pode cobrá-la sem esperar por ela
      if (c.cest <= 0.25) need(f, c.kcad > NO_CADASTRE, 'capacidade estatal > 0,25 ou cadastro > 0,40');
      else need(f, c.kcad > 0.25, 'cadastro > 0,25', c.kcad);
      break;
    case 'civilService':
      need(f, !c.fiscal.civilService, 'ainda não criado');
      need(f, c.cest > 0.35, 'capacidade estatal > 0,35', c.cest);
      need(f, c.demo.literacy > 0.2, 'alfabetização > 20%');
      break;
    case 'bigBangReform':
      need(f, c.fiscal.bigBangUntil < 0, 'nenhum pacote em vigor');
      need(f, c.fiscal.iq < 0.5, 'integridade abaixo de 0,50');
      need(f, c.cest > 0.3, 'capacidade estatal > 0,30', c.cest);
      break;
    case 'abolishSerfdom':
      need(f, c.econ.serfdom, 'servidão em vigor');
      need(f, c.cest > 0.25, 'capacidade estatal > 0,25', c.cest);
      break;
    case 'revokeAutonomy':
      need(f, c.soc.autonomy, 'autonomia em vigor');
      break;
    case 'grantConstitution':
      need(f, c.axes.leg < 0.5 || c.axes.lib < 0.4, 'Legislativo abaixo de 0,50 ou liberdades abaixo de 0,40');
      need(f, c.axes.pol < 0.9, 'participação política abaixo de 0,90');
      break;
    case 'expandSuffrage':
      need(f, c.axes.leg >= 0.45, 'Legislativo ≥ 0,45');
      need(f, c.axes.pol < 0.9, 'participação política abaixo de 0,90');
      need(f, c.pol!.suffrageUntil < 0, s.world.global.conference >= 0 ? '5 anos desde a última ampliação do voto' : '15 anos desde a última ampliação do voto');
      break;
    case 'formalizeSuccession':
      need(f, c.regime === 'Monarquia Eletiva', 'monarquia eletiva');
      break;
    case 'groomSuccessor':
      need(f, !isDemocracy(c), 'regime autocrático');
      need(f, !c.pol!.groomed, 'sucessor ainda não preparado');
      need(f, c.pol!.leader.age >= 40, 'governante com 40 anos ou mais');
      break;
    case 'centralPlanning':
      need(f, w?.phase === 1 && !w.exit, 'fase 1 da transição (bancos e grandes fábricas com o Estado)');
      break;
    case 'nationalize':
      need(f, !w, 'economia de mercado');
      need(f, c.era >= 3, 'Era 3 (aço e eletricidade)');
      need(f, c.cest > 0.35, 'capacidade estatal > 0,35', c.cest);
      need(f, c.kcad > 0.3, 'cadastro > 0,30', c.kcad);
      break;
    // O que falta para estas duas não trava: promulgar antes da hora é um salto, com o preço à vista (systems/ways.ts)
    case 'labourVouchers':
    case 'abolishMoney':
      need(f, !!w && !w.exit, 'transição socialista em curso, sem autogestão nem preço duplo');
      need(f, !w || w.phase < (id === 'abolishMoney' ? 4 : 3), 'fase anterior');
      break;
    case 'selfManagement':
    case 'dualTrack':
      need(f, !!w && w.phase <= 2, 'fase 1 ou 2 da transição');
      need(f, w?.exit !== (id === 'dualTrack' ? 'dual' : 'self'), 'outra regra em vigor');
      break;
    case 'recentralize':
      need(f, !!w && (!!w.exit || w.phase >= 3), 'autogestão ou preço duplo em vigor, ou uma economia sem dinheiro');
      break;
    case 'marketReform':
      need(f, !!w, 'transição socialista em curso');
      break;
    case 'councils':
      need(f, !!w && !w.councils, 'transição socialista em curso, ainda sem conselhos');
      break;
    case 'endCouncils':
      need(f, !!w?.councils, 'conselhos em vigor');
      break;
    case 'farmQuota':
      need(f, !!w && w.phase <= 2 && w.exit !== 'self', 'fase 1 ou 2 da transição, sem autogestão');
      break;
    case 'planNet':
      need(f, !!w, 'transição socialista em curso');
      need(f, c.era >= 4, 'Era 4 (petróleo e produção em massa)');
      cest();
      break;
    case 'joinComecon':
      need(f, !!c.econ.plan, 'planificação em vigor');
      need(f, !w?.comecon, 'ainda fora do COMECON');
      need(f, s.world.comecon.lead >= 0 || canFoundComecon(s.world, c), 'um COMECON no mundo; para fundar um, a conferência mundial, Era 4 e outro país planificado');
      break;
    case 'leaveComecon':
      need(f, !!w?.comecon, 'ser membro do COMECON');
      break;
    case 'askComecon':
      need(f, !!w?.comecon && s.world.comecon.lead !== c.id, 'ser membro do COMECON, sem liderá-lo');
      need(f, c.mon.program < 0, 'nenhum empréstimo em curso');
      need(f, comeconHelps(s.world), 'líder do bloco com as contas em ordem');
      need(f, c.sfc.res < 0.8 * reserveGoal(c) || serviceShare(c) > TALKS_AT, 'reservas abaixo de 80% da meta, ou juros acima de 25% da receita');
      break;
    case 'closePorts':
      need(f, !c.econ.closedPorts, 'portos ainda abertos');
      need(f, c.era === 0, 'Era 0 (orgânica)');
      need(f, c.axes.lib < 0.3, 'liberdades abaixo de 0,30');
      need(f, c.axes.leg < 0.35, 'Legislativo abaixo de 0,35');
      need(f, c.econ.theta < 0.08, 'indústria abaixo de 8%');
      need(f, !c.centralBank, 'nenhum banco central');
      break;
    case 'openPorts':
      need(f, c.econ.closedPorts, 'portos fechados');
      break;
    case 'oilFund':
      need(f, !c.econ.saving, 'ainda sem fundo');
      need(f, c.econ.rent >= 1, 'renda do petróleo ≥ 1% do PIB');
      need(f, c.cest > 0.35, 'capacidade estatal > 0,35', c.cest);
      break;
    case 'spendFund':
      need(f, c.econ.saving, 'fundo soberano em vigor');
      break;
    case 'oilEmbargo':
      need(f, canEmbargo(s.world, c), '15% do petróleo do mundo, e preço ainda calmo');
      break;
    case 'voteDistrict':
    case 'voteTwoRound':
    case 'voteProportional':
      need(f, votes(c), 'regime com eleições');
      need(f, c.pol!.rule !== (id === 'voteDistrict' ? 'smd' : id === 'voteTwoRound' ? 'twoRound' : 'pr'), 'outra regra em vigor');
      break;
    case 'snapElection':
      need(f, votes(c), 'regime com eleições');
      need(f, c.regime !== 'República Presidencial', 'governo que responde ao parlamento: no presidencialismo o mandato é fixo');
      break;
    case 'nuclearProgram':
      need(f, !c.mil.nukes && c.mil.nukeProg < 0, 'ainda sem arsenal nem programa');
      need(f, c.era >= 4, 'Era 4 (petróleo e produção em massa)');
      need(f, c.cest > 0.5, 'capacidade estatal > 0,50', c.cest);
      need(f, c.demo.literacy > 0.7, 'alfabetização > 70%');
      break;
    case 'dismantle':
      need(f, c.mil.nukes > 0 || c.mil.nukeProg >= 0, 'arsenal ou programa nuclear');
      break;
    case 'joinFund':
      need(f, s.world.global.conference >= 0, 'a conferência mundial');
      need(f, !c.mon.fund, 'ainda fora do FMI');
      need(f, c.centralBank, 'banco central');
      need(f, !c.econ.plan, 'economia de mercado');
      break;
    case 'leaveFund':
      need(f, c.mon.fund, 'ser membro do FMI');
      need(f, c.mon.program < 0, 'nenhum empréstimo em curso');
      break;
    case 'askFund':
      need(f, c.mon.fund, 'ser membro do FMI');
      need(f, c.mon.program < 0, 'nenhum empréstimo em curso');
      need(f, c.sfc.res < 0.8 * reserveGoal(c) || serviceShare(c) > TALKS_AT, 'reservas abaixo de 80% da meta, ou juros acima de 25% da receita');
      break;
    case 'restructure':
      need(f, s.world.global.conference >= 0, 'a conferência mundial');
      need(f, serviceShare(c) > TALKS_AT, 'juros acima de 25% da receita');
      need(f, c.mil.ws === null, 'paz');
      need(f, s.year >= rationEnd(c), 'crédito sem racionamento');
      break;
    case 'conscription':
      need(f, !c.mil.conscription, 'ainda não decretada');
      // A5: levée en masse. O número da capacidade estatal está cortado na imagem (design)
      need(f, (c.pol?.ideo.share.nationalism ?? 0) >= 0.15 || (c.mil.ws !== null && c.cest >= 0.35), 'nacionalismo ≥ 15%, ou estar em guerra com capacidade estatal ≥ 0,35');
      break;
    case 'endConscription':
      need(f, c.mil.conscription, 'conscrição em vigor');
      break;
    case 'abolitionCompensated':
      need(f, slavesOf(s.world, c).length > 0, 'trabalho forçado no país ou nas colônias');
      need(f, c.fiscal.lastDefault < 0 || s.year - c.fiscal.lastDefault >= 10, '10 anos sem calote');
      break;
    case 'abolitionGradual':
      need(f, slavesOf(s.world, c).some((o) => !o.freeing), 'trabalho forçado ainda sem lei de ventre livre');
      break;
    case 'abolitionImmediate':
      need(f, slavesOf(s.world, c).length > 0, 'trabalho forçado no país ou nas colônias');
      break;
    case 'purgeCircle':
      need(f, !isDemocracy(c), 'regime autocrático');
      need(f, c.axes.pers < 0.92, 'personalismo abaixo de 0,92');
      need(f, c.axes.leg <= 0.6 || c.axes.lib <= 0.5, 'Legislativo até 0,60 ou liberdades até 0,50');
      break;
  }
  return { ok: f.length === 0, falta: f };
}

/** Estados vivos que decidem: nem dependência de uma metrópole, nem fronteira. */
export const sovereign = (c: Country) => c.alive && c.metropole < 0 && c.archetype !== 'fronteira';
/** Colônia ou protetorado. */
export const isColony = (c: Country) => c.alive && c.metropole >= 0;
/** O jogador governa um soberano ou uma dependência, nunca uma fronteira. */
export const playable = (c: Country) => c.alive && c.archetype !== 'fronteira';
/** Dependências de um país. */
export const coloniesOf = (w: World, id: number) => w.countries.filter((o) => o.alive && o.metropole === id);
/** O próprio país e as dependências dele que têm trabalho forçado. */
export const slavesOf = (w: World, c: Country) => w.countries.filter((o) => o.alive && o.forcedLabor > 0 && (o === c || o.metropole === c.id));

/** O que a assembleia de uma dependência decide, e a representação que ela precisa para isso (design). */
export const COLONIAL_LEVERS: LeverId[] = ['land', 'excise', 'cadastre', 'canals', 'schools'];
const HOME_RULE = 0.25;
/** Quem manda na alavanca. `available` diz se o imposto rende, e vale também para o que a metrópole já cobra na colônia: a trava da ordem não pode ir lá. */
export function canOrder(s: Ctx, c: Country, id: LeverId): Unlock {
  if (!c.col) return available(s, c, id);
  if (!COLONIAL_LEVERS.includes(id)) return { ok: false, falta: ['soberania'] };
  return c.col.repImp < HOME_RULE ? { ok: false, falta: ['representação no império ≥ 0,25'] } : available(s, c, id);
}
/** Democracia (doc 2, limiares da D1.1): participação e liberdades. */
export const isDemocracy = (c: Country) => c.axes.pol >= 0.5 && c.axes.lib >= 0.4;

/** Grupo abaixo do limiar de radicalização (doc 2): usa a sua "arma de crise". */
export const SABOTAGE = 0.3;
export const sabot = (c: Country, g: GroupId) => !!c.pol && c.pol.groups[g].loy < SABOTAGE;

/** Regimes em que a saída regular do governante passa pela urna. */
export const votes = (c: Country) => isDemocracy(c) || c.regime === 'Autocracia Eleitoral';

/** Imposto sobre a terra acima de 5% exige cadastro > 0,40, ou um arrendatário que o cobre (A1). */
export const LAND_CAP = 5, NO_CADASTRE = 0.4;
/** Teto do IR cedular, e da escola antes da Era 3. Acima disso é preciso saber quanto cada um ganha. */
export const CEDULAR = 15, SCHOOL_CAP = 2;
/** IR progressivo (A1): Era 3, economia formal e leitura. */
const progressive = (c: Country) => c.era >= 3 && c.mon.informal < 0.5 && c.demo.literacy > 0.5;
export const rateCap = (c: Country, id: LeverId, max: number) =>
  id === 'land' && c.kcad <= NO_CADASTRE && !c.fiscal.taxFarming ? Math.min(LAND_CAP, max) : id === 'income' && !progressive(c) ? CEDULAR : id === 'schools' && c.era < 3 ? SCHOOL_CAP : max;
