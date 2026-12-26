import type { Actor, EventBody } from "./types";

export interface StoredEvent {
  /** 1, 2, 3 and so on, with no gaps. */
  seq: number;
  at: string;
  actor: Actor;
  body: EventBody;
  prevHash: string;
  hash: string;
}

export const GENESIS = "0".repeat(64);

async function hashOf(e: Omit<StoredEvent, "hash">): Promise<string> {
  // An array fixes the field order; `body` keeps its own order through storage.
  const text = JSON.stringify([e.seq, e.at, e.actor.role, e.actor.id, e.body, e.prevHash]);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Seals new events onto the end of a log. */
export async function seal(
  last: StoredEvent | undefined,
  bodies: EventBody[],
  actor: Actor,
  at: string,
): Promise<StoredEvent[]> {
  const sealed: StoredEvent[] = [];
  for (const body of bodies) {
    const prev = sealed.at(-1) ?? last;
    const event = { seq: (prev?.seq ?? 0) + 1, at, actor, body, prevHash: prev?.hash ?? GENESIS };
    sealed.push({ ...event, hash: await hashOf(event) });
  }
  return sealed;
}

export type Verification =
  | { ok: true; count: number }
  | { ok: false; seq: number; problem: "missing-entry" | "content-changed" | "link-broken" };

/** Walks the chain from the start and reports the first entry that does not hold. */
export async function verify(log: StoredEvent[]): Promise<Verification> {
  let prevHash = GENESIS;
  for (const [i, e] of log.entries()) {
    if (e.seq !== i + 1) return { ok: false, seq: i + 1, problem: "missing-entry" };
    if (e.hash !== (await hashOf(e))) return { ok: false, seq: e.seq, problem: "content-changed" };
    if (e.prevHash !== prevHash) return { ok: false, seq: e.seq, problem: "link-broken" };
    prevHash = e.hash;
  }
  return { ok: true, count: log.length };
}
