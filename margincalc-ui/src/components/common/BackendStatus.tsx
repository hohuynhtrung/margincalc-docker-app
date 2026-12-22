import { useBackendHealth } from "../../hooks/useBackendHealth";

const config = {
  checking: {
    label: "Đang kiểm tra backend...",
    dot: "bg-slate-400 animate-pulse",
    text: "text-slate-600",
  },
  connected: {
    label: "Backend & DB: đã kết nối",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
  },
  disconnected: {
    label: "Mất kết nối backend",
    dot: "bg-accent-500",
    text: "text-accent-700",
  },
} as const;

export default function BackendStatus() {
  const state = useBackendHealth();
  const { label, dot, text } = config[state];

  return (
    <div
      className={`flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium ${text}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      {label}
    </div>
  );
}
