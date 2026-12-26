"use client";
import Readings from "@/components/patient/Readings";
import PrescriptionList from "@/components/shared/PrescriptionList";
import VisitList from "@/components/shared/VisitList";
import Section from "@/components/ui/Section";
import { personName } from "@/domain/directory";
import { fullDay, longDay, range } from "@/lib/format";
import { hrefFor } from "@/lib/route";
import { useClinic } from "@/store/ClinicProvider";

export default function PatientDashboard() {
  const { view, today } = useClinic();
  const { id } = view.actor;
  const upcoming = view.visits.filter((v) => v.date >= today && !["completed", "cancelled"].includes(v.status));
  const next = upcoming.find((v) => v.start !== null);
  const notes = view.visits
    .filter((v) => v.status === "completed")
    .reverse()
    .flatMap((v) => {
      const read = view.note(v.id);
      return read.allowed && read.note ? [{ visit: v, note: read.note }] : [];
    })
    .slice(0, 3);

  return (
    <>
      <div className="next-visit">
        <div>
          <h2>{personName(id)}</h2>
          {next ? (
            <p>
              Your next visit is <b>{longDay(next.date)}</b>, {range(next.start!, next.minutes)}, with {next.doctor.name} in {next.roomId}.
            </p>
          ) : (
            <p>You have no visits booked.</p>
          )}
        </div>
        <a className="button primary" href={hrefFor(id, "book")}>
          Book a visit
        </a>
      </div>

      <Section title="Coming up">
        <VisitList showDay visits={upcoming} empty="Nothing booked." />
      </Section>

      <div className="halves">
        <Readings />
        <PrescriptionList />
      </div>

      <Section title="Latest notes" action={<a href={hrefFor(id, "records")}>All visit records</a>}>
        {notes.length ? (
          <ul className="panel facts">
            {notes.map(({ visit, note }) => (
              <li key={visit.id}>
                <b>{note.title}</b>
                <span>
                  {fullDay(visit.date)}, {visit.doctor.name}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Notes from finished visits will appear here.</p>
        )}
      </Section>
    </>
  );
}
