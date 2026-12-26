"use client";
import type { Clash, Slot } from "@/domain/types";
import { clock, shortDay } from "@/lib/format";
import { clashText } from "@/lib/messages";

interface ClashNoticeProps {
  clashes: Clash[];
  suggestions: Slot[];
  onPick: (slot: Slot) => void;
  onWaitlist?: () => void;
}

export default function ClashNotice({ clashes, suggestions, onPick, onWaitlist }: ClashNoticeProps) {
  // Waiting only helps when a cancellation could free the time.
  const canWait = onWaitlist && clashes.every((c) => c.kind === "doctor" || c.kind === "room");
  return (
    <div className="clash" role="alert">
      <p>
        <b>That time is not free.</b>
      </p>
      <ul>
        {clashes.map((c) => (
          <li key={clashText(c)}>{clashText(c)}</li>
        ))}
      </ul>
      {suggestions.length > 0 && (
        <>
          <p>Nearest free times:</p>
          <div className="actions">
            {suggestions.map((s) => (
              <button key={s.date + s.start} type="button" className="button" onClick={() => onPick(s)}>
                {shortDay(s.date)}, {clock(s.start)}
              </button>
            ))}
          </div>
        </>
      )}
      {canWait && (
        <p>
          Or{" "}
          <button type="button" className="link-button" onClick={onWaitlist}>
            join the waitlist for that day
          </button>{" "}
          and move up automatically if a visit is cancelled.
        </p>
      )}
    </div>
  );
}
