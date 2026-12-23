import { useState, type FormEvent } from "react";
import Modal from "../common/Modal";
import FormField, {
  MoneyInput,
  NumberInput,
  inputClass,
} from "../common/FormField";
import { itemService } from "../../services/itemService";
import { formatVnd, toInt } from "../../utils/format";
import type { Item, ItemPayload, Platform } from "../../types";

interface Props {
  item: Item | null; // null = thêm mới
  platforms: Platform[];
  onClose: () => void;
  onSaved: () => void;
}

export default function SkuFormModal({
  item,
  platforms,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState({
    name: item?.name ?? "",
    skuCode: item?.skuCode ?? "",
    platformId: String(item?.platformId ?? platforms[0]?.id ?? ""),
    quantity: String(item?.quantity ?? 1),
    costPrice: item ? String(item.costPrice) : "",
    listPrice: item ? String(item.listPrice) : "",
    flashSalePrice:
      item?.flashSalePrice != null ? String(item.flashSalePrice) : "",
    voucherAmount: item ? String(item.voucherAmount) : "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const quantity = Math.max(1, toInt(form.quantity));
  const hasFlash = form.flashSalePrice.trim() !== "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Vui lòng nhập tên sản phẩm");
      return;
    }

    const payload: ItemPayload = {
      name: form.name.trim(),
      skuCode: form.skuCode.trim() || null,
      platformId: form.platformId ? Number(form.platformId) : null,
      quantity,
      costPrice: toInt(form.costPrice),
      listPrice: toInt(form.listPrice),
      flashSalePrice: hasFlash ? toInt(form.flashSalePrice) : null,
      voucherAmount: toInt(form.voucherAmount),
    };

    setSaving(true);
    setError("");
    try {
      if (item) await itemService.update(item.id, payload);
      else await itemService.create(payload);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? "Sửa SKU" : "Thêm SKU"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Tên sản phẩm *">
          <input
            className={inputClass}
            value={form.name}
            onChange={(e) => set("name")(e.target.value)}
            autoFocus
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Mã SKU">
            <input
              className={inputClass}
              value={form.skuCode}
              onChange={(e) => set("skuCode")(e.target.value)}
            />
          </FormField>
          <FormField label="Sàn bán">
            <select
              className={inputClass}
              value={form.platformId}
              onChange={(e) => set("platformId")(e.target.value)}
            >
              <option value="">— Chưa chọn —</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Số lượng sản phẩm trong SKU (combo)"
            hint="Mặc định 1. Giá bên dưới nhập cho 1 sản phẩm, hệ thống tự nhân với số lượng."
            className="sm:col-span-2"
          >
            <NumberInput value={form.quantity} onChange={set("quantity")} />
          </FormField>

          <FormField label="Giá vốn / 1 sản phẩm">
            <MoneyInput value={form.costPrice} onChange={set("costPrice")} />
          </FormField>
          <FormField label="Giá gốc / 1 sản phẩm">
            <MoneyInput value={form.listPrice} onChange={set("listPrice")} />
          </FormField>
          <FormField
            label="Giá flash sale / 1 sản phẩm"
            hint="Bỏ trống = bằng giá gốc"
          >
            <MoneyInput
              value={form.flashSalePrice}
              onChange={set("flashSalePrice")}
            />
          </FormField>
          <FormField
            label="Voucher shop chịu"
            hint="Tính cho cả đơn, không nhân số lượng"
          >
            <MoneyInput
              value={form.voucherAmount}
              onChange={set("voucherAmount")}
            />
          </FormField>
        </div>

        {quantity > 1 && (
          <div className="rounded-lg bg-brand-50 p-3 text-sm text-brand-800">
            <p className="font-semibold">Combo × {quantity}</p>
            <p>
              Giá vốn: {formatVnd(toInt(form.costPrice) * quantity)} · Giá gốc:{" "}
              {formatVnd(toInt(form.listPrice) * quantity)}
              {hasFlash && (
                <>
                  {" "}
                  · Flash sale:{" "}
                  {formatVnd(toInt(form.flashSalePrice) * quantity)}
                </>
              )}
            </p>
          </div>
        )}

        {error && (
          <p className="text-sm font-medium text-accent-600">{error}</p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-accent-500 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent-600 disabled:opacity-60"
          >
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
