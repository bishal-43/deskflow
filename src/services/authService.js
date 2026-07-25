import { EMAIL_REGEX } from "@/constants/validation";
import { delay } from "@/utils/delay";

const MOCK_USERS = {
  "employee@deskflow.com": {
    id: 1,
    name: "Jane Employee",
    email: "employee@deskflow.com",
    role: "employee",
    token: "mock-jwt-token-employee",
  },
  "agent@deskflow.com": {
    id: 2,
    name: "John Agent",
    email: "agent@deskflow.com",
    role: "agent",
    token: "mock-jwt-token-agent",
  },
  "admin@deskflow.com": {
    id: 3,
    name: "Alex Admin",
    email: "admin@deskflow.com",
    role: "admin",
    token: "mock-jwt-token-admin",
  },
};

function validateCredentials(email, password) {
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  if (!password || password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
}

function getMatchedUser(email) {
  const normalizedEmail = email.trim().toLowerCase();

  if (MOCK_USERS[normalizedEmail]) {
    return MOCK_USERS[normalizedEmail];
  }

  if (normalizedEmail.includes("admin")) {
    return {
      id: 300,
      name: "Alex Admin",
      email: normalizedEmail,
      role: "admin",
      token: "mock-jwt-token-admin-custom",
    };
  }

  if (normalizedEmail.includes("agent")) {
    return {
      id: 200,
      name: "John Agent",
      email: normalizedEmail,
      role: "agent",
      token: "mock-jwt-token-agent-custom",
    };
  }

  if (normalizedEmail.includes("employee")) {
    return {
      id: 100,
      name: "Jane Employee",
      email: normalizedEmail,
      role: "employee",
      token: "mock-jwt-token-employee-custom",
    };
  }

  return null;
}

/**
 * Validates credentials and logs in the user.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{id:number,name:string,email:string,role:string,token:string}>}
 */
export async function login(email, password) {
  await delay(600);

  validateCredentials(email, password);

  const user = getMatchedUser(email);

  if (!user || password !== "password123") {
    throw new Error(
      "Invalid email or password. Use password123 as the password."
    );
  }

  return user;
}

/**
 * Logs out the user.
 *
 * @returns {Promise<void>}
 */
export async function logout() {
  await delay(200);
}