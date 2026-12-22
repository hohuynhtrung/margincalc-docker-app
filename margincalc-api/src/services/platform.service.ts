import prisma from "../config/prisma";

export const platformService = {
  findAll: () => prisma.platform.findMany({ orderBy: { id: "asc" } }),
  findById: (id: number) => prisma.platform.findUnique({ where: { id } }),
  update: (id: number, data: Record<string, number | string>) =>
    prisma.platform.update({ where: { id }, data }),
};
