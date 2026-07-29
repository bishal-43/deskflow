import apiClient from "./apiClient";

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
