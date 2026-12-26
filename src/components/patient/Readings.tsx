"use client";
import Section from "@/components/ui/Section";
import { useClinic } from "@/store/ClinicProvider";

export default function Readings() {
  const { readings } = useClinic().view;
  return (
    <Section title="Latest readings">
      {readings.length ? (
        <ul className="panel facts">
          {readings.map((r) => (
            <li key={r.label}>
              <span>{r.label}</span>
              <b>
                {r.value} {r.unit}
              </b>
              <span className={r.flag === "Monitor" ? "flag" : undefined}>{r.flag === "Monitor" ? "Keep an eye on this" : "Normal range"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No readings on file.</p>
      )}
    </Section>
  );
}
