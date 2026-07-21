import { createContext } from "react";

/**
 * AuthContext
 *
 * Holds the current authenticated user and session details.
 * Consume it via the `useAuth` hook.
 */
export const AuthContext = createContext(null);
