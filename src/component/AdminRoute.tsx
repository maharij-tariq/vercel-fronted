import { Navigate, Outlet } from "react-router";

export function AdminRoute() {
  const userId = localStorage.getItem("userId");
  const role = localStorage.getItem("userRole");
  console.log("Admin UserId:", userId);
  console.log("Admin Role:", role);
  if (!userId) {
    return <Navigate to="/login" replace />;
  }
  if (role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
