"use client";
import { useState } from "react";
import type { Verification } from "@/domain/audit";
import { timestamp } from "@/lib/format";
import { EVENT_LABEL } from "@/lib/messages";
import { useClinic } from "@/store/ClinicProvider";

const PROBLEM = {
  "content-changed": "its content no longer matches its hash",
  "link-broken": "it does not follow from the entry before it",
  "missing-entry": "an entry was removed here",
};

export default function AuditLog() {
  const { view, verifyChain, tamper, restore } = useClinic();
  const [check, setCheck] = useState<Verification | null>(null);
  const [note, setNote] = useState("");
  if (!view.audit.allowed) return null;
  const attempt = (work: () => Promise<void>) => () =>
    work().catch(() => setNote("The browser could not read its storage. Reload the page and try again."));
  const broken = check && !check.ok ? check.seq : null;

  return (
    <>
      <p className="lead">
        Every change is one entry. Each entry carries a SHA-256 hash of its own content and of the entry before it, so an edit to the
        past no longer adds up.
      </p>
      <div className="panel audit-tools">
        <div className="actions">
          <button type="button" className="button primary" onClick={attempt(async () => setCheck(await verifyChain()))}>
            Verify chain
          </button>
          <button
            type="button"
            className="button"
            onClick={attempt(async () => {
              const seq = await tamper();
              setNote(
                seq
                  ? `Demo: the stored time of entry ${seq} was moved back one hour, without updating its hash. Now verify the chain.`
                  : "The chain is already broken. Restore it first.",
              );
              setCheck(null);
            })}
          >
            Demo: tamper with an event
          </button>
          <button
            type="button"
            className="button"
            onClick={attempt(async () => {
              setNote((await restore()) ? "The original entry is back." : "Nothing to restore.");
              setCheck(null);
            })}
          >
            Restore
          </button>
        </div>
        <div role="status">
          {note && <p>{note}</p>}
          {check?.ok && <p className="verdict ok">All {check.count} entries check out.</p>}
          {check && !check.ok && (
            <p className="verdict problem">
              Chain broken at entry {check.seq}: {PROBLEM[check.problem]}.{" "}
              <button type="button" className="link-button" onClick={() => document.getElementById(`entry-${check.seq}`)?.focus()}>
                Go to entry {check.seq}
              </button>
            </p>
          )}
        </div>
      </div>

      <div className="panel table-scroll" role="region" aria-label="Audit entries, newest first" tabIndex={0}>
        <table className="audit-table">
          <thead>
            <tr>
              <th scope="col">Entry</th>
              <th scope="col">When</th>
              <th scope="col">What</th>
              <th scope="col">Who did it</th>
              <th scope="col">Previous hash</th>
              <th scope="col">Hash</th>
            </tr>
          </thead>
          <tbody>
            {view.audit.entries.toReversed().map((e) => (
              <tr key={e.seq} id={`entry-${e.seq}`} tabIndex={-1} className={e.seq === broken ? "broken" : undefined}>
                <th scope="row">{e.seq}</th>
                <td>{timestamp(e.at)}</td>
                <td>
                  <b>{EVENT_LABEL[e.type]}</b> {e.what}
                </td>
                <td>{e.who}</td>
                <td>
                  <code title={e.prevHash}>{e.prevHash.slice(0, 10)}</code>
                </td>
                <td>
                  <code title={e.hash}>{e.hash.slice(0, 10)}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
