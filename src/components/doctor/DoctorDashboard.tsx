"use client";
import CurrentVisit from "@/components/doctor/CurrentVisit";
import StatusPicker from "@/components/doctor/StatusPicker";
import PrescriptionList from "@/components/shared/PrescriptionList";
import VisitList from "@/components/shared/VisitList";
import Section from "@/components/ui/Section";
import { count, longDay, timeOfDay } from "@/lib/format";
import { VISIT_LABEL } from "@/lib/messages";
import { useClinic } from "@/store/ClinicProvider";

export default function DoctorDashboard() {
  const { view, today, run } = useClinic();
  const doctor = view.doctors.find((d) => d.id === view.actor.id)!;
  const visits = view.visits.filter((v) => v.date === today);
  const current = visits.find((v) => v.status === "in-progress");
  const queue = visits.filter((v) => v.status === "checked-in");
  const rest = visits.filter((v) => ["booked", "confirmed", "completed", "cancelled"].includes(v.status));

  return (
    <>
      <div className="day-head">
        <h2>{longDay(today)}</h2>
        <p>
          {doctor.name}, {doctor.specialty}, {doctor.roomId}
        </p>
        <StatusPicker doctor={doctor} />
      </div>

      <div className="halves">
        <Section title="With you now">
          {current ? (
            <CurrentVisit key={current.id} visit={current} />
          ) : (
            <p className="empty">Nobody is in the room. Start a visit from the waiting room.</p>
          )}
        </Section>
        <Section title="Waiting room" hint={queue.length ? `${count(queue.length, "patient")}, by appointment time` : undefined}>
          {queue.length ? (
            <ol className="panel queue">
              {queue.map((v) => (
                <li key={v.id}>
                  <div>
                    <b>{v.patient.name}</b>
                    <span>
                      {VISIT_LABEL[v.visit]}, {v.minutes} min. Arrived {timeOfDay(v.arrivedAt!)}.
                    </span>
                  </div>
                  <button type="button" className="button" disabled={!!current} onClick={() => run({ type: "start", id: v.id, version: v.version })}>
                    Start<span className="visually-hidden"> visit with {v.patient.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="empty">Nobody has checked in yet.</p>
          )}
        </Section>
      </div>

      <Section title="The rest of your day">
        <VisitList visits={rest} empty="No other visits today." />
      </Section>
      <PrescriptionList />
    </>
  );
}
