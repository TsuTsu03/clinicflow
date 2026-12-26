import type { StoredEvent } from "@/domain/audit";

/** Where the event log lives. */
export interface LogStorage {
  read(): Promise<unknown[]>;
  /** Adds all the events or none. False means another tab already used one of the sequence numbers. */
  append(events: StoredEvent[]): Promise<boolean>;
  /** Overwrites one entry in place. Only the tamper demo needs this. */
  put(event: StoredEvent): Promise<void>;
  replaceAll(events: StoredEvent[]): Promise<void>;
}

const STORE = "events";

export async function openIndexedDb(name = "clinicflow"): Promise<LogStorage> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(name, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: "seq" });
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });

  /** Resolves once the browser has committed the whole transaction. */
  const write = (work: (events: IDBObjectStore) => void) =>
    new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });

  return {
    read: () =>
      new Promise((resolve, reject) => {
        const all = db.transaction(STORE).objectStore(STORE).getAll();
        all.onsuccess = () => resolve(all.result);
        all.onerror = () => reject(all.error);
      }),
    append: (events) =>
      // `add` fails on a key that exists, which aborts the transaction and leaves the log untouched.
      write((store) => events.forEach((e) => store.add(e))).then(
        () => true,
        (error: DOMException | null) => {
          if (error?.name === "ConstraintError") return false;
          throw error;
        },
      ),
    put: (event) => write((store) => store.put(event)),
    replaceAll: (events) =>
      write((store) => {
        store.clear();
        events.forEach((e) => store.add(e));
      }),
  };
}

/** Used when the browser refuses storage, for example in some private windows. */
export function memoryStorage(log: unknown[] = []): LogStorage {
  const bySeq = (seq: number) => (log as StoredEvent[]).findIndex((e) => e.seq === seq);
  return {
    read: async () => structuredClone(log),
    append: async (events) => {
      if (events.some((e) => bySeq(e.seq) >= 0)) return false;
      log.push(...events);
      return true;
    },
    put: async (event) => void (log[bySeq(event.seq)] = event),
    replaceAll: async (events) => void log.splice(0, log.length, ...events),
  };
}
