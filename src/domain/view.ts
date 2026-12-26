import { can, type Decision } from "./access";
import type { StoredEvent } from "./audit";
import { commandsFor } from "./clinic";
import { DOCTORS, doctorById, PATIENTS, patientById, personName, PRESCRIPTIONS, READINGS } from "./directory";
import { daySlots, nearestSlots, type Placement } from "./schedule";
import type { Actor, ClinicState, Doctor, EventBody, Person, Visit } from "./types";

export interface VisitView extends Omit<Visit, "note"> {
  patient: Person;
  doctor: Doctor;
  commands: ReturnType<typeof commandsFor>;
}

export interface AuditEntry {
  seq: number;
  at: string;
  who: string;
  type: EventBody["type"];
  what: string;
  hash: string;
  prevHash: string;
}

export type NoteView =
  | { allowed: true; note: Visit["note"] }
  | Extract<Decision, { allowed: false }>;

const time = (v: Visit) => v.date + String(v.start ?? 9999).padStart(4, "0");

/**
 * Everything one person may see. Screens read from this and never from the state itself,
 * so a missing access rule shows up as missing data, not as a leak.
 */
export function viewFor(actor: Actor, state: ClinicState, log: StoredEvent[], now: Date) {
  const audit = can(actor, "read-audit");
  return {
    actor,
    visits: [...state.visits.values()]
      .filter((v) => can(actor, "read-visit", v).allowed)
      .sort((a, b) => time(a).localeCompare(time(b)))
      .map(({ note: _hidden, ...v }): VisitView => ({
        ...v,
        patient: patientById(v.patientId)!,
        doctor: doctorById(v.doctorId)!,
        commands: commandsFor(actor, v, now),
      })),

    /** Who is in the clinic and in which room is on the wall for everyone. */
    doctors: DOCTORS.map((d) => ({ ...d, ...state.doctors.get(d.id)!, canSet: can(actor, "set-status", { doctorId: d.id }).allowed })),

    patients: PATIENTS.filter((p) => can(actor, "read-patients", { patientId: p.id }).allowed),
    prescriptions: PRESCRIPTIONS.filter((p) => can(actor, "read-chart", p).allowed),
    readings: READINGS.filter((r) => can(actor, "read-chart", { patientId: r.patientId }).allowed),

    note(visitId: string): NoteView {
      const visit = state.visits.get(visitId);
      const access = can(actor, "read-note", visit);
      return access.allowed ? { allowed: true, note: visit?.note ?? null } : access;
    },

    /** Free and busy times only. Nobody learns whose visit is in the way. */
    daySlots: (p: Omit<Placement, "start">) => daySlots(state, p, now),
    nearestSlots: (p: Placement) => nearestSlots(state, p, now),

    audit: audit.allowed
      ? { allowed: true as const, entries: log.map((e) => auditEntry(e, state)) }
      : audit,
  };
}

export type ClinicView = ReturnType<typeof viewFor>;

function auditEntry({ body, actor, ...e }: StoredEvent, state: ClinicState): AuditEntry {
  return { seq: e.seq, at: e.at, hash: e.hash, prevHash: e.prevHash, who: personName(actor.id), type: body.type, what: describe(body, state) };
}

function describe(e: EventBody, state: ClinicState): string {
  if (e.type === "status-set") return `${personName(e.id)}: ${e.status === "out" ? "out of clinic" : e.status.replace("-", " ")}`;
  // Names only: the audit reader sees that a note was written, never what it says.
  const visit = state.visits.get(e.id);
  return visit ? `${personName(visit.patientId)} with ${personName(visit.doctorId)}` : e.id;
}
