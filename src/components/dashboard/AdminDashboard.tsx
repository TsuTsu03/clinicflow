"use client";
import { OVERVIEW_STATS } from "@/lib/data";
import StatCard from "@/components/ui/StatCard";
import Section from "@/components/ui/Section";
import DoctorMonitor from "@/components/admin/DoctorMonitor";
import AppointmentsTable from "@/components/admin/AppointmentsTable";
import MiniCalendar from "@/components/admin/MiniCalendar";
import ActivityFeed from "@/components/admin/ActivityFeed";

export default function AdminDashboard() {
  return (
    <div style={{ padding: "24px", maxWidth: 1200 }}>
      <Section title="Overview" subtitle="Today's clinic performance at a glance">
        <div className="stagger" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
          {OVERVIEW_STATS.map((s, i) => (
            <StatCard
              key={i}
              label={s.label}
              value={s.value}
              change={s.change}
              trend={s.trend as "up" | "down" | "neutral"}
              icon={s.icon}
            />
          ))}
        </div>
      </Section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        <div>
          <DoctorMonitor />
          <AppointmentsTable />
        </div>
        <div>
          <MiniCalendar />
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
