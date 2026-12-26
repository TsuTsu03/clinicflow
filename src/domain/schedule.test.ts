import { describe, expect, it } from "vitest";
import { decide, EMPTY } from "./clinic";
import { daySlots } from "./schedule";
import { book, DAY, desk, NOW, run } from "./testing";
import type { Command } from "./types";

const clash = (command: Command, state = run([[book("a")]])) => {
  const result = decide(state, command, desk, NOW);
  if (result.ok || result.error.code !== "clash") throw new Error("expected a clash");
  return result.error;
};
const kinds = (command: Command, state?: Parameters<typeof clash>[1]) => clash(command, state).clashes.map((c) => c.kind);

describe("overlaps", () => {
  it("names the doctor and the room, and which visit is in the way", () => {
    expect(clash(book("b", { patientId: "kim", start: 615 })).clashes).toEqual([
      { kind: "doctor", visitId: "a", doctorId: "reyes", start: 600, end: 630 },
      { kind: "room", visitId: "a", doctorId: "reyes", start: 600, end: 630 },
    ]);
  });

  it("catches a room shared by two different doctors", () => {
    const state = run([[book("a", { doctorId: "osei", start: 660 })]]);
    expect(kinds(book("b", { doctorId: "liu", patientId: "kim", start: 660 }), state)).toEqual(["room"]);
  });

  it("catches a patient who is booked with another doctor", () => {
    expect(kinds(book("b", { doctorId: "chen", start: 600 }))).toEqual(["patient"]);
  });

  it("allows back-to-back visits on both sides", () => {
    const state = run([[book("a")], [book("before", { patientId: "kim", start: 570 })], [book("after", { patientId: "tan", start: 630 })]]);
    expect(state.visits.size).toBe(3);
  });

  it("ignores cancelled visits and the visit being moved", () => {
    const state = run([[book("a")], [{ type: "reschedule", id: "a", version: 1, date: DAY, start: 615 }], [{ type: "cancel", id: "a", version: 2 }], [book("b")]]);
    expect(state.visits.get("b")?.status).toBe("booked");
  });
});

describe("working hours", () => {
  it.each([
    ["before opening", { start: 525 }, "hours"],
    ["running past closing", { start: 1005 }, "hours"],
    ["running into the break", { start: 705 }, "break"],
    ["on the doctor's day off", { doctorId: "liu", date: "2026-01-13", start: 660 }, "day-off"],
    ["in the past", { date: "2026-01-06" }, "past"],
  ])("refuses a visit %s", (_name, overrides, kind) => {
    expect(kinds(book("b", overrides), EMPTY)).toEqual([kind]);
  });

  it("allows a visit that ends exactly when the break starts", () => {
    expect(run([[book("a", { start: 690 })]]).visits.size).toBe(1);
  });
});

describe("suggestions", () => {
  it("offers the nearest free times on the same day first", () => {
    expect(clash(book("b", { patientId: "kim" })).suggestions).toEqual([
      { date: DAY, start: 570 },
      { date: DAY, start: 630 },
      { date: DAY, start: 555 },
    ]);
  });

  it("moves to the next day when this one is full, and every suggestion can be booked", () => {
    const state = run([540, 600, 660, 780, 840, 900, 960].map((start, i) => [book(`v${i}`, { visit: "new-patient", start, patientId: ["santos", "kim"][i % 2] })]));
    const { suggestions } = clash(book("b", { patientId: "tan" }), state);
    expect(suggestions).toHaveLength(3);
    expect(suggestions[0]).toEqual({ date: "2026-01-08", start: 540 });
    for (const slot of suggestions) expect(decide(state, book("b", { patientId: "tan", ...slot }), desk, NOW).ok).toBe(true);
  });

  it("respects the visit length when listing a day", () => {
    const request = { patientId: "kim", doctorId: "reyes", date: DAY };
    const free = (minutes: number) => daySlots(run([[book("a")]]), { ...request, minutes }, NOW).filter((s) => !s.clashes.length).map((s) => s.start);
    expect(free(30)).toContain(570);
    expect(free(60)).not.toContain(570);
    expect(free(60)).toContain(540);
  });
});
