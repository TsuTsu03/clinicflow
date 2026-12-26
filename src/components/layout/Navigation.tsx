"use client";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { hrefFor, labelFor, pageAccess, type View, VIEWS } from "@/lib/route";
import { useClinic } from "@/store/ClinicProvider";

export default function Navigation({ current }: { current: View }) {
  const { actor } = useClinic().view;
  const [open, setOpen] = useState(false);

  return (
    <nav className="navigation" aria-label="Pages">
      <button type="button" className="button menu-button" aria-expanded={open} aria-controls="pages" onClick={() => setOpen(!open)}>
        <Icon name="menu" />
        {labelFor(current, actor.role)}
      </button>
      <ul id="pages" className={open ? "open" : undefined}>
        {VIEWS.filter((v) => pageAccess(actor, v).allowed).map((v) => (
          <li key={v.id}>
            <a href={hrefFor(actor.id, v.id)} aria-current={v === current ? "page" : undefined} onClick={() => setOpen(false)}>
              <Icon name={v.icon} />
              {labelFor(v, actor.role)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
