import { request } from "./api";
import type { Analysis, CalculatePayload } from "../types";

export const calculatorService = {
  calculate: (data: CalculatePayload) =>
    request<Analysis>("/calculate", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
