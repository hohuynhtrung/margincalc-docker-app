// Giá trị MẪU, được tạo cho mỗi tài khoản mới. Người dùng tự chỉnh ở trang "Cấu hình phí".
export const DEFAULT_PLATFORMS = [
  {
    code: "SHOPEE",
    name: "Shopee",
    commissionRate: 10,
    transactionRate: 5,
    extraProgramRate: 0,
    affiliateRate: 0,
    returnBufferRate: 0,
    fixedFeePerOrder: 3000,
    packagingCost: 2000,
  },
  {
    code: "TIKTOK_SHOP",
    name: "TikTok Shop",
    commissionRate: 9,
    transactionRate: 5,
    extraProgramRate: 0,
    affiliateRate: 0,
    returnBufferRate: 0,
    fixedFeePerOrder: 3000,
    packagingCost: 2000,
  },
];
