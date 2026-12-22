import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import SkuTable from "../components/sku/SkuTable";
import SkuFormModal from "../components/sku/SkuFormModal";
import { inputClass } from "../components/common/FormField";
import { useItems } from "../hooks/useItems";
import { usePlatforms } from "../hooks/usePlatforms";
import { itemService } from "../services/itemService";
import type { Item, MarginStatus } from "../types";

type Filter = "ALL" | MarginStatus;

const statCards: { key: Filter; label: string; tone: string }[] = [
  { key: "ALL", label: "Tổng SKU", tone: "text-brand-700" },
  { key: "SAFE", label: "An toàn", tone: "text-emerald-700" },
  { key: "THIN", label: "Lãi mỏng", tone: "text-amber-700" },
  { key: "LOSS", label: "Lỗ", tone: "text-accent-600" },
];

export default function SkuListPage() {
  const navigate = useNavigate();
  const { items, loading, error, reload } = useItems();
  const { platforms } = usePlatforms();

  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);

  const countOf = (key: Filter) =>
    key === "ALL"
      ? items.length
      : items.filter((i) => i.analysis?.overallStatus === key).length;

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) =>
      (filter === "ALL" || i.analysis?.overallStatus === filter) &&
      (q === "" || `${i.name} ${i.skuCode ?? ""}`.toLowerCase().includes(q)),
  );

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (item: Item) => {
    setEditing(item);
    setFormOpen(true);
  };
  const handleDelete = async (item: Item) => {
    if (!window.confirm(`Xóa SKU "${item.name}"?`)) return;
    try {
      await itemService.remove(item.id);
      await reload();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Xóa thất bại");
    }
  };

  return (
    <>
      <PageHeader
        title="Danh sách SKU"
        description="Theo dõi giá vốn và biên lợi nhuận từng sản phẩm."
      >
        <button
          onClick={openCreate}
          disabled={platforms.length === 0}
          className="rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent-600 disabled:opacity-60"
        >
          + Thêm SKU
        </button>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={`rounded-xl bg-white p-4 text-left shadow-sm ring-1 transition ${
              filter === c.key
                ? "ring-2 ring-brand-500"
                : "ring-brand-100 hover:ring-brand-300"
            }`}
          >
            <p className="text-sm text-slate-600">{c.label}</p>
            <p className={`mt-1 text-3xl font-bold ${c.tone}`}>
              {countOf(c.key)}
            </p>
          </button>
        ))}
      </div>

      <div className="mb-4 max-w-sm">
        <input
          className={inputClass}
          placeholder="Tìm theo tên hoặc mã SKU..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading && <p className="text-sm text-slate-600">Đang tải...</p>}
      {error && (
        <p className="mb-4 text-sm font-medium text-accent-600">{error}</p>
      )}

      {!loading && (
        <SkuTable
          items={visible}
          onEdit={openEdit}
          onDelete={handleDelete}
          onCalculate={(item) => navigate(`/calculator?sku=${item.id}`)}
        />
      )}

      {formOpen && (
        <SkuFormModal
          item={editing}
          platforms={platforms}
          onClose={() => setFormOpen(false)}
          onSaved={reload}
        />
      )}
    </>
  );
}
