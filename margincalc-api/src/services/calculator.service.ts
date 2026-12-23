export type MarginStatus = "SAFE" | "THIN" | "LOSS";
export type ScenarioKey = "ORIGINAL" | "FLASH_SALE" | "VOUCHER";
export type FeeBase = "AFTER_VOUCHER" | "BEFORE_VOUCHER";
export type FeeLineKey =
  | "COMMISSION"
  | "TRANSACTION"
  | "EXTRA_PROGRAM"
  | "AFFILIATE"
  | "RETURN_BUFFER"
  | "FIXED";

/** Nhóm chi phí: KHÔNG được gộp Affiliate và dự phòng hoàn/hủy vào "phí sàn". */
export type FeeGroup = "PLATFORM" | "AFFILIATE" | "RETURN_BUFFER";

export interface FeeConfig {
  commissionRate: number; // % phí hoa hồng
  transactionRate: number; // % phí giao dịch / thanh toán
  extraProgramRate: number; // % chương trình thêm (Xtra, ...)
  affiliateRate: number; // % hoa hồng liên kết / KOC
  returnBufferRate: number; // % dự phòng hoàn / hủy
  fixedFeePerOrder: number; // VNĐ / đơn
  packagingCost: number; // VNĐ / đơn
  feeBase: FeeBase; // phí % tính trên giá sau voucher hay trước voucher
}

export interface CalcInput {
  /** Giá vốn / giá gốc / giá flash sale của 1 SẢN PHẨM. Hệ thống tự nhân với quantity. */
  costPrice: number;
  listPrice: number;
  flashSalePrice?: number | null;
  /** Voucher shop chịu cho CẢ ĐƠN (không nhân với số lượng). */
  voucherAmount?: number;
  /** Số sản phẩm trong 1 đơn/combo, mặc định 1. */
  quantity?: number;
}

export interface FeeLine {
  key: FeeLineKey;
  group: FeeGroup;
  rate: number | null; // null = phí cố định
  amount: number;
}

export const SAFE_MARGIN_PERCENT = 10;
export const DEFAULT_TARGET_MARGIN_PERCENT = 15;

/**
 * ĐỊNH NGHĨA BIÊN LỢI NHUẬN (dùng thống nhất cho badge, giá hòa vốn, giá gợi ý):
 *   biên = lãi ròng / DOANH THU THỰC NHẬN (giá bán - voucher shop chịu)
 * KHÔNG phải % trên giá vốn (markup) và KHÔNG phải % trên giá niêm yết.
 */
export const MARGIN_BASIS = "NET_REVENUE" as const;

const FEE_GROUP: Record<FeeLineKey, FeeGroup> = {
  COMMISSION: "PLATFORM",
  TRANSACTION: "PLATFORM",
  EXTRA_PROGRAM: "PLATFORM",
  FIXED: "PLATFORM",
  AFFILIATE: "AFFILIATE",
  RETURN_BUFFER: "RETURN_BUFFER",
};

const PERCENT_LINES = [
  { key: "COMMISSION", field: "commissionRate" },
  { key: "TRANSACTION", field: "transactionRate" },
  { key: "EXTRA_PROGRAM", field: "extraProgramRate" },
  { key: "AFFILIATE", field: "affiliateRate" },
  { key: "RETURN_BUFFER", field: "returnBufferRate" },
] as const;

export const totalPercentRate = (f: FeeConfig) =>
  PERCENT_LINES.reduce((sum, line) => sum + f[line.field], 0);

// So sánh biên bằng số nguyên (điểm phần vạn) để không dính sai số số thực
const toBasisPoints = (percent: number) => Math.round(percent * 100);

/**
 * Tính một kịch bản. Mỗi dòng phí làm tròn về đồng NGUYÊN rồi mới cộng, nên:
 *   totalFees = platformFees + affiliateFees + returnBufferFees = tổng các dòng hiển thị
 *   netProfit = revenue - totalFees - cost - packaging  (khớp tuyệt đối)
 */
export function evaluate(
  price: number,
  voucher: number,
  cost: number,
  f: FeeConfig,
) {
  const revenue = price - voucher;
  const feeBaseAmount = Math.max(
    f.feeBase === "BEFORE_VOUCHER" ? price : revenue,
    0,
  );

  const feeLines: FeeLine[] = PERCENT_LINES.map(({ key, field }) => ({
    key,
    group: FEE_GROUP[key],
    rate: f[field],
    amount: Math.round((feeBaseAmount * f[field]) / 100),
  }));
  feeLines.push({
    key: "FIXED",
    group: FEE_GROUP.FIXED,
    rate: null,
    amount: f.fixedFeePerOrder,
  });

  const sumGroup = (g: FeeGroup) =>
    feeLines.filter((l) => l.group === g).reduce((s, l) => s + l.amount, 0);

  const platformFees = sumGroup("PLATFORM"); // hoa hồng + giao dịch + chương trình + cố định
  const affiliateFees = sumGroup("AFFILIATE");
  const returnBufferFees = sumGroup("RETURN_BUFFER");
  const totalFees = platformFees + affiliateFees + returnBufferFees;

  const netProfit = revenue - totalFees - cost - f.packagingCost;
  const margin = revenue > 0 ? netProfit / revenue : 0;

  let status: MarginStatus = "SAFE";
  if (netProfit < 0) status = "LOSS";
  else if (netProfit * 100 < SAFE_MARGIN_PERCENT * revenue) status = "THIN";

  return {
    price,
    voucher,
    revenue,
    feeBaseAmount,
    feeLines,
    platformFees,
    affiliateFees,
    returnBufferFees,
    totalFees,
    costPrice: cost,
    packagingCost: f.packagingCost,
    netProfit,
    marginPercent: Math.round(margin * 10000) / 100,
    status,
  };
}

function meetsTarget(
  price: number,
  voucher: number,
  cost: number,
  f: FeeConfig,
  targetPercent: number,
) {
  const e = evaluate(price, voucher, cost, f);
  if (e.netProfit < 0) return false;
  if (targetPercent <= 0) return true;
  // netProfit / revenue >= target%  <=>  netProfit * 10000 >= targetBp * revenue (số nguyên)
  return (
    e.revenue > 0 &&
    e.netProfit * 10000 >= toBasisPoints(targetPercent) * e.revenue
  );
}

/**
 * Giá niêm yết (trước voucher) nhỏ nhất, là số nguyên, để biên trên DOANH THU THỰC NHẬN
 * đạt >= targetPercent. targetPercent = 0 chính là giá hòa vốn.
 *
 * Gọi K = giá vốn + đóng gói + phí cố định, r = tổng % phí, m = biên mục tiêu, V = voucher.
 * Phí % tính trên giá SAU voucher (R = P - V):
 *   R - r·R - K = m·R   =>   R = K / (1 - r - m)   =>   P = K / (1 - r - m) + V
 * Phí % tính trên giá TRƯỚC voucher:
 *   (P - V) - r·P - K = m·(P - V)   =>   P = (K + V·(1 - m)) / (1 - r - m)
 * Vì từng dòng phí bị làm tròn đồng, nghiệm này chỉ là điểm xuất phát; ta dò số nguyên
 * quanh nó bằng chính evaluate() nên kết quả đúng tuyệt đối.
 */
function solvePrice(
  cost: number,
  voucher: number,
  f: FeeConfig,
  targetPercent: number,
) {
  const denominatorPercent = 100 - totalPercentRate(f) - targetPercent;
  if (denominatorPercent <= 1e-9) return null; // r + m >= 100%: không thể đạt

  const denominator = denominatorPercent / 100;
  const m = targetPercent / 100;
  const k = cost + f.packagingCost + f.fixedFeePerOrder;
  const analytic =
    f.feeBase === "BEFORE_VOUCHER"
      ? (k + voucher * (1 - m)) / denominator
      : k / denominator + voucher;

  const slack = Math.ceil(6 / denominator) + 2;
  const start = Math.max(0, Math.floor(analytic) - slack);
  const end = Math.ceil(analytic) + slack;

  for (let price = start; price <= end; price++) {
    if (meetsTarget(price, voucher, cost, f, targetPercent)) return price;
  }
  return null;
}

export const breakEvenPrice = (cost: number, voucher: number, f: FeeConfig) =>
  solvePrice(cost, voucher, f, 0);

export const suggestedListingPrice = (
  cost: number,
  voucher: number,
  f: FeeConfig,
  targetPercent: number,
) => solvePrice(cost, voucher, f, targetPercent);

export function analyze(
  input: CalcInput,
  fees: FeeConfig,
  targetMarginPercent = DEFAULT_TARGET_MARGIN_PERCENT,
) {
  const quantity = Math.max(1, Math.floor(input.quantity ?? 1));
  const cost = input.costPrice * quantity;
  const listPrice = input.listPrice * quantity;
  const flashSalePrice =
    input.flashSalePrice == null ? null : input.flashSalePrice * quantity;
  const voucher = input.voucherAmount ?? 0;

  // isAuto = giá trị của kịch bản này KHÔNG do người dùng nhập mà tự lấy bằng giá gốc
  const defs: {
    key: ScenarioKey;
    price: number;
    voucher: number;
    isAuto: boolean;
  }[] = [
    { key: "ORIGINAL", price: listPrice, voucher: 0, isAuto: false },
    {
      key: "FLASH_SALE",
      price: flashSalePrice ?? listPrice,
      voucher: 0,
      isAuto: flashSalePrice == null,
    },
    { key: "VOUCHER", price: listPrice, voucher, isAuto: voucher === 0 },
  ];

  const scenarios = defs.map((d) => ({
    key: d.key,
    isAuto: d.isAuto,
    ...evaluate(d.price, d.voucher, cost, fees),
    breakEvenPrice: breakEvenPrice(cost, d.voucher, fees),
    suggestedListingPrice: suggestedListingPrice(
      cost,
      d.voucher,
      fees,
      targetMarginPercent,
    ),
  }));

  const rank: Record<MarginStatus, number> = { SAFE: 0, THIN: 1, LOSS: 2 };
  const overallStatus = scenarios.reduce<MarginStatus>(
    (worst, s) => (rank[s.status] > rank[worst] ? s.status : worst),
    "SAFE",
  );

  return {
    quantity,
    targetMarginPercent,
    marginBasis: MARGIN_BASIS,
    overallStatus,
    scenarios,
  };
}
