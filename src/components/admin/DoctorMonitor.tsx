"use client";
import { DOCTORS } from "@/lib/data";
import { colors } from "@/lib/theme";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

export default function DoctorMonitor() {
  return (
    <Section title="Doctor Status Monitor" subtitle="Real-time clinic activity">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {DOCTORS.map((doc) => (
          <Card key={doc.id}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <Avatar initials={doc.avatar} color={doc.color} size={40} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: colors.dark }}>{doc.name}</div>
                <div style={{ fontSize: 11, color: colors.muted }}>{doc.specialty}</div>
              </div>
              <Badge label={doc.status} />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0 0",
                borderTop: `1px solid ${colors.borderLight}`,
              }}
            >
              {[
                { value: doc.room,            label: "Location", color: colors.dark    },
                { value: doc.wait,            label: "Est. Wait", color: colors.primary },
                { value: String(doc.patients),label: "Patients",  color: colors.teal   },
                { value: `★${doc.rating}`,    label: "Rating",    color: colors.amber  },
              ].map((stat) => (
                <div key={stat.label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: 10, color: colors.muted }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </Section>
  );
}
