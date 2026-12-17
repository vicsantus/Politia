import type { CommandBody } from '../engine/commands.ts';
import type { Country, GameEvent, Geometry, World } from '../engine/types.ts';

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

export type FromWorker =
  | { type: 'world'; seed: number; playerId: number; geometry: Geometry; world: World }
  | { type: 'snapshot'; clock: Clock; countries: Country[]; events: GameEvent[] } // a cada tick; províncias só mudam com 'world'
  | { type: 'saves'; saves: Partial<Record<SlotKey, SaveMeta>> }
  | { type: 'error'; message: string };
