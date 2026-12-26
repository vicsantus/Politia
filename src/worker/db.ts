// IndexedDB pela API nativa. 'saves' guarda o jogo inteiro (~700 KB); 'metas', com a mesma chave, só o que a lista de partidas mostra.
import type { Command } from '../engine/commands.ts';
import type { Scenario } from '../engine/types.ts';
import type { SaveMeta } from './protocol.ts';

export interface SaveBody { data: string; queue?: Command[] } // saves da 2b não tinham fila

/** Até a v1 havia dois espaços fixos, 'slot1' e 'auto'. Eles ficam onde estão: só ganham uma linha na lista, na mesma partida se forem do mesmo mundo e país. */
function adopt(id: string, v: SaveBody & { meta: Pick<SaveMeta, 'year' | 'month' | 'seed' | 'country' | 'savedAt'> }): SaveMeta {
  const scenario = (/"scenario":"(\d+)"/.exec(v.data)?.[1] ?? '1771') as Scenario;
  return { ...v.meta, id, game: `${v.meta.seed}-${v.meta.country}`, auto: false, scenario, size: v.data.length };
}

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('politia', 2);
    req.onupgradeneeded = () => {
      const db = req.result, old = db.objectStoreNames.contains('saves');
      const metas = db.createObjectStore('metas');
      if (!old) return void db.createObjectStore('saves');
      const saves = req.transaction!.objectStore('saves'), keys = saves.getAllKeys(), values = saves.getAll();
      values.onsuccess = () => keys.result.forEach((k, i) => metas.put(adopt(String(k), values.result[i]), k));
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

/** Só termina quando a transação fecha: falta de espaço aparece no fim dela, e não no pedido. */
async function run<T>(mode: IDBTransactionMode, fn: (tx: IDBTransaction) => IDBRequest<T> | void): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(['saves', 'metas'], mode), req = fn(tx);
    tx.oncomplete = () => resolve(req?.result as T);
    tx.onabort = tx.onerror = () => reject(tx.error ?? new Error('O aparelho não gravou o save.'));
  }).finally(() => db.close());
}

export const putSave = (meta: SaveMeta, body: SaveBody) => run<void>('readwrite', (tx) => (tx.objectStore('saves').put(body, meta.id), void tx.objectStore('metas').put(meta, meta.id)));
export const getSave = (id: string) => run<SaveBody | undefined>('readonly', (tx) => tx.objectStore('saves').get(id));
export const listMetas = () => run<SaveMeta[]>('readonly', (tx) => tx.objectStore('metas').getAll());
export const dropSaves = (ids: string[]) => run<void>('readwrite', (tx) => ids.forEach((id) => (tx.objectStore('saves').delete(id), tx.objectStore('metas').delete(id))));
