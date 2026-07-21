import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

import "./Login.css";

const ROLE_ROUTES = {
    EMPLOYEE: ROUTES.EMPLOYEE_DASHBOARD,
    AGENT: ROUTES.AGENT_DASHBOARD,
    ADMIN: ROUTES.ADMIN_DASHBOARD,
};

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, isAuthenticated, role } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    // If already authenticated, redirect to appropriate dashboard
    useEffect(() => {
        if (isAuthenticated && role && ROLE_ROUTES[role]) {
            navigate(ROLE_ROUTES[role], { replace: true });
        }
    }, [isAuthenticated, role, navigate]);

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
            <Card title="DeskFlow Login" padding="lg" shadow="lg">
                <form
                    className="login-form"
                    onSubmit={handleLogin}
                >
                    <Input
                        id="email"
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />

                    <Input
                        id="password"
                        label="Password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />

                    <Button
                        type="submit"
                        fullWidth
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </Button>
                </form>
            </Card>
        </div>
    );
}