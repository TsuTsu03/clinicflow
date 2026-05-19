"use client";
import { useState } from "react";
import { APPOINTMENTS } from "@/lib/data";
import { colors } from "@/lib/theme";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

const HEADERS = ["Patient", "Doctor", "Time", "Type", "Status", ""];

export default function AppointmentsTable() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <Section title="Today's Appointments" subtitle={`${APPOINTMENTS.length} scheduled`}>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: colors.bg }}>
              {HEADERS.map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "10px 16px",
                    fontSize: 11,
                    fontWeight: 700,
                    color: colors.muted,
                    textAlign: "left",
                    borderBottom: `1px solid ${colors.border}`,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {APPOINTMENTS.map((apt, i) => {
              const isHovered = hovered === i;
              return (
                <tr
                  key={apt.id}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    borderBottom:
                      i < APPOINTMENTS.length - 1
                        ? `1px solid ${colors.borderLight}`
                        : "none",
                    background: isHovered ? colors.bg : "transparent",
                    transition: "background 0.12s",
                    cursor: "pointer",
                  }}
                >
                  <td style={{ padding: "11px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <Avatar initials={apt.avatar} size={28} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: colors.dark }}>
                        {apt.patient}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: "11px 16px", fontSize: 12, color: colors.slate }}>
                    {apt.doctor}
                  </td>
                  <td
                    style={{
                      padding: "11px 16px",
                      fontSize: 12,
                      fontWeight: 700,
                      color: colors.dark,
                    }}
                  >
                    {apt.time}
                  </td>
                  <td style={{ padding: "11px 16px", fontSize: 12, color: colors.slate }}>
                    {apt.type}
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <Badge label={apt.status} />
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <div
                      style={{
                        opacity: isHovered ? 1 : 0,
                        transition: "opacity 0.15s",
                        display: "flex",
                        gap: 6,
                      }}
                    >
                      <button
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          background: colors.primaryLight,
                          color: colors.primary,
                          border: `1px solid ${colors.primary}25`,
                          cursor: "pointer",
                        }}
                      >
                        View
                      </button>
                      {apt.status === "Pending" && (
                        <button
                          style={{
                            padding: "4px 10px",
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 700,
                            background: colors.greenLight,
                            color: colors.green,
                            border: `1px solid ${colors.green}25`,
                            cursor: "pointer",
                          }}
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}
