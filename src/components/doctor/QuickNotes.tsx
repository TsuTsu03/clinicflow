"use client";
import { useState } from "react";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";

const QUICK_ACTIONS = ["Diagnosis", "Prescription", "Lab Order", "Refer"];
const MAX_CHARS = 500;

export default function QuickNotes() {
  const [note, setNote]     = useState("");
  const [saved, setSaved]   = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    if (!note.trim() || saving) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }, 600);
  };

  const handleQuickAction = (action: string) => {
    const templates: Record<string, string> = {
      Diagnosis:    "Diagnosis: \nFindings: \nPlan: ",
      Prescription: "Medication: \nDosage: \nFrequency: \nDuration: ",
      "Lab Order":  "Requested tests: \nReason: \nUrgency: Routine",
      Refer:        "Referring to: \nReason for referral: \nUrgency: ",
    };
    setNote((prev) => (prev ? prev + "\n\n" : "") + templates[action]);
    setSaved(false);
  };

  const remaining = MAX_CHARS - note.length;

  return (
    <Section title="Quick Clinical Notes" subtitle="For current patient">
      <Card>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <div style={{ fontSize: 12, color: colors.muted }}>
            <strong style={{ color: colors.dark }}>Robert Kim</strong> · Cardiology Check-up
          </div>
          {saved && (
            <div
              className="page-enter"
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: colors.green,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke={colors.green} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Saved
            </div>
          )}
        </div>

        <textarea
          value={note}
          onChange={(e) => {
            if (e.target.value.length <= MAX_CHARS) setNote(e.target.value);
            setSaved(false);
          }}
          placeholder="Chief complaint, observations, diagnosis notes..."
          style={{
            width: "100%",
            minHeight: 110,
            padding: "10px 12px",
            border: `1px solid ${colors.border}`,
            borderRadius: 9,
            fontSize: 13,
            color: colors.dark,
            resize: "vertical",
            outline: "none",
            fontFamily: "inherit",
            boxSizing: "border-box",
            lineHeight: 1.65,
            background: colors.bg,
            transition: "border-color 0.15s, box-shadow 0.15s",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = colors.primary;
            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}18`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = colors.border;
            e.currentTarget.style.boxShadow = "none";
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 6,
            marginBottom: 10,
          }}
        >
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                onClick={() => handleQuickAction(action)}
                style={{
                  padding: "5px 11px",
                  borderRadius: 7,
                  fontSize: 11,
                  fontWeight: 700,
                  background: colors.primaryLight,
                  color: colors.primary,
                  border: `1px solid ${colors.primary}25`,
                  cursor: "pointer",
                  transition: "background 0.12s, transform 0.1s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = `${colors.primary}18`;
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = colors.primaryLight;
                  (e.currentTarget as HTMLButtonElement).style.transform = "none";
                }}
              >
                + {action}
              </button>
            ))}
          </div>
          <span
            style={{
              fontSize: 11,
              color: remaining < 50 ? colors.amber : colors.muted,
              fontWeight: remaining < 50 ? 700 : 400,
              flexShrink: 0,
            }}
          >
            {remaining} left
          </span>
        </div>

        <button
          onClick={handleSave}
          disabled={!note.trim() || saving}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 700,
            cursor: note.trim() && !saving ? "pointer" : "not-allowed",
            border: "none",
            background: saved
              ? colors.green
              : !note.trim()
              ? colors.borderLight
              : colors.primary,
            color: !note.trim() ? colors.muted : "#fff",
            transition: "background 0.18s, transform 0.1s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
          }}
          onMouseEnter={(e) => {
            if (note.trim() && !saving)
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "none";
          }}
        >
          {saving ? (
            <>
              <span style={{ opacity: 0.8 }}>Saving…</span>
            </>
          ) : saved ? (
            <>
              <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Note Saved
            </>
          ) : (
            "Save Note"
          )}
        </button>
      </Card>
    </Section>
  );
}
