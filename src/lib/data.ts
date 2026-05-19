export type DoctorStatus = "In Consultation" | "Available" | "On Break" | "In Clinic" | "Out of Clinic";
export type AppointmentStatus = "Pending" | "Approved" | "Ongoing" | "Completed" | "Cancelled";
export type Role = "admin" | "doctor" | "patient";

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  status: DoctorStatus;
  room: string;
  avatar: string;
  wait: string;
  color: string;
  patients: number;
  rating: number;
}

export interface Appointment {
  id: number;
  patient: string;
  doctor: string;
  time: string;
  type: string;
  status: AppointmentStatus;
  avatar: string;
}

export interface MedicalRecord {
  id: number;
  date: string;
  type: string;
  diagnosis: string;
  doctor: string;
  notes: string;
  tags: string[];
  avatar: string;
  color: string;
}

export interface QueueEntry {
  pos: number;
  name: string;
  type: string;
  wait: string;
  status: string;
}

export interface Prescription {
  drug: string;
  freq: string;
  duration: string;
  refill: boolean;
}

export interface ActivityEntry {
  text: string;
  time: string;
  icon: string;
}

export const DOCTORS: Doctor[] = [
  { id: 1, name: "Dr. Sofia Reyes",  specialty: "Internal Medicine", status: "In Consultation", room: "Room 3", avatar: "SR", wait: "~15 min", color: "#2563EB", patients: 12, rating: 4.9 },
  { id: 2, name: "Dr. Marcus Chen",  specialty: "Cardiology",        status: "Available",       room: "Room 1", avatar: "MC", wait: "~0 min",  color: "#14B8A6", patients: 8,  rating: 4.8 },
  { id: 3, name: "Dr. Amara Osei",   specialty: "Pediatrics",        status: "On Break",        room: "Room 5", avatar: "AO", wait: "~20 min", color: "#F59E0B", patients: 15, rating: 4.9 },
  { id: 4, name: "Dr. James Liu",    specialty: "Dermatology",       status: "In Clinic",       room: "Room 2", avatar: "JL", wait: "~8 min",  color: "#8B5CF6", patients: 6,  rating: 4.7 },
];

export const APPOINTMENTS: Appointment[] = [
  { id: 1, patient: "Elena Santos",  doctor: "Dr. Sofia Reyes",  time: "09:00 AM", type: "Follow-up",    status: "Completed", avatar: "ES" },
  { id: 2, patient: "Robert Kim",    doctor: "Dr. Marcus Chen",  time: "10:30 AM", type: "Consultation", status: "Ongoing",   avatar: "RK" },
  { id: 3, patient: "Maria Garcia",  doctor: "Dr. Amara Osei",   time: "11:00 AM", type: "Check-up",     status: "Approved",  avatar: "MG" },
  { id: 4, patient: "David Park",    doctor: "Dr. James Liu",    time: "01:00 PM", type: "New Patient",  status: "Pending",   avatar: "DP" },
  { id: 5, patient: "Lisa Tan",      doctor: "Dr. Sofia Reyes",  time: "02:30 PM", type: "Consultation", status: "Pending",   avatar: "LT" },
  { id: 6, patient: "Carlos Mendez", doctor: "Dr. Marcus Chen",  time: "03:00 PM", type: "Follow-up",    status: "Approved",  avatar: "CM" },
];

export const MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 1, date: "May 14, 2026", type: "Consultation",
    diagnosis: "Hypertension Stage 1", doctor: "Dr. Sofia Reyes",
    notes: "BP 142/90. Recommended lifestyle changes. Prescribed Amlodipine 5mg.",
    tags: ["Cardio", "Follow-up"], avatar: "SR", color: "#2563EB",
  },
  {
    id: 2, date: "Apr 28, 2026", type: "Lab Results",
    diagnosis: "HbA1c: 5.8% (Pre-diabetic)", doctor: "Dr. Sofia Reyes",
    notes: "Glucose slightly elevated. Monthly monitoring advised. Diet consultation scheduled.",
    tags: ["Lab", "Endocrine"], avatar: "SR", color: "#14B8A6",
  },
  {
    id: 3, date: "Mar 10, 2026", type: "Consultation",
    diagnosis: "Upper Respiratory Infection", doctor: "Dr. Amara Osei",
    notes: "Viral URI. Prescribed decongestants and rest. No antibiotics required.",
    tags: ["Acute", "Resolved"], avatar: "AO", color: "#F59E0B",
  },
  {
    id: 4, date: "Jan 5, 2026", type: "Annual Check-up",
    diagnosis: "General Health — Satisfactory", doctor: "Dr. Sofia Reyes",
    notes: "All vitals within normal range. BMI 24.1. Recommended annual dental check.",
    tags: ["Preventive"], avatar: "SR", color: "#22C55E",
  },
];

export const QUEUE: QueueEntry[] = [
  { pos: 1, name: "Robert Kim",   type: "Cardiology",   wait: "Now",    status: "In Room"  },
  { pos: 2, name: "Maria Garcia", type: "Check-up",     wait: "~8 min", status: "Waiting"  },
  { pos: 3, name: "David Park",   type: "Dermatology",  wait: "~20 min",status: "Waiting"  },
  { pos: 4, name: "Lisa Tan",     type: "Follow-up",    wait: "~35 min",status: "Waiting"  },
];

export const PRESCRIPTIONS: Prescription[] = [
  { drug: "Amlodipine 5mg",      freq: "Once daily",    duration: "30 days", refill: true  },
  { drug: "Metformin 500mg",     freq: "Twice daily",   duration: "60 days", refill: false },
  { drug: "Atorvastatin 20mg",   freq: "Once at night", duration: "90 days", refill: true  },
];

export const ACTIVITIES: ActivityEntry[] = [
  { text: "Dr. Marcus Chen marked Robert Kim as 'In Consultation'", time: "2 min ago",  icon: "🟢" },
  { text: "New appointment booked: David Park with Dr. James Liu",  time: "15 min ago", icon: "📅" },
  { text: "Medical record updated for Elena Santos",                time: "32 min ago", icon: "📋" },
  { text: "Dr. Amara Osei set status to 'On Break'",               time: "1 hr ago",   icon: "⏸️" },
  { text: "Lab results uploaded for Carlos Mendez",                time: "2 hr ago",   icon: "🧪" },
];

export const OVERVIEW_STATS = [
  { label: "Total Patients",         value: "1,284", change: "+12%",          trend: "up",     icon: "👥" },
  { label: "Today's Appointments",   value: "47",    change: "+3 vs yesterday",trend: "up",     icon: "📅" },
  { label: "Active Doctors",         value: "4/6",   change: "2 on leave",    trend: "neutral", icon: "🩺" },
  { label: "Avg Wait Time",          value: "11 min",change: "-2 min",        trend: "up",     icon: "⏱️" },
];

export const VITALS = [
  { label: "Blood Pressure", value: "122/80", unit: "mmHg",        icon: "❤️",  ok: true  },
  { label: "Blood Glucose",  value: "95",     unit: "mg/dL",       icon: "🩸",  ok: true  },
  { label: "BMI",            value: "24.1",   unit: "Normal",      icon: "⚖️",  ok: true  },
  { label: "Last HbA1c",    value: "5.8%",   unit: "Pre-diabetic", icon: "🧪", ok: false },
];

export const CALENDAR_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
export const CALENDAR_DATES: (number | null)[] = [
  null, null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
];

export const TIMESLOTS = [
  "9:00 AM","9:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM",
  "1:00 PM","1:30 PM","2:00 PM","2:30 PM","3:00 PM","3:30 PM",
];
export const TAKEN_SLOTS = ["9:00 AM", "10:00 AM", "11:30 AM", "1:30 PM", "3:00 PM"];

export const NAV_ITEMS: Record<string, { id: string; label: string; icon: string }[]> = {
  admin: [
    { id: "dashboard",    label: "Dashboard",       icon: "⊞" },
    { id: "doctors",      label: "Doctors",          icon: "🩺" },
    { id: "appointments", label: "Appointments",     icon: "📅" },
    { id: "records",      label: "Medical Records",  icon: "📋" },
    { id: "patients",     label: "Patients",         icon: "👥" },
    { id: "settings",     label: "Settings",         icon: "⚙️" },
  ],
  doctor: [
    { id: "dashboard",    label: "My Dashboard",     icon: "⊞" },
    { id: "queue",        label: "Patient Queue",    icon: "🔢" },
    { id: "records",      label: "Medical Records",  icon: "📋" },
    { id: "appointments", label: "Appointments",     icon: "📅" },
    { id: "settings",     label: "Settings",         icon: "⚙️" },
  ],
  patient: [
    { id: "dashboard",    label: "My Health",        icon: "🏠" },
    { id: "book",         label: "Book Appointment", icon: "📅" },
    { id: "appointments", label: "My Appointments",  icon: "🔖" },
    { id: "records",      label: "Health Records",   icon: "📋" },
    { id: "prescriptions",label: "Prescriptions",    icon: "💊" },
  ],
};

export const ROLE_COLORS: Record<string, string> = {
  admin:   "#2563EB",
  doctor:  "#14B8A6",
  patient: "#8B5CF6",
};

export const USER_PROFILES = {
  admin:   { name: "Admin Rivera",     initials: "AR", subtitle: "System Administrator" },
  doctor:  { name: "Dr. Sofia Reyes",  initials: "SR", subtitle: "Internal Medicine"    },
  patient: { name: "Elena Santos",     initials: "ES", subtitle: "Patient ID: #10042"   },
};

export const CHATBOT_RESPONSES: Record<string, string> = {
  hours:  "Our clinic is open Monday–Friday 8:00 AM–6:00 PM and Saturday 9:00 AM–1:00 PM. We're closed on Sundays and holidays.",
  book:   "To book an appointment, go to 'Book Appointment' in your dashboard. Choose a doctor, pick a date, select a time slot — confirmation takes under a minute!",
  doctors:"We have 6 doctors across Internal Medicine, Cardiology, Pediatrics, and Dermatology. All are board-certified with an average rating of 4.8★.",
  wait:   "Current estimated wait times: Dr. Reyes ~15 min, Dr. Chen ~0 min (available!), Dr. Osei ~20 min, Dr. Liu ~8 min.",
  cancel: "You can cancel or reschedule up to 2 hours before your appointment from the 'My Appointments' section.",
  records:"Your medical records are securely stored and accessible 24/7 in the 'Health Records' section.",
  default:"I can help with clinic hours, booking, doctor availability, cancellations, or medical records. What do you need?",
};
