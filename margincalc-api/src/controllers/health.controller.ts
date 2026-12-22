import { Request, Response } from "express";
import prisma from "../config/prisma";

export const getHealth = async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ db: "connected" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ db: "disconnected" });
  }
};
