import PageHeader from "../components/common/PageHeader";
import PlatformFeeCard from "../components/fees/PlatformFeeCard";
import { usePlatforms } from "../hooks/usePlatforms";

export default function FeeSettingsPage() {
  const { platforms, loading, error, reload } = usePlatforms();

  return (
    <>
      <PageHeader
        title="Cấu hình phí"
        description="Phí cố định theo sàn (TikTok Shop, Shopee) và chi phí đóng gói mỗi đơn."
      />

      <p className="mb-6 rounded-lg bg-white px-4 py-3 text-sm text-slate-600 ring-1 ring-brand-100">
        Các con số ban đầu là <strong>giá trị mẫu</strong>. Hãy cập nhật theo
        biểu phí hiện hành trong Seller Center của từng sàn.
      </p>

      {loading && <p className="text-sm text-slate-600">Đang tải...</p>}
      {error && <p className="text-sm font-medium text-accent-600">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-2">
        {platforms.map((p) => (
          <PlatformFeeCard key={p.id} platform={p} onSaved={reload} />
        ))}
      </div>
    </>
  );
}
