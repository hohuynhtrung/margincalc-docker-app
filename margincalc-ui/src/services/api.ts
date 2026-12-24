import { API_URL } from "../config/env";
import { tokenStorage } from "./tokenStorage";

type RefreshOutcome = "ok" | "rejected" | "network";

let onAuthFailure: () => void = () => {};
export const setAuthFailureHandler = (fn: () => void) => {
  onAuthFailure = fn;
};

async function refreshTokens(): Promise<RefreshOutcome> {
  const used = tokenStorage.getRefresh();
  if (!used) return "rejected";

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: used }),
    });
    if (res.ok) {
      const data = await res.json();
      tokenStorage.set(data.accessToken, data.refreshToken);
      return "ok";
    }
  } catch {
    return "network"; // mất mạng: KHÔNG đăng xuất người dùng
  }
  // Tab khác có thể vừa xoay vòng token: kho đã có token mới thì coi như thành công
  return tokenStorage.getRefresh() !== used ? "ok" : "rejected";
}

// Nhiều request cùng gặp 401 thì chỉ gọi refresh MỘT lần (refresh token chỉ dùng được 1 lần)
let refreshing: Promise<RefreshOutcome> | null = null;
function refreshOnce(): Promise<RefreshOutcome> {
  if (!refreshing) {
    refreshing = refreshTokens().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

function send(path: string, options: RequestInit, auth: boolean) {
  const token = auth ? tokenStorage.getAccess() : null;
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}

/** auth = false cho các API công khai (đăng nhập, đăng ký, health) */
export async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = true,
): Promise<T> {
  let res = await send(path, options, auth);

  if (res.status === 401 && auth) {
    const outcome = await refreshOnce();
    if (outcome === "ok") {
      res = await send(path, options, auth);
    } else if (outcome === "rejected") {
      tokenStorage.clear();
      onAuthFailure();
    } else {
      throw new Error("Không kết nối được máy chủ");
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      // body không phải JSON
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
