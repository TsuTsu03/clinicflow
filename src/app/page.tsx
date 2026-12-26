"use client";
import { useEffect, useRef } from "react";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AuditLog from "@/components/admin/AuditLog";
import BookRace from "@/components/admin/BookRace";
import PatientList from "@/components/admin/PatientList";
import DoctorDashboard from "@/components/doctor/DoctorDashboard";
import DoctorList from "@/components/doctor/DoctorList";
import Header from "@/components/layout/Header";
import MessageBar from "@/components/layout/MessageBar";
import Navigation from "@/components/layout/Navigation";
import PatientDashboard from "@/components/patient/PatientDashboard";
import Appointments from "@/components/shared/Appointments";
import BookVisit from "@/components/shared/BookVisit";
import Helper from "@/components/shared/Helper";
import VisitRecords from "@/components/shared/VisitRecords";
import Icon from "@/components/ui/Icon";
import { labelFor, pageAccess, useRoute, type View } from "@/lib/route";
import { ClinicProvider, useClinic } from "@/store/ClinicProvider";

const PAGES = {
  book: BookVisit,
  visits: Appointments,
  doctors: DoctorList,
  patients: PatientList,
  records: VisitRecords,
  race: BookRace,
  audit: AuditLog,
};
const HOME = { admin: AdminDashboard, doctor: DoctorDashboard, patient: PatientDashboard };

export default function HomePage() {
  const { actorId, view } = useRoute();
  return (
    <ClinicProvider actorId={actorId}>
      <Clinic page={view} />
    </ClinicProvider>
  );
}

function Clinic({ page }: { page: View }) {
  const { view, recovered, outdated, setMessage } = useClinic();
  const { actor } = view;
  const heading = useRef<HTMLHeadingElement>(null);
  const place = `${actor.id}/${page.id}`;
  const shown = useRef(place);

  const access = pageAccess(actor, page);
  const title = labelFor(page, actor.role);
  const Page = page.id in PAGES ? PAGES[page.id as keyof typeof PAGES] : HOME[actor.role];

  useEffect(() => {
    document.title = `${title} | ClinicFlow`;
    // Moving to another page moves the reader there too, but the first load leaves focus alone.
    if (shown.current !== place) {
      window.scrollTo(0, 0);
      setMessage(null); // It may name someone the next person should not hear about.
      heading.current?.focus({ preventScroll: true });
    }
    shown.current = place;
  }, [place, title, setMessage]);

  return (
    <>
      <a className="skip-link" href="#content" onClick={(e) => (e.preventDefault(), heading.current?.focus())}>
        Skip to content
      </a>
      <Header />
      <div className="shell">
        <Navigation current={page} />
        <main id="content">
          {recovered && (
            <p className="notice" role="alert">
              The data saved in this browser could not be read, so the demo data was put back.
            </p>
          )}
          {outdated && (
            <p className="notice" role="status">
              This demo data is from an earlier day. Reset the demo data at the top of the page to fill today&apos;s schedule.
            </p>
          )}
          <div className="page-head">
            <h1 ref={heading} tabIndex={-1}>
              {title}
            </h1>
            <Helper key={place} />
          </div>
          {access.allowed ? (
            <Page key={place} />
          ) : (
            <p className="empty locked" role="alert">
              <Icon name="lock" />
              You cannot open this page. {access.reason}
            </p>
          )}
        </main>
      </div>
      <MessageBar />
    </>
  );
}
