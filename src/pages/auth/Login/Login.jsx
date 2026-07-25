import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import "./Login.css";
import { EMAIL_REGEX } from "@/constants/validation";
import { DASHBOARD_MAP } from "@/constants/auth";

const getRedirectDestination = (pathname, role) => {
  const defaultDashboard = DASHBOARD_MAP[role] || ROUTES.HOME;

  if (!pathname) {
    return defaultDashboard;
  }

  const requestedRole = pathname.split("/")[1];

  return requestedRole === role ? pathname : defaultDashboard;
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
    } else if (!EMAIL_REGEX.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // handle submit 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!validate()) return;

    try {
      const userData = await login(email, password);
      const pathname = location.state?.from?.pathname ?? "";
      const destination = getRedirectDestination(pathname, userData.role);

      navigate(destination, { replace: true });
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : "Failed to log in. Please check your credentials."
      );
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
        <p className="login-page__info-title">
          Demo accounts (password:
          <code className="login-page__info-code" >
            password123
          </code>
          ):
        </p>
        <ul className="login-page__info-list">
          <li>Employee:
            <code className="login-page__info-code">
              employee@deskflow.com
            </code>
          </li>
          <li>Agent:
            <code className="login-page__info-code" >
              agent@deskflow.com
            </code>
          </li>
          <li>Admin:
            <code className="login-page__info-code">
              admin@deskflow.com
            </code>
          </li>
        </ul>
      </div>
    </div>
  );
}
