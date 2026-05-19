"use client";
import { colors } from "@/lib/theme";
import { ROLE_COLORS, Role } from "@/lib/data";

interface RoleSwitcherProps {
  role: Role;
  onSwitch: (r: Role) => void;
}

const ROLES: Role[] = ["admin", "doctor", "patient"];

const ROLE_ICONS: Record<Role, string> = {
  admin:   "🛡️",
  doctor:  "🩺",
  patient: "👤",
};

export default function RoleSwitcher({ role, onSwitch }: RoleSwitcherProps) {
  return (
    <div
      style={{
        background: "#080f1e",
        padding: "6px 20px",
        display: "flex",
        alignItems: "center",
        gap: 8,
        justifyContent: "flex-end",
        flexShrink: 0,
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <span
        style={{
          fontSize: 10,
          color: "rgba(255,255,255,0.3)",
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginRight: 4,
        }}
      >
        Demo Role
      </span>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          background: "rgba(255,255,255,0.05)",
          borderRadius: 10,
          padding: 3,
        }}
      >
        {ROLES.map((r) => {
          const isActive = role === r;
          return (
            <button
              key={r}
              onClick={() => onSwitch(r)}
              className="role-pill"
              style={{
                padding: "4px 12px",
                borderRadius: 8,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                background: isActive ? ROLE_COLORS[r] : "transparent",
                color: isActive ? "#fff" : "rgba(255,255,255,0.4)",
                border: "none",
                textTransform: "capitalize",
                letterSpacing: "0.03em",
                display: "flex",
                alignItems: "center",
                gap: 5,
                boxShadow: isActive ? `0 2px 8px ${ROLE_COLORS[r]}50` : "none",
              }}
            >
              <span style={{ fontSize: 12 }}>{ROLE_ICONS[r]}</span>
              {r}
            </button>
          );
        })}
      </div>
    </div>
  );
}
