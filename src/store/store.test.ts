import "fake-indexeddb/auto";
import { describe, expect, it, vi } from "vitest";
import { verify } from "@/domain/audit";
import { PATIENTS } from "@/domain/directory";
import { book, DAY, desk, NOW, reyes, santos, waitlist } from "@/domain/testing";
import type { Command } from "@/domain/types";
import { type LogStorage, memoryStorage, openIndexedDb } from "./storage";
import { createStore } from "./store";

let databases = 0;
const newDatabase = () => openIndexedDb(`test-${databases++}`);
const FREE = { date: "2026-01-20", start: 540 };
const now = () => NOW;

async function ready(storage: LogStorage, extra: Partial<Parameters<typeof createStore>[0]> = {}) {
  const store = createStore({ storage, now, ...extra });
  await store.reload();
  return store;
}
const visitsAt = (store: Awaited<ReturnType<typeof ready>>, { date, start }: typeof FREE) =>
  [...store.getSnapshot()!.state.visits.values()].filter((v) => v.date === date && v.start === start && v.status !== "cancelled");

describe("20 bookings for one slot", () => {
  const race = (stores: Awaited<ReturnType<typeof ready>>[]) =>
    Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        stores[i % stores.length].dispatch(desk, book(`race-${i}`, { ...FREE, patientId: PATIENTS[i % PATIENTS.length].id })),
      ),
    );

  it.each([
    ["with Web Locks", navigator.locks],
    ["without Web Locks", undefined],
  ])("gives exactly one winner %s", async (_name, locks) => {
    const storage = await newDatabase();
    const store = await ready(storage, { locks });
    const results = await race([store]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    for (const r of results)
      if (!r.ok) expect(r.error).toMatchObject({ code: "clash", clashes: expect.arrayContaining([expect.objectContaining({ kind: "doctor" })]) });
    expect(visitsAt(store, FREE)).toHaveLength(1);
    expect((await verify(store.getSnapshot()!.log)).ok).toBe(true);
  });

  it("gives exactly one winner when two tabs share the database and neither has locks", async () => {
    const name = `test-${databases++}`;
    const tabs = [await ready(await openIndexedDb(name)), await ready(await openIndexedDb(name))];
    const results = await race(tabs);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    await tabs[0].reload();
    expect(visitsAt(tabs[0], FREE)).toHaveLength(1);
    expect((await verify(tabs[0].getSnapshot()!.log)).ok).toBe(true);
  });
});

describe("two tabs", () => {
  it("shows a change made in the other tab", async () => {
    const storage = await newDatabase();
    const name = `clinicflow-test-${databases}`;
    const [here, there] = [new BroadcastChannel(name), new BroadcastChannel(name)];
    const a = await ready(storage, { channel: here });
    const b = await ready(storage, { channel: there });
    await a.dispatch(desk, book("x", FREE));
    await vi.waitFor(() => expect(visitsAt(b, FREE)).toHaveLength(1));
    here.close();
    there.close();
  });

  it("rejects a command from a tab that has not caught up", async () => {
    const storage = await newDatabase();
    const [a, b] = [await ready(storage), await ready(storage)];
    await a.dispatch(desk, book("x", FREE));
    await b.reload();
    await a.dispatch(desk, { type: "confirm", id: "x", version: 1 });
    expect(await b.dispatch(desk, { type: "cancel", id: "x", version: 1 })).toEqual({
      ok: false,
      error: { code: "stale", expected: 1, actual: 2 },
    });
    expect(b.getSnapshot()!.state.visits.get("x")?.status).toBe("confirmed");
  });
});

describe("storage", () => {
  it("keeps changes for the next visit", async () => {
    const storage = await newDatabase();
    await (await ready(storage)).dispatch(desk, book("x", FREE));
    expect(visitsAt(await ready(storage), FREE)).toHaveLength(1);
  });

  it("saves a cancellation and its waitlist promotion together", async () => {
    const store = await ready(memoryStorage());
    const later = { date: "2026-01-20" };
    const commands: Command[] = [book("x", FREE), { ...waitlist("w", "kim"), ...later } as Command, { type: "cancel", id: "x", version: 1 }];
    for (const c of commands) expect((await store.dispatch(desk, c)).ok).toBe(true);
    expect(store.getSnapshot()!.log.slice(-2).map((e) => e.body.type)).toEqual(["cancelled", "promoted"]);
    expect(visitsAt(store, FREE)[0].id).toBe("w");
  });

  it.each([
    ["rows that are not events", [{ seq: 1, nonsense: true }]],
    ["an unknown doctor", [{ seq: 1, at: NOW.toISOString(), actor: desk, prevHash: "", hash: "", body: { type: "status-set", id: "nobody", status: "out" } }]],
    ["steps that cannot happen", [{ seq: 1, at: NOW.toISOString(), actor: desk, prevHash: "", hash: "", body: { type: "completed", id: "ghost" } }]],
    ["null", [null]],
  ])("recovers from %s by restoring the demo data and saying so", async (_name, rows) => {
    const store = await ready(memoryStorage(rows));
    expect(store.getSnapshot()!.recovered).toBe(true);
    expect(store.getSnapshot()!.state.visits.size).toBeGreaterThan(20);
    expect((await store.dispatch(desk, book("x", FREE))).ok).toBe(true);
  });

  it("reports a failed save and changes nothing", async () => {
    const storage = memoryStorage();
    const store = await ready(storage);
    storage.append = async () => {
      throw new DOMException("full", "QuotaExceededError");
    };
    expect(await store.dispatch(desk, book("x", FREE))).toEqual({ ok: false, error: { code: "storage-failed" } });
    expect(visitsAt(store, FREE)).toHaveLength(0);
  });

  it("puts the demo data back on reset", async () => {
    const store = await ready(await newDatabase());
    await store.dispatch(desk, book("x", FREE));
    await store.reset();
    expect(visitsAt(store, FREE)).toHaveLength(0);
  });
});

describe("tamper demo", () => {
  it("breaks the chain at the edited entry and restore repairs exactly that", async () => {
    const store = await ready(await newDatabase());
    const before = store.getSnapshot()!.log;
    const seq = await store.tamper(desk);
    expect(await verify(store.getSnapshot()!.log)).toEqual({ ok: false, seq, problem: "content-changed" });
    expect(await store.restore(desk)).toBe(true);
    expect(store.getSnapshot()!.log).toEqual(before);
  });

  it("is refused for doctors and patients", async () => {
    const store = await ready(memoryStorage());
    expect(await store.tamper(reyes)).toBeNull();
    expect(await store.tamper(santos)).toBeNull();
    expect((await verify(store.getSnapshot()!.log)).ok).toBe(true);
  });
});

it("uses a day the demo data leaves free for these tests", async () => {
  expect(FREE.date > DAY).toBe(true);
  expect(visitsAt(await ready(memoryStorage()), FREE)).toHaveLength(0);
});
