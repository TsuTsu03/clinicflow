"use client";
import { useState, useCallback } from "react";
import { Role } from "@/lib/data";
import { colors } from "@/lib/theme";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import RoleSwitcher from "@/components/layout/RoleSwitcher";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import DoctorDashboard from "@/components/dashboard/DoctorDashboard";
import PatientDashboard from "@/components/dashboard/PatientDashboard";
import BookAppointment from "@/components/patient/BookAppointment";
import MedicalRecords from "@/components/shared/MedicalRecords";
import Chatbot from "@/components/shared/Chatbot";

const PAGE_TITLES: Record<string, Record<string, string>> = {
  admin: {
    dashboard:    "Admin Dashboard",
    doctors:      "Doctor Management",
    appointments: "Appointments",
    records:      "Medical Records",
    patients:     "Patient Management",
    settings:     "Settings",
  },
  doctor: {
    dashboard:    "Doctor Dashboard",
    queue:        "Patient Queue",
    records:      "Medical Records",
    appointments: "Appointments",
    settings:     "Settings",
  },
  patient: {
    dashboard:     "My Health",
    book:          "Book Appointment",
    appointments:  "My Appointments",
    records:       "Health Records",
    prescriptions: "My Prescriptions",
  },
};

export default function HomePage() {
  const [role, setRole]           = useState<Role>("admin");
  const [activeNav, setActiveNav] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [contentKey, setContentKey] = useState(0);

  const handleNavChange = useCallback((id: string) => {
    setActiveNav(id);
    setContentKey((k) => k + 1);
  }, []);

  const handleRoleSwitch = useCallback((r: Role) => {
    setRole(r);
    setActiveNav("dashboard");
    setContentKey((k) => k + 1);
  }, []);

  const renderContent = () => {
    if (activeNav === "book")    return <BookAppointment />;
    if (activeNav === "records") return <MedicalRecords />;
    if (role === "admin")        return <AdminDashboard />;
    if (role === "doctor")       return <DoctorDashboard />;
    return <PatientDashboard onBook={() => handleNavChange("book")} />;
  };

  const pageTitle = PAGE_TITLES[role][activeNav] ?? "ClinicFlow";

  return (
    <div
      style={{
        background: colors.bg,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <RoleSwitcher role={role} onSwitch={handleRoleSwitch} />

      <div style={{ display: "flex", flex: 1, overflow: "hidden", minHeight: 0 }}>
        <Sidebar
          role={role}
          active={activeNav}
          setActive={handleNavChange}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "auto",
            minWidth: 0,
          }}
        >
          <Topbar role={role} pageTitle={pageTitle} />
          <main style={{ flex: 1 }}>
            <div key={contentKey} className="page-enter">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>

      <Chatbot />
    </div>
  );
}
