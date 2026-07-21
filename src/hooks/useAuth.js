import { useContext } from "react";

import { AuthContext } from "@/context/AuthContext";

/**
 * useAuth
 *
 * Hook to access authentication context. Must be used inside an `AuthProvider`.
 *
 * @returns {{
 *   user: { name: string, email: string } | null,
 *   token: string | null,
 *   role: "EMPLOYEE" | "AGENT" | "ADMIN" | null,
 *   isAuthenticated: boolean,
 *   login: (credentials: { email: string, password?: string }) => Promise<any>,
 *   logout: () => void
 * }}
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
