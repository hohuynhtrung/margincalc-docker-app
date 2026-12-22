export type MarginStatus = "SAFE" | "THIN" | "LOSS";
export type ScenarioKey = "ORIGINAL" | "FLASH_SALE" | "VOUCHER";

export interface Platform {
  id: number;
  code: string;
  name: string;
  commissionRate: number;
  paymentFeeRate: number;
  otherFeeRate: number;
  fixedFeePerOrder: number;
  packagingCost: number;
}

export interface Scenario {
  key: ScenarioKey;
  price: number;
  voucher: number;
  revenue: number;
  fees: number;
  netProfit: number;
  marginPercent: number;
  status: MarginStatus;
  breakEvenPrice: number | null;
  suggestedPrice: number | null;
}

export interface Analysis {
  targetMarginPercent: number;
  overallStatus: MarginStatus;
  scenarios: Scenario[];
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
}

export interface ItemPayload {
  name: string;
  skuCode: string | null;
  costPrice: number;
  listPrice: number;
  flashSalePrice: number | null;
  voucherAmount: number;
  platformId: number | null;
}

export interface CalculatePayload {
  platformId: number;
  costPrice: number;
  listPrice: number;
  flashSalePrice: number | null;
  voucherAmount: number;
  targetMarginPercent?: number;
}
