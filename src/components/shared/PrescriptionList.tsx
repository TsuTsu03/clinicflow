"use client";
import Section from "@/components/ui/Section";
import { personName } from "@/domain/directory";
import { useClinic } from "@/store/ClinicProvider";

export default function PrescriptionList() {
  const { view } = useClinic();
  const isDoctor = view.actor.role === "doctor";
  return (
    <Section title={isDoctor ? "Prescriptions you wrote" : "Prescriptions"}>
      {view.prescriptions.length ? (
        <ul className="panel facts">
          {view.prescriptions.map((p) => (
            <li key={p.patientId + p.drug}>
              <b>{p.drug}</b>
              <span>
                {p.frequency}, {p.duration}
              </span>
              <span>{personName(isDoctor ? p.patientId : p.doctorId)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No prescriptions on file.</p>
      )}
    </Section>
  );
}
