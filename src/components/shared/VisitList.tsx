import type { ReactNode } from "react";
import VisitRow from "@/components/shared/VisitRow";
import type { VisitView } from "@/domain/view";

export default function VisitList({ visits, showDay, empty }: { visits: VisitView[]; showDay?: boolean; empty: ReactNode }) {
  if (!visits.length) return <p className="empty">{empty}</p>;
  return (
    <ul className="visit-list panel">
      {visits.map((v) => (
        <VisitRow key={v.id} visit={v} showDay={showDay} />
      ))}
    </ul>
  );
}
