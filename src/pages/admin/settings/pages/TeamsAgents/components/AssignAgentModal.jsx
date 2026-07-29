import PropTypes from "prop-types";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function AssignAgentModal({
  agents,
  teams,
  selectedAgent,
  selectedTeam,
  isLoading,
  error,
  isSaving,
  onAgentChange,
  onTeamChange,
  onSubmit,
}) {
  return (
    <Card title="Assign Agent to Team">
      <form onSubmit={onSubmit} className="teams-agents__form">
        <div>
          <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
            Select Agent
          </label>
          <select
            value={selectedAgent}
            onChange={(e) => onAgentChange(e.target.value)}
            disabled={isLoading || !!error}
            className="teams-agents__select-input"
          >
            <option value="">-- Choose Agent --</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.firstName} {agent.lastName} ({agent.email})
              </option>
            ))}
          </select>
          {error && (
            <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)", marginTop: "2px" }}>
              ({error})
            </div>
          )}
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
            Target Support Team
          </label>
          <select
            value={selectedTeam}
            onChange={(e) => onTeamChange(e.target.value)}
            className="teams-agents__select-input"
          >
            <option value="">-- Choose Team --</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--space-xs)" }}>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving || !selectedAgent || !selectedTeam}
          >
            {isSaving ? "Saving..." : "Save Assignment"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

AssignAgentModal.propTypes = {
  agents: PropTypes.array.isRequired,
  teams: PropTypes.array.isRequired,
  selectedAgent: PropTypes.string.isRequired,
  selectedTeam: PropTypes.string.isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  isSaving: PropTypes.bool.isRequired,
  onAgentChange: PropTypes.func.isRequired,
  onTeamChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
