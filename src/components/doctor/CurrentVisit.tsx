"use client";
import { useState } from "react";
import { fullDay, range } from "@/lib/format";
import { VISIT_LABEL } from "@/lib/messages";
import type { VisitView } from "@/domain/view";
import { useClinic } from "@/store/ClinicProvider";

const MAX_LENGTH = 500;
const OUTLINES = {
  Diagnosis: "Diagnosis: \nFindings: \nPlan: ",
  Prescription: "Medication: \nDosage: \nFrequency: \nDuration: ",
  "Lab order": "Tests: \nReason: ",
  Referral: "Referred to: \nReason: ",
};

export default function CurrentVisit({ visit }: { visit: VisitView }) {
  const { view, run } = useClinic();
  const read = view.note(visit.id);
  const saved = read.allowed ? read.note : null;
  const [title, setTitle] = useState(saved?.title ?? "");
  const [text, setText] = useState(saved?.text ?? "");
  // The version this form started from, so a note saved in another tab is never overwritten unnoticed.
  const [version, setVersion] = useState(visit.version);
  const unsaved = title.trim() !== (saved?.title ?? "") || text.trim() !== (saved?.text ?? "");
  const complete = Boolean(title.trim() && text.trim());

  async function save() {
    const result = await run({ type: "note", id: visit.id, version, title: title.trim(), text: text.trim() });
    if (result.ok) setVersion(version + 1);
    else if (result.error.code === "stale") setVersion(result.error.actual);
    return result.ok;
  }
  async function finish() {
    // A half-written note would vanish with the form, so it is saved first or the visit stays open.
    if (unsaved && !(await save())) return;
    await run({ type: "complete", id: visit.id, version: unsaved ? version + 1 : visit.version });
  }

  const earlier = view.visits
    .filter((v) => v.patientId === visit.patientId && v.status === "completed")
    .map((v) => ({ v, read: view.note(v.id) }))
    .flatMap(({ v, read }) => (read.allowed && read.note ? [{ id: v.id, date: v.date, title: read.note.title }] : []));

  return (
    <div className="panel current-visit">
      <h3>{visit.patient.name}</h3>
      <p className="hint">
        {visit.patient.detail}, {VISIT_LABEL[visit.visit].toLowerCase()}, {range(visit.start!, visit.minutes)}
      </p>
      <label>
        Summary
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
      </label>
      <label>
        Clinical note
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_LENGTH} />
      </label>
      <div className="outlines">
        <span>Add an outline:</span>
        {Object.entries(OUTLINES).map(([name, outline]) => (
          <button key={name} type="button" className="link-button" onClick={() => setText((t) => (t ? `${t}\n\n${outline}` : outline).slice(0, MAX_LENGTH))}>
            {name}
          </button>
        ))}
        <span>{MAX_LENGTH - text.length} characters left</span>
      </div>
      <div className="actions">
        <button type="button" className="button primary" disabled={unsaved && !complete} onClick={finish}>
          {unsaved ? "Save note and finish visit" : "Finish visit"}
        </button>
        <button type="button" className="button" disabled={!unsaved || !complete} onClick={save}>
          Save note
        </button>
      </div>
      {unsaved && !complete && <p className="hint">Fill in both the summary and the note, or clear them, to finish the visit.</p>}
      {earlier.length > 0 && (
        <div className="earlier">
          <h4>Your earlier notes for this patient</h4>
          <ul>
            {earlier.map((n) => (
              <li key={n.id}>
                {fullDay(n.date)}: {n.title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
