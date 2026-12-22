import { useEffect, useState } from "react";
import { getHealth } from "../services/healthService";

export type BackendState = "checking" | "connected" | "disconnected";

export function useBackendHealth(intervalMs = 15000): BackendState {
  const [state, setState] = useState<BackendState>("checking");

  useEffect(() => {
    let active = true;

    const check = async () => {
      try {
        const data = await getHealth();
        if (active)
          setState(data.db === "connected" ? "connected" : "disconnected");
      } catch {
        if (active) setState("disconnected");
      }
    };

    check();
    const id = setInterval(check, intervalMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return state;
}
