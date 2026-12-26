"use client";
import { useState } from "react";
import VisitList from "@/components/shared/VisitList";
import Icon from "@/components/ui/Icon";
import Section from "@/components/ui/Section";
import { addDays } from "@/domain/schedule";
import { count, longDay } from "@/lib/format";
import { useClinic } from "@/store/ClinicProvider";

export default function Appointments() {
  const { view } = useClinic();
  return view.actor.role === "patient" ? <OwnAppointments /> : <DayAppointments />;
}

function OwnAppointments() {
  const { view, today } = useClinic();
  const past = view.visits.filter((v) => v.date < today || v.status === "completed" || v.status === "cancelled");
  return (
    <>
      <Section title="Coming up">
        <VisitList showDay visits={view.visits.filter((v) => !past.includes(v))} empty="Nothing booked. Use Book a visit to pick a time." />
      </Section>
      <Section title="Earlier">
        <VisitList showDay visits={past.reverse()} empty="No earlier visits." />
      </Section>
    </>
  );
}

function DayAppointments() {
  const { view, today } = useClinic();
  const [date, setDate] = useState(today);
  const [doctorId, setDoctorId] = useState("");
  const [name, setName] = useState("");
  const visits = view.visits.filter(
    (v) => v.date === date && (!doctorId || v.doctorId === doctorId) && v.patient.name.toLowerCase().includes(name.trim().toLowerCase()),
  );
  const waiting = visits.filter((v) => v.status === "waitlisted");

  return (
    <>
      <div className="filters">
        <div className="day-step">
          <button type="button" className="icon-button" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}>
            <Icon name="left" />
          </button>
          <label>
            Day
            <input type="date" required value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </label>
          <button type="button" className="icon-button" aria-label="Next day" onClick={() => setDate(addDays(date, 1))}>
            <Icon name="right" />
          </button>
        </div>
        {view.actor.role === "admin" && (
          <label>
            Doctor
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">All doctors</option>
              {view.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Patient name
          <input type="search" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      </div>
      <Section title={longDay(date)} hint={count(visits.length - waiting.length, "visit")}>
        <VisitList visits={visits.filter((v) => v.status !== "waitlisted")} empty="No visits match." />
      </Section>
      {waiting.length > 0 && (
        <Section title="Waitlist" hint="Longest wait first. A cancelled visit goes to the first person whose visit fits the gap.">
          <VisitList visits={waiting} empty="" />
        </Section>
      )}
    </>
  );
}
