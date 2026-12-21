import type { Command, CommandBody } from '../engine/commands.ts';
import type { Country, DiplomacyState, GameEvent, Geometry, Global, Province, World } from '../engine/types.ts';

export type Speed = 1 | 2 | 4 | 8;
export type SlotKey = 'slot1' | 'auto';
export interface SaveMeta { year: number; month: number; seed: number; country: string; savedAt: number }

export type ToWorker =
  | { type: 'newGame'; seed: number }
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
export interface PlayerData { queue: Command[]; history: number[][]; quarters: Country[] }

export type FromWorker =
  | { type: 'world'; seed: number; playerId: number; geometry: Geometry; world: World }
  // a cada tick e a cada ordem; as províncias só vêm quando janeiro as refaz
  | ({ type: 'snapshot'; clock: Clock; countries: Country[]; global: Global; dip: DiplomacyState; provinces?: Province[]; events: GameEvent[] } & PlayerData)
  | { type: 'saves'; saves: Partial<Record<SlotKey, SaveMeta>> }
  | { type: 'error'; message: string };
