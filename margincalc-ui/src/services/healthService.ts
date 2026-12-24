import { request } from "./api";

export interface HealthResponse {
  db: "connected" | "disconnected";
}

export const getHealth = () => request<HealthResponse>("/health", {}, false);
