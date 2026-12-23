import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GIÁ TRỊ MẪU để thử nghiệm. Hãy cập nhật theo phí thực tế trong Seller Center.
const platforms = [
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

async function main() {
  for (const p of platforms) {
    // update: {} để không ghi đè khi bạn đã chỉnh phí
    await prisma.platform.upsert({
      where: { code: p.code },
      update: {},
      create: p,
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
