"use client";
import { type FormEvent, useState } from "react";
import ClashNotice from "@/components/shared/ClashNotice";
import SlotPicker from "@/components/shared/SlotPicker";
import { DOCTORS, VISIT_MINUTES } from "@/domain/directory";
import type { VisitType } from "@/domain/types";
import { clock, longDay, range } from "@/lib/format";
import { VISIT_LABEL } from "@/lib/messages";
import { hrefFor } from "@/lib/route";
import { useClinic } from "@/store/ClinicProvider";

export default function BookVisit() {
  const { view, today, run } = useClinic();
  const { actor } = view;
  const [patientId, setPatientId] = useState(actor.role === "patient" ? actor.id : "");
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id);
  const [visit, setVisit] = useState<VisitType>("follow-up");
  /** Opens on the first day that still has room, not on a full or finished one. */
  const firstFree = (doctor: string, type: VisitType): { date: string; start: number | null } => {
    const [slot] = view.nearestSlots({ patientId, doctorId: doctor, minutes: VISIT_MINUTES[type], date: today, start: 0 });
    return { date: slot?.date ?? today, start: null };
  };
  const [{ date, start }, setSlot] = useState(() => firstFree(doctorId, visit));
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState("");

  const doctor = view.doctors.find((d) => d.id === doctorId)!;
  const request = { patientId, doctorId, minutes: VISIT_MINUTES[visit] };
  const clashes = start === null ? [] : (view.daySlots({ ...request, date }).find((s) => s.start === start)?.clashes ?? []);

  async function submit(type: "book" | "waitlist") {
    if (saving || start === null) return;
    setSaving(true);
    const base = { id: crypto.randomUUID(), version: 0, patientId, doctorId, visit, date };
    const result = await run(type === "book" ? { type, ...base, start } : { type, ...base });
    setSaving(false);
    if (!result.ok) return;
    setDone(
      type === "book"
        ? `${longDay(date)}, ${range(start, request.minutes)}, with ${doctor.name} in ${doctor.roomId}.`
        : `Waiting for a time with ${doctor.name} on ${longDay(date)}.`,
    );
    setSlot({ date, start: null });
  }

  if (done)
    return (
      <div className="panel booked">
        <h2>{done.startsWith("Waiting") ? "On the waitlist" : "Booked"}</h2>
        <p>{done}</p>
        <div className="actions">
          <a className="button primary" href={hrefFor(actor.id, "visits")}>
            See appointments
          </a>
          <button type="button" className="button" onClick={() => setDone("")}>
            Book another
          </button>
        </div>
      </div>
    );

  return (
    <form
      className="booking"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void submit("book");
      }}
    >
      <div className="panel fields">
        {actor.role === "admin" && (
          <label>
            Patient
            <select required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Choose a patient</option>
              {view.patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Doctor
          <select value={doctorId} onChange={(e) => (setDoctorId(e.target.value), setSlot(firstFree(e.target.value, visit)))}>
            {DOCTORS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}, {d.specialty}
              </option>
            ))}
          </select>
        </label>
        <label>
          Type of visit
          <select value={visit} onChange={(e) => (setVisit(e.target.value as VisitType), setSlot({ date, start: null }))}>
            {(Object.keys(VISIT_MINUTES) as VisitType[]).map((v) => (
              <option key={v} value={v}>
                {VISIT_LABEL[v]}, {VISIT_MINUTES[v]} minutes
              </option>
            ))}
          </select>
        </label>
        <p className="hint">
          {doctor.name} works {range(doctor.opens, doctor.closes - doctor.opens)} in {doctor.roomId}, with a break from{" "}
          {range(doctor.breakStart, doctor.breakEnd - doctor.breakStart)}.
        </p>
      </div>

      <div className="panel">
        <SlotPicker request={request} date={date} start={start} onChange={(d, s) => setSlot({ date: d, start: s })} />
        {clashes.length > 0 && start !== null ? (
          <ClashNotice
            clashes={clashes}
            suggestions={view.nearestSlots({ ...request, date, start })}
            onPick={setSlot}
            onWaitlist={patientId ? () => submit("waitlist") : undefined}
          />
        ) : (
          <div className="booking-end">
            <p aria-live="polite">{start === null ? "Pick a time to continue." : `${longDay(date)} at ${clock(start)}`}</p>
            <button type="submit" className="button primary" disabled={start === null || saving}>
              {saving ? "Booking..." : "Book this visit"}
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
