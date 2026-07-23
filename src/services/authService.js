/**
 * authService
 *
 * Client-side mock authentication service that validates user credentials,
 * manages session/token storage, and resolves corresponding roles.
 * Returns Promises with simulated latency for a realistic loading state.
 */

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

/**
 * Validates credentials and logs in the user.
 * Supports pattern matching for flexible testing.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{id: number, name: string, email: string, role: string, token: string}>}
 */
export function login(email, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        return reject(new Error("Please enter a valid email address."));
      }

      if (!password || password.length < 6) {
        return reject(new Error("Password must be at least 6 characters."));
      }

      const normalizedEmail = email.toLowerCase().trim();
      let matchedUser = MOCK_USERS[normalizedEmail];

      // Support generic pattern-matching for easier manual/automation tests
      if (!matchedUser) {
        if (normalizedEmail.includes("admin")) {
          matchedUser = {
            id: 300,
            name: "Alex Admin",
            email: normalizedEmail,
            role: "admin",
            token: "mock-jwt-token-admin-custom",
          };
        } else if (normalizedEmail.includes("agent")) {
          matchedUser = {
            id: 200,
            name: "John Agent",
            email: normalizedEmail,
            role: "agent",
            token: "mock-jwt-token-agent-custom",
          };
        } else if (normalizedEmail.includes("employee")) {
          matchedUser = {
            id: 100,
            name: "Jane Employee",
            email: normalizedEmail,
            role: "employee",
            token: "mock-jwt-token-employee-custom",
          };
        }
      }

      if (matchedUser && password === "password123") {
        resolve(matchedUser);
      } else {
        reject(new Error("Invalid email or password. Use password123 as the password."));
      }
    }, 600);
  });
}

/**
 * Logs out the user by removing local session markers.
 * @returns {Promise<void>}
 */
export function logout() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 200);
  });
}
