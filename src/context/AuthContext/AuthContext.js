import { createContext } from "react";

/**
 * AuthContext
 *
 * Context to store current authentication status (isAuthenticated, user, role, token, isLoading)
 * and the methods for login/logout actions.
 */
export const AuthContext = createContext(null);
