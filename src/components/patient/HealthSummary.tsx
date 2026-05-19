"use client";
import { VITALS } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

export default function HealthSummary() {
  const okCount = VITALS.filter((v) => v.ok).length;

  return (
    <Section
      title="Health Summary"
      subtitle={`${okCount}/${VITALS.length} vitals normal`}
    >
      <Card>
        {VITALS.map((v, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 0",
              borderBottom: i < VITALS.length - 1 ? `1px solid ${colors.borderLight}` : "none",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: v.ok ? colors.greenLight : colors.amberLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
                flexShrink: 0,
              }}
            >
              {v.icon}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: colors.muted, marginBottom: 2 }}>{v.label}</div>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: colors.dark,
                  lineHeight: 1,
                }}
              >
                {v.value}{" "}
                <span style={{ fontSize: 11, fontWeight: 500, color: colors.muted }}>{v.unit}</span>
              </div>
            </div>

            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: v.ok ? colors.green : colors.amber,
                background: v.ok ? colors.greenLight : colors.amberLight,
                border: `1px solid ${v.ok ? colors.green : colors.amber}30`,
                borderRadius: 20,
                padding: "3px 10px",
                flexShrink: 0,
              }}
            >
              {v.ok ? "Normal" : "Monitor"}
            </div>
          </div>
        ))}
      </Card>
    </Section>
  );
}
