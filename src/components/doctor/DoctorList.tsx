"use client";
import StatusPicker from "@/components/doctor/StatusPicker";
import { range } from "@/lib/format";
import { useClinic } from "@/store/ClinicProvider";

const WEEKDAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];

export default function DoctorList() {
  const { view } = useClinic();
  return (
    <ul className="panel doctor-list">
      {view.doctors.map((d) => (
        <li key={d.id}>
          <div>
            <h2>{d.name}</h2>
            <p>
              {d.specialty}, {d.roomId}
            </p>
          </div>
          <p>
            {range(d.opens, d.closes - d.opens)}
            <br />
            {d.dayOff === null ? "Every day" : `Off on ${WEEKDAYS[d.dayOff]}`}
          </p>
          <StatusPicker doctor={d} />
        </li>
      ))}
    </ul>
  );
}
