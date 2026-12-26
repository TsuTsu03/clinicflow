"use client";
import { useState } from "react";
import Section from "@/components/ui/Section";
import { DOCTORS, VISIT_MINUTES } from "@/domain/directory";
import { minuteOf } from "@/domain/schedule";
import type { Command, Slot } from "@/domain/types";
import { clock, longDay } from "@/lib/format";
import { rejectionText } from "@/lib/messages";
import { hrefFor } from "@/lib/route";
import { useClinic } from "@/store/ClinicProvider";

const ATTEMPTS = 20;

interface Attempt {
  patient: string;
  accepted: boolean;
  reason: string;
  ms: number;
}

export default function BookRace() {
  const { view, today, now, send } = useClinic();
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id);
  const [running, setRunning] = useState(false);
  const [race, setRace] = useState<{ slot: Slot; doctor: string; attempts: Attempt[] } | null>(null);

  const [slot] = view.nearestSlots({ patientId: "", doctorId, minutes: VISIT_MINUTES["follow-up"], date: today, start: minuteOf(now) });
  const doctor = view.doctors.find((d) => d.id === doctorId)!;
  const accepted = race?.attempts.filter((a) => a.accepted).length ?? 0;

  async function run() {
    setRunning(true);
    const began = performance.now();
    // All 20 leave before any answer is back. They go through the same command path as the booking form.
    const attempts = await Promise.all(
      Array.from({ length: ATTEMPTS }, async (_, i): Promise<Attempt> => {
        const patient = view.patients[i % view.patients.length];
        const command: Command = { type: "book", id: crypto.randomUUID(), version: 0, patientId: patient.id, doctorId, visit: "follow-up", ...slot };
        const result = await send(command);
        return {
          patient: patient.name,
          accepted: result.ok,
          reason: result.ok ? "Booked. This one is on the schedule now." : rejectionText(result.error),
          ms: performance.now() - began,
        };
      }),
    );
    setRace({ slot, doctor: doctor.name, attempts });
    setRunning(false);
  }

  return (
    <>
      <p className="lead">
        Sends {ATTEMPTS} bookings for the same time at the same moment, through the same code the booking form uses. One should win and
        the rest should be told why they lost.
      </p>
      <div className="panel race-start">
        <label>
          Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            {DOCTORS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <p>{slot ? `Next free time: ${longDay(slot.date)} at ${clock(slot.start)}` : "Nothing free in the next two weeks."}</p>
        <button type="button" className="button primary" disabled={!slot || running} onClick={run}>
          {running ? "Booking..." : `Send ${ATTEMPTS} bookings at once`}
        </button>
      </div>

      <div role="status">
        {race && (
          <p className={`verdict ${accepted > 1 ? "problem" : "ok"}`}>
            {accepted} accepted, {race.attempts.length - accepted} rejected for {race.doctor}, {longDay(race.slot.date)} at{" "}
            {clock(race.slot.start)}.
          </p>
        )}
      </div>
      {race && (
        <Section title="Every attempt" action={<a href={hrefFor(view.actor.id, "visits")}>See appointments</a>}>
          <div className="panel table-scroll" role="region" aria-label="Booking attempts" tabIndex={0}>
            <table className="race-table">
              <thead>
                <tr>
                  <th scope="col">No.</th>
                  <th scope="col">Patient</th>
                  <th scope="col">Result</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Answered after</th>
                </tr>
              </thead>
              <tbody>
                {race.attempts.map((a, i) => (
                  <tr key={i} className={a.accepted ? "winner" : undefined}>
                    <th scope="row">{i + 1}</th>
                    <td>{a.patient}</td>
                    <td>
                      <b>{a.accepted ? "Accepted" : "Rejected"}</b>
                    </td>
                    <td>{a.reason}</td>
                    <td>{Math.round(a.ms)} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </>
  );
}
