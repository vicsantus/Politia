// IndexedDB pela API nativa: um store 'saves', chave = slot.
const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('politia', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('saves');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction('saves', mode).objectStore('saves'));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).finally(() => db.close());
}

export const dbPut = (key: string, value: unknown) => run('readwrite', (s) => s.put(value, key));
export const dbGet = <T>(key: string) => run<T | undefined>('readonly', (s) => s.get(key));
