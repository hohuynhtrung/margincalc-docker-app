import type { MarginStatus, ScenarioKey } from "../types";

export const scenarioLabels: Record<ScenarioKey, string> = {
  ORIGINAL: "Giá gốc",
  FLASH_SALE: "Flash sale",
  VOUCHER: "Voucher",
};

export const statusLabels: Record<MarginStatus, string> = {
  SAFE: "An toàn",
  THIN: "Lãi mỏng",
  LOSS: "Lỗ",
};
