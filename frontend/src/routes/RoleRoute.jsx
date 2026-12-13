import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function RoleRoute({ role, children }) {
  const { user } = useAuth();

  if (user?.role !== role) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/student/dashboard"} replace />;
  }

  return children || <Outlet />;
}
