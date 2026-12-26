import { CLINIC_CLOSES, CLINIC_OPENS } from "@/domain/directory";
import { dateOf, minuteOf } from "@/domain/schedule";
import type { ClinicView } from "@/domain/view";
import { clock, shortDay } from "./format";
import { DOCTOR_STATUS_LABEL } from "./messages";

export const EXAMPLES = ["When is the next free time?", "Which doctors are in?", "What are the clinic hours?"];

/** Fixed rules over the live schedule. The first rule whose words appear in the question answers it. */
export function answer(question: string, view: ClinicView, now: Date): string {
  const asks = (words: RegExp) => words.test(question.toLowerCase());
  const named = view.doctors.filter((d) => question.toLowerCase().includes(d.id));
  const doctors = named.length ? named : view.doctors;

  if (asks(/cancel|resched|move|change/))
    return "Open the appointment and choose Change. You can pick another free time or cancel. If someone is on the waitlist and fits, they get the freed time.";
  if (asks(/waitlist|waiting list/))
    return "Pick a taken time when booking and choose Join the waitlist. When a visit that day is cancelled, the first waiting patient who fits the gap is moved in automatically.";
  if (asks(/hour|open|close/))
    return [
      `The clinic is open every day from ${clock(CLINIC_OPENS)} to ${clock(CLINIC_CLOSES)}.`,
      ...doctors.map((d) => `${d.name}: ${clock(d.opens)} to ${clock(d.closes)}`),
    ].join("\n");
  if (asks(/free|slot|next|book|appointment|available time|soon/))
    return doctors
      .map((d) => {
        const today = { patientId: view.actor.id, doctorId: d.id, minutes: 30, date: dateOf(now), start: minuteOf(now) };
        const [slot] = view.nearestSlots(today);
        return `${d.name}: ${slot ? `${shortDay(slot.date)} at ${clock(slot.start)}` : "nothing free in the next two weeks"}`;
      })
      .join("\n");
  if (named.length || asks(/doctor|who|status|in today|available/))
    return doctors.map((d) => `${d.name}, ${d.roomId}: ${DOCTOR_STATUS_LABEL[d.status].toLowerCase()}`).join("\n");
  return "I can answer from the schedule: free times, clinic hours, which doctors are in, and how to change a visit or join the waitlist.";
}
