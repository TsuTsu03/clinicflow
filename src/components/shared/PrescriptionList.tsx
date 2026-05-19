"use client";
import { PRESCRIPTIONS } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

export default function PrescriptionList() {
  return (
    <Section title="Active Prescriptions">
      <Card style={{ padding: 0 }}>
        {PRESCRIPTIONS.map((rx, i) => (
          <div
            key={i}
            style={{
              padding: "12px 18px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              borderBottom:
                i < PRESCRIPTIONS.length - 1 ? `1px solid ${colors.borderLight}` : "none",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 9,
                background: colors.tealLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
              }}
            >
              💊
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: colors.dark }}>{rx.drug}</div>
              <div style={{ fontSize: 11, color: colors.muted }}>
                {rx.freq} · {rx.duration}
              </div>
            </div>
            {rx.refill && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 20,
                  background: colors.amberLight,
                  color: colors.amber,
                }}
              >
                Refill Due
              </span>
            )}
          </div>
        ))}
      </Card>
    </Section>
  );
}
