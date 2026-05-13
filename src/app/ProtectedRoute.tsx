import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Role } from "../types";
import { LoadingState } from "../components/common/LoadingState";
import { useAuth } from "../features/auth/AuthContext";

export function ProtectedRoute({ role }: { role: Role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState label="Checking session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/client"} replace />;
  }

  return <Outlet />;
}
