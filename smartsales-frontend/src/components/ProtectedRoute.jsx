import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, requireAdmin = false }) {
    const { user, isAuthenticated } = useAuth();
    const location = useLocation();

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (requireAdmin && !user.roles?.includes("ROLE_ADMIN")) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;