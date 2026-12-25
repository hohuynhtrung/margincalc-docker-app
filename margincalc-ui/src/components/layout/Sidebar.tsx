import { NavLink } from "react-router-dom";
import { Boxes, Calculator, LogOut, SlidersHorizontal } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/skus", label: "Danh sách SKU", icon: Boxes },
  { to: "/calculator", label: "Tính giá", icon: Calculator },
  { to: "/fees", label: "Cấu hình phí", icon: SlidersHorizontal },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    // h-full + overflow-y-auto: cố định theo chiều cao màn hình, chỉ tự cuộn nếu menu dài hơn màn hình
    <aside className="flex h-full w-60 shrink-0 flex-col overflow-y-auto bg-brand-500 text-white">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-500 text-lg font-bold shadow-sm">
          M
        </div>
        <div>
          <p className="text-lg font-bold leading-tight">MarginCalc</p>
          <p className="text-xs text-white/90">Kiểm soát biên lợi nhuận</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-white text-brand-700 shadow-sm"
                  : "text-white hover:bg-white/15"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* mt-auto đẩy khối này xuống đáy sidebar */}
      {user && (
        <div className="mt-auto border-t border-white/20 p-3">
          <div className="mb-2 min-w-0 px-3">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-white/80">{user.email}</p>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
          >
            <LogOut className="h-5 w-5" />
            Đăng xuất
          </button>
        </div>
      )}
    </aside>
  );
}
