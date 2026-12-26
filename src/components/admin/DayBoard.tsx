"use client";
import { useEffect, useRef } from "react";
import Status from "@/components/ui/Status";
import { CLINIC_CLOSES, CLINIC_OPENS } from "@/domain/directory";
import { minuteOf, toDate } from "@/domain/schedule";
import type { VisitStatus } from "@/domain/types";
import { clock, longDay, range } from "@/lib/format";
import { STATUS_LABEL, VISIT_LABEL } from "@/lib/messages";
import { useClinic } from "@/store/ClinicProvider";

const LENGTH = CLINIC_CLOSES - CLINIC_OPENS;
const HOURS = Array.from({ length: LENGTH / 60 }, (_, i) => CLINIC_OPENS + i * 60);
const LEGEND: VisitStatus[] = ["booked", "confirmed", "checked-in", "in-progress", "completed"];

const place = (start: number, end: number) => ({
  left: `${((start - CLINIC_OPENS) / LENGTH) * 100}%`,
  width: `${((end - start) / LENGTH) * 100}%`,
});

/** Brings the visit's row into view and focuses it, opening its group first if that is closed. */
function showRow(id: string) {
  const row = document.getElementById(`visit-${id}`);
  row?.closest("details")?.setAttribute("open", "");
  row?.scrollIntoView({ block: "center" });
  row?.focus({ preventScroll: true });
}

export default function DayBoard({ date }: { date: string }) {
  const { view, today, now } = useClinic();
  const minute = minuteOf(now);
  const showNow = date === today && minute >= CLINIC_OPENS && minute <= CLINIC_CLOSES;
  const scroller = useRef<HTMLDivElement>(null);
  const visits = view.visits.filter((v) => v.date === date && v.start !== null && v.status !== "cancelled");

  // On a narrow screen, start at the current hour instead of 8 AM.
  useEffect(() => {
    const box = scroller.current;
    const passed = (minuteOf(new Date()) - 60 - CLINIC_OPENS) / LENGTH;
    if (box) box.scrollLeft = Math.min(Math.max(passed, 0), 1) * box.scrollWidth;
  }, []);

  return (
    <div className="panel board">
      <div ref={scroller} className="board-scroll" role="region" aria-label={`Schedule for ${longDay(date)}`} tabIndex={0}>
        <div className="board-grid">
          <div className="board-hours" aria-hidden="true">
            <div className="board-corner" />
            <div className="board-track">
              {HOURS.map((h) => (
                <span key={h} style={place(h, h + 60)}>
                  {clock(h).replace(":00", "")}
                </span>
              ))}
              {showNow && <i style={{ left: place(minute, minute).left }} />}
            </div>
          </div>
          {view.doctors.map((d) => {
            const works = toDate(date).getDay() !== d.dayOff;
            return (
              <div key={d.id} className="board-row">
                <div className="board-doctor">
                  <b>{d.name}</b>
                  <span>{d.roomId}</span>
                  {date === today && <Status status={d.status} />}
                </div>
                <div className="board-track">
                  {HOURS.slice(1).map((h) => (
                    <div key={h} className="board-line" style={{ left: place(h, h).left }} />
                  ))}
                  {works ? (
                    <>
                      <div className="board-closed" style={place(CLINIC_OPENS, d.opens)} />
                      <div className="board-closed" style={place(d.closes, CLINIC_CLOSES)} />
                      <div className="board-closed" style={place(d.breakStart, d.breakEnd)}>
                        Break
                      </div>
                    </>
                  ) : (
                    <div className="board-closed" style={place(CLINIC_OPENS, CLINIC_CLOSES)}>
                      Day off
                    </div>
                  )}
                  {showNow && <div className="board-now" style={{ left: place(minute, minute).left }} />}
                  <ul aria-label={d.name}>
                    {visits
                      .filter((v) => v.doctorId === d.id)
                      .map((v) => (
                        <li key={v.id} className="board-visit" style={place(v.start!, v.start! + v.minutes)}>
                          <button
                            type="button"
                            className={`is-${v.status}`}
                            title={`${v.patient.name}, ${range(v.start!, v.minutes)}, ${VISIT_LABEL[v.visit]}, ${STATUS_LABEL[v.status]}`}
                            onClick={() => showRow(v.id)}
                          >
                            <b>{v.patient.name.split(" ")[0]}</b>
                            <span>{clock(v.start!).replace(/ [AP]M/, "")}</span>
                            <span className="visually-hidden">
                              {v.patient.name}, {range(v.start!, v.minutes)}, {STATUS_LABEL[v.status]}
                            </span>
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <ul className="legend" aria-label="Colours on the board">
        {LEGEND.map((s) => (
          <li key={s}>
            <i className={`is-${s}`} />
            {STATUS_LABEL[s]}
          </li>
        ))}
      </ul>
    </div>
  );
}
