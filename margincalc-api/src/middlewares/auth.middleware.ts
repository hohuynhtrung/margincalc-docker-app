import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/token";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  const payload =
    scheme === "Bearer" && token ? verifyAccessToken(token) : null;

  if (!payload) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  res.locals.userId = payload.userId;
  next();
}

export const getUserId = (res: Response) => res.locals.userId as number;
