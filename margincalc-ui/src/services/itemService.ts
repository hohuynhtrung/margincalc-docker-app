import { request } from "./api";
import type { Item, ItemPayload } from "../types";

export const itemService = {
  getAll: () => request<Item[]>("/items"),
  create: (data: ItemPayload) =>
    request<Item>("/items", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ItemPayload>) =>
    request<Item>(`/items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  remove: (id: number) => request<void>(`/items/${id}`, { method: "DELETE" }),
};
