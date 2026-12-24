import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  authService,
  type AuthResponse,
  type AuthUser,
} from "../services/authService";
import { setAuthFailureHandler } from "../services/api";
import { tokenStorage } from "../services/tokenStorage";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Refresh token bị từ chối -> đăng xuất khỏi giao diện
    setAuthFailureHandler(() => setUser(null));

    if (!tokenStorage.getAccess() && !tokenStorage.getRefresh()) {
      setLoading(false);
      return;
    }

    let active = true;
    authService
      .me()
      .then((u) => active && setUser(u))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const accept = useCallback((res: AuthResponse) => {
    tokenStorage.set(res.accessToken, res.refreshToken);
    setUser(res.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) =>
      accept(await authService.login({ email, password })),
    [accept],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) =>
      accept(await authService.register({ name, email, password })),
    [accept],
  );

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefresh();
    tokenStorage.clear();
    setUser(null);
    try {
      await authService.logout(refreshToken); // thu hồi refresh token trên server
    } catch {
      // mất mạng cũng không sao, token đã xóa ở máy
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải nằm trong AuthProvider");
  return ctx;
}
