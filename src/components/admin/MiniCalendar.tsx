"use client";
import { CALENDAR_DAYS, CALENDAR_DATES } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

export default function MiniCalendar() {
  const today = 19;
  const hasAppt = [22, 24, 27];

  return (
    <Section title="May 2026">
      <Card style={{ padding: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, marginBottom: 6 }}>
          {CALENDAR_DAYS.map((d) => (
            <div
              key={d}
              style={{
                textAlign: "center",
                fontSize: 10,
                fontWeight: 700,
                color: colors.muted,
                padding: "3px 0",
              }}
            >
              {d}
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 }}>
          {CALENDAR_DATES.map((d, i) => (
            <div
              key={i}
              style={{
                textAlign: "center",
                fontSize: 11,
                fontWeight: d === today ? 800 : 500,
                color:
                  d === today ? "#fff" : d ? colors.dark : "transparent",
                background:
                  d === today
                    ? colors.primary
                    : hasAppt.includes(d as number)
                    ? colors.primaryLight
                    : "none",
                borderRadius: 6,
                padding: "4px 0",
                cursor: d ? "pointer" : "default",
                position: "relative",
              }}
            >
              {d ?? ""}
            </div>
          ))}
        </div>
      </Card>
    </Section>
  );
}
