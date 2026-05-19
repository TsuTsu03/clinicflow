"use client";
import { useState } from "react";
import { DOCTORS, CALENDAR_DATES, CALENDAR_DAYS, TIMESLOTS, TAKEN_SLOTS, Doctor } from "@/lib/data";
import { colors } from "@/lib/theme";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

const STEPS = ["Choose Doctor", "Select Date", "Pick Time", "Confirm"];

export default function BookAppointment() {
  const [step, setStep]               = useState(1);
  const [stepKey, setStepKey]         = useState(0);
  const [selectedDoc, setSelectedDoc] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [confirmed, setConfirmed]     = useState(false);

  const goTo = (s: number) => {
    setStep(s);
    setStepKey((k) => k + 1);
  };

  const reset = () => {
    setConfirmed(false);
    setSelectedDoc(null);
    setSelectedDate(null);
    setSelectedTime(null);
    goTo(1);
  };

  if (confirmed) {
    return (
      <div style={{ padding: 24, display: "flex", justifyContent: "center" }}>
        <div className="page-enter">
          <Card style={{ maxWidth: 480, width: "100%", textAlign: "center", padding: "48px 40px" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: colors.greenLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
                fontSize: 34,
              }}
            >
              ✓
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: colors.dark, marginBottom: 8 }}>
              Appointment Confirmed!
            </div>
            <div style={{ fontSize: 13, color: colors.muted, marginBottom: 24, lineHeight: 1.75 }}>
              Your appointment with{" "}
              <strong style={{ color: colors.dark }}>{selectedDoc?.name}</strong> on{" "}
              <strong style={{ color: colors.dark }}>May {selectedDate}, 2026</strong> at{" "}
              <strong style={{ color: colors.dark }}>{selectedTime}</strong> has been submitted.
            </div>
            <div
              style={{
                background: colors.amberLight,
                border: `1px solid ${colors.amber}30`,
                borderRadius: 9,
                padding: "10px 16px",
                fontSize: 12,
                color: colors.amber,
                fontWeight: 600,
                marginBottom: 24,
              }}
            >
              ⏳ Awaiting doctor approval — you'll be notified shortly.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={reset}
                style={{
                  flex: 1,
                  background: colors.primary,
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "12px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "transform 0.1s",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
              >
                Book Another
              </button>
              <button
                style={{
                  flex: 1,
                  background: colors.bg,
                  color: colors.slate,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 10,
                  padding: "12px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                View Appointments
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 860 }}>
      {/* Step Indicator */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 32 }}>
        {STEPS.map((s, i) => {
          const num    = i + 1;
          const done   = step > num;
          const active = step === num;
          const past   = step > num;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: i < STEPS.length - 1 ? 1 : undefined }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  opacity: step < num ? 0.4 : 1,
                  cursor: past ? "pointer" : "default",
                  flexShrink: 0,
                }}
                onClick={() => past && goTo(num)}
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: 12,
                    transition: "background 0.2s",
                    background: done
                      ? colors.green
                      : active
                      ? colors.primary
                      : colors.borderLight,
                    color: step >= num ? "#fff" : colors.muted,
                    boxShadow: active ? `0 2px 10px ${colors.primary}40` : "none",
                  }}
                >
                  {done ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : num}
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                    color: active ? colors.dark : colors.muted,
                    whiteSpace: "nowrap",
                  }}
                >
                  {s}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    margin: "0 12px",
                    background: step > num ? colors.green : colors.borderLight,
                    borderRadius: 2,
                    transition: "background 0.3s",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Animated step content */}
      <div key={stepKey} className="page-enter">
        {/* Step 1: Choose Doctor */}
        {step === 1 && (
          <Section title="Choose a Doctor" subtitle="All board-certified physicians">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {DOCTORS.map((doc) => (
                <Card
                  key={doc.id}
                  onClick={() => { setSelectedDoc(doc); goTo(2); }}
                  style={{
                    border: selectedDoc?.id === doc.id
                      ? `2px solid ${colors.primary}`
                      : `1px solid ${colors.border}`,
                    cursor: "pointer",
                  }}
                  hover
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                    <Avatar initials={doc.avatar} color={doc.color} size={44} />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: colors.dark }}>{doc.name}</div>
                      <div style={{ fontSize: 12, color: colors.muted }}>{doc.specialty}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <Badge label={doc.status} />
                    <span style={{ fontSize: 11, color: colors.muted }}>⏱ {doc.wait}</span>
                    <span style={{ fontSize: 11, color: colors.amber, fontWeight: 700 }}>★ {doc.rating}</span>
                  </div>
                </Card>
              ))}
            </div>
          </Section>
        )}

        {/* Step 2: Select Date */}
        {step === 2 && (
          <Section title="Select a Date" subtitle={`Booking with ${selectedDoc?.name} — May 2026`}>
            <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-start" }}>
              <Card style={{ width: 320 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 10 }}>
                  {CALENDAR_DAYS.map((d) => (
                    <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: colors.muted }}>{d}</div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 }}>
                  {CALENDAR_DATES.map((d, i) => {
                    const available = d && d > 19 && d < 28;
                    const selected  = selectedDate === d;
                    return (
                      <div
                        key={i}
                        onClick={() => available && setSelectedDate(d)}
                        title={available ? `May ${d}` : undefined}
                        style={{
                          textAlign: "center",
                          fontSize: 12,
                          fontWeight: selected ? 800 : 500,
                          padding: "7px 2px",
                          borderRadius: 8,
                          background: selected
                            ? colors.primary
                            : available
                            ? colors.primaryLight
                            : "none",
                          color: selected
                            ? "#fff"
                            : available
                            ? colors.primary
                            : d
                            ? colors.muted
                            : "transparent",
                          cursor: available ? "pointer" : "default",
                          opacity: d && (d <= 19 || d >= 28) ? 0.3 : 1,
                          transition: "background 0.12s",
                        }}
                      >
                        {d ?? ""}
                      </div>
                    );
                  })}
                </div>
                {selectedDate && (
                  <button
                    onClick={() => goTo(3)}
                    style={{
                      marginTop: 16,
                      width: "100%",
                      background: colors.primary,
                      color: "#fff",
                      border: "none",
                      borderRadius: 9,
                      padding: "11px",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      transition: "transform 0.1s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
                  >
                    Continue →
                  </button>
                )}
              </Card>

              {/* Back */}
              <button onClick={() => goTo(1)} style={backBtnStyle}>
                ← Back
              </button>
            </div>
          </Section>
        )}

        {/* Step 3: Pick Time */}
        {step === 3 && (
          <Section title="Pick a Time Slot" subtitle={`May ${selectedDate} · ${selectedDoc?.name}`}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, maxWidth: 500, marginBottom: 16 }}>
              {TIMESLOTS.map((t) => {
                const taken = TAKEN_SLOTS.includes(t);
                const sel   = selectedTime === t;
                return (
                  <button
                    key={t}
                    disabled={taken}
                    onClick={() => { setSelectedTime(t); goTo(4); }}
                    style={{
                      padding: "12px 8px",
                      borderRadius: 10,
                      fontSize: 12,
                      fontWeight: 700,
                      background: taken ? colors.borderLight : sel ? colors.primary : colors.card,
                      color: taken ? colors.muted : sel ? "#fff" : colors.dark,
                      border: taken
                        ? `1px solid ${colors.borderLight}`
                        : sel
                        ? `2px solid ${colors.primary}`
                        : `1.5px solid ${colors.border}`,
                      cursor: taken ? "not-allowed" : "pointer",
                      opacity: taken ? 0.55 : 1,
                      transition: "all 0.13s",
                    }}
                    onMouseEnter={(e) => {
                      if (!taken) (e.currentTarget as HTMLButtonElement).style.borderColor = colors.primary;
                    }}
                    onMouseLeave={(e) => {
                      if (!taken && !sel)
                        (e.currentTarget as HTMLButtonElement).style.borderColor = colors.border;
                    }}
                  >
                    {t}
                    <br />
                    <span style={{ fontSize: 10, fontWeight: 500, opacity: 0.65 }}>
                      {taken ? "Taken" : "Open"}
                    </span>
                  </button>
                );
              })}
            </div>
            <button onClick={() => goTo(2)} style={backBtnStyle}>
              ← Back
            </button>
          </Section>
        )}

        {/* Step 4: Confirm */}
        {step === 4 && (
          <Section title="Confirm Booking">
            <Card style={{ maxWidth: 420 }}>
              <div style={{ marginBottom: 20 }}>
                {[
                  { label: "Doctor",     value: selectedDoc?.name },
                  { label: "Specialty",  value: selectedDoc?.specialty },
                  { label: "Date",       value: `May ${selectedDate}, 2026` },
                  { label: "Time",       value: selectedTime ?? "" },
                  { label: "Type",       value: "Consultation" },
                  { label: "Est. Wait",  value: selectedDoc?.wait },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 0",
                      borderBottom: `1px solid ${colors.borderLight}`,
                    }}
                  >
                    <span style={{ fontSize: 12, color: colors.muted }}>{item.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: colors.dark }}>{item.value}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  background: colors.amberLight,
                  border: `1px solid ${colors.amber}30`,
                  borderRadius: 9,
                  padding: "10px 14px",
                  fontSize: 12,
                  color: "#92400e",
                  marginBottom: 18,
                  fontWeight: 500,
                  lineHeight: 1.5,
                }}
              >
                ⚠️ Subject to doctor approval. You'll be notified once confirmed.
              </div>

              <button
                onClick={() => setConfirmed(true)}
                style={{
                  width: "100%",
                  background: colors.primary,
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "13px",
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: "pointer",
                  marginBottom: 10,
                  transition: "transform 0.1s",
                  boxShadow: `0 4px 14px ${colors.primary}40`,
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
              >
                Confirm Booking
              </button>

              <button onClick={() => goTo(3)} style={{ ...backBtnStyle, width: "100%", textAlign: "center" }}>
                ← Back
              </button>
            </Card>
          </Section>
        )}
      </div>
    </div>
  );
}

const backBtnStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  color: colors.muted,
  padding: "6px 0",
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  transition: "color 0.12s",
};
