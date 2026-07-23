import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

import "./Login.css";

const DASHBOARD_MAP = {
  employee: ROUTES.EMPLOYEE_DASHBOARD,
  agent: ROUTES.AGENT_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
};

export default function Login() {
  const { login, isAuthenticated, role, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated && role) {
      navigate(DASHBOARD_MAP[role] || ROUTES.HOME, { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const validate = () => {
    const nextErrors = {};

    if (!email) {
      nextErrors.email = "Email is required.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        nextErrors.email = "Please enter a valid email address.";
      }
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!validate()) return;

    try {
      const userData = await login(email, password);
      // Determine redirection path based on role authorization
      const from = location.state?.from?.pathname || "";
      const userRole = userData.role;
      const defaultDashboard = DASHBOARD_MAP[userRole] || ROUTES.HOME;

      let destination = defaultDashboard;
      if (from) {
        // Only allow deep linking to matching role routes, otherwise default dashboard
        if (from.startsWith("/employee") && userRole === "employee") {
          destination = from;
        } else if (from.startsWith("/agent") && userRole === "agent") {
          destination = from;
        } else if (from.startsWith("/admin") && userRole === "admin") {
          destination = from;
        }
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setLoginError(err.message || "Failed to log in. Please check your credentials.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__header">
        <h1 className="login-page__title">DeskFlow</h1>
        <p className="login-page__subtitle">Sign in to your helpdesk account</p>
      </div>

      {loginError && (
        <div className="login-page__error-banner" role="alert">
          {loginError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="login-page__form">
        <Input
          id="login-email"
          label="Email Address"
          type="email"
          placeholder="e.g. employee@deskflow.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          disabled={authLoading}
          required
        />

        <Input
          id="login-password"
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          disabled={authLoading}
          required
        />

        <div className="login-page__actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={authLoading}
          >
            {authLoading ? "Signing in..." : "Sign In"}
          </Button>
        </div>
      </form>

      <div className="login-page__info">
        <p>Demo accounts (password: <code>password123</code>):</p>
        <ul>
          <li>Employee: <code>employee@deskflow.com</code></li>
          <li>Agent: <code>agent@deskflow.com</code></li>
          <li>Admin: <code>admin@deskflow.com</code></li>
        </ul>
      </div>
    </div>
  );
}
