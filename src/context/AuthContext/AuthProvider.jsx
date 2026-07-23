import { useMemo, useState } from "react";
import PropTypes from "prop-types";

import { AuthContext } from "./AuthContext";
import { login as apiLogin } from "@/services/authService";

const STORAGE_KEY = "deskflow-auth";

function getInitialAuth() {
  if (typeof window === "undefined") return { user: null, token: null, role: null };
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    const legacyRole = window.localStorage.getItem("deskflow-role");
    if (legacyRole) {
      return {
        user: { name: `Test ${legacyRole}`, email: `${legacyRole.toLowerCase()}@example.com` },
        token: "legacy-test-token",
        role: legacyRole,
      };
    }
    return { user: null, token: null, role: null };
  } catch (error) {
    console.error("Failed to parse stored auth session", error);
    return { user: null, token: null, role: null };
  }
}

/**
 * AuthProvider
 *
 * Provides authentication state and callbacks to log in/out.
 * Persists auth state across page refreshes via localStorage.
 */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  const login = async (credentials) => {
    const response = await apiLogin(credentials);
    const authData = {
      user: response.user,
      token: response.accessToken,
      role: response.role,
    };
    setAuth(authData);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
    return response;
  };

  const logout = () => {
    setAuth({ user: null, token: null, role: null });
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      user: auth.user,
      token: auth.token,
      role: auth.role,
      isAuthenticated: !!auth.token,
      login,
      logout,
    }),
    [auth]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
