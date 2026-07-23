import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Operations.css";

export default function BreachList({ breaches, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <Card title="BREACH LIST" padding="md">
        <div className="ops-retry-container" role="alert">
          <p className="ops-retry-error">Failed to load breach list.</p>
          <p className="error-message-detail" style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
            {error?.message || "An unexpected error occurred."}
          </p>
          <Button onClick={onRetry} variant="secondary" size="sm">
            Retry List
          </Button>
        </div>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card title="BREACH LIST" padding="md">
        <div className="ops-skeleton-list">
          <div className="ops-skeleton-item" />
          <div className="ops-skeleton-item" />
          <div className="ops-skeleton-item" />
        </div>
      </Card>
    );
  }

  return (
    <Card title="BREACH LIST" padding="md">
      <div className="breach-list">
        {breaches.length === 0 ? (
          <div style={{ textAlign: "center", padding: "var(--space-md)", color: "var(--color-text-secondary)" }}>
            No SLA breaches
          </div>
        ) : (
          breaches.map((breach) => (
            <div key={breach.id} className="breach-row">
              <div className="breach-row-subject">
                <span className="breach-id">{breach.id}</span>
                <span>{breach.subject}</span>
              </div>
              <span className="breach-time">{breach.time}</span>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

BreachList.propTypes = {
  breaches: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      subject: PropTypes.string.isRequired,
      time: PropTypes.string.isRequired,
    })
  ).isRequired,
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
