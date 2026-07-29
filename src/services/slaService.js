import apiClient from "./apiClient";

const SLA_POLICIES_ENDPOINT = "/sla-policies";

/**
 * fetchSlaRules
 *
 * Fetches all SLA rules from the backend.
 * GET /api/v1/sla-policies
 *
 * @returns {Promise<object[]>} List of SLA rules.
 */
export function fetchSlaRules() {
  return apiClient.get(SLA_POLICIES_ENDPOINT);
}

/**
 * updateSlaRule
 *
 * Updates a single SLA policy on the backend by priority.
 * PUT /api/v1/sla-policies/{priority}
 *
 * @param {string} priority - LOW, MEDIUM, HIGH, URGENT
 * @param {object} data - { responseTimeHours, resolutionTimeHours }
 * @returns {Promise<object>} The updated SLA Policy object.
 */
export function updateSlaRule(priority, data) {
  return apiClient.put(`${SLA_POLICIES_ENDPOINT}/${priority}`, data);
}
