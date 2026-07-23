import PropTypes from "prop-types";
import { Outlet } from "react-router-dom";
import { useConfig } from "@/context/ConfigContext";
import Unauthorized from "@/pages/common/Unauthorized";

/**
 * RoleGuard
 *
 * Checks if the current user has the required role to access the nested route.
 * If unauthorized, renders the 403 page.
 */
export default function RoleGuard({ requiredRole = "ADMIN", children }) {
  const { role } = useConfig();

  if (role !== requiredRole) {
    return <Unauthorized />;
  }

  return children ? children : <Outlet />;
}

RoleGuard.propTypes = {
  requiredRole: PropTypes.string,
  children: PropTypes.node,
};
