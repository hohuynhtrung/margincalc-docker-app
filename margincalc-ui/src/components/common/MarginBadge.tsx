export type MarginStatus = "SAFE" | "THIN" | "LOSS";

const styles: Record<MarginStatus, { label: string; className: string }> = {
  SAFE: {
    label: "An toàn",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  THIN: {
    label: "Lãi mỏng",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  LOSS: {
    label: "Lỗ",
    className: "bg-accent-50 text-accent-700 ring-accent-200",
  },
};

export default function MarginBadge({ status }: { status: MarginStatus }) {
  const { label, className } = styles[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}
