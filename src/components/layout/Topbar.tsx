"use client";
import { colors } from "@/lib/theme";
import { ROLE_COLORS, Role, USER_PROFILES } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import Avatar from "@/components/ui/Avatar";

interface TopbarProps {
  role: Role;
  pageTitle: string;
}

export default function Topbar({ role, pageTitle }: TopbarProps) {
  const user = USER_PROFILES[role];
  const roleColor = ROLE_COLORS[role];
  const today = formatDate(new Date());

  return (
    <div
      style={{
        height: 62,
        background: colors.card,
        borderBottom: `1px solid ${colors.border}`,
        boxShadow: "0 1px 4px rgba(15,23,42,0.04)",
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 10,
        gap: 16,
      }}
    >
      {/* Page Title — re-animates when key changes via parent */}
      <div className="page-enter" key={pageTitle} style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: colors.dark,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {pageTitle}
        </div>
        <div style={{ fontSize: 11, color: colors.muted, marginTop: 1 }}>{today}</div>
      </div>

      {/* Right Controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        {/* Search */}
        <label
          style={{
            background: colors.bg,
            border: `1px solid ${colors.border}`,
            borderRadius: 9,
            padding: "7px 13px",
            display: "flex",
            alignItems: "center",
            gap: 7,
            cursor: "text",
            transition: "border-color 0.15s, box-shadow 0.15s",
          }}
          onFocus={(e) => {
            (e.currentTarget as HTMLLabelElement).style.borderColor = colors.primary;
            (e.currentTarget as HTMLLabelElement).style.boxShadow = `0 0 0 3px ${colors.primary}18`;
          }}
          onBlur={(e) => {
            (e.currentTarget as HTMLLabelElement).style.borderColor = colors.border;
            (e.currentTarget as HTMLLabelElement).style.boxShadow = "none";
          }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="5" stroke={colors.muted} strokeWidth="1.6"/>
            <path d="M10.5 10.5L14 14" stroke={colors.muted} strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
          <input
            placeholder="Search…"
            style={{
              border: "none",
              background: "transparent",
              fontSize: 12,
              color: colors.dark,
              outline: "none",
              width: 120,
              fontFamily: "inherit",
            }}
          />
        </label>

        {/* Notifications */}
        <div style={{ position: "relative" }}>
          <button
            className="topbar-btn"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: colors.bg,
              border: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: 15,
              padding: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 002 2zm6-6V11c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 00-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"
                fill={colors.slate}
              />
            </svg>
          </button>
          <div
            style={{
              position: "absolute",
              top: -2,
              right: -2,
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: colors.red,
              border: `2px solid ${colors.card}`,
            }}
          />
        </div>

        {/* User Profile */}
        <button
          className="topbar-btn"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            cursor: "pointer",
            border: `1px solid ${colors.border}`,
            borderRadius: 10,
            padding: "5px 10px 5px 6px",
            background: colors.bg,
          }}
        >
          <Avatar initials={user.initials} color={roleColor} size={28} />
          <div style={{ lineHeight: 1.3, textAlign: "left" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: colors.dark }}>{user.name}</div>
            <div style={{ fontSize: 10, color: colors.muted }}>{user.subtitle}</div>
          </div>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ marginLeft: 2 }}>
            <path d="M2 3.5L5 6.5L8 3.5" stroke={colors.muted} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
