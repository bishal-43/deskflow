import { useState, useMemo, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import { AuthContext } from "./AuthContext";
import * as authService from "@/services/authService";

const STORAGE_KEYS = {
  TOKEN: "deskflow_auth_token",
  ROLE: "deskflow_auth_role",
  USER: "deskflow_auth_user",
};

function getStoredSession() {
  if (typeof window === "undefined") {
    return { token: null, role: null, user: null };
  }
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const role = localStorage.getItem(STORAGE_KEYS.ROLE);
  const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
  if (!storedUser) {
    return {
      token,
      role,
      user: null,
    };
  }

  try {
    return {
      token,
      role,
      user: JSON.parse(storedUser),
    };
  } catch {
    return {
      token,
      role,
      user: null,
    };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getStoredSession);
  const [isLoading, setIsLoading] = useState(false);

  // Sync state changes with localStorage
  useEffect(() => {
    if (session.token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, session.token);
      localStorage.setItem(STORAGE_KEYS.ROLE, session.role || "");
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.ROLE);
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [session]);

  const handleLogin = useCallback(async (email, password) => {
    setIsLoading(true);
    try {
      const userData = await authService.login(email, password);

      setSession({
        token: userData.token,
        role: userData.role,
        user: {
          id: userData.id,
          name: userData.name,
          email: userData.email,
        },
      });

      return userData;
    } catch (error) {
      // Optional: log the error
      console.error("Login failed:", error);

      // Re-throw so the Login component can display an error message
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
      setSession({ token: null, role: null, user: null });
      setIsLoading(false);
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      user: session.user,
      role: session.role,
      token: session.token,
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
