import { SCHEMA_VERSION, type GameState } from './types.ts';

/** Migrações: chave = versão de origem; cada uma leva à versão seguinte. */
const migrations: Record<number, (s: any) => any> = {};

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
