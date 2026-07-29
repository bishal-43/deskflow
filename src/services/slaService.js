import apiClient from "./apiClient";

const SLA_ENDPOINT = "/sla-policies";

const DEFAULT_SLA_POLICIES = [
  {
    id: "sla-urgent",
    priority: "URGENT",
    responseTimeHours: 1,
    resolutionTimeHours: 4,
    escalationTimeHours: 2,
    autoEscalation: true,
  },
  {
    id: "sla-high",
    priority: "HIGH",
    responseTimeHours: 4,
    resolutionTimeHours: 24,
    escalationTimeHours: 12,
    autoEscalation: true,
  },
  {
    id: "sla-medium",
    priority: "MEDIUM",
    responseTimeHours: 8,
    resolutionTimeHours: 72,
    escalationTimeHours: 36,
    autoEscalation: false,
  },
  {
    id: "sla-low",
    priority: "LOW",
    responseTimeHours: 24,
    resolutionTimeHours: 120,
    escalationTimeHours: 60,
    autoEscalation: false,
  },
];

/**
 * fetchSlaPolicies
 *
 * Fetches SLA policies from the backend. Falls back to mock data if backend routes do not exist.
 *
 * @returns {Promise<object[]>} List of SLA policies.
 */
export async function fetchSlaPolicies() {
  try {
    const data = await apiClient.get(SLA_ENDPOINT);
    return data || DEFAULT_SLA_POLICIES;
  } catch {
    // Return mock data for testing since backend routes do not yet exist
    return [...DEFAULT_SLA_POLICIES];
  }
}

/**
 * updateSlaPolicy
 *
 * Updates an SLA policy on the backend. Simulates success locally if backend is missing.
 *
 * @param {string} id - SLA Policy ID
 * @param {object} policyData - `{ responseTimeHours, resolutionTimeHours, escalationTimeHours, autoEscalation }`
 * @returns {Promise<object>} The updated policy.
 */
export async function updateSlaPolicy(id, policyData) {
  try {
    return await apiClient.put(`${SLA_ENDPOINT}/${id}`, policyData);
  } catch {
    // Simulate backend response
    return { id, ...policyData };
  }
}
