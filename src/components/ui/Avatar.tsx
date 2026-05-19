"use client";
import { colors } from "@/lib/theme";

interface AvatarProps {
  initials: string;
  color?: string;
  size?: number;
}

export default function Avatar({ initials, color = colors.primary, size = 36 }: AvatarProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `${color}18`,
        color,
        fontWeight: 700,
        fontSize: size * 0.36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        letterSpacing: "0.02em",
      }}
    >
      {initials}
    </div>
  );
}
