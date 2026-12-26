import type { DoctorStatus, VisitStatus } from "@/domain/types";
import { DOCTOR_STATUS_LABEL, STATUS_LABEL } from "@/lib/messages";

export default function Status({ status }: { status: VisitStatus | DoctorStatus }) {
  return <span className={`status is-${status}`}>{{ ...STATUS_LABEL, ...DOCTOR_STATUS_LABEL }[status]}</span>;
}
