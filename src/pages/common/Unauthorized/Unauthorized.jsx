import { useNavigate } from "react-router-dom";
import { LuShieldAlert } from "react-icons/lu";

import { ROUTES } from "@/constants/routes";
import Button from "@/components/ui/Button";
import { useConfig } from "@/context/ConfigContext";

import "./Unauthorized.css";

export default function Unauthorized() {
  const navigate = useNavigate();
  const { role } = useConfig();

  const getDashboardRoute = () => {
    if (role === "EMPLOYEE") return ROUTES.EMPLOYEE_DASHBOARD;
    if (role === "AGENT") return ROUTES.AGENT_DASHBOARD;
    return ROUTES.HOME;
  };

  return (
    <div className="unauthorized">
      <div className="unauthorized__card">
        <div className="unauthorized__icon-wrapper">
          <LuShieldAlert className="unauthorized__icon" aria-hidden="true" />
        </div>
        <h1 className="unauthorized__code">403</h1>
        <h2 className="unauthorized__title">Access Forbidden</h2>
        <p className="unauthorized__message">
          You do not have the required permissions to access this page. This area is restricted to system administrators only.
        </p>
        <p className="unauthorized__current">
          Current role: <strong>{role || "None"}</strong>
        </p>
        <div className="unauthorized__actions">
          <Button variant="primary" onClick={() => navigate(getDashboardRoute())}>
            Go to My Dashboard
          </Button>
          <Button variant="outline" onClick={() => navigate(ROUTES.HOME)}>
            Switch Role / Go Home
          </Button>
        </div>
      </div>
    </div>
  );
}
