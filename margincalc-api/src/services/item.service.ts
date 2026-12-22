import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";
import { analyze } from "./calculator.service";
import { ItemInput } from "../utils/item-input";

const include = { platform: true } as const;
type ItemWithPlatform = Prisma.ItemGetPayload<{ include: typeof include }>;

const withAnalysis = (item: ItemWithPlatform) => ({
  ...item,
  analysis: item.platform ? analyze(item, item.platform) : null,
});

export const itemService = {
  findAll: async () => {
    const items = await prisma.item.findMany({
      include,
      orderBy: { createdAt: "desc" },
    });
    return items.map(withAnalysis);
  },
  create: async (data: ItemInput & { name: string }) =>
    withAnalysis(await prisma.item.create({ data, include })),
  update: async (id: number, data: ItemInput) =>
    withAnalysis(await prisma.item.update({ where: { id }, data, include })),
  remove: (id: number) => prisma.item.delete({ where: { id } }),
};
