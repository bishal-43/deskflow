import apiClient from "./apiClient";

/**
 * userService
 *
 * Calls the `/api/v1/users` endpoints.
 */

/**
 * getAgents
 * 
 * Fetches all users with the role AGENT.
 * 
 * @returns {Promise<object[]>} List of agent users.
 */
export function getAgents() {
  return apiClient.get("/users", { role: "AGENT" });
}

/**
 * assignUserToTeam
 * 
 * Assigns an agent user to a support team.
 * 
 * @param {string} userId - The user UUID
 * @param {string} teamId - The team UUID
 * @returns {Promise<object>} The updated UserResponse.
 */
export function assignUserToTeam(userId, teamId) {
  return apiClient.put(`/users/${userId}/team`, { teamId });
}

/**
 * registerAgent
 * 
 * Registers a new agent user in the system (ADMIN only).
 * 
 * @param {object} agentData - `{ employeeCode, firstName, lastName, email, password, teamId }`
 * @returns {Promise<object>} The registration AuthResponse.
 */
export function registerAgent(agentData) {
  const payload = {
    ...agentData,
    role: "AGENT",
  };
  return apiClient.post("/auth/register", payload);
}

/**
 * Fetch all agents in the authenticated agent's own team.
 *
 * Calls `GET /api/v1/users/my-team` (AGENT role only).
 * The backend resolves the team from the JWT — no parameters needed.
 *
 * @returns {Promise<Array<{ id: string, fullName: string, email: string, teamId: string, teamName: string }>>}
 */
export function fetchMyTeamMembers() {
  return apiClient.get("/users/my-team");
}
