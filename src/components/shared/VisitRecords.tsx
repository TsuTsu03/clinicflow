"use client";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { can } from "@/domain/access";
import { count, fullDay } from "@/lib/format";
import { VISIT_LABEL } from "@/lib/messages";
import { useClinic } from "@/store/ClinicProvider";

export default function VisitRecords() {
  const { view } = useClinic();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();

  const records = view.visits
    .filter((v) => v.status === "completed")
    .map((visit) => ({ visit, note: view.note(visit.id) }))
    .filter(({ visit, note }) =>
      [visit.patient.name, visit.doctor.name, VISIT_LABEL[visit.visit], ...(note.allowed && note.note ? [note.note.title, note.note.text] : [])]
        .join(" ")
        .toLowerCase()
        .includes(query),
    )
    .reverse();

  const reading = can(view.actor, "read-note", { patientId: view.actor.id, doctorId: view.actor.id });

  return (
    <>
      {!reading.allowed && <p className="lead">Notes are hidden. {reading.reason}</p>}
      <div className="filters">
        <label>
          Search records
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <p className="hint" role="status">
          {count(records.length, "finished visit")}
        </p>
      </div>
      {!records.length && <p className="empty">{query ? "No record matches that search." : "Finished visits will appear here."}</p>}
      <ol className="records">
        {records.map(({ visit, note }) => (
          <li key={visit.id}>
            <time dateTime={visit.date}>{fullDay(visit.date)}</time>
            <div>
              <h2>{note.allowed ? (note.note?.title ?? "No note written") : VISIT_LABEL[visit.visit]}</h2>
              <p className="hint">
                {view.actor.role !== "patient" && `${visit.patient.name}, `}
                {visit.doctor.name}
                {note.allowed && `, ${VISIT_LABEL[visit.visit].toLowerCase()}`}
              </p>
              {note.allowed ? (
                note.note && <p>{note.note.text}</p>
              ) : (
                <p className="locked">
                  <Icon name="lock" />
                  Note hidden
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
