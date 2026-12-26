import { doctorById } from "@/domain/directory";
import type { Clash, DoctorStatus, EventBody, EventType, Rejection, VisitStatus, VisitType } from "@/domain/types";
import type { ClinicView } from "@/domain/view";
import { clock, longDay } from "./format";

export const VISIT_LABEL: Record<VisitType, string> = {
  "follow-up": "Follow-up",
  "check-up": "Check-up",
  consultation: "Consultation",
  "new-patient": "New patient",
};

export const STATUS_LABEL: Record<VisitStatus, string> = {
  waitlisted: "On the waitlist",
  booked: "Booked",
  confirmed: "Confirmed",
  "checked-in": "Waiting",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const DOCTOR_STATUS_LABEL: Record<DoctorStatus, string> = {
  available: "Available",
  "in-consultation": "In consultation",
  "on-break": "On break",
  out: "Out of clinic",
};

export const EVENT_LABEL: Record<EventType, string> = {
  booked: "Booked",
  waitlisted: "Joined the waitlist",
  promoted: "Moved up from the waitlist",
  confirmed: "Confirmed",
  "checked-in": "Checked in",
  started: "Visit started",
  completed: "Visit finished",
  cancelled: "Cancelled",
  rescheduled: "Rescheduled",
  noted: "Clinical note saved",
  "status-set": "Doctor status",
};

export function clashText(c: Clash): string {
  switch (c.kind) {
    case "doctor":
      return `${doctorById(c.doctorId)?.name} already has a visit from ${clock(c.start)} to ${clock(c.end)}.`;
    case "room":
      return `${doctorById(c.doctorId)?.roomId} is in use by ${doctorById(c.doctorId)?.name} from ${clock(c.start)} to ${clock(c.end)}.`;
    case "patient":
      return `The patient is already with ${doctorById(c.doctorId)?.name} from ${clock(c.start)} to ${clock(c.end)}.`;
    case "break":
      return `The doctor is on break from ${clock(c.start)} to ${clock(c.end)}.`;
    case "hours":
      return `The doctor works from ${clock(c.opens)} to ${clock(c.closes)}.`;
    case "day-off":
      return "The doctor does not work that day.";
    case "past":
      return "That time has already passed.";
  }
}

export function rejectionText(r: Rejection): string {
  switch (r.code) {
    case "denied":
      return r.reason;
    case "not-found":
      return "That record is gone. The demo data may have been reset in another tab.";
    case "stale":
      return "Someone else changed this first, so your change was not saved. You are now looking at the latest version.";
    case "illegal-transition":
      return `That step is not possible while the visit is "${STATUS_LABEL[r.from]}".`;
    case "clash":
      return r.clashes.map(clashText).join(" ");
    case "visit-in-progress":
      return "Finish the visit in progress first.";
    case "wrong-day":
      return "Patients can only be checked in on the day of their visit.";
    case "already-waiting":
      return "This patient is already on that waitlist.";
    case "storage-failed":
      return "The browser could not save this, so nothing was changed. Please try again.";
  }
}

/** `view` is the state after the change. Names come from it, so a patient never learns who took their old slot. */
export function outcomeText(events: EventBody[], view: ClinicView): string {
  return events
    .map((e) => {
      if (e.type === "status-set") return `Status set to ${DOCTOR_STATUS_LABEL[e.status].toLowerCase()}.`;
      const visit = view.visits.find((v) => v.id === e.id);
      if (e.type === "promoted")
        return visit
          ? `${visit.patient.name} moved up from the waitlist to ${clock(e.start)}.`
          : "The time went to the next person on the waitlist.";
      if (e.type === "booked" || e.type === "rescheduled")
        return `${e.type === "booked" ? "Booked" : "Moved"} to ${longDay(e.date)} at ${clock(e.start)}.`.replace("Booked to", "Booked for");
      return `${EVENT_LABEL[e.type]}${visit ? `: ${visit.patient.name}` : ""}.`;
    })
    .join(" ");
}
