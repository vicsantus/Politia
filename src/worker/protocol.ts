import type { Command, CommandBody } from '../engine/commands.ts';
import type { BlocState, ComeconState, Country, DiplomacyState, GameEvent, GameState, Geometry, Global, HegemonyState, Legacy, Province, Scenario, WarState, World } from '../engine/types.ts';

export type Speed = 1 | 2 | 4 | 8;
/** Um save na lista. `game` junta os saves da mesma partida; `auto` é o que o jogo regrava sozinho; `size` é o tamanho aproximado em bytes. */
export interface SaveMeta { id: string; game: string; auto: boolean; scenario: Scenario; year: number; month: number; seed: number; country: string; savedAt: number; size: number }

export type ToWorker =
  | { type: 'newGame'; seed: number; scenario: Scenario }
  | { type: 'choose'; playerId: number }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'speed'; speed: Speed }
  | { type: 'command'; body: CommandBody }
  | { type: 'save'; auto?: boolean } // auto: regrava o save automático, se algo mudou; sem ele, guarda um ponto novo
  | { type: 'load'; id: string }
  | { type: 'delete'; ids: string[] }
  | { type: 'leave' } // guarda a partida antes de o jogador fechar o jogo
  | { type: 'listSaves' };

export interface Clock { tickIndex: number; year: number; month: number; running: boolean; speed: Speed }

/** Só do país do jogador: ordens que ainda não valem, histórico e fechamentos trimestrais (explain.ts). */
export interface PlayerData { queue: Command[]; history: number[][]; quarters: Country[]; legacy: Legacy }

export type FromWorker =
  | { type: 'world'; seed: number; scenario: Scenario; playerId: number; geometry: Geometry; world: World }
  // a cada tick e a cada ordem; as províncias só vêm quando janeiro as refaz ou uma fronteira muda. O país do jogador muda na secessão
  | ({ type: 'snapshot'; clock: Clock; playerId: number; handover: GameState['handover']; countries: Country[]; global: Global; dip: DiplomacyState; war: WarState; hegemony: HegemonyState; bloc: BlocState; comecon: ComeconState; provinces?: Province[]; events: GameEvent[] } & PlayerData)
  | { type: 'saves'; saves: SaveMeta[]; saved?: boolean } // do mais recente ao mais antigo; saved: responde ao botão Salvar
  | { type: 'left' }
  | { type: 'error'; message: string };
