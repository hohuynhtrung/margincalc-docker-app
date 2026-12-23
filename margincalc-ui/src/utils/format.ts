const numberFormat = new Intl.NumberFormat("vi-VN");

export const formatVnd = (n: number | null | undefined) =>
  n == null ? "—" : `${numberFormat.format(n)} ₫`;

export const formatPercent = (n: number) =>
  `${n.toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%`;

// Chuỗi trong ô nhập -> số nguyên không âm
export const toInt = (s: string) => Math.max(0, Math.round(Number(s) || 0));

export const formatDeduction = (n: number) =>
  n === 0 ? "—" : `-${formatVnd(n)}`;
