export interface ItemInput {
  name?: string;
  skuCode?: string | null;
  costPrice?: number;
  listPrice?: number;
  flashSalePrice?: number | null;
  voucherAmount?: number;
  platformId?: number | null;
  quantity?: number;
}

const isMoney = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0;

export function parseItemInput(
  body: any,
  requireName: boolean,
): { data: ItemInput } | { error: string } {
  const data: ItemInput = {};

  if (requireName || body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      return { error: "name is required" };
    }
    data.name = body.name.trim();
  }

  for (const key of ["costPrice", "listPrice", "voucherAmount"] as const) {
    if (body[key] !== undefined) {
      if (!isMoney(body[key]))
        return { error: `${key} must be a non-negative integer` };
      data[key] = body[key];
    }
  }

  if (body.flashSalePrice !== undefined) {
    if (body.flashSalePrice !== null && !isMoney(body.flashSalePrice)) {
      return { error: "flashSalePrice must be a non-negative integer or null" };
    }
    data.flashSalePrice = body.flashSalePrice;
  }

  if (body.skuCode !== undefined) {
    data.skuCode = body.skuCode ? String(body.skuCode).trim() : null;
  }

  if (body.platformId !== undefined) {
    if (
      body.platformId !== null &&
      !(Number.isInteger(body.platformId) && body.platformId > 0)
    ) {
      return { error: "platformId must be a positive integer or null" };
    }
    data.platformId = body.platformId;
  }

  if (body.quantity !== undefined) {
    if (
      !Number.isInteger(body.quantity) ||
      body.quantity < 1 ||
      body.quantity > 9999
    ) {
      return { error: "quantity must be an integer from 1 to 9999" };
    }
    data.quantity = body.quantity;
  }

  return { data };
}
