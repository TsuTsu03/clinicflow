"use client";
import { colors } from "@/lib/theme";
import Card from "./Card";

interface StatCardProps {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  icon: string;
}

export default function StatCard({ label, value, change, trend, icon }: StatCardProps) {
  const isUp = trend === "up";
  return (
    <Card>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: colors.primaryLight,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
          }}
        >
          {icon}
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: "3px 8px",
            borderRadius: 20,
            background: isUp ? colors.greenLight : colors.borderLight,
            color: isUp ? colors.green : colors.muted,
          }}
        >
          {isUp ? "↑" : "→"} {change}
        </span>
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 800,
          color: colors.dark,
          letterSpacing: "-0.03em",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: colors.muted, marginTop: 5, fontWeight: 500 }}>
        {label}
      </div>
    </Card>
  );
}
