export type MarginStatus = "SAFE" | "THIN" | "LOSS";
export type ScenarioKey = "ORIGINAL" | "FLASH_SALE" | "VOUCHER";

export interface FeeConfig {
  commissionRate: number;
  paymentFeeRate: number;
  otherFeeRate: number;
  fixedFeePerOrder: number;
  packagingCost: number;
}

export interface CalcInput {
  costPrice: number;
  listPrice: number;
  flashSalePrice?: number | null;
  voucherAmount?: number;
}

export const SAFE_MARGIN_PERCENT = 10;
export const DEFAULT_TARGET_MARGIN_PERCENT = 15;

// Tránh lỗi số thực (vd 150000.00000001 bị làm tròn lên 150001)
const ceilSafe = (n: number) => Math.ceil(Math.round(n * 1e6) / 1e6);

const totalRate = (f: FeeConfig) =>
  (f.commissionRate + f.paymentFeeRate + f.otherFeeRate) / 100;

function evaluate(price: number, voucher: number, cost: number, f: FeeConfig) {
  const revenue = price - voucher;
  const fees = Math.round(revenue * totalRate(f) + f.fixedFeePerOrder);
  const netProfit = revenue - fees - cost - f.packagingCost;
  const margin = revenue > 0 ? netProfit / revenue : 0;

  let status: MarginStatus = "SAFE";
  if (netProfit < 0) status = "LOSS";
  else if (margin * 100 < SAFE_MARGIN_PERCENT) status = "THIN";

  return {
    revenue,
    fees,
    netProfit,
    marginPercent: Math.round(margin * 10000) / 100,
    status,
  };
}

function breakEvenPrice(cost: number, voucher: number, f: FeeConfig) {
  const denominator = 1 - totalRate(f);
  if (denominator <= 0) return null;
  return ceilSafe(
    (cost + f.packagingCost + f.fixedFeePerOrder) / denominator + voucher,
  );
}

function suggestedPrice(
  cost: number,
  voucher: number,
  f: FeeConfig,
  targetPercent: number,
) {
  const denominator = 1 - totalRate(f) - targetPercent / 100;
  if (denominator <= 0) return null;
  return ceilSafe(
    (cost + f.packagingCost + f.fixedFeePerOrder) / denominator + voucher,
  );
}

export function analyze(
  input: CalcInput,
  fees: FeeConfig,
  targetMarginPercent = DEFAULT_TARGET_MARGIN_PERCENT,
) {
  const cost = input.costPrice;
  const voucher = input.voucherAmount ?? 0;

  const defs: { key: ScenarioKey; price: number; voucher: number }[] = [
    { key: "ORIGINAL", price: input.listPrice, voucher: 0 },
    {
      key: "FLASH_SALE",
      price: input.flashSalePrice ?? input.listPrice,
      voucher: 0,
    },
    { key: "VOUCHER", price: input.listPrice, voucher },
  ];

  const scenarios = defs.map((d) => ({
    key: d.key,
    price: d.price,
    voucher: d.voucher,
    ...evaluate(d.price, d.voucher, cost, fees),
    breakEvenPrice: breakEvenPrice(cost, d.voucher, fees),
    suggestedPrice: suggestedPrice(cost, d.voucher, fees, targetMarginPercent),
  }));

  const rank: Record<MarginStatus, number> = { SAFE: 0, THIN: 1, LOSS: 2 };
  const overallStatus = scenarios.reduce<MarginStatus>(
    (worst, s) => (rank[s.status] > rank[worst] ? s.status : worst),
    "SAFE",
  );

  return { targetMarginPercent, overallStatus, scenarios };
}
