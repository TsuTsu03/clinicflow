"use client";
import { useState } from "react";
import { APPOINTMENTS, DoctorStatus } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Section from "@/components/ui/Section";
import DoctorStatusBar from "@/components/doctor/DoctorStatusBar";
import PatientQueue from "@/components/doctor/PatientQueue";
import QuickNotes from "@/components/doctor/QuickNotes";
import PrescriptionList from "@/components/shared/PrescriptionList";

export default function DoctorDashboard() {
  const [docStatus, setDocStatus] = useState<DoctorStatus>("In Clinic");

  const todaysAppts = APPOINTMENTS.filter(
    (a) => a.doctor === "Dr. Sofia Reyes" || a.doctor === "Dr. Marcus Chen"
  );

  return (
    <div style={{ padding: 24, maxWidth: 1100 }}>
      <DoctorStatusBar status={docStatus} onStatusChange={setDocStatus} />

      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <PatientQueue />
        <QuickNotes />

        <Section title="Today's Schedule" subtitle="Your appointments">
          <Card style={{ padding: 0 }}>
            {todaysAppts.map((apt, i) => (
              <div
                key={apt.id}
                style={{
                  padding: "12px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  borderBottom:
                    i < todaysAppts.length - 1 ? `1px solid ${colors.borderLight}` : "none",
                }}
              >
                <div
                  style={{
                    width: 52,
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    color: colors.primary,
                    background: colors.primaryLight,
                    borderRadius: 8,
                    padding: "4px 0",
                  }}
                >
                  {apt.time.replace(" AM", "").replace(" PM", "")}
                  <br />
                  <span style={{ fontWeight: 500, fontSize: 10 }}>
                    {apt.time.includes("AM") ? "AM" : "PM"}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: colors.dark }}>
                    {apt.patient}
                  </div>
                  <div style={{ fontSize: 11, color: colors.muted }}>{apt.type}</div>
                </div>
                <Badge label={apt.status} />
              </div>
            ))}
          </Card>
        </Section>

        <PrescriptionList />
      </div>
    </div>
  );
}
