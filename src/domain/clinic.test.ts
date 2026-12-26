import { describe, expect, it } from "vitest";
import { commandsFor, decide, EMPTY, evolve } from "./clinic";
import { applyAll, book, chen, DAY, desk, NOW, reyes, run, waitlist } from "./testing";
import type { Actor, Command } from "./types";

const act = (type: "confirm" | "check-in" | "start" | "complete" | "cancel", version: number, id = "a"): Command => ({ type, id, version });
const errorOf = (state = EMPTY, command: Command, actor: Actor = desk) => {
  const result = decide(state, command, actor, NOW);
  return result.ok ? null : result.error;
};

describe("visit life cycle", () => {
  it("goes from booked to completed, and the doctor's status follows", () => {
    const started = run([[book("a")], [act("confirm", 1)], [act("check-in", 2)], [act("start", 3), reyes]]);
    expect(started.visits.get("a")).toMatchObject({ status: "in-progress", version: 4 });
    expect(started.doctors.get("reyes")?.status).toBe("in-consultation");

    const done = run([[act("complete", 4), reyes]], started);
    expect(done.visits.get("a")?.status).toBe("completed");
    expect(done.doctors.get("reyes")?.status).toBe("available");
  });

  it.each([
    ["complete a visit that has not started", [], act("complete", 1), reyes, "booked", "completed"],
    ["start a visit before check-in", [], act("start", 1), reyes, "booked", "started"],
    ["check in a cancelled visit", [act("cancel", 1)], act("check-in", 2), desk, "cancelled", "checked-in"],
    ["cancel twice", [act("cancel", 1)], act("cancel", 2), desk, "cancelled", "cancelled"],
    ["reschedule after check-in", [act("check-in", 1)], { type: "reschedule", id: "a", version: 2, date: DAY, start: 900 }, desk, "checked-in", "rescheduled"],
  ] as [string, Command[], Command, Actor, string, string][])("refuses to %s", (_name, before, command, actor, from, event) => {
    const state = run([[book("a")], ...before.map((c): [Command] => [c])]);
    expect(errorOf(state, command, actor)).toEqual({ code: "illegal-transition", from, event });
  });

  it("refuses to replay a log that contains an impossible step", () => {
    const state = run([[book("a")]]);
    expect(() => evolve(state, { type: "completed", id: "a" }, NOW.toISOString())).toThrow(/Illegal event/);
  });

  it("lets a doctor see one patient at a time and blocks a status change meanwhile", () => {
    const state = run([
      [book("a")],
      [book("b", { patientId: "kim", start: 660 })],
      [act("check-in", 1, "a")],
      [act("check-in", 1, "b")],
      [act("start", 2, "a"), reyes],
    ]);
    expect(errorOf(state, act("start", 2, "b"), reyes)).toEqual({ code: "visit-in-progress" });
    const version = state.doctors.get("reyes")!.version;
    expect(errorOf(state, { type: "set-status", id: "reyes", version, status: "on-break" }, reyes)).toEqual({ code: "visit-in-progress" });
  });

  it("checks patients in only on the day of the visit", () => {
    const state = run([[book("a", { date: "2026-01-08" })]]);
    expect(errorOf(state, act("check-in", 1))).toEqual({ code: "wrong-day" });
    expect(commandsFor(desk, state.visits.get("a")!, NOW)).toEqual(["confirm", "reschedule", "cancel"]);
  });

  it("offers only the actions that are legal and allowed", () => {
    const visit = run([[book("a")], [act("check-in", 1)]]).visits.get("a")!;
    expect(commandsFor(desk, visit, NOW)).toEqual(["cancel"]);
    expect(commandsFor(reyes, visit, NOW)).toEqual(["start", "cancel"]);
    expect(commandsFor(chen, visit, NOW)).toEqual([]);
  });
});

describe("optimistic concurrency", () => {
  it("rejects a command based on an older version of the visit", () => {
    const state = run([[book("a")], [act("confirm", 1)]]);
    expect(errorOf(state, act("cancel", 1))).toEqual({ code: "stale", expected: 1, actual: 2 });
  });

  it("rejects a second booking that reuses an id, so a repeated click books once", () => {
    expect(errorOf(run([[book("a")]]), book("a", { start: 900 }))).toEqual({ code: "stale", expected: 0, actual: 1 });
  });

  it("rejects a doctor status based on an older version", () => {
    const state = run([[{ type: "set-status", id: "reyes", version: 0, status: "available" }]]);
    expect(errorOf(state, { type: "set-status", id: "reyes", version: 0, status: "out" })).toMatchObject({ code: "stale" });
  });
});

describe("waitlist", () => {
  const cancelled = (...commands: [Command][]) => {
    const state = run(commands);
    const result = decide(state, act("cancel", 1), desk, NOW);
    if (!result.ok) throw new Error(result.error.code);
    return { events: result.value, state: applyAll(state, result.value) };
  };

  it("gives a cancelled slot to the first waiting patient", () => {
    const { events, state } = cancelled([book("a")], [waitlist("w1", "kim")], [waitlist("w2", "park")]);
    expect(events).toEqual([{ type: "cancelled", id: "a" }, { type: "promoted", id: "w1", start: 600 }]);
    expect(state.visits.get("w1")).toMatchObject({ status: "booked", start: 600 });
    expect(state.visits.get("w2")?.status).toBe("waitlisted");
  });

  it("skips someone whose longer visit does not fit the gap", () => {
    const { state } = cancelled(
      [book("a")],
      [book("next", { patientId: "tan", start: 630 })],
      [waitlist("w1", "park", "new-patient")],
      [waitlist("w2", "kim")],
    );
    expect(state.visits.get("w1")?.status).toBe("waitlisted");
    expect(state.visits.get("w2")?.status).toBe("booked");
  });

  it("skips someone who is with another doctor at that time", () => {
    const { state } = cancelled(
      [book("a")],
      [book("busy", { patientId: "kim", doctorId: "chen" })],
      [waitlist("w1", "kim")],
      [waitlist("w2", "park")],
    );
    expect(state.visits.get("w1")?.status).toBe("waitlisted");
    expect(state.visits.get("w2")?.status).toBe("booked");
  });

  it("counts a doctor who shares the freed room", () => {
    const { state } = cancelled(
      [book("a", { doctorId: "osei", start: 660 })],
      [{ ...waitlist("w1", "kim"), doctorId: "liu" } as Command],
    );
    expect(state.visits.get("w1")).toMatchObject({ status: "booked", start: 660, roomId: "Room 2" });
  });

  it("also fills the gap left by a rescheduled visit", () => {
    const state = run([[book("a")], [waitlist("w1", "kim")], [{ type: "reschedule", id: "a", version: 1, date: DAY, start: 900 }]]);
    expect(state.visits.get("a")).toMatchObject({ status: "booked", start: 900 });
    expect(state.visits.get("w1")).toMatchObject({ status: "booked", start: 600 });
  });

  it("does not promote anyone into a time that has passed", () => {
    const state = run([[book("a")], [waitlist("w1", "kim")]]);
    const result = decide(state, act("cancel", 1), desk, new Date(2026, 0, 7, 11, 0));
    expect(result).toEqual({ ok: true, value: [{ type: "cancelled", id: "a" }] });
  });

  it("refuses to add the same patient twice, or to wait for a day that is over", () => {
    const state = run([[waitlist("w1", "kim")]]);
    expect(errorOf(state, waitlist("w2", "kim"))).toEqual({ code: "already-waiting" });
    expect(errorOf(state, { ...waitlist("w3", "park"), date: "2026-01-06" } as Command)).toMatchObject({ code: "clash", clashes: [{ kind: "past" }] });
  });
});
