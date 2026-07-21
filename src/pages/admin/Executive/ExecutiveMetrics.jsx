import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Executive.css";

export default function ExecutiveMetrics({ metrics, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <div className="exec-retry-container" role="alert">
        <p className="exec-retry-error">Failed to load executive metrics.</p>
        <p className="error-message-detail" style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
          {error?.message || "An unexpected error occurred."}
        </p>
        <Button onClick={onRetry} variant="secondary" size="sm">
          Retry Metrics
        </Button>
      </div>
    );
  }

  if (isLoading || !metrics) {
    return (
      <div className="exec-skeleton-metrics" style={{ display: "flex", gap: "var(--space-md)", width: "100%" }}>
        <div className="exec-skeleton-card" style={{ flex: 1 }} />
        <div className="exec-skeleton-card" style={{ flex: 1 }} />
        <div className="exec-skeleton-card" style={{ flex: 1 }} />
        <div className="exec-skeleton-card" style={{ flex: 1 }} />
      </div>
    );
  }

  const {
    totalTickets,
    totalTicketsTrend,
    slaCompliance,
    slaComplianceTrend,
    avgResolution,
    avgResolutionTrend,
    reopenRate,
    reopenRateTrend,
  } = metrics;

  return (
    <div className="stats-grid">
      <Card title="TOTAL TICKETS" padding="sm">
        <p className="metric-card-value">{totalTickets}</p>
        <div className="metric-card-trend trend-good">
          <span>{totalTicketsTrend}</span>
        </div>
      </Card>

      <Card title="SLA COMPLIANCE" padding="sm">
        <p className="metric-card-value">{slaCompliance}</p>
        <div className="metric-card-trend trend-good">
          <span>{slaComplianceTrend}</span>
        </div>
      </Card>

      <Card title="AVG RESOLUTION" padding="sm">
        <p className="metric-card-value">{avgResolution}</p>
        <div className="metric-card-trend trend-up">
          <span>{avgResolutionTrend}</span>
        </div>
      </Card>

      <Card title="REOPEN RATE" padding="sm">
        <p className="metric-card-value">{reopenRate}</p>
        <div className="metric-card-trend trend-down">
          <span>{reopenRateTrend}</span>
        </div>
      </Card>
    </div>
  );
}

ExecutiveMetrics.propTypes = {
  metrics: PropTypes.shape({
    totalTickets: PropTypes.number,
    totalTicketsTrend: PropTypes.string,
    slaCompliance: PropTypes.string,
    slaComplianceTrend: PropTypes.string,
    avgResolution: PropTypes.string,
    avgResolutionTrend: PropTypes.string,
    reopenRate: PropTypes.string,
    reopenRateTrend: PropTypes.string,
  }),
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
