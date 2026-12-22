import { Response } from "express";
import { Prisma } from "@prisma/client";

export function sendError(res: Response, error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (error.code === "P2002") {
      res
        .status(409)
        .json({ message: "Duplicate value (skuCode already exists)" });
      return;
    }
    if (error.code === "P2003") {
      res.status(400).json({ message: "Invalid platformId" });
      return;
    }
  }
  console.error(error);
  res.status(500).json({ message: "Internal server error" });
}
