import { useState, type FormEvent } from "react";
import type { FeeBase, Platform } from "../../types";
import { platformService } from "../../services/platformService";
import FormField, { NumberInput, inputClass } from "../common/FormField";
import FeeGroupTag from "../common/FeeGroupTag";
import { formatPercent, formatVnd, toInt } from "../../utils/format";

const rateFields = [
  { key: "commissionRate", label: "Phí hoa hồng", group: "platform" },
  {
    key: "transactionRate",
    label: "Phí giao dịch / thanh toán",
    group: "platform",
  },
  {
    key: "extraProgramRate",
    label: "Phí chương trình thêm",
    hint: "Xtra, freeship, ...",
    group: "platform",
  },
  {
    key: "affiliateRate",
    label: "Chi phí Affiliate/KOC",
    hint: "Tính riêng, không nằm trong phí sàn",
    group: "affiliate",
  },
  {
    key: "returnBufferRate",
    label: "Dự phòng hoàn / hủy",
    hint: "Tính riêng, không nằm trong phí sàn",
    group: "buffer",
  },
] as const;

type RateKey = (typeof rateFields)[number]["key"];
const SAMPLE_PRICE = 100_000;

const feeBaseLabels: Record<FeeBase, string> = {
  AFTER_VOUCHER: "Giá sau voucher (doanh thu thực nhận)",
  BEFORE_VOUCHER: "Giá trước voucher",
};

interface Props {
  platform: Platform;
  onSaved: () => void;
}

function Line({
  label,
  value,
  muted,
}: {
  label: string;
  value: number;
  muted?: boolean;
}) {
  return (
    <li className={`flex justify-between ${muted ? "text-slate-500" : ""}`}>
      <span>{label}</span>
      <span>{formatVnd(value)}</span>
    </li>
  );
}

export default function PlatformFeeCard({ platform, onSaved }: Props) {
  const [rates, setRates] = useState(
    Object.fromEntries(
      rateFields.map((f) => [f.key, String(platform[f.key])]),
    ) as Record<RateKey, string>,
  );
  const [fixedFee, setFixedFee] = useState(String(platform.fixedFeePerOrder));
  const [packaging, setPackaging] = useState(String(platform.packagingCost));
  const [feeBase, setFeeBase] = useState<FeeBase>(platform.feeBase);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const rateOf = (key: RateKey) => Number(rates[key]) || 0;
  const totalRate = rateFields.reduce((sum, f) => sum + rateOf(f.key), 0);
  const amountOf = (key: RateKey) =>
    Math.round((SAMPLE_PRICE * rateOf(key)) / 100);

  const platformLines = rateFields.filter(
    (f) => f.group === "platform" && rateOf(f.key) > 0,
  );
  const platformTotal =
    platformLines.reduce((s, f) => s + amountOf(f.key), 0) + toInt(fixedFee);
  const platformRate = rateFields
    .filter((f) => f.group === "platform")
    .reduce((s, f) => s + rateOf(f.key), 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (totalRate >= 100) {
      setMessage({ ok: false, text: "Tổng các phí theo % phải nhỏ hơn 100." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await platformService.update(platform.id, {
        commissionRate: rateOf("commissionRate"),
        transactionRate: rateOf("transactionRate"),
        extraProgramRate: rateOf("extraProgramRate"),
        affiliateRate: rateOf("affiliateRate"),
        returnBufferRate: rateOf("returnBufferRate"),
        fixedFeePerOrder: toInt(fixedFee),
        packagingCost: toInt(packaging),
        feeBase,
      });
      setMessage({ ok: true, text: "Đã lưu cấu hình phí." });
      onSaved();
    } catch (err) {
      setMessage({
        ok: false,
        text: err instanceof Error ? err.message : "Lưu thất bại",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-brand-100"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-brand-800">{platform.name}</h3>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Tổng các phí theo %: {formatPercent(totalRate)}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {rateFields.map((f) => (
          <FormField
            key={f.key}
            label={f.label}
            hint={"hint" in f ? f.hint : undefined}
          >
            <NumberInput
              value={rates[f.key]}
              onChange={(v) => setRates((r) => ({ ...r, [f.key]: v }))}
              suffix="%"
              step={0.01}
            />
          </FormField>
        ))}
        <FormField label="Phí cố định / đơn">
          <NumberInput value={fixedFee} onChange={setFixedFee} suffix="₫" />
        </FormField>
        <FormField
          label="Chi phí đóng gói / đơn"
          hint="Tính riêng, không nằm trong phí sàn"
        >
          <NumberInput value={packaging} onChange={setPackaging} suffix="₫" />
        </FormField>

        {/* Chiếm cả hàng để nhãn dài hiển thị đầy đủ */}
        <FormField
          label="Phí % tính trên"
          hint="Cần khớp chính sách thực tế của sàn"
          className="sm:col-span-2"
        >
          <select
            className={inputClass}
            value={feeBase}
            title={feeBaseLabels[feeBase]}
            onChange={(e) => setFeeBase(e.target.value as FeeBase)}
          >
            {(Object.keys(feeBaseLabels) as FeeBase[]).map((k) => (
              <option key={k} value={k}>
                {feeBaseLabels[k]}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="mt-5 rounded-lg bg-brand-50 p-4 text-sm">
        <p className="mb-3 font-semibold text-brand-800">
          Xem trước chi phí cho đơn {formatVnd(SAMPLE_PRICE)} (không voucher)
        </p>

        <p className="mb-1 flex items-center text-xs font-semibold uppercase text-brand-700">
          Phí sàn <FeeGroupTag tone="platform" />
        </p>
        <ul className="space-y-1 text-slate-700">
          {platformLines.map((f) => (
            <Line
              key={f.key}
              label={`${f.label} (${formatPercent(rateOf(f.key))})`}
              value={amountOf(f.key)}
            />
          ))}
          <Line label="Phí cố định / đơn" value={toInt(fixedFee)} />
          <li className="flex justify-between border-t border-brand-200 pt-1 font-semibold text-brand-800">
            <span>Tổng phí sàn ({formatPercent(platformRate)} + cố định)</span>
            <span>{formatVnd(platformTotal)}</span>
          </li>
        </ul>

        <ul className="mt-3 space-y-1 border-t border-dashed border-brand-200 pt-3 text-slate-700">
          <li className="flex items-center justify-between">
            <span className="flex items-center">
              Chi phí Affiliate/KOC ({formatPercent(rateOf("affiliateRate"))})
              <FeeGroupTag tone="affiliate" />
            </span>
            <span>{formatVnd(amountOf("affiliateRate"))}</span>
          </li>
          <li className="flex items-center justify-between">
            <span className="flex items-center">
              Dự phòng hoàn/hủy ({formatPercent(rateOf("returnBufferRate"))})
              <FeeGroupTag tone="buffer" />
            </span>
            <span>{formatVnd(amountOf("returnBufferRate"))}</span>
          </li>
          <Line label="Đóng gói (tính riêng)" value={toInt(packaging)} muted />
        </ul>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-accent-500 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent-600 disabled:opacity-60"
        >
          {saving ? "Đang lưu..." : "Lưu cấu hình"}
        </button>
        {message && (
          <span
            className={`text-sm font-medium ${message.ok ? "text-emerald-700" : "text-accent-600"}`}
          >
            {message.text}
          </span>
        )}
      </div>
    </form>
  );
}
