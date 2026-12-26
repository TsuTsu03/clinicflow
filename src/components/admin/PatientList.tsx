"use client";
import { fullDay } from "@/lib/format";
import { useClinic } from "@/store/ClinicProvider";

export default function PatientList() {
  const { view, today } = useClinic();
  return (
    <div className="panel table-scroll" role="region" aria-label="Patients" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Patient</th>
            <th scope="col">Number</th>
            <th scope="col">Next visit</th>
            <th scope="col">Finished visits</th>
          </tr>
        </thead>
        <tbody>
          {view.patients.map((p) => {
            const visits = view.visits.filter((v) => v.patientId === p.id);
            const next = visits.find((v) => v.date >= today && (v.status === "booked" || v.status === "confirmed"));
            return (
              <tr key={p.id}>
                <th scope="row">{p.name}</th>
                <td>{p.detail.replace("Patient ", "")}</td>
                <td>{next ? `${fullDay(next.date)}, ${next.doctor.name}` : "None booked"}</td>
                <td>{visits.filter((v) => v.status === "completed").length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
