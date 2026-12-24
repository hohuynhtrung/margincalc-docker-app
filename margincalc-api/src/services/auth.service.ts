import bcrypt from "bcryptjs";
import prisma from "../config/prisma";
import { DEFAULT_PLATFORMS } from "../config/default-platforms";
import { HttpError } from "../utils/http-error";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/token";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (u: { id: number; email: string; name: string }) => ({
  id: u.id,
  email: u.email,
  name: u.name,
});

async function issueTokens(userId: number) {
  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);
  const payload = verifyRefreshToken(refreshToken)!;
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId,
      expiresAt: new Date(payload.exp * 1000),
    },
  });
  return { accessToken, refreshToken };
}

export const authService = {
  async register(input: { email: unknown; password: unknown; name: unknown }) {
    const email =
      typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const password = typeof input.password === "string" ? input.password : "";

    if (!EMAIL_RE.test(email) || email.length > 254)
      throw new HttpError(400, "Email không hợp lệ");
    if (!name || name.length > 60)
      throw new HttpError(400, "Vui lòng nhập tên (tối đa 60 ký tự)");
    if (password.length < 8 || password.length > 72) {
      throw new HttpError(400, "Mật khẩu phải từ 8 đến 72 ký tự");
    }

    if (await prisma.user.findUnique({ where: { email } })) {
      throw new HttpError(409, "Email đã được đăng ký");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Mỗi tài khoản có bộ cấu hình phí sàn riêng
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        platforms: { create: DEFAULT_PLATFORMS },
      },
    });

    return { user: publicUser(user), ...(await issueTokens(user.id)) };
  },

  async login(input: { email: unknown; password: unknown }) {
    const email =
      typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";

    const user = email
      ? await prisma.user.findUnique({ where: { email } })
      : null;
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    // Cùng một thông báo cho "sai email" và "sai mật khẩu"
    if (!user || !ok)
      throw new HttpError(401, "Email hoặc mật khẩu không đúng");

    return { user: publicUser(user), ...(await issueTokens(user.id)) };
  },

  /** Xoay vòng: mỗi refresh token chỉ dùng được 1 lần, dùng xong cấp cặp token mới */
  async refresh(refreshToken: unknown) {
    const invalid = new HttpError(
      401,
      "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
    );
    if (typeof refreshToken !== "string") throw invalid;

    const payload = verifyRefreshToken(refreshToken);
    if (!payload) throw invalid;

    const row = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
    });
    if (
      !row ||
      row.userId !== payload.userId ||
      row.revokedAt ||
      row.expiresAt < new Date()
    ) {
      throw invalid;
    }

    // Thu hồi có điều kiện: nếu hai request cùng lúc, chỉ một request thành công
    const revoked = await prisma.refreshToken.updateMany({
      where: { id: row.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (revoked.count === 0) throw invalid;

    return issueTokens(row.userId);
  },

  async logout(refreshToken: unknown) {
    if (typeof refreshToken !== "string") return;
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  async me(userId: number) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new HttpError(401, "Unauthorized");
    return publicUser(user);
  },
};
