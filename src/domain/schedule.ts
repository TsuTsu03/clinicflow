import { doctorById } from "./directory";
import type { Clash, ClinicState, Slot, Visit } from "./types";

export const SLOT_STEP = 15;
const SEARCH_DAYS = 14;

const pad = (n: number) => String(n).padStart(2, "0");

/** Clinic time is the local time of whoever runs the demo. */
export const dateOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const minuteOf = (d: Date) => d.getHours() * 60 + d.getMinutes();
export function toDate(date: string, minute = 0): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d, 0, minute);
}
export const addDays = (date: string, days: number) => {
  const d = toDate(date);
  d.setDate(d.getDate() + days);
  return dateOf(d);
};

const HOLDS_A_SLOT = new Set(["booked", "confirmed", "checked-in", "in-progress", "completed"]);

export const holdsSlot = (v: Visit): v is Visit & { start: number } =>
  v.start !== null && HOLDS_A_SLOT.has(v.status);

export interface Placement {
  /** The visit being moved or promoted, so it never clashes with itself. */
  id?: string;
  patientId: string;
  doctorId: string;
  minutes: number;
  date: string;
  start: number;
}

/** Every rule the placement breaks. An empty list means it fits. */
export function findClashes(state: ClinicState, p: Placement, now: Date): Clash[] {
  const doctor = doctorById(p.doctorId);
  if (!doctor) return [{ kind: "day-off" }];
  const end = p.start + p.minutes;
  const clashes: Clash[] = [];

  if (toDate(p.date, p.start) < now) clashes.push({ kind: "past" });
  if (toDate(p.date).getDay() === doctor.dayOff) clashes.push({ kind: "day-off" });
  if (p.start < doctor.opens || end > doctor.closes)
    clashes.push({ kind: "hours", opens: doctor.opens, closes: doctor.closes });
  if (p.start < doctor.breakEnd && doctor.breakStart < end)
    clashes.push({ kind: "break", start: doctor.breakStart, end: doctor.breakEnd });

  for (const v of state.visits.values()) {
    if (v.id === p.id || v.date !== p.date || !holdsSlot(v)) continue;
    // Half-open intervals: a visit may start the minute another one ends.
    if (p.start >= v.start + v.minutes || v.start >= end) continue;
    const other = { visitId: v.id, doctorId: v.doctorId, start: v.start, end: v.start + v.minutes };
    if (v.doctorId === p.doctorId) clashes.push({ kind: "doctor", ...other });
    if (v.roomId === doctor.roomId) clashes.push({ kind: "room", ...other });
    if (v.patientId === p.patientId) clashes.push({ kind: "patient", ...other });
  }
  return clashes;
}

export type DaySlot = Slot & { clashes: Clash[] };

/** Every start time in the doctor's day, with what is in the way of each. */
export function daySlots(state: ClinicState, p: Omit<Placement, "start">, now: Date): DaySlot[] {
  const doctor = doctorById(p.doctorId);
  const slots: DaySlot[] = [];
  if (!doctor || toDate(p.date).getDay() === doctor.dayOff) return slots;
  for (let start = doctor.opens; start + p.minutes <= doctor.closes; start += SLOT_STEP)
    slots.push({ date: p.date, start, clashes: findClashes(state, { ...p, start }, now) });
  return slots;
}

/** Free slots closest to the requested one: same day first, then the days after. */
export function nearestSlots(state: ClinicState, p: Placement, now: Date, count = 3): Slot[] {
  const found: Slot[] = [];
  for (let day = 0; day < SEARCH_DAYS && found.length < count; day++) {
    const free = daySlots(state, { ...p, date: addDays(p.date, day) }, now).filter((s) => !s.clashes.length);
    if (day === 0) free.sort((a, b) => Math.abs(a.start - p.start) - Math.abs(b.start - p.start));
    found.push(...free.map(({ date, start }) => ({ date, start })));
  }
  return found.slice(0, count);
}
