import crypto from "crypto";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";

// Lưu DB dạng băm: lộ DB cũng không dùng lại được refresh token
export const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const signAccessToken = (userId: number) =>
  jwt.sign({}, env.jwt.accessSecret, {
    algorithm: "HS256",
    subject: String(userId),
    expiresIn: env.jwt.accessTtlSeconds,
  });

export const signRefreshToken = (userId: number) =>
  jwt.sign({}, env.jwt.refreshSecret, {
    algorithm: "HS256",
    subject: String(userId),
    jwtid: crypto.randomUUID(),
    expiresIn: env.jwt.refreshTtlSeconds,
  });

function verify(
  token: string,
  secret: string,
): { userId: number; exp: number } | null {
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    }) as JwtPayload;
    const userId = Number(payload.sub);
    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      typeof payload.exp !== "number"
    )
      return null;
    return { userId, exp: payload.exp };
  } catch {
    return null;
  }
}

// Hai loại token dùng hai secret khác nhau nên không dùng nhầm refresh token làm access token
export const verifyAccessToken = (token: string) =>
  verify(token, env.jwt.accessSecret);
export const verifyRefreshToken = (token: string) =>
  verify(token, env.jwt.refreshSecret);
