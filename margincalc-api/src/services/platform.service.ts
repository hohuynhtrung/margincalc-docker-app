import prisma from "../config/prisma";

export const platformService = {
  findAll: (userId: number) =>
    prisma.platform.findMany({ where: { userId }, orderBy: { id: "asc" } }),
  findById: (id: number, userId: number) =>
    prisma.platform.findFirst({ where: { id, userId } }),
  // where {id, userId}: không phải của mình thì Prisma báo P2025 -> 404
  update: (id: number, userId: number, data: Record<string, number | string>) =>
    prisma.platform.update({ where: { id, userId }, data }),
};
