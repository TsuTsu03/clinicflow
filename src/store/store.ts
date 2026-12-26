import { can } from "@/domain/access";
import { seal, type StoredEvent, verify } from "@/domain/audit";
import { decide, evolve, replay } from "@/domain/clinic";
import { buildSeed } from "@/domain/seed";
import type { Actor, ClinicState, Command, EventBody, Result } from "@/domain/types";
import { parseLog } from "./parse";
import type { LogStorage } from "./storage";

export interface Snapshot {
  log: StoredEvent[];
  state: ClinicState;
  /** Set when stored data could not be read and the demo data was put back. */
  recovered: boolean;
}

interface Environment {
  storage: LogStorage;
  now?: () => Date;
  /** Missing in very old browsers. The unique sequence number still prevents double commits without it. */
  locks?: LockManager;
  /** Missing in very old browsers. Other tabs then catch up when they regain focus. */
  channel?: BroadcastChannel;
}

const HOUR = 3_600_000;
const shiftTime = (e: StoredEvent, ms: number): StoredEvent => ({ ...e, at: new Date(Date.parse(e.at) + ms).toISOString() });

export function createStore({ storage, now = () => new Date(), locks, channel }: Environment) {
  let snapshot: Snapshot | null = null;
  let recovered = false;
  const listeners = new Set<() => void>();

  const publish = (next: Snapshot) => {
    snapshot = next;
    listeners.forEach((notify) => notify());
  };

  const exclusively = <T>(work: () => Promise<T>): Promise<T> =>
    locks ? (locks.request("clinicflow-log", work) as Promise<T>) : work();

  /** Reads the log, or puts the demo data back if there is none or it cannot be used. */
  async function load(): Promise<Snapshot> {
    const rows = await storage.read();
    if (rows.length) {
      const log = parseLog(rows);
      if (log) {
        try {
          return { log, state: replay(log), recovered };
        } catch {
          // A valid shape can still describe something impossible, such as completing a cancelled visit.
        }
      }
      recovered = true;
    }
    const log = await buildSeed(now());
    await storage.replaceAll(log);
    return { log, state: replay(log), recovered };
  }

  const reload = () => exclusively(async () => publish(await load()));

  /** Runs a change against the stored log under the lock, then tells every tab. */
  const change = <T>(work: (current: Snapshot) => Promise<T>) =>
    exclusively(async () => {
      const result = await work(await load());
      publish(await load());
      channel?.postMessage("changed");
      return result;
    });

  channel?.addEventListener("message", () => void reload());

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    reload,

    /** The only way to change the clinic. */
    async dispatch(actor: Actor, command: Command): Promise<Result<EventBody[]>> {
      try {
        return await exclusively(async () => {
          for (;;) {
            const current = await load();
            const at = now();
            const decision = decide(current.state, command, actor, at);
            if (!decision.ok) {
              publish(current);
              return decision;
            }
            const iso = at.toISOString();
            const added = await seal(current.log.at(-1), decision.value, actor, iso);
            // Without Web Locks another tab may have written since the read. Look again and decide again.
            if (!(await storage.append(added))) continue;
            publish({
              ...current,
              log: [...current.log, ...added],
              state: decision.value.reduce((state, body) => evolve(state, body, iso), current.state),
            });
            channel?.postMessage("changed");
            return decision;
          }
        });
      } catch {
        return { ok: false, error: { code: "storage-failed" } };
      }
    },

    /** Checks the log as stored right now, not the copy on screen. */
    async verify() {
      await reload();
      return verify(snapshot!.log);
    },

    reset: () =>
      change(async () => {
        recovered = false;
        await storage.replaceAll(await buildSeed(now()));
      }),

    /** Demo only: quietly moves one stored timestamp back an hour, the way someone with storage access could. */
    tamper: (actor: Actor) =>
      change(async ({ log }) => {
        const target = log[Math.floor(log.length / 2)];
        if (!can(actor, "tamper-audit").allowed || !(await verify(log)).ok) return null;
        await storage.put(shiftTime(target, -HOUR));
        return target.seq;
      }),

    /** Undoes the demo edit. The entry's own hash proves the original is back. */
    restore: (actor: Actor) =>
      change(async ({ log }) => {
        const check = await verify(log);
        const broken = !check.ok && log.find((e) => e.seq === check.seq);
        if (!can(actor, "tamper-audit").allowed || !broken) return false;
        const original = shiftTime(broken, HOUR);
        if (!(await verify(log.with(log.indexOf(broken), original))).ok) return false;
        await storage.put(original);
        return true;
      }),
  };
}

export type ClinicStore = ReturnType<typeof createStore>;
