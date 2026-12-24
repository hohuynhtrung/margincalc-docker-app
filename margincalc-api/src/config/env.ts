import dotenv from "dotenv";

dotenv.config();

const positive = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const DEV_ACCESS_SECRET = "dev-access-secret-change-me";
const DEV_REFRESH_SECRET = "dev-refresh-secret-change-me";

export const env = {
  port: Number(process.env.PORT) || 3000,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || DEV_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET || DEV_REFRESH_SECRET,
    accessTtlSeconds: positive(process.env.ACCESS_TOKEN_TTL_SECONDS, 15 * 60), // 15 phút
    refreshTtlSeconds: positive(
      process.env.REFRESH_TOKEN_TTL_SECONDS,
      7 * 24 * 60 * 60,
    ), // 7 ngày
  },
};

if (
  env.jwt.accessSecret === DEV_ACCESS_SECRET ||
  env.jwt.refreshSecret === DEV_REFRESH_SECRET
) {
  console.warn(
    "[auth] Đang dùng JWT secret mặc định để phát triển. Hãy đặt JWT_ACCESS_SECRET và JWT_REFRESH_SECRET riêng khi triển khai thật.",
  );
}
