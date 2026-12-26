import { can } from "./access";
import { DOCTORS, doctorById, patientById, VISIT_MINUTES } from "./directory";
import { dateOf, findClashes, holdsSlot, nearestSlots } from "./schedule";
import type {
  Actor,
  ClinicState,
  Command,
  CommandType,
  EventBody,
  EventType,
  Rejection,
  Result,
  Visit,
  VisitStatus,
} from "./types";

/** Which event may follow which status, and where it leads. A missing entry is an illegal transition. */
const NEXT: Record<VisitStatus, Partial<Record<EventType, VisitStatus>>> = {
  waitlisted: { promoted: "booked", cancelled: "cancelled" },
  booked: { confirmed: "confirmed", "checked-in": "checked-in", rescheduled: "booked", cancelled: "cancelled" },
  confirmed: { "checked-in": "checked-in", rescheduled: "booked", cancelled: "cancelled" },
  "checked-in": { started: "in-progress", cancelled: "cancelled" },
  "in-progress": { noted: "in-progress", completed: "completed" },
  completed: { noted: "completed" },
  cancelled: {},
};

const EVENT_FOR = {
  confirm: "confirmed",
  "check-in": "checked-in",
  start: "started",
  complete: "completed",
  cancel: "cancelled",
  reschedule: "rescheduled",
  note: "noted",
} as const satisfies Partial<Record<CommandType, EventType>>;

export const EMPTY: ClinicState = {
  visits: new Map(),
  doctors: new Map(DOCTORS.map((d) => [d.id, { status: "out", version: 0 }])),
};

/** Applies one event. Throws if the log contains something the rules never allow. */
export function evolve(state: ClinicState, e: EventBody, at: string): ClinicState {
  if (e.type === "status-set") {
    const doctor = state.doctors.get(e.id);
    if (!doctor) throw new Error(`Unknown doctor ${e.id}`);
    return {
      ...state,
      doctors: new Map(state.doctors).set(e.id, { status: e.status, version: doctor.version + 1 }),
    };
  }

  const old = state.visits.get(e.id);
  if (e.type === "booked" || e.type === "waitlisted") {
    if (old) throw new Error(`Visit ${e.id} already exists`);
    const { type, ...facts } = e;
    const visit: Visit = { start: null, ...facts, status: type, version: 1, arrivedAt: null, note: null };
    return { ...state, visits: new Map(state.visits).set(e.id, visit) };
  }

  const status = old && NEXT[old.status][e.type];
  if (!old || !status) throw new Error(`Illegal event ${e.type} on ${old?.status ?? "a missing visit"}`);
  const visit: Visit = { ...old, status, version: old.version + 1 };
  if (e.type === "promoted") visit.start = e.start;
  if (e.type === "rescheduled") Object.assign(visit, { date: e.date, start: e.start });
  if (e.type === "checked-in") visit.arrivedAt = at;
  if (e.type === "noted") visit.note = { title: e.title, text: e.text };

  let { doctors } = state;
  if (e.type === "started" || e.type === "completed") {
    doctors = new Map(doctors).set(old.doctorId, {
      status: e.type === "started" ? "in-consultation" : "available",
      version: (doctors.get(old.doctorId)?.version ?? 0) + 1,
    });
  }
  return { doctors, visits: new Map(state.visits).set(e.id, visit) };
}

// shortcut: replays the whole log on every change, add periodic snapshots past roughly 10,000 events
export const replay = (events: { body: EventBody; at: string }[]) =>
  events.reduce((state, e) => evolve(state, e.body, e.at), EMPTY);

const reject = (error: Rejection): Result<never> => ({ ok: false, error });

const visitInProgress = (state: ClinicState, doctorId: string) =>
  [...state.visits.values()].some((v) => v.doctorId === doctorId && v.status === "in-progress");

/**
 * The longest-waiting visit that fits the freed time. Anyone who needs the freed room qualifies,
 * so a doctor who shares the room can also use the gap.
 */
function promoteInto(state: ClinicState, freed: Visit & { start: number }, now: Date): EventBody[] {
  for (const v of state.visits.values()) {
    if (v.status !== "waitlisted" || v.date !== freed.date || v.roomId !== freed.roomId) continue;
    if (!findClashes(state, { ...v, start: freed.start }, now).length)
      return [{ type: "promoted", id: v.id, start: freed.start }];
  }
  return [];
}

/** Turns a command into the events it causes, or says exactly why not. Changes nothing itself. */
export function decide(state: ClinicState, cmd: Command, actor: Actor, now: Date): Result<EventBody[]> {
  const visit = state.visits.get(cmd.id);
  const doctor = cmd.type === "set-status" ? state.doctors.get(cmd.id) : undefined;
  const isNew = cmd.type === "book" || cmd.type === "waitlist";
  if (isNew ? !doctorById(cmd.doctorId) || !patientById(cmd.patientId) : !visit && !doctor)
    return reject({ code: "not-found" });

  const access = can(actor, cmd.type, isNew ? cmd : (visit ?? { doctorId: cmd.id }));
  if (!access.allowed) return reject({ code: "denied", reason: access.reason });

  const actual = (visit ?? doctor)?.version ?? 0;
  if (cmd.version !== actual) return reject({ code: "stale", expected: cmd.version, actual });

  if (cmd.type === "set-status") {
    if (visitInProgress(state, cmd.id)) return reject({ code: "visit-in-progress" });
    return { ok: true, value: [{ type: "status-set", id: cmd.id, status: cmd.status }] };
  }

  if (cmd.type === "book" || cmd.type === "waitlist") {
    const { id, patientId, doctorId, visit: kind, date } = cmd;
    const facts = { id, patientId, doctorId, roomId: doctorById(doctorId)!.roomId, visit: kind, minutes: VISIT_MINUTES[kind], date };
    if (cmd.type === "waitlist") {
      // The last start of the day tells whether that day can still produce a slot at all.
      const last = doctorById(doctorId)!.closes - facts.minutes;
      const closed = findClashes(state, { ...facts, start: last }, now).filter((c) => c.kind === "past" || c.kind === "day-off");
      if (closed.length) return reject({ code: "clash", clashes: closed, suggestions: [] });
      const waiting = [...state.visits.values()].some(
        (v) => v.status === "waitlisted" && v.patientId === patientId && v.doctorId === doctorId && v.date === date,
      );
      return waiting ? reject({ code: "already-waiting" }) : { ok: true, value: [{ type: "waitlisted", ...facts }] };
    }
    const placement = { ...facts, start: cmd.start };
    const clashes = findClashes(state, placement, now);
    if (clashes.length)
      return reject({ code: "clash", clashes, suggestions: nearestSlots(state, placement, now) });
    return { ok: true, value: [{ type: "booked", ...placement }] };
  }

  const old = visit!;
  const type = EVENT_FOR[cmd.type];
  if (!NEXT[old.status][type]) return reject({ code: "illegal-transition", from: old.status, event: type });
  if (cmd.type === "check-in" && old.date !== dateOf(now)) return reject({ code: "wrong-day" });
  if (cmd.type === "start" && visitInProgress(state, old.doctorId)) return reject({ code: "visit-in-progress" });

  let event: EventBody;
  if (cmd.type === "reschedule") {
    const placement = { ...old, date: cmd.date, start: cmd.start };
    const clashes = findClashes(state, placement, now);
    if (clashes.length)
      return reject({ code: "clash", clashes, suggestions: nearestSlots(state, placement, now) });
    event = { type: "rescheduled", id: cmd.id, date: cmd.date, start: cmd.start };
  } else if (cmd.type === "note") {
    event = { type: "noted", id: cmd.id, title: cmd.title, text: cmd.text };
  } else {
    event = { type: EVENT_FOR[cmd.type], id: cmd.id };
  }

  const freesSlot = (cmd.type === "cancel" || cmd.type === "reschedule") && holdsSlot(old);
  const promoted = freesSlot ? promoteInto(evolve(state, event, now.toISOString()), old, now) : [];
  return { ok: true, value: [event, ...promoted] };
}

const VISIT_COMMANDS = ["confirm", "check-in", "start", "complete", "reschedule", "cancel"] as const;

/** The buttons to offer: legal from this status, allowed for this person, and possible today. */
export const commandsFor = (actor: Actor, visit: Pick<Visit, "status" | "patientId" | "doctorId" | "date">, now: Date) =>
  VISIT_COMMANDS.filter(
    (c) =>
      NEXT[visit.status][EVENT_FOR[c]] && can(actor, c, visit).allowed && (c !== "check-in" || visit.date === dateOf(now)),
  );
