import type { Command, CommandBody } from '../engine/commands.ts';
import type { BlocState, Country, DiplomacyState, GameEvent, GameState, Geometry, Global, HegemonyState, Legacy, Province, Scenario, WarState, World } from '../engine/types.ts';

export type Speed = 1 | 2 | 4 | 8;
export type SlotKey = 'slot1' | 'auto';
export interface SaveMeta { year: number; month: number; seed: number; country: string; savedAt: number }

export type ToWorker =
  | { type: 'newGame'; seed: number; scenario: Scenario }
  | { type: 'choose'; playerId: number }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'speed'; speed: Speed }
  | { type: 'command'; body: CommandBody }
  | { type: 'save' }
  | { type: 'load'; slot: SlotKey }
  | { type: 'listSaves' };

export interface Clock { tickIndex: number; year: number; month: number; running: boolean; speed: Speed }

/** Só do país do jogador: ordens que ainda não valem, histórico e fechamentos trimestrais (explain.ts). */
export interface PlayerData { queue: Command[]; history: number[][]; quarters: Country[]; legacy: Legacy }

export type FromWorker =
  | { type: 'world'; seed: number; scenario: Scenario; playerId: number; geometry: Geometry; world: World }
  // a cada tick e a cada ordem; as províncias só vêm quando janeiro as refaz ou uma fronteira muda. O país do jogador muda na secessão
  | ({ type: 'snapshot'; clock: Clock; playerId: number; handover: GameState['handover']; countries: Country[]; global: Global; dip: DiplomacyState; war: WarState; hegemony: HegemonyState; bloc: BlocState; provinces?: Province[]; events: GameEvent[] } & PlayerData)
  | { type: 'saves'; saves: Partial<Record<SlotKey, SaveMeta>> }
  | { type: 'error'; message: string };
