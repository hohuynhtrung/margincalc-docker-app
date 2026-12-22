import type { MarginStatus } from "../../types";
import { statusLabels } from "../../utils/labels";

const styles: Record<MarginStatus, string> = {
  SAFE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  THIN: "bg-amber-50 text-amber-700 ring-amber-200",
  LOSS: "bg-accent-50 text-accent-700 ring-accent-200",
};

export default function MarginBadge({ status }: { status: MarginStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}
