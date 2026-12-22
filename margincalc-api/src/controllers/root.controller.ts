import { Request, Response } from "express";

export const getRoot = (_req: Request, res: Response) => {
  res.status(200).json({ message: "Backend is running" });
};
