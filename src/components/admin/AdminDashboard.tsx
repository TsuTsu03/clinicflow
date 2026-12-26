"use client";
import { useState } from "react";
import DayBoard from "@/components/admin/DayBoard";
import MiniCalendar from "@/components/admin/MiniCalendar";
import VisitList from "@/components/shared/VisitList";
import Section from "@/components/ui/Section";
import { count, longDay, timestamp } from "@/lib/format";
import { EVENT_LABEL } from "@/lib/messages";
import { hrefFor } from "@/lib/route";
import { useClinic } from "@/store/ClinicProvider";

const RECENT = 6;

export default function AdminDashboard() {
  const { view, today } = useClinic();
  const [date, setDate] = useState(today);
  const visits = view.visits.filter((v) => v.date === date);
  const having = (...statuses: string[]) => visits.filter((v) => statuses.includes(v.status));
  const open = having("booked", "confirmed", "checked-in", "in-progress");
  const finished = having("completed", "cancelled");
  const waiting = having("waitlisted");

  return (
    <>
      <div className="day-head">
        <h2>{longDay(date)}</h2>
        <p>
          {count(visits.length - waiting.length - having("cancelled").length, "visit")}: {having("completed").length} finished,{" "}
          {having("in-progress").length} in progress, {having("checked-in").length} in the waiting room,{" "}
          {having("booked", "confirmed").length} to come.
        </p>
        {date !== today && (
          <button type="button" className="link-button" onClick={() => setDate(today)}>
            Back to today
          </button>
        )}
      </div>

      <DayBoard date={date} />

      <div className="with-rail">
        <div>
          <Section title="Still open">
            <VisitList visits={open} empty="Every visit for this day is finished." />
          </Section>
          {finished.length > 0 && (
            <details className="finished">
              <summary>{count(finished.length, "finished or cancelled visit")}</summary>
              <VisitList visits={finished} empty="" />
            </details>
          )}
        </div>
        <div>
          <MiniCalendar date={date} onPick={setDate} />
          <Section title="Waitlist" hint={waiting.length ? "Cancel a visit and the first person who fits the gap moves up." : undefined}>
            <VisitList visits={waiting} empty="Nobody is waiting for this day." />
          </Section>
          {view.audit.allowed && (
            <Section title="Latest changes" action={<a href={hrefFor(view.actor.id, "audit")}>Audit log</a>}>
              <ul className="panel facts">
                {view.audit.entries
                  .slice(-RECENT)
                  .reverse()
                  .map((e) => (
                    <li key={e.seq}>
                      <b>{EVENT_LABEL[e.type]}</b>
                      <span>{e.what}</span>
                      <span>
                        {timestamp(e.at)}, by {e.who}
                      </span>
                    </li>
                  ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
