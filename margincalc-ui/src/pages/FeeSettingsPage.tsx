import PageHeader from "../components/common/PageHeader";

export default function FeeSettingsPage() {
  return (
    <>
      <PageHeader
        title="Cấu hình phí"
        description="Phí cố định theo sàn (TikTok Shop, Shopee) và chi phí đóng gói mỗi đơn."
      />
      <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm ring-1 ring-brand-100">
        Form cấu hình phí sẽ làm ở bước 5.
      </div>
    </>
  );
}
