"use client";
import { useState } from "react";
import ClashNotice from "@/components/shared/ClashNotice";
import SlotPicker from "@/components/shared/SlotPicker";
import ConfirmButton from "@/components/ui/ConfirmButton";
import Status from "@/components/ui/Status";
import type { VisitView } from "@/domain/view";
import { clock, shortDay } from "@/lib/format";
import { VISIT_LABEL } from "@/lib/messages";
import { useClinic } from "@/store/ClinicProvider";

const NEXT_STEP = { confirm: "Confirm", "check-in": "Check in", start: "Start visit", complete: "Finish visit" };

export default function VisitRow({ visit, showDay }: { visit: VisitView; showDay?: boolean }) {
  const { view, run } = useClinic();
  const [open, setOpen] = useState(false);
  const { id, version, commands } = visit;
  const canMove = commands.includes("reschedule");
  const canCancel = commands.includes("cancel");
  const forPatient = view.actor.role === "patient";
  const title = forPatient ? visit.doctor.name : visit.patient.name;

  return (
    <li id={`visit-${id}`} tabIndex={-1} className="visit-row">
      <p className="visit-when">
        {showDay && <span>{shortDay(visit.date)}</span>}
        <b>{visit.start === null ? "Any time" : clock(visit.start)}</b>
      </p>
      <p className="visit-who">
        <b>{title}</b>
        <span>
          {VISIT_LABEL[visit.visit]}, {visit.minutes} min
          {view.actor.role === "admin" && `, ${visit.doctor.name}`}
          {view.actor.role !== "doctor" && `, ${visit.roomId}`}
        </span>
      </p>
      <Status status={visit.status} />
      <div className="actions">
        {commands.map(
          (c) =>
            c !== "reschedule" &&
            c !== "cancel" && (
              <button key={c} type="button" className="button" onClick={() => run({ type: c, id, version })}>
                {NEXT_STEP[c]}
                <span className="visually-hidden"> for {title}</span>
              </button>
            ),
        )}
        {(canMove || canCancel) && (
          <button type="button" className="link-button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Close" : "Change"}
            <span className="visually-hidden"> visit: {title}</span>
          </button>
        )}
      </div>
      {open && (canMove || canCancel) && (
        <div className="visit-change">
          {canMove && <Reschedule visit={visit} onDone={() => setOpen(false)} />}
          {canCancel && (
            <ConfirmButton
              label={visit.status === "waitlisted" ? "Leave the waitlist" : "Cancel this visit"}
              question="Yes, cancel it"
              className="button quiet-danger"
              onConfirm={() => run({ type: "cancel", id, version })}
            />
          )}
        </div>
      )}
    </li>
  );
}

function Reschedule({ visit, onDone }: { visit: VisitView; onDone: () => void }) {
  const { view, run, today } = useClinic();
  const [slot, setSlot] = useState<{ date: string; start: number | null }>({ date: visit.date < today ? today : visit.date, start: null });
  // The version this person was looking at when they opened the form. If it moves on meanwhile, the change is refused.
  const [version] = useState(visit.version);
  const { date, start } = slot;
  const request = { id: visit.id, patientId: visit.patientId, doctorId: visit.doctorId, minutes: visit.minutes };
  const clashes = start === null ? [] : (view.daySlots({ ...request, date }).find((s) => s.start === start)?.clashes ?? []);

  return (
    <>
      <SlotPicker request={request} date={date} start={start} onChange={(d, s) => setSlot({ date: d, start: s })} />
      {clashes.length > 0 && start !== null ? (
        <ClashNotice clashes={clashes} suggestions={view.nearestSlots({ ...request, date, start })} onPick={setSlot} />
      ) : (
        <button
          type="button"
          className="button primary"
          disabled={start === null}
          onClick={async () => {
            if (start === null) return;
            await run({ type: "reschedule", id: visit.id, version, date, start });
            onDone();
          }}
        >
          {start === null ? "Pick a new time" : `Move to ${shortDay(date)}, ${clock(start)}`}
        </button>
      )}
    </>
  );
}
