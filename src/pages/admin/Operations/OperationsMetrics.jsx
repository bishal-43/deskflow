import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Operations.css";

export default function OperationsMetrics({ metrics, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <div className="ops-retry-container" role="alert">
        <p className="ops-retry-error">Failed to load operations metrics.</p>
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
      <div className="ops-skeleton-metrics" style={{ display: "flex", gap: "var(--space-md)", width: "100%" }}>
        <div className="ops-skeleton-card" style={{ flex: 1 }} />
        <div className="ops-skeleton-card" style={{ flex: 1 }} />
        <div className="ops-skeleton-card" style={{ flex: 1 }} />
        <div className="ops-skeleton-card" style={{ flex: 1 }} />
      </div>
    );
  }

  const {
    openTickets,
    openTicketsTrend,
    backlog,
    backlogTrend,
    slaCompliance,
    slaComplianceTrend,
    breachesToday,
    breachesTodayTrend,
  } = metrics;

  const getTrendClass = (title, trendText) => {
    if (!trendText) return "trend-neutral";
    
    // Exact mapping matches the original design
    if (title === "SLA COMPLIANCE") {
      return "trend-good";
    }
    return "trend-up";
  };

  return (
    <div className="stats-grid">
      <Card title="OPEN TICKETS" padding="sm">
        <p className="metric-card-value">{openTickets}</p>
        <div className={`metric-card-trend ${getTrendClass("OPEN TICKETS", openTicketsTrend)}`}>
          <span>{openTicketsTrend}</span>
        </div>
      </Card>

      <Card title="BACKLOG (AGED 3D+)" padding="sm">
        <p className="metric-card-value">{backlog}</p>
        <div className={`metric-card-trend ${getTrendClass("BACKLOG", backlogTrend)}`}>
          <span>{backlogTrend}</span>
        </div>
      </Card>

      <Card title="SLA COMPLIANCE" padding="sm">
        <p className="metric-card-value">{slaCompliance}</p>
        <div className={`metric-card-trend ${getTrendClass("SLA COMPLIANCE", slaComplianceTrend)}`}>
          <span>{slaComplianceTrend}</span>
        </div>
      </Card>

      <Card title="BREACHES TODAY" padding="sm">
        <p className="metric-card-value">{breachesToday}</p>
        <div className={`metric-card-trend ${getTrendClass("BREACHES TODAY", breachesTodayTrend)}`}>
          <span>{breachesTodayTrend}</span>
        </div>
      </Card>
    </div>
  );
}

OperationsMetrics.propTypes = {
  metrics: PropTypes.shape({
    openTickets: PropTypes.number,
    openTicketsTrend: PropTypes.string,
    backlog: PropTypes.number,
    backlogTrend: PropTypes.string,
    slaCompliance: PropTypes.string,
    slaComplianceTrend: PropTypes.string,
    breachesToday: PropTypes.number,
    breachesTodayTrend: PropTypes.string,
  }),
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
