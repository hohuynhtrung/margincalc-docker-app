import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import FormField, {
  MoneyInput,
  NumberInput,
  inputClass,
} from "../components/common/FormField";
import ScenarioTable from "../components/calculator/ScenarioTable";
import { useItems } from "../hooks/useItems";
import { usePlatforms } from "../hooks/usePlatforms";
import { calculatorService } from "../services/calculatorService";
import { toInt } from "../utils/format";
import type { Analysis } from "../types";

export default function CalculatorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const skuParam = searchParams.get("sku");

  const { items } = useItems();
  const { platforms } = usePlatforms();

  const [platformId, setPlatformId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [costPrice, setCostPrice] = useState("");
  const [listPrice, setListPrice] = useState("");
  const [flashSalePrice, setFlashSalePrice] = useState("");
  const [voucherAmount, setVoucherAmount] = useState("");
  const [targetMargin, setTargetMargin] = useState("15");

  const [result, setResult] = useState<Analysis | null>(null);
  const [error, setError] = useState("");

  // Chọn sàn mặc định
  useEffect(() => {
    if (!platformId && platforms.length > 0)
      setPlatformId(String(platforms[0].id));
  }, [platforms, platformId]);

  // Điền sẵn từ SKU (?sku=ID)
  useEffect(() => {
    if (!skuParam) return;
    const item = items.find((i) => i.id === Number(skuParam));
    if (!item) return;
    setQuantity(String(item.quantity));
    setCostPrice(String(item.costPrice));
    setListPrice(String(item.listPrice));
    setFlashSalePrice(
      item.flashSalePrice != null ? String(item.flashSalePrice) : "",
    );
    setVoucherAmount(String(item.voucherAmount));
    if (item.platformId) setPlatformId(String(item.platformId));
  }, [skuParam, items]);

  // Tự tính lại sau khi ngừng gõ 400ms
  useEffect(() => {
    if (!platformId || toInt(listPrice) === 0) {
      setResult(null);
      return;
    }
    const target = Number(targetMargin);

    const handle = setTimeout(async () => {
      try {
        const data = await calculatorService.calculate({
          platformId: Number(platformId),
          quantity: Math.max(1, toInt(quantity)),
          costPrice: toInt(costPrice),
          listPrice: toInt(listPrice),
          flashSalePrice:
            flashSalePrice.trim() === "" ? null : toInt(flashSalePrice),
          voucherAmount: toInt(voucherAmount),
          targetMarginPercent: target > 0 && target < 100 ? target : undefined,
        });
        setResult(data);
        setError("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Không tính được");
      }
    }, 400);

    return () => clearTimeout(handle);
  }, [
    platformId,
    quantity,
    costPrice,
    listPrice,
    flashSalePrice,
    voucherAmount,
    targetMargin,
  ]);

  return (
    <>
      <PageHeader
        title="Tính giá"
        description="Giá hòa vốn, giá niêm yết gợi ý và lãi ròng theo kịch bản giá gốc, flash sale, voucher."
      />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4 self-start rounded-xl bg-white p-6 shadow-sm ring-1 ring-brand-100">
          <FormField label="Điền nhanh từ SKU">
            <select
              className={inputClass}
              value={skuParam ?? ""}
              onChange={(e) =>
                setSearchParams(e.target.value ? { sku: e.target.value } : {})
              }
            >
              <option value="">— Nhập tay —</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.skuCode ? `${i.skuCode} - ` : ""}
                  {i.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Sàn bán">
            <select
              className={inputClass}
              value={platformId}
              onChange={(e) => setPlatformId(e.target.value)}
            >
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Số lượng sản phẩm (combo)"
            hint="Giá bên dưới nhập cho 1 sản phẩm, tự nhân với số lượng"
          >
            <NumberInput value={quantity} onChange={setQuantity} />
          </FormField>
          <FormField label="Giá vốn / 1 sản phẩm">
            <MoneyInput value={costPrice} onChange={setCostPrice} />
          </FormField>
          <FormField label="Giá gốc (niêm yết) / 1 sản phẩm">
            <MoneyInput value={listPrice} onChange={setListPrice} />
          </FormField>
          <FormField
            label="Giá flash sale / 1 sản phẩm"
            hint="Bỏ trống = bằng giá gốc"
          >
            <MoneyInput value={flashSalePrice} onChange={setFlashSalePrice} />
          </FormField>
          <FormField
            label="Voucher shop chịu"
            hint="Tính cho cả đơn, không nhân số lượng"
          >
            <MoneyInput value={voucherAmount} onChange={setVoucherAmount} />
          </FormField>
          <FormField
            label="Biên lợi nhuận mục tiêu"
            hint="% trên doanh thu thực nhận (sau voucher), dùng để gợi ý giá niêm yết"
          >
            <NumberInput
              value={targetMargin}
              onChange={setTargetMargin}
              suffix="%"
              step={0.5}
            />
          </FormField>
        </div>

        <div>
          {error && (
            <p className="mb-4 text-sm font-medium text-accent-600">{error}</p>
          )}
          {result ? (
            <ScenarioTable analysis={result} />
          ) : (
            <div className="rounded-xl bg-white p-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-brand-100">
              Nhập giá gốc để xem kết quả theo 3 kịch bản.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
