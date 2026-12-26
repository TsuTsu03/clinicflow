import type { Actor, Doctor, Person, Role, VisitType } from "./types";

/** Fictional clinic. Nobody here is real. */
export const DOCTORS: Doctor[] = [
  { id: "reyes", name: "Dr. Sofia Reyes", specialty: "Internal Medicine", roomId: "Room 3", opens: 540, closes: 1020, breakStart: 720, breakEnd: 780, dayOff: null },
  { id: "chen", name: "Dr. Marcus Chen", specialty: "Cardiology", roomId: "Room 1", opens: 480, closes: 960, breakStart: 720, breakEnd: 750, dayOff: 0 },
  { id: "osei", name: "Dr. Amara Osei", specialty: "Family Medicine", roomId: "Room 2", opens: 480, closes: 900, breakStart: 690, breakEnd: 720, dayOff: 1 },
  { id: "liu", name: "Dr. James Liu", specialty: "Dermatology", roomId: "Room 2", opens: 660, closes: 1080, breakStart: 840, breakEnd: 870, dayOff: 2 },
];

export const PATIENTS: Person[] = [
  "Elena Santos",
  "Robert Kim",
  "Maria Garcia",
  "David Park",
  "Lisa Tan",
  "Carlos Mendez",
  "Amina Yusuf",
  "Tom Becker",
  "Priya Nair",
  "Noah Williams",
  "Grace Okafor",
  "Henry Walsh",
  "Mei Lin",
  "Omar Haddad",
  "Clara Novak",
  "Samuel Reid",
  "Ines Duarte",
  "Kofi Mensah",
  "Hannah Vogel",
  "Diego Ramos",
  "Yuki Mori",
  "Fatima Aziz",
  "Oliver Grant",
  "Leila Farsi",
].map((name, i) => ({ id: name.split(" ")[1].toLowerCase(), name, detail: `Patient ${10042 + i}` }));

export const ADMIN: Person = { id: "rivera", name: "Alex Rivera", detail: "Front desk" };

export const VISIT_MINUTES: Record<VisitType, number> = {
  "follow-up": 30,
  "check-up": 30,
  consultation: 45,
  "new-patient": 60,
};

export const CLINIC_OPENS = 480;
export const CLINIC_CLOSES = 1080;

export const doctorById = (id: string) => DOCTORS.find((d) => d.id === id);
export const patientById = (id: string) => PATIENTS.find((p) => p.id === id);

export function actorById(id: string): Actor | null {
  const role: Role | null =
    id === ADMIN.id ? "admin" : doctorById(id) ? "doctor" : patientById(id) ? "patient" : null;
  return role && { id, role };
}

export const personName = (id: string) =>
  id === ADMIN.id ? ADMIN.name : (doctorById(id) ?? patientById(id))?.name ?? id;

export interface Prescription {
  patientId: string;
  doctorId: string;
  drug: string;
  frequency: string;
  duration: string;
}

export const PRESCRIPTIONS: Prescription[] = [
  { patientId: "santos", doctorId: "reyes", drug: "Amlodipine 5 mg", frequency: "Once daily", duration: "30 days" },
  { patientId: "santos", doctorId: "reyes", drug: "Metformin 500 mg", frequency: "Twice daily", duration: "60 days" },
  { patientId: "kim", doctorId: "chen", drug: "Atorvastatin 20 mg", frequency: "Once at night", duration: "90 days" },
  { patientId: "becker", doctorId: "liu", drug: "Hydrocortisone cream 1%", frequency: "Twice daily", duration: "14 days" },
];

export interface Reading {
  patientId: string;
  label: string;
  value: string;
  unit: string;
  flag: "Normal" | "Monitor";
}

export const READINGS: Reading[] = [
  { patientId: "santos", label: "Blood pressure", value: "122/80", unit: "mmHg", flag: "Normal" },
  { patientId: "santos", label: "Blood glucose", value: "95", unit: "mg/dL", flag: "Normal" },
  { patientId: "santos", label: "HbA1c", value: "5.8", unit: "%", flag: "Monitor" },
  { patientId: "kim", label: "Blood pressure", value: "134/86", unit: "mmHg", flag: "Monitor" },
];
