/**
 * Test data generators for isolation between parallel test runs.
 * Always use these for any data that gets written to the backend
 * so tests don't collide on the same record names.
 */

/** Returns a short random alphanumeric suffix, e.g. "k7x2q1" */
function uid() {
  return Math.random().toString(36).substring(2, 8);
}

/**
 * Generates a unique ticket payload for employee submission tests.
 * @returns {{ title: string, description: string, category: string, priority: string }}
 */
export function generateRandomTicketData() {
  const id = uid();
  return {
    title: `E2E Test Ticket - ${id}`,
    description: `Automated E2E test description. Run ID: ${id}.`,
    category: "TECHNICAL",
    priority: "MEDIUM",
  };
}

/**
 * Generates a unique team name for admin team creation tests.
 * @returns {{ name: string, description: string, status: string }}
 */
export function generateRandomTeamData() {
  const id = uid();
  return {
    name: `Support Team - ${id}`,
    description: `E2E testing team created during run ${id}.`,
    status: "ACTIVE",
  };
}

/**
 * Generates a unique agent registration payload.
 * @param {string} [teamId] - Optional team UUID to assign the agent to.
 * @returns {object}
 */
export function generateRandomAgentData(teamId = "") {
  const id = uid();
  return {
    employeeCode: `EMP-${id}`,
    firstName: "Test",
    lastName: `Agent-${id}`,
    email: `agent.${id}@deskflow-e2e.com`,
    password: "TestAgent@123",
    teamId,
  };
}
