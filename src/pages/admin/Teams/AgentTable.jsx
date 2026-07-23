import Table from "@/components/ui/Table";
import TeamColumns from "./TeamColumns";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Teams.css";

export default function AgentTable({ agents, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <div className="teams-retry-container" role="alert">
        <p className="teams-retry-error">Failed to load agents roster.</p>
        <p className="error-message-detail" style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
          {error?.message || "An unexpected error occurred."}
        </p>
        <Button onClick={onRetry} variant="secondary">
          Retry Loading
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)", padding: "var(--space-md)" }}>
        <div className="teams-skeleton-row" />
        <div className="teams-skeleton-row" />
        <div className="teams-skeleton-row" />
        <div className="teams-skeleton-row" />
        <div className="teams-skeleton-row" />
      </div>
    );
  }

  return (
    <Table
      columns={TeamColumns}
      data={agents}
      emptyMessage="No agents found"
    />
  );
}

AgentTable.propTypes = {
  agents: PropTypes.array.isRequired,
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
