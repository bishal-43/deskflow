import apiClient from "./apiClient";

/**
 * getTeamCategory
 * 
 * Fetches the category details mapped to a team.
 * 
 * @param {string} teamId - Team UUID
 * @returns {Promise<object>} The CategoryResponse/TeamResponse details.
 */
export function getTeamCategory(teamId) {
  return apiClient.get(`/teams/${teamId}/category`);
}

/**
 * assignCategoryToTeam
 * 
 * Maps a ticket category to a support team (ADMIN only).
 * 
 * @param {string} teamId - Team UUID
 * @param {string} categoryId - Category UUID
 * @returns {Promise<object>} The updated TeamResponse.
 */
export function assignCategoryToTeam(teamId, categoryId) {
  return apiClient.put(`/teams/${teamId}/category`, { categoryId });
}
