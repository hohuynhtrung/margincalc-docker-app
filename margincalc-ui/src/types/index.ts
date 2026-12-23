export type MarginStatus = "SAFE" | "THIN" | "LOSS";
export type ScenarioKey = "ORIGINAL" | "FLASH_SALE" | "VOUCHER";
export type FeeGroup = "PLATFORM" | "AFFILIATE" | "RETURN_BUFFER";
export type FeeBase = "AFTER_VOUCHER" | "BEFORE_VOUCHER";
export type FeeLineKey =
  | "COMMISSION"
  | "TRANSACTION"
  | "EXTRA_PROGRAM"
  | "AFFILIATE"
  | "RETURN_BUFFER"
  | "FIXED";

export interface FeeLine {
  key: FeeLineKey;
  group: FeeGroup;
  rate: number | null;
  amount: number;
}

export interface Platform {
  id: number;
  code: string;
  name: string;
  commissionRate: number;
  transactionRate: number;
  extraProgramRate: number;
  affiliateRate: number;
  returnBufferRate: number;
  fixedFeePerOrder: number;
  packagingCost: number;
  feeBase: FeeBase;
}

export interface Scenario {
  key: ScenarioKey;
  isAuto: boolean;
  price: number;
  voucher: number;
  revenue: number;
  feeBaseAmount: number;
  feeLines: FeeLine[];
  platformFees: number;
  affiliateFees: number;
  returnBufferFees: number;
  totalFees: number;
  costPrice: number;
  packagingCost: number;
  netProfit: number;
  marginPercent: number;
  status: MarginStatus;
  breakEvenPrice: number | null;
  suggestedListingPrice: number | null;
}

export interface Analysis {
  targetMarginPercent: number;
  marginBasis: "NET_REVENUE";
  overallStatus: MarginStatus;
  scenarios: Scenario[];
  quantity: number;
}

export interface Item {
  id: number;
  name: string;
  skuCode: string | null;
  costPrice: number;
  listPrice: number;
  flashSalePrice: number | null;
  voucherAmount: number;
  platformId: number | null;
  platform: Platform | null;
  analysis: Analysis | null;
  createdAt: string;
  quantity: number;
}

export interface ItemPayload {
  name: string;
  skuCode: string | null;
  costPrice: number;
  listPrice: number;
  flashSalePrice: number | null;
  voucherAmount: number;
  platformId: number | null;
  quantity: number;
}

export interface CalculatePayload {
  platformId: number;
  costPrice: number;
  listPrice: number;
  flashSalePrice: number | null;
  voucherAmount: number;
  targetMarginPercent?: number;
  quantity: number;
}
