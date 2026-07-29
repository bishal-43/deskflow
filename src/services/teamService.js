import apiClient from "./apiClient";

const TEAMS_ENDPOINT = "/teams";

/**
 * getTeams
 *
 * Fetches all support teams from the backend.
 *
 * @returns {Promise<object[]>} List of teams.
 */
export function getTeams() {
  return apiClient.get(TEAMS_ENDPOINT);
}

// Keep fetchTeams as alias to prevent breaking any other components imports
export const fetchTeams = getTeams;

/**
 * getTeamById
 *
 * Fetches a single support team by its ID.
 *
 * @param {string} teamId - UUID
 * @returns {Promise<object>} The team object.
 */
export function getTeamById(teamId) {
  return apiClient.get(`${TEAMS_ENDPOINT}/${teamId}`);
}

/**
 * createTeam
 *
 * Creates a new support team.
 *
 * @param {object} teamData - `{ name, description, status }`
 * @returns {Promise<object>} The created team.
 */
export function createTeam(teamData) {
  return apiClient.post(TEAMS_ENDPOINT, teamData);
}

/**
 * updateTeam
 *
 * Updates an existing support team.
 *
 * @param {string} teamId - UUID
 * @param {object} teamData - `{ name, description, status }`
 * @returns {Promise<object>} The updated team.
 */
export function updateTeam(teamId, teamData) {
  return apiClient.put(`${TEAMS_ENDPOINT}/${teamId}`, teamData);
}

/**
 * deleteTeam
 *
 * Deletes a support team.
 *
 * @param {string} teamId - UUID
 * @returns {Promise<void>}
 */
export function deleteTeam(teamId) {
  return apiClient.delete(`${TEAMS_ENDPOINT}/${teamId}`);
}

/**
 * getTeamMembers
 *
 * Fetches members of a specific support team.
 *
 * @param {string} teamId - Team UUID
 * @returns {Promise<object[]>} List of team members.
 */
export function getTeamMembers(teamId) {
  return apiClient.get(`${TEAMS_ENDPOINT}/${teamId}/members`);
}
