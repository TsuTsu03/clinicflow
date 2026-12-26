import { decide, EMPTY, evolve } from "./clinic";
import type { Actor, ClinicState, Command, EventBody } from "./types";

/** Shared by the tests. A Wednesday morning before anyone has arrived. */
export const NOW = new Date(2026, 0, 7, 7, 0);
export const DAY = "2026-01-07";

export const desk: Actor = { id: "rivera", role: "admin" };
export const reyes: Actor = { id: "reyes", role: "doctor" };
export const chen: Actor = { id: "chen", role: "doctor" };
export const santos: Actor = { id: "santos", role: "patient" };
export const kim: Actor = { id: "kim", role: "patient" };

type BookCommand = Extract<Command, { type: "book" }>;
export const book = (id: string, overrides: Partial<BookCommand> = {}): BookCommand => ({
  type: "book",
  id,
  version: 0,
  patientId: "santos",
  doctorId: "reyes",
  visit: "follow-up",
  date: DAY,
  start: 600,
  ...overrides,
});
export const waitlist = (id: string, patientId: string, visit: BookCommand["visit"] = "follow-up"): Command => ({
  type: "waitlist",
  id,
  version: 0,
  patientId,
  doctorId: "reyes",
  visit,
  date: DAY,
});

export const applyAll = (state: ClinicState, events: EventBody[]) =>
  events.reduce((s, e) => evolve(s, e, NOW.toISOString()), state);

/** Runs commands in order and fails loudly if one is refused. */
export function run(commands: [Command, Actor?][], from: ClinicState = EMPTY): ClinicState {
  return commands.reduce((state, [command, actor = desk]) => {
    const result = decide(state, command, actor, NOW);
    if (!result.ok) throw new Error(JSON.stringify(result.error));
    return applyAll(state, result.value);
  }, from);
}
