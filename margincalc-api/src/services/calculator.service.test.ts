import { describe, expect, it } from "vitest";
import {
  analyze,
  breakEvenPrice,
  evaluate,
  suggestedListingPrice,
  totalPercentRate,
  type FeeBase,
  type FeeConfig,
} from "./calculator.service";

// Cấu hình mẫu TikTok Shop: 9% hoa hồng + 5% giao dịch = 14%, 3.000đ cố định, 2.000đ đóng gói
const tiktok = (over: Partial<FeeConfig> = {}): FeeConfig => ({
  commissionRate: 9,
  transactionRate: 5,
  extraProgramRate: 0,
  affiliateRate: 0,
  returnBufferRate: 0,
  fixedFeePerOrder: 3000,
  packagingCost: 2000,
  feeBase: "AFTER_VOUCHER",
  ...over,
});

const COST = 100_000;
const BASES: FeeBase[] = ["AFTER_VOUCHER", "BEFORE_VOUCHER"];

describe("evaluate - tính lãi ròng", () => {
  it("khớp số tay: giá gốc 200k", () => {
    const e = evaluate(200_000, 0, COST, tiktok());
    expect(e.revenue).toBe(200_000);
    expect(e.totalFees).toBe(31_000); // 28.000 (14%) + 3.000
    expect(e.netProfit).toBe(67_000); // 200.000 - 31.000 - 100.000 - 2.000
    expect(e.marginPercent).toBe(33.5);
    expect(e.status).toBe("SAFE");
  });

  it("khớp số tay: flash sale 130k", () => {
    const e = evaluate(130_000, 0, COST, tiktok());
    expect(e.totalFees).toBe(21_200);
    expect(e.netProfit).toBe(6_800);
    expect(e.status).toBe("THIN");
  });

  it("khớp số tay: voucher 20k trên giá 200k (doanh thu 180k)", () => {
    const e = evaluate(200_000, 20_000, COST, tiktok());
    expect(e.revenue).toBe(180_000);
    expect(e.totalFees).toBe(28_200); // 25.200 + 3.000
    expect(e.netProfit).toBe(49_800);
  });

  it("đồng nhất thức: lãi = doanh thu - tổng phí - giá vốn - đóng gói, tổng phí = tổng các dòng", () => {
    for (const feeBase of BASES) {
      for (let price = 0; price <= 400_000; price += 7_919) {
        for (const voucher of [0, 1, 999, 20_000, 55_555]) {
          const f = tiktok({
            feeBase,
            commissionRate: 8.5,
            transactionRate: 4.9,
            extraProgramRate: 3.3,
            affiliateRate: 2.2,
            returnBufferRate: 1.1,
          });
          const e = evaluate(price, voucher, 91_234, f);
          const sumLines = e.feeLines.reduce((s, l) => s + l.amount, 0);
          expect(e.totalFees).toBe(sumLines);
          expect(e.netProfit).toBe(
            e.revenue - e.totalFees - e.costPrice - e.packagingCost,
          );
          expect(Number.isInteger(e.totalFees)).toBe(true);
        }
      }
    }
  });

  it("phí hiển thị tách đúng từng dòng", () => {
    const e = evaluate(
      200_000,
      0,
      COST,
      tiktok({ extraProgramRate: 2, affiliateRate: 4, returnBufferRate: 1 }),
    );
    const by = Object.fromEntries(e.feeLines.map((l) => [l.key, l.amount]));
    expect(by).toEqual({
      COMMISSION: 18_000,
      TRANSACTION: 10_000,
      EXTRA_PROGRAM: 4_000,
      AFFILIATE: 8_000,
      RETURN_BUFFER: 2_000,
      FIXED: 3_000,
    });
  });

  it("feeBase BEFORE_VOUCHER tính % trên giá trước voucher", () => {
    const after = evaluate(200_000, 20_000, COST, tiktok());
    const before = evaluate(
      200_000,
      20_000,
      COST,
      tiktok({ feeBase: "BEFORE_VOUCHER" }),
    );
    expect(before.feeBaseAmount).toBe(200_000);
    expect(before.totalFees - after.totalFees).toBe(2_800); // 14% của 20.000
  });
});

describe("evaluate - case biên", () => {
  it("voucher lớn hơn giá: doanh thu âm, biên 0, trạng thái LOSS, không phí %", () => {
    const e = evaluate(10_000, 30_000, COST, tiktok());
    expect(e.revenue).toBe(-20_000);
    expect(
      e.feeLines.filter((l) => l.rate !== null).every((l) => l.amount === 0),
    ).toBe(true);
    expect(e.marginPercent).toBe(0);
    expect(e.status).toBe("LOSS");
  });

  it("lãi đúng bằng 0 là THIN chứ không phải LOSS", () => {
    const f = tiktok({ fixedFeePerOrder: 0, packagingCost: 0 });
    const e = evaluate(116_279, 0, 100_000, f);
    expect(e.netProfit).toBeGreaterThanOrEqual(0);
    const p = breakEvenPrice(100_000, 0, f)!;
    expect(evaluate(p, 0, 100_000, f).status).not.toBe("LOSS");
  });

  it("ranh giới 10% biên: đúng 10% là SAFE, dưới là THIN", () => {
    const f = tiktok({
      commissionRate: 0,
      transactionRate: 0,
      fixedFeePerOrder: 0,
      packagingCost: 0,
    });
    expect(evaluate(1000, 0, 900, f).status).toBe("SAFE"); // 10,00%
    expect(evaluate(1000, 0, 901, f).status).toBe("THIN"); // 9,90%
  });

  it("giá = 0: không chia cho 0", () => {
    const e = evaluate(0, 0, COST, tiktok());
    expect(e.marginPercent).toBe(0);
    expect(e.status).toBe("LOSS");
  });
});

describe("breakEvenPrice - giá hòa vốn", () => {
  it("không voucher: lãi >= 0 tại giá hòa vốn và < 0 ở giá liền dưới (cả hai cách tính phí)", () => {
    for (const feeBase of BASES) {
      for (const cost of [0, 1, 99_999, 100_000, 250_001]) {
        const f = tiktok({
          feeBase,
          extraProgramRate: 2.5,
          affiliateRate: 1.7,
        });
        const p = breakEvenPrice(cost, 0, f)!;
        expect(evaluate(p, 0, cost, f).netProfit).toBeGreaterThanOrEqual(0);
        if (p > 0)
          expect(evaluate(p - 1, 0, cost, f).netProfit).toBeLessThan(0);
      }
    }
  });

  it("có voucher shop chịu: hòa vốn dịch đúng (cả hai cách tính phí)", () => {
    for (const feeBase of BASES) {
      for (const voucher of [1, 5_000, 20_000, 77_777]) {
        const f = tiktok({ feeBase });
        const p = breakEvenPrice(COST, voucher, f)!;
        expect(evaluate(p, voucher, COST, f).netProfit).toBeGreaterThanOrEqual(
          0,
        );
        expect(evaluate(p - 1, voucher, COST, f).netProfit).toBeLessThan(0);
      }
    }
  });

  it("số tay: voucher 20k, phí trên giá sau voucher", () => {
    // Công thức liên tục: 105.000 / 0,86 + 20.000 = 142.093,02.
    // Nhưng từng dòng phí làm tròn về đồng nên tại 142.093: doanh thu 122.093,
    // phí 10.988 + 6.105 + 3.000 = 20.093, lãi = 122.093 - 20.093 - 102.000 = 0 -> đạt hòa vốn.
    const p = breakEvenPrice(COST, 20_000, tiktok())!;
    expect(p).toBe(142_093);
    expect(evaluate(p, 20_000, COST, tiktok()).netProfit).toBe(0);
    expect(evaluate(p - 1, 20_000, COST, tiktok()).netProfit).toBeLessThan(0);
  });

  it("số tay: voucher 20k, phí trên giá trước voucher", () => {
    // Công thức liên tục: (105.000 + 20.000) / 0,86 = 145.348,84; sau làm tròn từng dòng phí:
    // tại 145.348: phí 13.081 + 7.267 + 3.000 = 23.348, lãi = 125.348 - 23.348 - 102.000 = 0.
    const f = tiktok({ feeBase: "BEFORE_VOUCHER" });
    const p = breakEvenPrice(COST, 20_000, f)!;
    expect(p).toBe(145_348);
    expect(evaluate(p, 20_000, COST, f).netProfit).toBe(0);
  });

  it("tổng phí % >= 100% thì không có giá hòa vốn (null)", () => {
    expect(
      breakEvenPrice(
        COST,
        0,
        tiktok({ commissionRate: 100, transactionRate: 0 }),
      ),
    ).toBeNull();
    expect(
      breakEvenPrice(
        COST,
        0,
        tiktok({ commissionRate: 60, transactionRate: 50 }),
      ),
    ).toBeNull();
  });

  it("không giá vốn, không phí, có voucher: hòa vốn = đúng số voucher", () => {
    const f = tiktok({
      commissionRate: 0,
      transactionRate: 0,
      fixedFeePerOrder: 0,
      packagingCost: 0,
    });
    expect(breakEvenPrice(0, 20_000, f)).toBe(20_000);
    expect(breakEvenPrice(0, 0, f)).toBe(0);
  });
});

describe("suggestedListingPrice - giá niêm yết gợi ý", () => {
  it("đạt biên mục tiêu ở giá gợi ý và không đạt ở giá liền dưới (voucher 0 / 20k / 77k, mục tiêu 5-40%)", () => {
    for (const feeBase of BASES) {
      for (const voucher of [0, 20_000, 77_777]) {
        for (const target of [5, 10, 15, 22.5, 40]) {
          const f = tiktok({
            feeBase,
            affiliateRate: 1.5,
            returnBufferRate: 0.8,
          });
          const p = suggestedListingPrice(COST, voucher, f, target)!;
          const at = evaluate(p, voucher, COST, f);
          const below = evaluate(p - 1, voucher, COST, f);
          expect(at.netProfit * 100).toBeGreaterThanOrEqual(
            target * at.revenue,
          );
          expect(
            below.revenue > 0 &&
              below.netProfit * 100 >= target * below.revenue,
          ).toBe(false);
        }
      }
    }
  });

  it("số tay: voucher 20k, mục tiêu 15%, phí trên giá sau voucher", () => {
    // 105.000 / (1 - 0,14 - 0,15) + 20.000 = 167.887,3 -> 167.888
    expect(suggestedListingPrice(COST, 20_000, tiktok(), 15)).toBe(167_888);
  });

  it("giá gợi ý luôn >= giá hòa vốn", () => {
    for (const voucher of [0, 20_000]) {
      const f = tiktok();
      expect(
        suggestedListingPrice(COST, voucher, f, 15)!,
      ).toBeGreaterThanOrEqual(breakEvenPrice(COST, voucher, f)!);
    }
  });

  it("tổng phí % + biên mục tiêu >= 100% thì null", () => {
    expect(suggestedListingPrice(COST, 0, tiktok(), 86)).toBeNull();
    expect(suggestedListingPrice(COST, 0, tiktok(), 90)).toBeNull();
  });
});

describe("analyze - ghép 3 kịch bản", () => {
  it("giá hòa vốn và gợi ý của kịch bản VOUCHER cao hơn kịch bản không voucher", () => {
    const r = analyze(
      {
        costPrice: COST,
        listPrice: 200_000,
        flashSalePrice: 130_000,
        voucherAmount: 20_000,
      },
      tiktok(),
    );
    const [orig, flash, voucher] = r.scenarios;
    expect(orig.breakEvenPrice).toBe(flash.breakEvenPrice);
    expect(voucher.breakEvenPrice!).toBeGreaterThan(orig.breakEvenPrice!);
    expect(voucher.suggestedListingPrice!).toBeGreaterThan(
      orig.suggestedListingPrice!,
    );
    expect(r.overallStatus).toBe("THIN");
  });

  it("flashSalePrice null -> dùng giá gốc", () => {
    const r = analyze(
      { costPrice: COST, listPrice: 200_000, flashSalePrice: null },
      tiktok(),
    );
    expect(r.scenarios[1].price).toBe(200_000);
  });

  it("totalPercentRate cộng đủ 5 dòng phí %", () => {
    expect(
      totalPercentRate(
        tiktok({ extraProgramRate: 1, affiliateRate: 2, returnBufferRate: 3 }),
      ),
    ).toBe(20);
  });
});

describe("nhóm chi phí - không gộp nhầm Affiliate và dự phòng hoàn/hủy vào phí sàn", () => {
  const full = () =>
    tiktok({ extraProgramRate: 2, affiliateRate: 4, returnBufferRate: 1 });

  it("platformFees chỉ gồm hoa hồng + giao dịch + chương trình + cố định", () => {
    const e = evaluate(200_000, 0, COST, full());
    expect(e.platformFees).toBe(18_000 + 10_000 + 4_000 + 3_000); // 35.000
    expect(e.affiliateFees).toBe(8_000);
    expect(e.returnBufferFees).toBe(2_000);
  });

  it("ba nhóm cộng lại bằng totalFees và bằng tổng các dòng", () => {
    for (const feeBase of BASES) {
      for (const voucher of [0, 20_000]) {
        const e = evaluate(200_000, voucher, COST, { ...full(), feeBase });
        expect(e.platformFees + e.affiliateFees + e.returnBufferFees).toBe(
          e.totalFees,
        );
        expect(e.feeLines.reduce((s, l) => s + l.amount, 0)).toBe(e.totalFees);
        expect(e.netProfit).toBe(
          e.revenue -
            e.platformFees -
            e.affiliateFees -
            e.returnBufferFees -
            e.costPrice -
            e.packagingCost,
        );
      }
    }
  });

  it("gán nhóm đúng cho từng dòng phí", () => {
    const e = evaluate(200_000, 0, COST, full());
    const group = Object.fromEntries(e.feeLines.map((l) => [l.key, l.group]));
    expect(group).toEqual({
      COMMISSION: "PLATFORM",
      TRANSACTION: "PLATFORM",
      EXTRA_PROGRAM: "PLATFORM",
      FIXED: "PLATFORM",
      AFFILIATE: "AFFILIATE",
      RETURN_BUFFER: "RETURN_BUFFER",
    });
  });

  it("tắt affiliate và dự phòng thì hai nhóm đó bằng 0, phí sàn không đổi", () => {
    const e = evaluate(200_000, 0, COST, tiktok());
    expect(e.affiliateFees).toBe(0);
    expect(e.returnBufferFees).toBe(0);
    expect(e.platformFees).toBe(e.totalFees);
  });
});

describe("biên lợi nhuận = lãi ròng / DOANH THU THỰC NHẬN (không phải % trên vốn hay trên giá niêm yết)", () => {
  it("giá gợi ý: lãi / doanh thu thực nhận >= mục tiêu, nhưng lãi / giá niêm yết thì thấp hơn khi có voucher", () => {
    const f = tiktok();
    const p = suggestedListingPrice(COST, 20_000, f, 15)!;
    const e = evaluate(p, 20_000, COST, f);
    expect(e.netProfit / e.revenue).toBeGreaterThanOrEqual(0.15);
    expect(e.netProfit / e.revenue).toBeLessThan(0.1505);
    expect(e.netProfit / p).toBeLessThan(0.15); // mẫu số khác -> chứng minh đang dùng doanh thu thực nhận
  });

  it("không phải markup trên vốn: tại giá gợi ý 15%, lãi / giá vốn lớn hơn 15% rõ rệt", () => {
    const f = tiktok();
    const p = suggestedListingPrice(COST, 0, f, 15)!;
    const e = evaluate(p, 0, COST, f);
    expect(e.netProfit / COST).toBeGreaterThan(0.18);
    expect(e.netProfit / e.revenue).toBeGreaterThanOrEqual(0.15);
  });

  it("marginPercent hiển thị = lãi / doanh thu thực nhận", () => {
    const e = evaluate(200_000, 20_000, COST, tiktok());
    expect(e.marginPercent).toBe(
      Math.round((e.netProfit / e.revenue) * 10000) / 100,
    );
  });

  it("biên đúng ranh giới thập phân (12,3%) không bị lệch do số thực", () => {
    const f = tiktok({
      commissionRate: 0,
      transactionRate: 0,
      fixedFeePerOrder: 0,
      packagingCost: 0,
    });
    // giá 1.000, vốn 877 -> lãi 123 = đúng 12,3% doanh thu
    expect(suggestedListingPrice(877, 0, f, 12.3)).toBe(1000);
    expect(evaluate(999, 0, 877, f).netProfit * 10000).toBeLessThan(1230 * 999);
  });

  it("biên mục tiêu 0 thì giá gợi ý = giá hòa vốn", () => {
    for (const voucher of [0, 20_000]) {
      expect(suggestedListingPrice(COST, voucher, tiktok(), 0)).toBe(
        breakEvenPrice(COST, voucher, tiktok()),
      );
    }
  });

  it("analyze khai báo cơ sở tính biên là doanh thu thực nhận", () => {
    const r = analyze({ costPrice: COST, listPrice: 200_000 }, tiktok());
    expect(r.marginBasis).toBe("NET_REVENUE");
  });
});

describe("analyze - cờ isAuto cho cột Flash sale / Voucher", () => {
  it("flash sale để trống -> isAuto, có nhập -> không", () => {
    const blank = analyze(
      { costPrice: COST, listPrice: 200_000, flashSalePrice: null },
      tiktok(),
    );
    const set = analyze(
      { costPrice: COST, listPrice: 200_000, flashSalePrice: 150_000 },
      tiktok(),
    );
    expect(blank.scenarios[1].isAuto).toBe(true);
    expect(set.scenarios[1].isAuto).toBe(false);
  });

  it("voucher = 0 -> isAuto, voucher > 0 -> không", () => {
    const zero = analyze(
      { costPrice: COST, listPrice: 200_000, voucherAmount: 0 },
      tiktok(),
    );
    const some = analyze(
      { costPrice: COST, listPrice: 200_000, voucherAmount: 20_000 },
      tiktok(),
    );
    expect(zero.scenarios[2].isAuto).toBe(true);
    expect(some.scenarios[2].isAuto).toBe(false);
  });

  it("cột Giá gốc không bao giờ isAuto; kịch bản auto cho kết quả giống giá gốc", () => {
    const r = analyze({ costPrice: COST, listPrice: 200_000 }, tiktok());
    const [orig, flash, voucher] = r.scenarios;
    expect(orig.isAuto).toBe(false);
    expect(flash.netProfit).toBe(orig.netProfit);
    expect(voucher.netProfit).toBe(orig.netProfit);
  });
});

describe("số lượng sản phẩm / combo", () => {
  const unit = {
    costPrice: 100_000,
    listPrice: 200_000,
    flashSalePrice: 130_000,
    voucherAmount: 20_000,
  };

  it("mặc định quantity = 1, không đổi kết quả cũ", () => {
    const a = analyze(unit, tiktok());
    const b = analyze({ ...unit, quantity: 1 }, tiktok());
    expect(a.quantity).toBe(1);
    expect(b.scenarios).toEqual(a.scenarios);
  });

  it("combo x3: giá vốn, giá gốc, flash sale tự nhân 3; voucher và phí cố định/đóng gói tính theo đơn", () => {
    const r = analyze({ ...unit, quantity: 3 }, tiktok());
    const [orig, flash, voucher] = r.scenarios;
    expect(r.quantity).toBe(3);
    expect(orig.price).toBe(600_000);
    expect(orig.costPrice).toBe(300_000);
    expect(flash.price).toBe(390_000);
    expect(voucher.voucher).toBe(20_000); // không nhân
    expect(orig.packagingCost).toBe(2_000); // không nhân
    // 600.000 - phí (14% = 84.000 + 3.000) - vốn 300.000 - đóng gói 2.000
    expect(orig.totalFees).toBe(87_000);
    expect(orig.netProfit).toBe(211_000);
  });

  it("flash sale để trống thì combo dùng giá gốc x số lượng", () => {
    const r = analyze(
      { costPrice: COST, listPrice: 200_000, quantity: 2 },
      tiktok(),
    );
    expect(r.scenarios[1].price).toBe(400_000);
    expect(r.scenarios[1].isAuto).toBe(true);
  });

  it("giá hòa vốn / gợi ý là giá của CẢ combo và đạt đúng biên", () => {
    const r = analyze({ ...unit, quantity: 3 }, tiktok());
    const f = tiktok();
    for (const s of r.scenarios) {
      const e = evaluate(s.suggestedListingPrice!, s.voucher, 300_000, f);
      expect(e.netProfit * 100).toBeGreaterThanOrEqual(15 * e.revenue);
      expect(
        evaluate(s.breakEvenPrice!, s.voucher, 300_000, f).netProfit,
      ).toBeGreaterThanOrEqual(0);
    }
  });

  it("quantity không hợp lệ (0, âm, số lẻ) được đưa về số nguyên >= 1", () => {
    expect(analyze({ ...unit, quantity: 0 }, tiktok()).quantity).toBe(1);
    expect(analyze({ ...unit, quantity: -5 }, tiktok()).quantity).toBe(1);
    expect(analyze({ ...unit, quantity: 2.9 }, tiktok()).quantity).toBe(2);
  });
});
