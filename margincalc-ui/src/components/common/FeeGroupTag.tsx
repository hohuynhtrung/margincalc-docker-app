export type FeeTone = "platform" | "affiliate" | "buffer";

const styles: Record<FeeTone, { text: string; className: string }> = {
  platform: { text: "Phí sàn", className: "bg-brand-100 text-brand-800" },
  affiliate: {
    text: "Affiliate/KOC",
    className: "bg-amber-100 text-amber-800",
  },
  buffer: { text: "Dự phòng", className: "bg-slate-200 text-slate-700" },
};

export default function FeeGroupTag({ tone }: { tone: FeeTone }) {
  const { text, className } = styles[tone];
  return (
    <span
      className={`ml-2 inline-block whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold ${className}`}
    >
      {text}
    </span>
  );
}
