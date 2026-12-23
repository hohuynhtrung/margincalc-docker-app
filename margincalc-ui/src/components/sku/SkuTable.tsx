import { Calculator, Pencil, Trash2 } from "lucide-react";
import MarginBadge from "../common/MarginBadge";
import { formatPercent, formatVnd } from "../../utils/format";
import { scenarioLabels, statusLabels } from "../../utils/labels";
import type { Item } from "../../types";

interface Props {
  items: Item[];
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
  onCalculate: (item: Item) => void;
}

const th = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide";

export default function SkuTable({
  items,
  onEdit,
  onDelete,
  onCalculate,
}: Props) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-brand-100">
      <table className="w-full min-w-225 text-sm">
        <thead className="bg-brand-500 text-white">
          <tr>
            <th className={th}>SKU / Sản phẩm</th>
            <th className={th}>Sàn</th>
            <th className={`${th} text-right`}>Giá vốn</th>
            <th className={`${th} text-right`}>Giá gốc</th>
            <th className={`${th} text-right`}>Lãi ròng</th>
            <th className={`${th} text-right`}>Biên</th>
            <th className={th}>Trạng thái</th>
            <th className={`${th} text-right`}>Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-100">
          {items.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                Chưa có SKU nào phù hợp.
              </td>
            </tr>
          )}

          {items.map((item) => {
            const original = item.analysis?.scenarios.find(
              (s) => s.key === "ORIGINAL",
            );
            const tooltip = item.analysis?.scenarios
              .map(
                (s) =>
                  `${scenarioLabels[s.key]}: ${statusLabels[s.status]} (${formatPercent(s.marginPercent)})`,
              )
              .join("\n");

            return (
              <tr key={item.id} className="hover:bg-brand-50/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-brand-800">{item.name}</p>
                  {item.quantity > 1 && (
                    <span className="ml-2 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-800">
                      Combo ×{item.quantity}
                    </span>
                  )}
                  <p className="text-xs text-slate-500">
                    {item.skuCode ?? "—"}
                  </p>
                </td>
                <td className="px-4 py-3">{item.platform?.name ?? "—"}</td>
                <td className="px-4 py-3 text-right">
                  {formatVnd(item.costPrice * item.quantity)}
                  {item.quantity > 1 && (
                    <span className="block text-xs text-slate-500">
                      {item.quantity} × {formatVnd(item.costPrice)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {formatVnd(item.listPrice * item.quantity)}
                  {item.quantity > 1 && (
                    <span className="block text-xs text-slate-500">
                      {item.quantity} × {formatVnd(item.listPrice)}
                    </span>
                  )}
                </td>
                <td
                  className={`px-4 py-3 text-right font-semibold ${
                    original && original.netProfit < 0
                      ? "text-accent-600"
                      : "text-emerald-700"
                  }`}
                >
                  {original ? formatVnd(original.netProfit) : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  {original ? formatPercent(original.marginPercent) : "—"}
                </td>
                <td className="px-4 py-3" title={tooltip}>
                  {item.analysis ? (
                    <MarginBadge status={item.analysis.overallStatus} />
                  ) : (
                    <span className="text-xs text-slate-500">
                      Chưa chọn sàn
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => onCalculate(item)}
                      title="Tính giá"
                      className="rounded p-2 text-brand-600 hover:bg-brand-50"
                    >
                      <Calculator className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onEdit(item)}
                      title="Sửa"
                      className="rounded p-2 text-brand-600 hover:bg-brand-50"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item)}
                      title="Xóa"
                      className="rounded p-2 text-accent-600 hover:bg-accent-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
