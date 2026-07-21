import { Navigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";

import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";

/**
 * ProtectedRoute
 *
 * Route guard component that restricts access to authenticated users
 * and optionally validates authorization by checking roles.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login page, preserving the page they tried to visit
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If authenticated but role not allowed, redirect to home page
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
};
