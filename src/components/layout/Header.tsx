"use client";
import ConfirmButton from "@/components/ui/ConfirmButton";
import { ADMIN, DOCTORS, PATIENTS } from "@/domain/directory";
import type { Role } from "@/domain/types";
import { hrefFor } from "@/lib/route";
import { useClinic } from "@/store/ClinicProvider";

const PEOPLE: Record<Role, { label: string; people: { id: string; name: string }[] }> = {
  admin: { label: "Front desk", people: [ADMIN] },
  doctor: { label: "Doctor", people: DOCTORS },
  patient: { label: "Patient", people: PATIENTS },
};

export default function Header() {
  const { view, persistent, reset, setMessage } = useClinic();
  const { id, role } = view.actor;
  const { people } = PEOPLE[role];

  return (
    <header className="header">
      <div className="demo-note">
        <p>
          Demo clinic with fictional people. There is no server:{" "}
          {persistent ? "everything you do is saved in this browser only." : "this browser blocks storage, so changes last until you close the tab."}
        </p>
        <ConfirmButton
          label="Reset demo data"
          question="Erase my changes?"
          className="link-button"
          onConfirm={() =>
            reset().then(
              () => setMessage({ text: "The demo data is back to its starting point.", tone: "ok" }),
              () => setMessage({ text: "The browser could not reset the data. Please try again.", tone: "problem" }),
            )
          }
        />
      </div>
      <div className="header-main">
        <a className="brand" href={hrefFor(id)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z" />
          </svg>
          ClinicFlow
        </a>
        <nav className="roles" aria-label="View the clinic as">
          {(Object.keys(PEOPLE) as Role[]).map((r) => (
            <a key={r} href={hrefFor(PEOPLE[r].people[0].id)} aria-current={r === role ? "true" : undefined}>
              {PEOPLE[r].label}
            </a>
          ))}
        </nav>
        {people.length > 1 && (
          <select
            aria-label={`Which ${role}`}
            className="person"
            value={id}
            onChange={(e) => (window.location.hash = hrefFor(e.target.value))}
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </header>
  );
}
