import type { ReactNode } from "react";
import MarginBadge from "../common/MarginBadge";
import { formatPercent, formatVnd } from "../../utils/format";
import { scenarioLabels } from "../../utils/labels";
import type { Analysis, Scenario } from "../../types";

const rows: {
  label: string;
  highlight?: boolean;
  render: (s: Scenario) => ReactNode;
}[] = [
  { label: "Giá bán", render: (s) => formatVnd(s.price) },
  {
    label: "Voucher shop chịu",
    render: (s) => (s.voucher ? `-${formatVnd(s.voucher)}` : "—"),
  },
  { label: "Doanh thu thực nhận", render: (s) => formatVnd(s.revenue) },
  { label: "Tổng phí sàn", render: (s) => formatVnd(s.fees) },
  {
    label: "Lãi ròng",
    render: (s) => (
      <span
        className={`font-bold ${s.netProfit < 0 ? "text-accent-600" : "text-emerald-700"}`}
      >
        {formatVnd(s.netProfit)}
      </span>
    ),
  },
  { label: "Biên lợi nhuận", render: (s) => formatPercent(s.marginPercent) },
  { label: "Trạng thái", render: (s) => <MarginBadge status={s.status} /> },
  {
    label: "Giá hòa vốn",
    highlight: true,
    render: (s) => formatVnd(s.breakEvenPrice),
  },
  {
    label: "Giá niêm yết gợi ý",
    highlight: true,
    render: (s) => formatVnd(s.suggestedPrice),
  },
];

export default function ScenarioTable({ analysis }: { analysis: Analysis }) {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-brand-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 px-5 py-4">
        <p className="text-sm text-slate-600">
          Biên mục tiêu để gợi ý giá:{" "}
          <strong className="text-brand-800">
            {formatPercent(analysis.targetMarginPercent)}
          </strong>
        </p>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          Kịch bản tệ nhất: <MarginBadge status={analysis.overallStatus} />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-brand-500 text-white">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase">
                Chỉ tiêu
              </th>
              {analysis.scenarios.map((s) => (
                <th
                  key={s.key}
                  className="px-4 py-3 text-right text-xs font-semibold uppercase"
                >
                  {scenarioLabels[s.key]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-100">
            {rows.map((row) => (
              <tr
                key={row.label}
                className={row.highlight ? "bg-brand-50" : undefined}
              >
                <td className="px-4 py-3 font-medium text-brand-800">
                  {row.label}
                </td>
                {analysis.scenarios.map((s) => (
                  <td key={s.key} className="px-4 py-3 text-right">
                    {row.render(s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
