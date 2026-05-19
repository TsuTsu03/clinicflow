"use client";
import { colors } from "@/lib/theme";
import { ROLE_COLORS, NAV_ITEMS, Role } from "@/lib/data";

interface SidebarProps {
  role: Role;
  active: string;
  setActive: (id: string) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

export default function Sidebar({ role, active, setActive, collapsed, setCollapsed }: SidebarProps) {
  const items = NAV_ITEMS[role];
  const roleColor = ROLE_COLORS[role];

  return (
    <div
      style={{
        width: collapsed ? 64 : 220,
        flexShrink: 0,
        background: colors.dark,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.26s cubic-bezier(.4,0,.2,1)",
        overflow: "hidden",
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: collapsed ? "20px 16px" : "20px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            background: roleColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 800,
            color: "#fff",
            flexShrink: 0,
            boxShadow: `0 0 0 3px ${roleColor}30`,
            transition: "background 0.2s, box-shadow 0.2s",
          }}
        >
          +
        </div>
        <div
          style={{
            overflow: "hidden",
            opacity: collapsed ? 0 : 1,
            transition: "opacity 0.18s",
            whiteSpace: "nowrap",
          }}
        >
          <div
            style={{
              color: "#fff",
              fontWeight: 800,
              fontSize: 15,
              letterSpacing: "-0.02em",
            }}
          >
            ClinicFlow
          </div>
          <div
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.4)",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {role === "admin" ? "Admin Portal" : role === "doctor" ? "Doctor Portal" : "Patient Portal"}
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: "10px 8px", overflowY: "auto", overflowX: "hidden" }}>
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              title={collapsed ? item.label : undefined}
              onClick={() => setActive(item.id)}
              className="nav-item"
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: collapsed ? "10px 0" : "9px 10px",
                borderRadius: 9,
                marginBottom: 2,
                background: isActive ? `${roleColor}22` : "transparent",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                justifyContent: collapsed ? "center" : "flex-start",
                position: "relative",
                boxShadow: isActive ? `inset 3px 0 0 ${roleColor}` : "inset 3px 0 0 transparent",
              }}
            >
              <span
                style={{
                  fontSize: 16,
                  flexShrink: 0,
                  opacity: isActive ? 1 : 0.65,
                  transition: "opacity 0.15s",
                }}
              >
                {item.icon}
              </span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? "#fff" : "rgba(255,255,255,0.55)",
                  letterSpacing: "-0.01em",
                  opacity: collapsed ? 0 : 1,
                  transition: "opacity 0.15s, font-weight 0.15s",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div style={{ padding: "10px 8px", borderTop: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : undefined}
          className="nav-item"
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 10,
            padding: collapsed ? "8px 0" : "8px 10px",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "rgba(255,255,255,0.4)",
            fontSize: 12,
            borderRadius: 8,
          }}
        >
          <span
            style={{
              fontSize: 14,
              transform: collapsed ? "rotate(180deg)" : "none",
              transition: "transform 0.24s cubic-bezier(.4,0,.2,1)",
              display: "inline-block",
              opacity: 0.6,
            }}
          >
            ◀
          </span>
          <span
            style={{
              opacity: collapsed ? 0 : 0.5,
              transition: "opacity 0.15s",
              whiteSpace: "nowrap",
            }}
          >
            Collapse
          </span>
        </button>
      </div>
    </div>
  );
}
