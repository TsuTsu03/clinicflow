"use client";
import Status from "@/components/ui/Status";
import type { ClinicView } from "@/domain/view";
import { DOCTOR_STATUS_LABEL } from "@/lib/messages";
import { useClinic } from "@/store/ClinicProvider";

const CHOICES = ["available", "on-break", "out"] as const;

export default function StatusPicker({ doctor }: { doctor: ClinicView["doctors"][number] }) {
  const { run } = useClinic();
  if (!doctor.canSet || doctor.status === "in-consultation") return <Status status={doctor.status} />;
  return (
    <div className="status-picker" role="group" aria-label={`Status of ${doctor.name}`}>
      {CHOICES.map((status) => (
        <button
          key={status}
          type="button"
          className="button"
          aria-pressed={doctor.status === status}
          onClick={() => doctor.status !== status && run({ type: "set-status", id: doctor.id, version: doctor.version, status })}
        >
          {DOCTOR_STATUS_LABEL[status]}
        </button>
      ))}
    </div>
  );
}
