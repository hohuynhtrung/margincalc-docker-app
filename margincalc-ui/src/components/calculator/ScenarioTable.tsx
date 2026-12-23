import type { ReactNode } from "react";
import MarginBadge from "../common/MarginBadge";
import FeeGroupTag, { type FeeTone } from "../common/FeeGroupTag";
import { formatDeduction, formatPercent, formatVnd } from "../../utils/format";
import { feeLineLabels, scenarioLabels } from "../../utils/labels";
import type { Analysis, FeeLineKey, Scenario } from "../../types";

interface Row {
  label: string;
  tone?: FeeTone;
  hint?: string;
  indent?: boolean;
  strong?: boolean;
  highlight?: boolean;
  render: (s: Scenario) => ReactNode;
}

const platformKeys: FeeLineKey[] = [
  "COMMISSION",
  "TRANSACTION",
  "EXTRA_PROGRAM",
  "FIXED",
];

export default function ScenarioTable({ analysis }: { analysis: Analysis }) {
  const first = analysis.scenarios[0];
  const lineOf = (s: Scenario, key: FeeLineKey) =>
    s.feeLines.find((l) => l.key === key);
  const rateOf = (key: FeeLineKey) => lineOf(first, key)?.rate ?? null;

  const q = analysis.quantity;

  // Chỉ hiện dòng phí sàn đang có giá trị
  const platformRows: Row[] = platformKeys
    .filter((key) =>
      analysis.scenarios.some((s) => (lineOf(s, key)?.amount ?? 0) > 0),
    )
    .map((key) => ({
      label: `${feeLineLabels[key]}${rateOf(key) != null ? ` (${formatPercent(rateOf(key)!)})` : ""}`,
      indent: true,
      render: (s: Scenario) => formatDeduction(lineOf(s, key)?.amount ?? 0),
    }));

  const rows: Row[] = [
    {
      label: q > 1 ? `Giá bán (combo ×${q})` : "Giá bán",
      render: (s) => formatVnd(s.price),
    },
    { label: "Voucher shop chịu", render: (s) => formatDeduction(s.voucher) },
    {
      label: "Doanh thu thực nhận",
      strong: true,
      render: (s) => formatVnd(s.revenue),
    },

    ...platformRows,
    {
      label: "Tổng phí sàn",
      tone: "platform",
      hint: "hoa hồng + giao dịch + chương trình + cố định",
      strong: true,
      render: (s) => formatDeduction(s.platformFees),
    },
    {
      label: `Chi phí Affiliate/KOC (${formatPercent(rateOf("AFFILIATE") ?? 0)})`,
      tone: "affiliate",
      render: (s) => formatDeduction(s.affiliateFees),
    },
    {
      label: `Dự phòng hoàn/hủy (${formatPercent(rateOf("RETURN_BUFFER") ?? 0)})`,
      tone: "buffer",
      render: (s) => formatDeduction(s.returnBufferFees),
    },

    {
      label: q > 1 ? `Giá vốn (combo ×${q})` : "Giá vốn",
      render: (s) => formatDeduction(s.costPrice),
    },
    {
      label: "Chi phí đóng gói",
      render: (s) => formatDeduction(s.packagingCost),
    },
    {
      label: "Lãi ròng",
      strong: true,
      render: (s) => (
        <span
          className={`font-bold ${s.netProfit < 0 ? "text-accent-600" : "text-emerald-700"}`}
        >
          {formatVnd(s.netProfit)}
        </span>
      ),
    },
    {
      label: "Biên lợi nhuận",
      hint: "lãi ròng / doanh thu thực nhận",
      render: (s) => formatPercent(s.marginPercent),
    },
    { label: "Trạng thái", render: (s) => <MarginBadge status={s.status} /> },
    {
      label: "Giá hòa vốn",
      highlight: true,
      render: (s) => formatVnd(s.breakEvenPrice),
    },
    {
      label: "Giá niêm yết gợi ý",
      highlight: true,
      hint: `để đạt biên ${formatPercent(analysis.targetMarginPercent)}`,
      render: (s) => formatVnd(s.suggestedListingPrice),
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-brand-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-100 px-5 py-4">
        <p className="text-sm text-slate-600">
          Biên mục tiêu để gợi ý giá:{" "}
          <strong className="text-brand-800">
            {formatPercent(analysis.targetMarginPercent)}
          </strong>{" "}
          <span className="text-xs text-slate-500">
            (% trên doanh thu thực nhận)
          </span>
        </p>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          Kịch bản tệ nhất: <MarginBadge status={analysis.overallStatus} />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-155 text-sm">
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
                  {s.isAuto && (
                    <span className="block text-[10px] font-normal normal-case text-white/90">
                      (auto = giá gốc)
                    </span>
                  )}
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
                <td
                  className={`px-4 py-2.5 ${row.indent ? "pl-9 text-slate-600" : "font-medium text-brand-800"} ${
                    row.strong ? "font-semibold" : ""
                  }`}
                >
                  <span className="inline-flex flex-wrap items-center">
                    {row.label}
                    {row.tone && <FeeGroupTag tone={row.tone} />}
                  </span>
                  {row.hint && (
                    <span className="block text-xs font-normal text-slate-500">
                      {row.hint}
                    </span>
                  )}
                </td>
                {analysis.scenarios.map((s) => (
                  <td
                    key={s.key}
                    className={`px-4 py-2.5 text-right ${row.indent ? "text-slate-600" : ""} ${
                      row.strong ? "font-semibold" : ""
                    }`}
                  >
                    {row.render(s)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="border-t border-brand-100 px-5 py-3 text-xs leading-relaxed text-slate-500">
        Lãi ròng = Doanh thu thực nhận − Tổng phí sàn − Affiliate/KOC − Dự phòng
        hoàn/hủy − Giá vốn − Chi phí đóng gói. Biên lợi nhuận = Lãi ròng / Doanh
        thu thực nhận.
      </p>
    </div>
  );
}
