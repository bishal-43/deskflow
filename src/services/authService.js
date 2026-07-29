import { EMAIL_REGEX } from "@/constants/validation";
import apiClient from "./apiClient";

function validateCredentials(email, password) {
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  if (!password || password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
}

/**
 * Validates credentials and logs in the user via the backend API.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{id:string,name:string,email:string,role:string,token:string,tokenType:string}>}
 */
export async function login(email, password) {
  validateCredentials(email, password);

  try {
    const response = await apiClient.post("/auth/login", { email, password });

    // Normalize role to lowercase for application compatibility (e.g. EMPLOYEE -> employee)
    const normalizedRole = response.role?.toLowerCase();

    return {
      token: response.token,
      tokenType: response.tokenType,
      id: response.userId,
      email: response.email,
      name: response.fullName,
      role: normalizedRole,
    };
  } catch (error) {
    let errorMessage = "Invalid email or password.";
    if (error && error.message && !error.message.startsWith("Request failed with status")) {
      errorMessage = error.message;
    }
    throw new Error(errorMessage, { cause: error });
  }
}

/**
 * Logs out the user.
 *
 * @returns {Promise<void>}
 */
export async function logout() {
  // Client-side session clear is handled by AuthProvider.jsx
}