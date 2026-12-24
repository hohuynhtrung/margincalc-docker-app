import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";
import { analyze } from "./calculator.service";
import { ItemInput } from "../utils/item-input";
import { HttpError } from "../utils/http-error";

const include = { platform: true } as const;
type ItemWithPlatform = Prisma.ItemGetPayload<{ include: typeof include }>;

const withAnalysis = (item: ItemWithPlatform) => ({
  ...item,
  analysis: item.platform ? analyze(item, item.platform) : null,
});

// Chỉ cho gắn SKU với sàn thuộc CHÍNH tài khoản này
async function assertPlatformOwned(userId: number, platformId?: number | null) {
  if (platformId == null) return;
  const platform = await prisma.platform.findFirst({
    where: { id: platformId, userId },
    select: { id: true },
  });
  if (!platform) throw new HttpError(400, "Invalid platformId");
}

export const itemService = {
  findAll: async (userId: number) => {
    const items = await prisma.item.findMany({
      where: { userId },
      include,
      orderBy: { createdAt: "desc" },
    });
    return items.map(withAnalysis);
  },

  create: async (userId: number, data: ItemInput & { name: string }) => {
    await assertPlatformOwned(userId, data.platformId);
    return withAnalysis(
      await prisma.item.create({ data: { ...data, userId }, include }),
    );
  },

  update: async (userId: number, id: number, data: ItemInput) => {
    await assertPlatformOwned(userId, data.platformId);
    // where {id, userId}: SKU của người khác -> P2025 -> 404
    return withAnalysis(
      await prisma.item.update({ where: { id, userId }, data, include }),
    );
  },

  remove: (userId: number, id: number) =>
    prisma.item.delete({ where: { id, userId } }),
};
