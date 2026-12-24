import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-brand-100 bg-white px-6">
      <h1 className="min-w-0 truncate text-base font-semibold text-brand-800 md:text-lg">
        Bảng tính giá vốn &amp; kiểm soát biên lợi nhuận
      </h1>

      <div className="flex shrink-0 items-center gap-4">
        {user && (
          <div className="flex items-center gap-3 border-l border-brand-100 pl-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight text-brand-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-accent-600 hover:bg-accent-50"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
