import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
export default function GuestRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) {
        return <p className="p-10 text-center text-slate-600">Loading...</p>;
    }
    if (user) {
        const destination = location.state?.from?.pathname || "/dashboard";
        return <Navigate to={destination} replace />;
    }
    return <Outlet />;
}