"use client";
import { APPOINTMENTS, MEDICAL_RECORDS } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Section from "@/components/ui/Section";
import WelcomeBanner from "@/components/patient/WelcomeBanner";
import HealthSummary from "@/components/patient/HealthSummary";
import PrescriptionList from "@/components/shared/PrescriptionList";

interface PatientDashboardProps {
  onBook?: () => void;
}

export default function PatientDashboard({ onBook }: PatientDashboardProps) {
  return (
    <div style={{ padding: 24, maxWidth: 1000 }}>
      <WelcomeBanner onBook={onBook} />

      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Section title="My Appointments" subtitle="Upcoming & recent">
          <Card style={{ padding: 0 }}>
            {APPOINTMENTS.slice(0, 4).map((apt, i, arr) => (
              <div
                key={apt.id}
                style={{
                  padding: "13px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  borderBottom: i < arr.length - 1 ? `1px solid ${colors.borderLight}` : "none",
                }}
              >
                <div
                  style={{
                    width: 44, height: 44, borderRadius: 10,
                    background: colors.primaryLight,
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 800, color: colors.primary }}>MAY</span>
                  <span style={{ fontSize: 16, fontWeight: 900, color: colors.dark, lineHeight: 1 }}>
                    19
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: colors.dark }}>{apt.doctor}</div>
                  <div style={{ fontSize: 11, color: colors.muted }}>
                    {apt.type} · {apt.time}
                  </div>
                </div>
                <Badge label={apt.status} />
              </div>
            ))}
          </Card>
        </Section>

        <HealthSummary />

        <PrescriptionList />

        <Section title="Recent Records">
          <Card style={{ padding: 0 }}>
            {MEDICAL_RECORDS.slice(0, 3).map((rec, i, arr) => (
              <div
                key={rec.id}
                style={{
                  padding: "12px 18px",
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  borderBottom: i < arr.length - 1 ? `1px solid ${colors.borderLight}` : "none",
                }}
              >
                <div
                  style={{
                    width: 38, height: 38, borderRadius: 9,
                    background: colors.primaryLight,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16,
                  }}
                >
                  📋
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: colors.dark }}>
                    {rec.diagnosis}
                  </div>
                  <div style={{ fontSize: 11, color: colors.muted }}>
                    {rec.date} · {rec.doctor}
                  </div>
                </div>
                <Badge label={rec.type} color={colors.primary} bg={colors.primaryLight} />
              </div>
            ))}
          </Card>
        </Section>
      </div>
    </div>
  );
}
