import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

/**
 * useAuth
 *
 * Custom hook to consume AuthContext.
 * Must be used within an `AuthProvider`.
 *
 * @returns {{
 *   user: { id: string, name: string, email: string } | null,
 *   role: "employee" | "agent" | "admin" | null,
 *   token: string | null,
 *   tokenType: string | null,
 *   isAuthenticated: boolean,
 *   isLoading: boolean,
 *   login: (email, password) => Promise<any>,
 *   logout: () => Promise<void>
 * }}
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
