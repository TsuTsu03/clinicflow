"use client";
import { statusColors } from "@/lib/theme";

interface BadgeProps {
  label: string;
  color?: string;
  bg?: string;
}

export default function Badge({ label, color, bg }: BadgeProps) {
  const preset = statusColors[label];
  const c = preset?.color ?? color ?? "#64748B";
  const b = preset?.bg   ?? bg    ?? "#F1F5F9";

  return (
    <span
      style={{
        background: b,
        color: c,
        borderRadius: 20,
        padding: "3px 10px",
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.03em",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}
