import { useState, type FormEvent } from "react";
import type { Platform } from "../../types";
import { platformService } from "../../services/platformService";
import FormField, { NumberInput } from "../common/FormField";
import { formatPercent, toInt } from "../../utils/format";

interface Props {
  platform: Platform;
  onSaved: () => void;
}

export default function PlatformFeeCard({ platform, onSaved }: Props) {
  const [form, setForm] = useState({
    commissionRate: String(platform.commissionRate),
    paymentFeeRate: String(platform.paymentFeeRate),
    otherFeeRate: String(platform.otherFeeRate),
    fixedFeePerOrder: String(platform.fixedFeePerOrder),
    packagingCost: String(platform.packagingCost),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const totalRate =
    Number(form.commissionRate) +
      Number(form.paymentFeeRate) +
      Number(form.otherFeeRate) || 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await platformService.update(platform.id, {
        commissionRate: Number(form.commissionRate) || 0,
        paymentFeeRate: Number(form.paymentFeeRate) || 0,
        otherFeeRate: Number(form.otherFeeRate) || 0,
        fixedFeePerOrder: toInt(form.fixedFeePerOrder),
        packagingCost: toInt(form.packagingCost),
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
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-lg font-bold text-brand-800">{platform.name}</h3>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Tổng phí theo %: {formatPercent(totalRate)}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Phí hoa hồng">
          <NumberInput
            value={form.commissionRate}
            onChange={set("commissionRate")}
            suffix="%"
            step={0.01}
          />
        </FormField>
        <FormField label="Phí thanh toán">
          <NumberInput
            value={form.paymentFeeRate}
            onChange={set("paymentFeeRate")}
            suffix="%"
            step={0.01}
          />
        </FormField>
        <FormField label="Phí khác (affiliate, ...)">
          <NumberInput
            value={form.otherFeeRate}
            onChange={set("otherFeeRate")}
            suffix="%"
            step={0.01}
          />
        </FormField>
        <FormField label="Phí cố định / đơn">
          <NumberInput
            value={form.fixedFeePerOrder}
            onChange={set("fixedFeePerOrder")}
            suffix="₫"
          />
        </FormField>
        <FormField label="Chi phí đóng gói / đơn">
          <NumberInput
            value={form.packagingCost}
            onChange={set("packagingCost")}
            suffix="₫"
          />
        </FormField>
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
