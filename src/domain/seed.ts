import { type StoredEvent, seal } from "./audit";
import { decide, EMPTY, evolve } from "./clinic";
import { DOCTORS, doctorById, PATIENTS, VISIT_MINUTES } from "./directory";
import { addDays, dateOf, toDate } from "./schedule";
import type { Actor, Command, VisitType } from "./types";

type Plan = [doctorId: string, start: number, patient: number, visit: VisitType];

/** One ordinary day. Patients are numbers so other days can rotate them without creating overlaps. */
const DAY: Plan[] = [
  ["reyes", 540, 0, "follow-up"],
  ["reyes", 585, 11, "consultation"],
  ["reyes", 630, 10, "check-up"],
  ["reyes", 660, 4, "consultation"],
  ["reyes", 780, 7, "follow-up"],
  ["reyes", 810, 8, "consultation"],
  ["reyes", 870, 9, "new-patient"],
  ["reyes", 930, 6, "follow-up"],
  ["reyes", 960, 5, "new-patient"],
  ["chen", 510, 5, "follow-up"],
  ["chen", 600, 1, "consultation"],
  ["chen", 660, 8, "check-up"],
  ["chen", 780, 2, "check-up"],
  ["chen", 840, 11, "new-patient"],
  ["osei", 480, 9, "check-up"],
  ["osei", 540, 3, "new-patient"],
  ["osei", 630, 6, "follow-up"],
  ["osei", 780, 10, "consultation"],
  ["liu", 690, 7, "check-up"],
  ["liu", 735, 1, "follow-up"],
  ["liu", 900, 4, "consultation"],
  ["liu", 990, 2, "new-patient"],
];

/** Longest wait first. The first one needs an hour, so a freed half hour goes to the second. */
const WAITING: [patient: number, visit: VisitType][] = [
  [3, "new-patient"],
  [1, "follow-up"],
];

const HISTORY: [daysAgo: number, doctorId: string, patientId: string, visit: VisitType, title: string, text: string][] = [
  [172, "reyes", "santos", "check-up", "Annual check-up, no concerns", "Readings within the normal range. Suggested a dental check this year."],
  [108, "osei", "santos", "consultation", "Upper respiratory infection", "Likely viral. Rest and fluids, return if fever lasts more than three days."],
  [59, "reyes", "santos", "follow-up", "HbA1c slightly raised", "HbA1c 5.8%. Monthly monitoring and a diet consultation agreed."],
  [43, "reyes", "santos", "consultation", "Raised blood pressure", "142/90 on two readings. Started amlodipine 5 mg, review in six weeks."],
  [36, "chen", "kim", "consultation", "Cholesterol review", "Continue atorvastatin. Repeat blood test before the next visit."],
  [22, "liu", "becker", "check-up", "Mild contact dermatitis", "Hydrocortisone cream for two weeks, avoid the new detergent."],
  [15, "osei", "park", "check-up", "Travel advice", "Vaccinations reviewed and up to date."],
];

/** 1 PM, a time when all four doctors work. */
const HISTORY_START = 780;

const DESK: Actor = { id: "rivera", role: "admin" };
const DAYS_AHEAD = 6;
/** Moves other days along the patient list, so nobody comes in every day. */
const patientOn = (day: number, n: number) => PATIENTS[(n + day * 7) % PATIENTS.length].id;
/** After 3 PM the demo day stays at 3 PM, so an evening visitor still finds patients waiting. */
const LATEST = 900;

type Step = { at: Date; actor: Actor; command: Omit<Command, "version"> };

/** Builds the demo log by sending ordinary commands through the same rules the app uses. */
export async function buildSeed(now: Date): Promise<StoredEvent[]> {
  const today = dateOf(now);
  const clock = new Date(Math.min(now.getTime(), toDate(today, LATEST).getTime()));
  const steps: Step[] = [];
  const step = (at: Date, actor: Actor, command: Omit<Command, "version"> & Record<string, unknown>) =>
    steps.push({ at, actor, command });

  const attend = (id: string, date: string, start: number, visit: VisitType, doctorId: string) => {
    const doctor: Actor = { id: doctorId, role: "doctor" };
    step(toDate(date, start - 35), DESK, { type: "check-in", id });
    step(toDate(date, start + 2), doctor, { type: "start", id });
    step(toDate(date, start + VISIT_MINUTES[visit] - 3), doctor, { type: "complete", id });
  };
  const works = (doctorId: string, date: string) => toDate(date).getDay() !== doctorById(doctorId)!.dayOff;

  for (const [daysAgo, doctorId, patientId, visit, title, text] of HISTORY) {
    let date = addDays(today, -daysAgo);
    if (!works(doctorId, date)) date = addDays(date, -1);
    const id = `past-${daysAgo}`;
    step(toDate(addDays(date, -7), 600), DESK, { type: "book", id, patientId, doctorId, visit, date, start: HISTORY_START });
    attend(id, date, HISTORY_START, visit, doctorId);
    step(toDate(date, HISTORY_START + 60), { id: doctorId, role: "doctor" }, { type: "note", id, title, text });
  }

  for (let day = 0; day <= DAYS_AHEAD; day++) {
    const date = addDays(today, day);
    DAY.forEach(([doctorId, start, n, visit], i) => {
      // Later days are lighter; today and tomorrow are full enough to need a waitlist.
      if (!works(doctorId, date) || (day > 1 && (i + day) % 2 === 0)) return;
      const id = `d${day}-${i}`;
      const booking = { type: "book", id, patientId: patientOn(day, n), doctorId, visit, date, start } as const;
      step(toDate(addDays(today, day - 9), 545 + i * 11), DESK, booking);
      if (day <= 1 && i % 4 !== 3) step(toDate(addDays(today, -1), 960 + i), DESK, { type: "confirm", id });
      if (day === 0) attend(id, date, start, visit, doctorId);
    });
    if (day <= 1)
      WAITING.forEach(([n, visit], i) => {
        step(toDate(addDays(today, -1), 1000 + day * 10 + i), DESK, { type: "waitlist", id: `w${day}-${i}`, patientId: patientOn(day, n), doctorId: "reyes", visit, date });
      });
  }

  for (const d of DOCTORS) {
    const self: Actor = { id: d.id, role: "doctor" };
    step(toDate(addDays(today, -1), 1090), self, { type: "set-status", id: d.id, status: "out" });
    if (!works(d.id, today)) continue;
    step(toDate(today, d.opens), self, { type: "set-status", id: d.id, status: "available" });
    step(toDate(today, d.breakStart), self, { type: "set-status", id: d.id, status: "on-break" });
    step(toDate(today, d.breakEnd), self, { type: "set-status", id: d.id, status: "available" });
    step(toDate(today, d.closes), self, { type: "set-status", id: d.id, status: "out" });
  }

  const log: StoredEvent[] = [];
  let state = EMPTY;
  for (const { at, actor, command } of steps.sort((a, b) => a.at.getTime() - b.at.getTime())) {
    if (at > clock) break;
    const version = (state.visits.get(command.id) ?? state.doctors.get(command.id))?.version ?? 0;
    const result = decide(state, { ...command, version } as Command, actor, at);
    if (!result.ok) throw new Error(`Seed step ${command.type} ${command.id}: ${JSON.stringify(result.error)}`);
    const iso = at.toISOString();
    for (const body of result.value) state = evolve(state, body, iso);
    log.push(...(await seal(log.at(-1), result.value, actor, iso)));
  }
  return log;
}
