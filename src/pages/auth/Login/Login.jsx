import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
    FiMail,
    FiLock,
    FiEye,
    FiEyeOff,
    FiShield,
    FiArrowRight,
    FiZap,
    FiUserCheck,
    FiHeadphones,
    FiUser,
    FiLayers,
    FiChevronDown,
    FiChevronUp
} from "react-icons/fi";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

import "./Login.css";

const ROLE_ROUTES = {
    EMPLOYEE: ROUTES.EMPLOYEE_DASHBOARD,
    AGENT: ROUTES.AGENT_DASHBOARD,
    ADMIN: ROUTES.ADMIN_DASHBOARD,
};

const DEMO_CREDENTIALS = {
    ADMIN: { email: "admin@test.com", password: "123456" },
    AGENT: { email: "agent@test.com", password: "123456" },
    EMPLOYEE: { email: "employee@test.com", password: "123456" },
};

// Check if running in development environment
const IS_DEV = import.meta.env.DEV || import.meta.env.MODE === "development";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, isAuthenticated, role } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [activeDemoRole, setActiveDemoRole] = useState(null);
    const [showDevTools, setShowDevTools] = useState(false);
    const [loading, setLoading] = useState(false);

    // If already authenticated, redirect to appropriate dashboard
    useEffect(() => {
        if (isAuthenticated && role && ROLE_ROUTES[role]) {
            navigate(ROLE_ROUTES[role], { replace: true });
        }
    }, [isAuthenticated, role, navigate]);

    const handleSelectDemoRole = (roleKey) => {
        const creds = DEMO_CREDENTIALS[roleKey];
        if (creds) {
            setEmail(creds.email);
            setPassword(creds.password);
            setActiveDemoRole(roleKey);
            toast.success(`Loaded ${roleKey.toLowerCase()} demo credentials`, {
                icon: "⚡",
                duration: 2000,
            });
        }
    };

    const handleForgotPassword = (e) => {
        e.preventDefault();
        toast.info("Please contact your IT administrator to reset your credentials.", {
            icon: "🔑",
            duration: 3500,
        });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await login({
                email,
                password,
            });

            toast.success("Logged in successfully!");

            let from = location.state?.from?.pathname;
            if (!from || from === ROUTES.HOME || from === ROUTES.LOGIN) {
                from = ROLE_ROUTES[response.role] ?? ROUTES.HOME;
            }
            navigate(from, { replace: true });

        } catch (error) {
            toast.error(error.message || "Invalid credentials");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            {/* Ambient Glowing Background */}
            <div className="glow-shape glow-1" aria-hidden="true"></div>
            <div className="glow-shape glow-2" aria-hidden="true"></div>

            {/* Centered Minimal Login Card */}
            <div className="login-card">
                {/* Brand Header */}
                <div className="card-header">
                    <div className="brand-logo-container">
                        <div className="logo-icon-box">
                            <FiLayers className="logo-icon" />
                        </div>
                        <span className="brand-name">DeskFlow</span>
                    </div>
                    <h1 className="login-title">Welcome Back</h1>
                    <p className="login-subtitle">Sign in to access your workspace</p>
                </div>


                {/* Form */}
                <form className="login-form" onSubmit={handleLogin} noValidate>
                    <div className="form-group">
                        <label htmlFor="email" className="field-label">Email Address</label>
                        <div className="input-wrapper">
                            <FiMail className="input-icon" />
                            <input
                                id="email"
                                type="email"
                                className="form-input"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setActiveDemoRole(null);
                                }}
                                required
                                disabled={loading}
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <div className="label-row">
                            <label htmlFor="password" className="field-label">Password</label>
                            <a
                                href="#forgot"
                                onClick={handleForgotPassword}
                                className="forgot-link"
                            >
                                Forgot password?
                            </a>
                        </div>
                        <div className="input-wrapper">
                            <FiLock className="input-icon" />
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                className="form-input form-input-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setActiveDemoRole(null);
                                }}
                                required
                                disabled={loading}
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                className="eye-toggle-btn"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                tabIndex={-1}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                    </div>

                    <div className="form-options">
                        <label className="remember-checkbox">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                            />
                            <span className="checkbox-custom"></span>
                            <span className="remember-text">Remember me for 30 days</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="submit-loading">
                                <span className="spinner"></span> Signing in...
                            </span>
                        ) : (
                            <span className="submit-content">
                                Sign In <FiArrowRight className="submit-arrow" />
                            </span>
                        )}
                    </button>
                </form>

                {/* Footer Security Note */}
                <div className="card-footer">
                    <FiShield className="footer-shield" />
                    <span>Protected by 256-bit SSL encryption</span>
                </div>
            </div>
        </div>
    );
}