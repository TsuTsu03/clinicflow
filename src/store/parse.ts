import type { StoredEvent } from "@/domain/audit";
import { actorById, doctorById, patientById, VISIT_MINUTES } from "@/domain/directory";
import type { EventType } from "@/domain/types";

type Check = (value: unknown) => boolean;

const text: Check = (v) => typeof v === "string";
const minute: Check = (v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 1440;
const date: Check = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const patientId: Check = (v) => typeof v === "string" && !!patientById(v);
const doctorId: Check = (v) => typeof v === "string" && !!doctorById(v);

const request = { id: text, patientId, doctorId, roomId: text, visit: (v: unknown) => Object.hasOwn(VISIT_MINUTES, String(v)), minutes: minute, date };

const BODY: Record<EventType, Record<string, Check>> = {
  booked: { ...request, start: minute },
  waitlisted: request,
  promoted: { id: text, start: minute },
  confirmed: { id: text },
  "checked-in": { id: text },
  started: { id: text },
  completed: { id: text },
  cancelled: { id: text },
  rescheduled: { id: text, date, start: minute },
  noted: { id: text, title: text, text },
  "status-set": { id: doctorId, status: (v) => ["available", "in-consultation", "on-break", "out"].includes(String(v)) },
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function isEvent(e: unknown): e is StoredEvent {
  if (!isRecord(e) || !isRecord(e.body) || !isRecord(e.actor)) return false;
  const { body, actor } = e;
  const fields = Object.hasOwn(BODY, String(body.type)) && BODY[body.type as EventType];
  return (
    Number.isInteger(e.seq) &&
    typeof e.at === "string" &&
    !Number.isNaN(Date.parse(e.at)) &&
    typeof e.hash === "string" &&
    typeof e.prevHash === "string" &&
    actorById(String(actor.id))?.role === actor.role &&
    !!fields &&
    Object.entries(fields).every(([key, ok]) => ok(body[key]))
  );
}

/** Browser storage is outside our control, so nothing from it is trusted until it passes here. */
export const parseLog = (rows: unknown[]): StoredEvent[] | null => (rows.every(isEvent) ? rows : null);
