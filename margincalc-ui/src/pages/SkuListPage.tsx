import PageHeader from "../components/common/PageHeader";
import MarginBadge from "../components/common/MarginBadge";

export default function SkuListPage() {
  return (
    <>
      <PageHeader
        title="Danh sách SKU"
        description="Theo dõi giá vốn và biên lợi nhuận từng sản phẩm."
      >
        <button className="rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent-600">
          + Thêm SKU
        </button>
      </PageHeader>

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-brand-100">
        <p className="mb-4 text-sm text-slate-600">
          Bảng SKU sẽ làm ở bước 5. Xem trước badge trạng thái:
        </p>
        <div className="flex gap-3">
          <MarginBadge status="SAFE" />
          <MarginBadge status="THIN" />
          <MarginBadge status="LOSS" />
        </div>
      </div>
    </>
  );
}
