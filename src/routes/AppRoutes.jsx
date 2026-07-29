import { Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import MainLayout from "@/layouts/MainLayout";
import PublicLayout from "@/layouts/PublicLayout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Login from "@/pages/auth/Login";
import EmployeeDashboard from "@/pages/employee/Dashboard";
import AdminDashboard from "@/pages/admin/Dashboard";
import TicketQueue from "@/pages/tickets/TicketQueue";
import TicketDetail from "@/pages/tickets/TicketDetail";
import TicketSubmission from "@/pages/tickets/TicketSubmission";
import NotFound from "@/pages/common/NotFound";
import { DASHBOARD_MAP } from "@/constants/auth";

/**
 * HomeRedirect
 *
 * Handles initial landing at the root path ("/").
 * Redirects authenticated users to their corresponding dashboard
 * and unauthenticated users to `/login`.
 */
function HomeRedirect() {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <Navigate to={DASHBOARD_MAP[role] || ROUTES.LOGIN} replace />;
}

/**
 * TicketsRoute
 *
 * Handles tickets path access.
 * Redirects agents and admins to their dashboard (which renders TicketQueue)
 * to keep sidebar link highlighting working cleanly.
 */
function TicketsRoute() {
  const { role } = useAuth();

  if (role === "agent") {
    return <Navigate to={ROUTES.AGENT_DASHBOARD} replace />;
  }
  if (role === "admin") {
    return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  }

  return <TicketQueue />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path={ROUTES.HOME}
        element={<HomeRedirect />}
      />

      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicLayout>
            <Login />
          </PublicLayout>
        }
      />

      {/* Application / Protected Routes */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path={ROUTES.EMPLOYEE_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={["employee"]}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.AGENT_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={["agent"]}>
              <TicketQueue />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.TICKETS}
          element={<TicketsRoute />}
        />

        <Route
          path={ROUTES.TICKET_NEW}
          element={<TicketSubmission />}
        />

        <Route
          path={ROUTES.TICKET_DETAIL}
          element={<TicketDetail />}
        />
      </Route>

      {/* 404 Route */}
      <Route
        path="*"
        element={
          <PublicLayout>
            <NotFound />
          </PublicLayout>
        }
      />
    </Routes>
  );
}