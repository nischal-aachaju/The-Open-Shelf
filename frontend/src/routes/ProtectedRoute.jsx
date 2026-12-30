import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const VALID_ROLES = ["reader", "library_admin", "system_admin"];

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return <p className="p-10 text-center text-slate-600">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  const hasValidAllowedRoles =
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    allowedRoles.every((role) => VALID_ROLES.includes(role));
  const hasPermittedUserRole =
    VALID_ROLES.includes(user.role) &&
    Array.isArray(allowedRoles) &&
    allowedRoles.includes(user.role);

  if (!hasValidAllowedRoles || !hasPermittedUserRole) {
    return <Navigate to="/403" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
