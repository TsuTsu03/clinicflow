"use client";
import { ACTIVITIES } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

export default function ActivityFeed() {
  return (
    <Section title="Recent Activity">
      <Card style={{ padding: 0 }}>
        {ACTIVITIES.map((a, i) => (
          <div
            key={i}
            style={{
              padding: "12px 16px",
              display: "flex",
              gap: 10,
              borderBottom:
                i < ACTIVITIES.length - 1 ? `1px solid ${colors.borderLight}` : "none",
            }}
          >
            <span style={{ fontSize: 14, flexShrink: 0 }}>{a.icon}</span>
            <div>
              <div style={{ fontSize: 12, color: colors.dark, lineHeight: 1.5 }}>{a.text}</div>
              <div style={{ fontSize: 10, color: colors.muted, marginTop: 3 }}>{a.time}</div>
            </div>
          </div>
        ))}
      </Card>
    </Section>
  );
}
