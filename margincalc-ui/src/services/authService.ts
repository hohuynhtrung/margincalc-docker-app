import { request } from "./api";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

const json = (data: unknown) => ({
  method: "POST",
  body: JSON.stringify(data),
});

export const authService = {
  register: (data: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", json(data), false),
  login: (data: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", json(data), false),
  me: () => request<AuthUser>("/auth/me"),
  logout: (refreshToken: string | null) =>
    request<void>("/auth/logout", json({ refreshToken }), false),
};
