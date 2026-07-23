import { Routes, Route, Navigate } from "react-router-dom";

import { ROUTES } from "@/constants/routes";

import MainLayout from "@/layouts/MainLayout";
import PublicLayout from "@/layouts/PublicLayout";
import Login from "@/pages/auth/Login";
import NewTicket from "@/pages/employee/NewTicket/NewTicket";
import EmployeeDashboard from "@/pages/employee/Dashboard";
import AgentTeamQueue from "@/pages/agent/Queue/AgentTeamQueue";
import AgentMyTickets from "@/pages/agent/MyTickets/AgentMyTickets";
import AgentLeaderboard from "@/pages/agent/Leaderboard/AgentLeaderboard";
import AgentAnalytics from "@/pages/agent/Analytics/AgentAnalytics";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminConfig from "@/pages/admin/AdminConfig";
import AdminTeams from "@/pages/admin/Teams/AdminTeams";
import AdminOps from "@/pages/admin/Operations/AdminOperations";
import AdminPerformance from "@/pages/admin/Performance/AdminPerformance";
import AdminExecutive from "@/pages/admin/Executive/AdminExecutive";
import AdminTickets from "@/pages/admin/Tickets/AdminTickets";
import TicketDetailPage from "@/pages/admin/Tickets/TicketDetailPage";
import NotFound from "@/pages/common/NotFound";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Public Route */}

      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicLayout>
            <Login />
          </PublicLayout>
        }
      />

      <Route
        path={ROUTES.HOME}
        element={<Navigate to={ROUTES.LOGIN} replace />}
      />

      {/* Protected Routes */}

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
            <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.EMPLOYEE_NEW_TICKET}
          element={
            <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
              <NewTicket />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.AGENT_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={["AGENT"]}>
              <AgentTeamQueue />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.AGENT_MY_TICKETS}
          element={
            <ProtectedRoute allowedRoles={["AGENT"]}>
              <AgentMyTickets />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.AGENT_LEADERBOARD}
          element={
            <ProtectedRoute allowedRoles={["AGENT"]}>
              <AgentLeaderboard />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.AGENT_ANALYTICS}
          element={
            <ProtectedRoute allowedRoles={["AGENT"]}>
              <AgentAnalytics />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_DASHBOARD}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_CONFIG}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminConfig />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_TEAMS}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminTeams />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_OPS}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminOps />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_PERFORMANCE}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminPerformance />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_EXECUTIVE}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminExecutive />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_TICKETS}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminTickets />
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.ADMIN_TICKET_DETAIL}
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <TicketDetailPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 */}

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