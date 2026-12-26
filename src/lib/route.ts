import { useSyncExternalStore } from "react";
import { type Action, can } from "@/domain/access";
import { actorById, ADMIN } from "@/domain/directory";
import type { Actor, Role } from "@/domain/types";
import type { IconName } from "@/components/ui/Icon";

export interface View {
  id: string;
  label: string;
  /** Other names for the same page, by role. */
  labels?: Partial<Record<Role, string>>;
  icon: IconName;
  /** The permission the page needs. Pages without one are open to everyone. */
  action?: Action;
}

export const VIEWS: View[] = [
  { id: "today", label: "Today", labels: { doctor: "My day", patient: "My health" }, icon: "home" },
  { id: "book", label: "Book a visit", icon: "plus", action: "book" },
  { id: "visits", label: "Appointments", labels: { patient: "My appointments" }, icon: "calendar" },
  { id: "doctors", label: "Doctors", icon: "doctor" },
  { id: "patients", label: "Patients", icon: "people", action: "read-patients" },
  { id: "records", label: "Visit records", icon: "note" },
  { id: "race", label: "Book race", icon: "race", action: "read-patients" },
  { id: "audit", label: "Audit log", icon: "chain", action: "read-audit" },
];

/** Whether someone may open a page at all, judged on their own records. */
export const pageAccess = (actor: Actor, view: View) =>
  view.action ? can(actor, view.action, { patientId: actor.id, doctorId: actor.id }) : { allowed: true as const };

export const labelFor = (view: View, role: Role) => view.labels?.[role] ?? view.label;

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

/** The address holds who you are and what you look at, so links, reload and Back all work, and two tabs can be two people. */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const [person, viewId] = hash.slice(1).split("/");
  return {
    actorId: actorById(person) ? person : ADMIN.id,
    view: VIEWS.find((v) => v.id === viewId) ?? VIEWS[0],
  };
}

export const hrefFor = (actorId: string, viewId = "today") => `#${actorId}/${viewId}`;
