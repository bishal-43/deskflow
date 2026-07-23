import PropTypes from "prop-types";
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";
import Loader from "@/components/ui/Loader";
import { ROUTES } from "@/constants/routes";

/**
 * ProtectedRoute
 *
 * Enforces authentication and role-based access control.
 * Shows a loading state during session restoration, redirects
 * unauthenticated users to Login, and redirects unauthorized
 * users to their default dashboard.
 */
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader fullPage label="Verifying session..." />;
  }

  if (!isAuthenticated) {
    // Save location to redirect back after successful login
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  // If roles are specified, check authorization
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect to their respective dashboards
    const dashboardMap = {
      employee: ROUTES.EMPLOYEE_DASHBOARD,
      agent: ROUTES.AGENT_DASHBOARD,
      admin: ROUTES.ADMIN_DASHBOARD,
    };

    const targetRedirect = dashboardMap[role] || ROUTES.LOGIN;
    return <Navigate to={targetRedirect} replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
};
