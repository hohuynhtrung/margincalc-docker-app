import { request } from "./api";
import type { Platform } from "../types";

export type PlatformUpdate = Partial<Omit<Platform, "id" | "code">>;

export const platformService = {
  getAll: () => request<Platform[]>("/platforms"),
  update: (id: number, data: PlatformUpdate) =>
    request<Platform>(`/platforms/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
