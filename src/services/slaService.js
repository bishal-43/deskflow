import apiClient from "./apiClient";

const SLA_RULES_ENDPOINT = "/admin/sla-rules";

/**
 * fetchSlaRules
 *
 * Fetches all SLA rules from the backend.
 * GET /api/v1/admin/sla-rules
 *
 * @returns {Promise<object[]>} List of SLA rules.
 */
export function fetchSlaRules() {
  return apiClient.get(SLA_RULES_ENDPOINT);
}

/**
 * updateSlaRules
 *
 * Updates all SLA rules on the backend.
 * PUT /api/v1/admin/sla-rules
 *
 * @param {object[]} rules - Array of all SLA rules.
 * @returns {Promise<object>} The update response.
 */
export function updateSlaRules(rules) {
  return apiClient.put(SLA_RULES_ENDPOINT, rules);
}
