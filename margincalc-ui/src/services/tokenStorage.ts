const ACCESS_KEY = "margincalc.accessToken";
const REFRESH_KEY = "margincalc.refreshToken";

// Bọc try/catch: localStorage có thể bị chặn (chế độ riêng tư, tắt dữ liệu trang)
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // bỏ qua
  }
};
const remove = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // bỏ qua
  }
};

export const tokenStorage = {
  getAccess: () => read(ACCESS_KEY),
  getRefresh: () => read(REFRESH_KEY),
  set(accessToken: string, refreshToken: string) {
    write(ACCESS_KEY, accessToken);
    write(REFRESH_KEY, refreshToken);
  },
  clear() {
    remove(ACCESS_KEY);
    remove(REFRESH_KEY);
  },
};
