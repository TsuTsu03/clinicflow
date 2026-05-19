"use client";
import { colors } from "@/lib/theme";

interface WelcomeBannerProps {
  onBook?: () => void;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function WelcomeBanner({ onBook }: WelcomeBannerProps) {
  return (
    <div
      style={{
        background: `linear-gradient(125deg, ${colors.primary} 0%, #6D28D9 100%)`,
        borderRadius: 16,
        padding: "24px 28px",
        marginBottom: 22,
        color: "#fff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        boxShadow: `0 8px 32px ${colors.primary}40`,
      }}
    >
      <div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            opacity: 0.7,
            marginBottom: 4,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
          }}
        >
          {getGreeting()}
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 6 }}>
          Elena Santos 👋
        </div>
        <div style={{ opacity: 0.85, fontSize: 13, lineHeight: 1.5 }}>
          Next appointment: <strong>May 22 at 2:30 PM</strong> with Dr. Reyes
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <button
            onClick={onBook}
            style={{
              background: "#fff",
              color: colors.primary,
              border: "none",
              borderRadius: 9,
              padding: "8px 18px",
              fontSize: 12,
              fontWeight: 800,
              cursor: "pointer",
              transition: "transform 0.12s, box-shadow 0.12s",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 14px rgba(0,0,0,0.2)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "none";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.12)";
            }}
          >
            + Book Appointment
          </button>
          <button
            style={{
              background: "rgba(255,255,255,0.15)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.25)",
              borderRadius: 9,
              padding: "8px 18px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.22)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.15)";
            }}
          >
            View Records
          </button>
        </div>
      </div>

      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontSize: 10, opacity: 0.6, marginBottom: 2, letterSpacing: "0.04em" }}>
          PATIENT ID
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>#10042</div>
        <div
          style={{
            marginTop: 10,
            background: "rgba(255,255,255,0.18)",
            border: "1px solid rgba(255,255,255,0.25)",
            padding: "5px 14px",
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#4ade80",
              display: "inline-block",
            }}
          />
          Active Patient
        </div>
      </div>
    </div>
  );
}
