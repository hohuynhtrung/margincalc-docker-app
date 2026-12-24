import { Response } from "express";
import { Prisma } from "@prisma/client";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function sendError(res: Response, error: unknown) {
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      res.status(404).json({ message: "Not found" });
      return;
    }
    if (error.code === "P2002") {
      res
        .status(409)
        .json({ message: "Dữ liệu bị trùng (email hoặc mã SKU đã tồn tại)" });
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
