import type { Actor, CommandType, Role } from "./types";

export type Action =
  | CommandType
  | "read-visit"
  | "read-note"
  | "read-chart"
  | "read-patients"
  | "read-audit"
  | "tamper-audit";

export interface Subject {
  patientId?: string;
  doctorId?: string;
}

export type Decision = { allowed: true } | { allowed: false; reason: string };

type Rule = (actor: Actor, subject: Subject) => boolean;

const anyone: Rule = () => true;
const theirPatient: Rule = (actor, s) => s.doctorId === actor.id;
const themselves: Rule = (actor, s) => s.patientId === actor.id;

/** Anything not listed is denied. */
const RULES: Record<Role, Partial<Record<Action, Rule>>> = {
  admin: {
    "read-visit": anyone,
    "read-patients": anyone,
    "read-audit": anyone,
    "tamper-audit": anyone,
    book: anyone,
    waitlist: anyone,
    confirm: anyone,
    "check-in": anyone,
    cancel: anyone,
    reschedule: anyone,
    "set-status": anyone,
  },
  doctor: {
    "read-visit": theirPatient,
    "read-note": theirPatient,
    "read-chart": theirPatient,
    "check-in": theirPatient,
    start: theirPatient,
    complete: theirPatient,
    note: theirPatient,
    cancel: theirPatient,
    "set-status": theirPatient,
  },
  patient: {
    "read-visit": themselves,
    "read-note": themselves,
    "read-chart": themselves,
    book: themselves,
    waitlist: themselves,
    cancel: themselves,
    reschedule: themselves,
  },
};

const NO_RULE: Record<Role, string> = {
  admin: "The front desk runs the schedule and cannot see or change clinical details.",
  doctor: "Doctors cannot do this. Ask the front desk.",
  patient: "Patients cannot do this. Ask the front desk.",
};

const NOT_YOURS: Record<Role, string> = {
  admin: "",
  doctor: "This belongs to another doctor's patient list.",
  patient: "This belongs to another patient.",
};

/** The only place that decides who may do what. */
export function can(actor: Actor, action: Action, subject: Subject = {}): Decision {
  const rule = RULES[actor.role][action];
  if (!rule) return { allowed: false, reason: NO_RULE[actor.role] };
  return rule(actor, subject) ? { allowed: true } : { allowed: false, reason: NOT_YOURS[actor.role] };
}
