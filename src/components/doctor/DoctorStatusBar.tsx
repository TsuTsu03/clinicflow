"use client";
import { useState } from "react";
import { colors } from "@/lib/theme";
import { DoctorStatus } from "@/lib/data";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

const STATUSES: DoctorStatus[] = ["In Clinic", "In Consultation", "On Break", "Out of Clinic"];

const STATUS_COLORS: Record<DoctorStatus, string> = {
  "In Clinic":         colors.teal,
  "In Consultation":   colors.primary,
  "On Break":          colors.amber,
  "Out of Clinic":     colors.muted,
  Available:           colors.green,
};

interface DoctorStatusBarProps {
  status: DoctorStatus;
  onStatusChange: (s: DoctorStatus) => void;
}

export default function DoctorStatusBar({ status, onStatusChange }: DoctorStatusBarProps) {
  const [flash, setFlash] = useState(false);

  const handleChange = (s: DoctorStatus) => {
    if (s === status) return;
    onStatusChange(s);
    setFlash(true);
    setTimeout(() => setFlash(false), 1800);
  };

  return (
    <Card style={{ marginBottom: 22, padding: "14px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar initials="SR" color={colors.teal} size={42} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: colors.dark }}>Dr. Sofia Reyes</div>
            <div style={{ fontSize: 11, color: colors.muted }}>Internal Medicine · Room 3</div>
          </div>
        </div>

        <div style={{ height: 28, width: 1, background: colors.border, margin: "0 4px" }} />

        <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
          {STATUSES.map((s) => {
            const isActive = status === s;
            const c = STATUS_COLORS[s] ?? colors.slate;
            return (
              <button
                key={s}
                onClick={() => handleChange(s)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: isActive ? "default" : "pointer",
                  transition: "all 0.16s",
                  background: isActive ? c : colors.bg,
                  color: isActive ? "#fff" : colors.slate,
                  border: isActive ? `1.5px solid ${c}` : `1px solid ${colors.border}`,
                  boxShadow: isActive ? `0 2px 8px ${c}35` : "none",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = c;
                    (e.currentTarget as HTMLButtonElement).style.color = c;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = colors.border;
                    (e.currentTarget as HTMLButtonElement).style.color = colors.slate;
                  }
                }}
              >
                {s}
              </button>
            );
          })}
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          {flash && (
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
              Status updated
            </div>
          )}
          <Badge label={status} />
        </div>
      </div>
    </Card>
  );
}
