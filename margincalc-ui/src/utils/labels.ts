import type { FeeLineKey, MarginStatus, ScenarioKey } from "../types";

export const feeLineLabels: Record<FeeLineKey, string> = {
  COMMISSION: "Phí hoa hồng",
  TRANSACTION: "Phí giao dịch",
  EXTRA_PROGRAM: "Phí chương trình thêm",
  AFFILIATE: "Hoa hồng liên kết",
  RETURN_BUFFER: "Dự phòng hoàn / hủy",
  FIXED: "Phí cố định / đơn",
};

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
