"use client";
import { useState } from "react";
import { MEDICAL_RECORDS } from "@/lib/data";
import { colors } from "@/lib/theme";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import Section from "@/components/ui/Section";

export default function MedicalRecords() {
  const [search, setSearch] = useState("");

  const filtered = MEDICAL_RECORDS.filter(
    (r) =>
      r.diagnosis.toLowerCase().includes(search.toLowerCase()) ||
      r.doctor.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: 24, maxWidth: 820 }}>
      {/* Search Bar */}
      <div
        style={{
          background: colors.card,
          border: `1px solid ${colors.border}`,
          borderRadius: 12,
          padding: "11px 16px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 24,
          boxShadow: "0 1px 3px rgba(15,23,42,0.06)",
        }}
      >
        <span style={{ fontSize: 16, color: colors.muted }}>🔍</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search records by diagnosis, doctor, or type..."
          style={{
            flex: 1, border: "none", outline: "none",
            fontSize: 13, color: colors.dark, background: "none",
          }}
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            style={{ background: "none", border: "none", cursor: "pointer", color: colors.muted, fontSize: 16 }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Timeline */}
      <Section title="Health Timeline" subtitle={`${filtered.length} records`}>
        <div style={{ position: "relative", paddingLeft: 28 }}>
          <div
            style={{
              position: "absolute", left: 11, top: 0, bottom: 0,
              width: 2, background: colors.border,
            }}
          />
          {filtered.map((rec, i) => (
            <div key={rec.id} style={{ position: "relative", marginBottom: 20 }}>
              <div
                style={{
                  position: "absolute", left: -23, top: 18,
                  width: 14, height: 14, borderRadius: "50%",
                  background: rec.color, border: `3px solid ${colors.card}`,
                  boxShadow: `0 0 0 2px ${rec.color}40`,
                }}
              />
              <Card>
                <div
                  style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", marginBottom: 12,
                  }}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Avatar initials={rec.avatar} color={rec.color} size={36} />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: colors.dark }}>
                        {rec.diagnosis}
                      </div>
                      <div style={{ fontSize: 11, color: colors.muted }}>
                        {rec.doctor} · {rec.date}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <Badge label={rec.type} color={rec.color} bg={`${rec.color}15`} />
                    {rec.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                          background: colors.borderLight, color: colors.slate,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    background: colors.bg, borderRadius: 9, padding: "10px 14px",
                    fontSize: 12, color: colors.slate, lineHeight: 1.7,
                    borderLeft: `3px solid ${rec.color}`,
                  }}
                >
                  📝 {rec.notes}
                </div>
              </Card>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 0", color: colors.muted, fontSize: 14 }}>
              No records match your search.
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
