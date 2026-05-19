# ClinicFlow

A modern SaaS-style healthcare web application — patient tracking, clinic reservations, and medical records management for small to medium clinics. Built with **Next.js 15 (App Router)** + **TypeScript** + **React 19**.

## ✨ Features

- **Three role-based portals** — Admin, Doctor, Patient (switchable via demo bar)
- **Admin Dashboard** — Real-time doctor monitoring, appointment analytics, calendar overview, activity feed
- **Doctor Dashboard** — Status toggles (In Clinic / In Consultation / On Break / Out of Clinic), live patient queue, clinical notes, prescription management
- **Patient Dashboard** — Health summary, vitals tracking, appointment history, prescriptions, medical records
- **Multi-step booking flow** — Doctor selection → date picker → time slots → confirmation
- **Timeline-based medical records** with live search
- **Floating AI chatbot** with contextual responses for clinic hours, bookings, doctor availability

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npm run dev

# 3. Open http://localhost:3000
```

Use the role switcher at the top-right to explore **Admin**, **Doctor**, and **Patient** views.

## 📁 Project Structure

```
clinicflow/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout + metadata
│   │   ├── page.tsx            # Main app shell (role switcher → views)
│   │   └── globals.css         # Global styles + fonts + animations
│   │
│   ├── components/
│   │   ├── ui/                 # Primitive components
│   │   │   ├── Avatar.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Section.tsx
│   │   │   └── StatCard.tsx
│   │   │
│   │   ├── layout/             # App-shell components
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Topbar.tsx
│   │   │   └── RoleSwitcher.tsx
│   │   │
│   │   ├── admin/              # Admin-only panels
│   │   │   ├── DoctorMonitor.tsx
│   │   │   ├── AppointmentsTable.tsx
│   │   │   ├── MiniCalendar.tsx
│   │   │   └── ActivityFeed.tsx
│   │   │
│   │   ├── doctor/             # Doctor-only panels
│   │   │   ├── DoctorStatusBar.tsx
│   │   │   ├── PatientQueue.tsx
│   │   │   └── QuickNotes.tsx
│   │   │
│   │   ├── patient/            # Patient-only panels
│   │   │   ├── WelcomeBanner.tsx
│   │   │   ├── HealthSummary.tsx
│   │   │   └── BookAppointment.tsx
│   │   │
│   │   ├── shared/             # Cross-role components
│   │   │   ├── MedicalRecords.tsx
│   │   │   ├── PrescriptionList.tsx
│   │   │   └── Chatbot.tsx
│   │   │
│   │   └── dashboard/          # Top-level dashboard compositions
│   │       ├── AdminDashboard.tsx
│   │       ├── DoctorDashboard.tsx
│   │       └── PatientDashboard.tsx
│   │
│   └── lib/
│       ├── theme.ts            # Color tokens & status-color map
│       ├── data.ts             # Mock data + TS types
│       └── utils.ts            # Chatbot logic + date helpers
│
├── package.json
├── tsconfig.json
├── next.config.js
└── next-env.d.ts
```

## 🎨 Design System

The color palette is centralized in `src/lib/theme.ts`:

| Token        | Hex       | Use                      |
|--------------|-----------|--------------------------|
| `primary`    | `#2563EB` | CTAs, links, focus       |
| `dark`       | `#0F172A` | Body text, sidebar       |
| `bg`         | `#F8FAFC` | Page background          |
| `card`       | `#FFFFFF` | Card surfaces            |
| `teal`       | `#14B8A6` | Doctor role accent       |
| `green`      | `#22C55E` | Success states           |
| `amber`      | `#F59E0B` | Warnings, pending        |
| `red`        | `#EF4444` | Errors, urgent           |

**Typography:** DM Sans loaded via Google Fonts in `globals.css`.

## 🔌 Extending the App

- **Add a new role** — edit `Role` type in `src/lib/data.ts`, add nav items to `NAV_ITEMS`, add user profile to `USER_PROFILES`, then create a new dashboard composition.
- **Wire to a backend** — swap the mock arrays in `src/lib/data.ts` for `fetch`/`react-query` calls. Components are already typed against the interfaces, so the change is localized.
- **Add routes** — convert the `activeNav` state machine to file-based routing under `src/app/(role)/[page]/page.tsx`.

## 📜 License

For demo and educational purposes.
