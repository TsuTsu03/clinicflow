"use client";
import { useState } from "react";
import { QUEUE } from "@/lib/data";
import { colors } from "@/lib/theme";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

export default function PatientQueue() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <Section title="Patient Queue" subtitle={`${QUEUE.length} patients waiting`}>
      <Card style={{ padding: 0 }}>
        {QUEUE.map((q, i) => {
          const isNext = i === 0;
          const isActive = active === i;
          return (
            <div
              key={i}
              style={{
                padding: "13px 18px",
                display: "flex",
                alignItems: "center",
                gap: 13,
                borderBottom: i < QUEUE.length - 1 ? `1px solid ${colors.borderLight}` : "none",
                background: isNext ? `${colors.primary}0e` : "none",
                transition: "background 0.15s",
              }}
            >
              {/* Position badge */}
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: isNext ? colors.primary : colors.borderLight,
                  color: isNext ? "#fff" : colors.muted,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 800,
                  flexShrink: 0,
                  boxShadow: isNext ? `0 2px 8px ${colors.primary}40` : "none",
                }}
              >
                {q.pos}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: colors.dark,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {q.name}
                  {isNext && (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        background: colors.primary,
                        color: "#fff",
                        borderRadius: 4,
                        padding: "1px 6px",
                      }}
                    >
                      NEXT
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: colors.muted }}>{q.type}</div>
              </div>

              {/* Wait + status */}
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: isNext ? colors.primary : colors.slate,
                    marginBottom: 4,
                  }}
                >
                  {q.wait}
                </div>
                <Badge label={q.status} />
              </div>

              {/* Action */}
              {isNext && (
                <button
                  onClick={() => setActive(active === i ? null : i)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 700,
                    background: isActive ? colors.green : colors.primary,
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    flexShrink: 0,
                    transition: "background 0.18s, transform 0.1s",
                    boxShadow: `0 2px 8px ${colors.primary}35`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.transform = "none";
                  }}
                >
                  {isActive ? "✓ In Progress" : "Start →"}
                </button>
              )}

              {!isNext && (
                <button
                  style={{
                    padding: "5px 10px",
                    borderRadius: 7,
                    fontSize: 11,
                    fontWeight: 600,
                    background: "none",
                    color: colors.muted,
                    border: `1px solid ${colors.border}`,
                    cursor: "pointer",
                    flexShrink: 0,
                    transition: "color 0.12s, border-color 0.12s",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color = colors.primary;
                    (e.currentTarget as HTMLButtonElement).style.borderColor = colors.primary;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color = colors.muted;
                    (e.currentTarget as HTMLButtonElement).style.borderColor = colors.border;
                  }}
                >
                  View
                </button>
              )}
            </div>
          );
        })}
      </Card>
    </Section>
  );
}
