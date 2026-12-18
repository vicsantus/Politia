import { initIndustry } from './economy/industry.ts';
import { NO_INDUSTRY } from './economy/organic.ts';
import { initPolitics, newGame1771 } from './gen/world1771.ts';
import { fillHistory } from './systems/state.ts';
import { SCHEMA_VERSION, type GameState, type World } from './types.ts';

/** Campos da decolagem (3a), todos em zero: o produto do save não muda. */
function addIndustry(w: World) {
  w.global.mach = 0;
  for (const c of w.countries) {
    c.era = 0;
    c.policy.rates.canals = 0;
    if (c.policy.target) c.policy.target.canals = 0;
    c.fiscal.spending.canals = 0;
    Object.assign(c.econ, NO_INDUSTRY);
  }
  initIndustry(w);
}

/** Migrações: chave = versão de origem; cada uma leva à versão seguinte. */
const migrations: Record<number, (s: any) => any> = {
  // v1/v2 não tinham dinâmica: regenera pela semente em 1771-01. O gerador v3 sorteia em outra ordem,
  // então a mesma semente dá outro mundo e o jogador volta para a escolha de país.
  1: (s) => newGame1771(s.seed),
  2: (s) => newGame1771(s.seed),
  // v3 → v4: mantém a partida e acrescenta a política da 2b (mesmo rng do gerador)
  3: (s) => {
    addIndustry(s.world); // initPolitics lê o PIB com a indústria: sem os campos, pesos e Ψ viram NaN
    for (const c of s.world.countries) {
      c.fiscal.legalRatio = 15.5;
      fillHistory(c);
      c.econ.companyLoss = 0;
      c.policy.target = { ...c.policy.rates };
      c.pol = null;
    }
    initPolitics(s.world, s.seed, s.year, s.tickIndex);
    return { ...s, schemaVersion: 4, events: [] };
  },
  // v4 → v5: o histórico recomeça vazio e se preenche a partir do próximo tick
  4: (s) => ({ ...s, schemaVersion: 5, history: [], quarters: [] }),
  // v5 → v6: θ nasce em 0 e ganha a última coluna do histórico; os fechamentos recomeçam, porque as cópias não têm os campos
  5: (s) => {
    addIndustry(s.world);
    return { ...s, schemaVersion: 6, history: s.history.map((row: number[]) => [...row, 0]), quarters: [] };
  },
};

export function migrate(raw: any): GameState {
  let s = raw;
  while (s?.schemaVersion < SCHEMA_VERSION) {
    const m = migrations[s.schemaVersion];
    if (!m) throw new Error(`Save sem migração a partir da versão ${s.schemaVersion}`);
    s = m(s);
  }
  if (s?.schemaVersion !== SCHEMA_VERSION) throw new Error(`Versão de save desconhecida: ${s?.schemaVersion}`);
  return s;
}

export const serialize = (s: GameState) => JSON.stringify(s);
export const deserialize = (json: string) => migrate(JSON.parse(json));
