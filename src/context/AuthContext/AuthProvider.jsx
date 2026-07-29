import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { AuthContext } from "./AuthContext";
import * as authService from "@/services/authService";
import { STORAGE_KEYS } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import authEvents from "@/services/authEvents";

function getStoredSession() {
  if (typeof window === "undefined") {
    return { token: null, tokenType: null, role: null, userId: null, email: null, fullName: null };
  }
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const tokenType = localStorage.getItem(STORAGE_KEYS.TOKEN_TYPE);
  const role = localStorage.getItem(STORAGE_KEYS.ROLE);
  const userId = localStorage.getItem(STORAGE_KEYS.USER_ID);
  const email = localStorage.getItem(STORAGE_KEYS.EMAIL);
  const fullName = localStorage.getItem(STORAGE_KEYS.FULL_NAME);

  return {
    token,
    tokenType,
    role,
    userId,
    email,
    fullName,
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getStoredSession);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Sync state changes with localStorage
  useEffect(() => {
    if (session.token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, session.token);
      localStorage.setItem(STORAGE_KEYS.TOKEN_TYPE, session.tokenType || "Bearer");
      localStorage.setItem(STORAGE_KEYS.ROLE, session.role || "");
      localStorage.setItem(STORAGE_KEYS.USER_ID, session.userId || "");
      localStorage.setItem(STORAGE_KEYS.EMAIL, session.email || "");
      localStorage.setItem(STORAGE_KEYS.FULL_NAME, session.fullName || "");
      localStorage.removeItem("deskflow_auth_user");
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.TOKEN_TYPE);
      localStorage.removeItem(STORAGE_KEYS.ROLE);
      localStorage.removeItem(STORAGE_KEYS.USER_ID);
      localStorage.removeItem(STORAGE_KEYS.EMAIL);
      localStorage.removeItem(STORAGE_KEYS.FULL_NAME);
      localStorage.removeItem("deskflow_auth_user");
    }
  }, [session]);

  const handleLogin = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      const userData = await authService.login(email, password);

      setSession({
        token: userData.token,
        tokenType: userData.tokenType,
        role: userData.role,
        userId: userData.id,
        email: userData.email,
        fullName: userData.name,
      });

      return userData;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setSession({
        token: null,
        tokenType: null,
        role: null,
        userId: null,
        email: null,
        fullName: null,
      });
      setIsLoading(false);
    }
  }, []);

  // Listen for session-expired signals from apiClient (fired on 401 with a
  // stored token). Clears React auth state and redirects via the router so
  // SPA history is preserved and the hardcoded "/login" string stays in one place.
  useEffect(() => {
    return authEvents.on("sessionExpired", () => {
      setSession({
        token: null,
        tokenType: null,
        role: null,
        userId: null,
        email: null,
        fullName: null,
      });
      navigate(ROUTES.LOGIN, { replace: true });
    });
  }, [navigate]);

  const contextValue = useMemo(
    () => ({
      user: session.token
        ? {
            id: session.userId,
            name: session.fullName,
            email: session.email,
          }
        : null,
      role: session.role,
      token: session.token,
      tokenType: session.tokenType,
      isAuthenticated: !!session.token,
      isLoading,
      login: handleLogin,
      logout: handleLogout,
    }),
    [session, isLoading, handleLogin, handleLogout]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
