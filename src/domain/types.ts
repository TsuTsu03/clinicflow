export type Role = "admin" | "doctor" | "patient";
export type VisitType = "follow-up" | "check-up" | "consultation" | "new-patient";
export type DoctorStatus = "available" | "in-consultation" | "on-break" | "out";
export type VisitStatus =
  | "waitlisted"
  | "booked"
  | "confirmed"
  | "checked-in"
  | "in-progress"
  | "completed"
  | "cancelled";

export interface Actor {
  id: string;
  role: Role;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  /** Rooms are fixed per doctor, and two doctors can share one. */
  roomId: string;
  /** Minutes since midnight, clinic time. */
  opens: number;
  closes: number;
  breakStart: number;
  breakEnd: number;
  /** Day of the week off, 0 is Sunday. */
  dayOff: number | null;
}

export interface Person {
  id: string;
  name: string;
  detail: string;
}

/** What happened. Bodies are stored for good, so they carry the facts of that day (length, room), not lookups. */
export type EventBody =
  | {
      type: "booked";
      id: string;
      patientId: string;
      doctorId: string;
      roomId: string;
      visit: VisitType;
      minutes: number;
      date: string;
      start: number;
    }
  | {
      type: "waitlisted";
      id: string;
      patientId: string;
      doctorId: string;
      roomId: string;
      visit: VisitType;
      minutes: number;
      date: string;
    }
  | { type: "promoted"; id: string; start: number }
  | { type: "confirmed"; id: string }
  | { type: "checked-in"; id: string }
  | { type: "started"; id: string }
  | { type: "completed"; id: string }
  | { type: "cancelled"; id: string }
  | { type: "rescheduled"; id: string; date: string; start: number }
  | { type: "noted"; id: string; title: string; text: string }
  | { type: "status-set"; id: string; status: DoctorStatus };

export type EventType = EventBody["type"];

/** What someone asks for. `id` names the record; `version` is the version they were looking at, 0 for a new record. */
export type Command = { id: string; version: number } & (
  | { type: "book"; patientId: string; doctorId: string; visit: VisitType; date: string; start: number }
  | { type: "waitlist"; patientId: string; doctorId: string; visit: VisitType; date: string }
  | { type: "confirm" | "check-in" | "start" | "complete" | "cancel" }
  | { type: "reschedule"; date: string; start: number }
  | { type: "note"; title: string; text: string }
  | { type: "set-status"; status: Exclude<DoctorStatus, "in-consultation"> }
);

export type CommandType = Command["type"];

export interface Visit {
  id: string;
  /** Number of events applied to this visit. */
  version: number;
  status: VisitStatus;
  patientId: string;
  doctorId: string;
  roomId: string;
  visit: VisitType;
  minutes: number;
  date: string;
  /** null while the visit is only on the waitlist. */
  start: number | null;
  arrivedAt: string | null;
  note: { title: string; text: string } | null;
}

export interface ClinicState {
  visits: ReadonlyMap<string, Visit>;
  doctors: ReadonlyMap<string, { status: DoctorStatus; version: number }>;
}

export interface Slot {
  date: string;
  start: number;
}

export type Clash =
  | { kind: "doctor" | "room" | "patient"; visitId: string; doctorId: string; start: number; end: number }
  | { kind: "break"; start: number; end: number }
  | { kind: "hours"; opens: number; closes: number }
  | { kind: "day-off" }
  | { kind: "past" };

export type Rejection =
  | { code: "denied"; reason: string }
  | { code: "not-found" }
  | { code: "stale"; expected: number; actual: number }
  | { code: "illegal-transition"; from: VisitStatus; event: EventType }
  | { code: "clash"; clashes: Clash[]; suggestions: Slot[] }
  | { code: "visit-in-progress" }
  | { code: "wrong-day" }
  | { code: "already-waiting" }
  | { code: "storage-failed" };

export type Result<T> = { ok: true; value: T } | { ok: false; error: Rejection };
