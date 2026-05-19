"use client";
import { ReactNode } from "react";
import { colors } from "@/lib/theme";

interface SectionProps {
  title: string;
  subtitle?: string;
  action?: { label: string; fn: () => void };
  children: ReactNode;
}

export default function Section({ title, subtitle, action, children }: SectionProps) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: colors.dark, letterSpacing: "-0.01em" }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>{subtitle}</div>
          )}
        </div>
        {action && (
          <button
            onClick={action.fn}
            className="topbar-btn"
            style={{
              background: colors.bg,
              border: `1px solid ${colors.border}`,
              borderRadius: 8,
              padding: "5px 12px",
              fontSize: 12,
              color: colors.slate,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            {action.label}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
