// v2: geografia com margem de mar; saves v1 apontam para polígonos que não existem mais
export const SCHEMA_VERSION = 2;

export type Archetype = 'maritimo' | 'continental' | 'agrario' | 'cidade' | 'colonia' | 'fronteira';
export type ColonyType = 'povoamento' | 'plantation' | 'extrativa' | 'entreposto';
export type Currency = 'MET' | 'BIM' | 'METROPOLE' | 'ESCAMBO';
/** 0 temperado, 1 subtropical, 2 tropical */
export type Biome = 0 | 1 | 2;

/** Dados por província (doc 4). Mar tem owner = -1 e land = false. */
export interface Province {
  land: boolean;
  owner: number;
  continent: number;
  elevation: number; // 0–1
  biome: Biome;
  coastal: boolean;
  river: number; // 0–1, fluxo acumulado normalizado
  arable: number; // 0–1
  coal: number; // 0–1, bacia carbonífera
  metals: number; // 0–1, prata/ouro
  plantation: number; // 0–1, aptidão
  settlerMortality: number; // mortes por 1.000 colonos/ano (B4)
  pop: number; // milhões
}

/** Atributos de partida da Tabela B5.1 (doc 9). */
export interface Country {
  id: number;
  name: string;
  archetype: Archetype;
  capital: number;
  metropole: number; // -1 se não for colônia
  colonyType: ColonyType | null;
  pop: number; // milhões
  gdpPerCap: number; // US$ PPC 2021
  cest: number;
  kcad: number;
  coal: number;
  uknow: number;
  gguild: number;
  privest: number;
  wageRatio: number; // WR_bb (Allen)
  phiCred: number; // credibilidade soberana Φ_cred
  forcedLabor: number; // s_forced, fração da força de trabalho
  regime: string; // rótulo da Tabela B3.1
  currency: Currency;
  centralBank: boolean;
  debtPct: number; // % do PIB
}

export interface Global {
  perezEra: number;
  yFrontier: number;
  normTerritorialIntegrity: number;
  normDecolonization: number;
  globalMetallicRatio: number;
  globalWaveRev: number;
}

export interface World {
  global: Global;
  countries: Country[];
  provinces: Province[];
}

export interface GameState {
  schemaVersion: number;
  scenario: '1771';
  seed: number;
  tickIndex: number; // meses desde o início
  year: number;
  month: number; // 1–12
  playerId: number; // -1 enquanto o jogador não escolheu
  world: World;
}

/** Geometria fixa do mapa. Recalculada pela semente; não vai para o save. */
export interface Geometry {
  width: number;
  height: number;
  paths: string[];
  centroids: [number, number][];
  neighbors: number[][];
  /** Arestas Voronoi compartilhadas: [i, j, x1, y1, x2, y2] em sequência. */
  edges: number[];
}
