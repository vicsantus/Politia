/** IndexedDB de mentira, em memória: só o que src/worker/db.ts usa. `stores` são os dados; `version` 0 é um aparelho novo. */
export function fakeIdb(version = 0, stores: Record<string, Map<string, unknown>> = {}) {
  const box = { version, stores, full: false };
  const later = (fn: () => void) => void setTimeout(fn);
  let waiting = 0; // pedidos sem resposta: como no banco de verdade, a transação só fecha depois deles
  const request = (value: () => unknown) => {
    const req: any = { result: undefined };
    waiting++;
    later(() => ((req.result = value()), waiting--, req.onsuccess?.()));
    return req;
  };
  const store = (name: string) => {
    const m = box.stores[name];
    return {
      put: (v: unknown, k: string) => { const copy = structuredClone(v); return request(() => void (box.full || m.set(k, copy))); },
      get: (k: string) => request(() => structuredClone(m.get(k))),
      getAll: () => request(() => [...m.values()].map((v) => structuredClone(v))),
      getAllKeys: () => request(() => [...m.keys()]),
      delete: (k: string) => request(() => void m.delete(k)),
    };
  };
  const db = {
    close() {},
    objectStoreNames: { contains: (n: string) => n in box.stores },
    createObjectStore: (n: string) => ((box.stores[n] = new Map()), store(n)),
    transaction(_: string[], mode: string) {
      const tx: any = { error: null, objectStore: store };
      const end = () => (waiting ? void setTimeout(end, 1) : box.full && mode === 'readwrite' ? ((tx.error = new Error('sem espaço')), tx.onabort?.()) : tx.oncomplete?.());
      setTimeout(end, 5);
      return tx;
    },
  };
  const indexedDB = {
    open(_: string, v: number) {
      const req: any = { result: db, transaction: { objectStore: store } };
      later(() => {
        const old = box.version;
        box.version = v;
        if (old < v) req.onupgradeneeded?.();
        const ready = () => (waiting ? void setTimeout(ready, 1) : req.onsuccess?.());
        setTimeout(ready, old < v ? 5 : 0);
      });
      return req;
    },
  };
  return { box, indexedDB };
}
