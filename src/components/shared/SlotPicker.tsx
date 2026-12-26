"use client";
import { useId } from "react";
import { addDays, type DaySlot } from "@/domain/schedule";
import { clock, count, monthDay, weekday } from "@/lib/format";
import { useClinic } from "@/store/ClinicProvider";

const DAYS_SHOWN = 14;
const NOON = 720;

interface SlotPickerProps {
  /** Who, with whom and for how long. `id` is the visit being moved, if any. */
  request: { id?: string; patientId: string; doctorId: string; minutes: number };
  date: string;
  start: number | null;
  onChange: (date: string, start: number | null) => void;
}

const isFree = (s: DaySlot) => !s.clashes.length;

/** Taken times can be chosen too: the page then says what is in the way and offers a way around it. */
export default function SlotPicker({ request, date, start, onChange }: SlotPickerProps) {
  const { view, today } = useClinic();
  const name = useId();
  const slots = view.daySlots({ ...request, date });
  const parts = [
    { label: "Morning", slots: slots.filter((s) => s.start < NOON) },
    { label: "Afternoon", slots: slots.filter((s) => s.start >= NOON) },
  ].filter((p) => p.slots.length);

  return (
    <div className="slot-picker">
      <fieldset className="days">
        <legend>Day</legend>
        {Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i)).map((day) => {
          const all = view.daySlots({ ...request, date: day });
          const free = all.filter(isFree).length;
          return (
            <label key={day} className="choice">
              <input type="radio" name={`${name}-day`} checked={day === date} disabled={!all.length} onChange={() => onChange(day, null)} />
              <span>
                <small>{weekday(day)}</small>
                <b>{monthDay(day)}</b>
                <small>{!all.length ? "Day off" : free ? `${free} free` : all.at(-1)!.clashes.some((c) => c.kind === "past") ? "Over" : "Full"}</small>
              </span>
            </label>
          );
        })}
      </fieldset>

      {parts.map((part) => (
        <fieldset key={part.label} className="times">
          <legend>
            {part.label} <small>{count(part.slots.filter(isFree).length, "free time")}</small>
          </legend>
          {part.slots.map((s) => (
            <label key={s.start} className={`choice${isFree(s) ? "" : " taken"}`}>
              <input type="radio" name={`${name}-time`} checked={s.start === start} onChange={() => onChange(date, s.start)} />
              <span>
                {clock(s.start)}
                {!isFree(s) && <span className="visually-hidden">, taken</span>}
              </span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
