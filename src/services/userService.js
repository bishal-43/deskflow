import apiClient from "@/services/apiClient";

/**
 * userService
 *
 * Calls the `/api/v1/users` endpoints.
 */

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
