import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function FullScreenMessage({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-slate-600">
      {text}
    </div>
  );
}

/** Chưa đăng nhập thì chuyển về /login, đăng nhập xong quay lại trang đang xem */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenMessage text="Đang tải..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Đã đăng nhập thì không vào /login, /register nữa */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) return <FullScreenMessage text="Đang tải..." />;
  if (user) return <Navigate to="/skus" replace />;
  return <Outlet />;
}
