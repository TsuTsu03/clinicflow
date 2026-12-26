import { beforeAll, describe, expect, it } from "vitest";
import { GENESIS, seal, type StoredEvent, verify } from "./audit";
import { replay } from "./clinic";
import { buildSeed } from "./seed";
import { addDays, dateOf } from "./schedule";
import { desk, NOW } from "./testing";

let log: StoredEvent[];
beforeAll(async () => {
  log = await seal(undefined, ["a", "b", "c", "d"].map((id) => ({ type: "confirmed", id })), desk, NOW.toISOString());
});

describe("hash chain", () => {
  it("links each entry to the one before", async () => {
    expect(log[0].prevHash).toBe(GENESIS);
    expect(log[2].prevHash).toBe(log[1].hash);
    expect(await verify(log)).toEqual({ ok: true, count: 4 });
  });

  it("still verifies after a round trip through storage", async () => {
    expect((await verify(JSON.parse(JSON.stringify(log)))).ok).toBe(true);
  });

  it("points at the entry whose content was changed", async () => {
    const edited = log.with(1, { ...log[1], actor: { id: "chen", role: "doctor" } });
    expect(await verify(edited)).toEqual({ ok: false, seq: 2, problem: "content-changed" });
  });

  it("points at the next entry when the editor also recalculated the hash", async () => {
    const [forged] = await seal(log[0], [{ type: "cancelled", id: "b" }], desk, NOW.toISOString());
    expect(await verify(log.with(1, forged))).toEqual({ ok: false, seq: 3, problem: "link-broken" });
  });

  it("notices a removed entry", async () => {
    expect(await verify(log.toSpliced(2, 1))).toEqual({ ok: false, seq: 3, problem: "missing-entry" });
  });
});

describe("demo data", () => {
  // Every weekday, since doctors have different days off, and early, midday and late clocks.
  const moments = [0, 1, 2, 3, 4, 5, 6].flatMap((d) => [6, 12, 22].map((h) => new Date(2026, 0, 4 + d, h, 20)));

  it.each(moments)("is valid and usable at %s", async (now) => {
    const seed = await buildSeed(now);
    const today = dateOf(now);
    const visits = [...replay(seed).visits.values()];
    expect((await verify(seed)).ok).toBe(true);
    expect(seed.every((e) => new Date(e.at) <= now)).toBe(true);
    expect(visits.filter((v) => v.date === today && v.status !== "waitlisted").length).toBeGreaterThan(15);
    for (const date of [today, addDays(today, 1)]) expect(visits.filter((v) => v.date === date && v.status === "waitlisted")).toHaveLength(2);
  });
});
