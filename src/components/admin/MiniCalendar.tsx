"use client";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { addDays, dateOf, toDate } from "@/domain/schedule";
import { count, longDay } from "@/lib/format";
import { useClinic } from "@/store/ClinicProvider";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function MiniCalendar({ date, onPick }: { date: string; onPick: (date: string) => void }) {
  const { view, today } = useClinic();
  const [month, setMonth] = useState(date.slice(0, 7));
  const first = toDate(`${month}-01`);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const step = (by: number) => setMonth(dateOf(new Date(first.getFullYear(), first.getMonth() + by, 1)).slice(0, 7));

  const visitsOn = new Map<string, number>();
  for (const v of view.visits)
    if (v.start !== null && v.status !== "cancelled") visitsOn.set(v.date, (visitsOn.get(v.date) ?? 0) + 1);

  return (
    <section className="panel calendar" aria-label="Calendar">
      <div className="calendar-head">
        <button type="button" className="icon-button" aria-label="Previous month" onClick={() => step(-1)}>
          <Icon name="left" />
        </button>
        <h2 aria-live="polite">{first.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h2>
        <button type="button" className="icon-button" aria-label="Next month" onClick={() => step(1)}>
          <Icon name="right" />
        </button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((d) => (
          <span key={d} aria-hidden="true">
            {d}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => addDays(`${month}-01`, i)).map((day, i) => {
          const visits = visitsOn.get(day) ?? 0;
          return (
            <button
              key={day}
              type="button"
              style={i === 0 ? { gridColumnStart: first.getDay() + 1 } : undefined}
              className={visits ? "has-visits" : undefined}
              aria-current={day === today ? "date" : undefined}
              aria-pressed={day === date}
              aria-label={`${longDay(day)}, ${count(visits, "visit")}`}
              onClick={() => onPick(day)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </section>
  );
}
