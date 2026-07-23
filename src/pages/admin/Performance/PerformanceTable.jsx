import Table from "@/components/ui/Table";
import PerformanceColumns from "./PerformanceColumns";
import Button from "@/components/ui/Button";
import PropTypes from "prop-types";
import "./Performance.css";

export default function PerformanceTable({ performanceData, isLoading, isError, error, onRetry }) {
  if (isError) {
    return (
      <div className="performance-retry-container" role="alert">
        <p className="performance-retry-error">Failed to load performance metrics.</p>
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
        <div className="performance-skeleton-row" />
        <div className="performance-skeleton-row" />
        <div className="performance-skeleton-row" />
        <div className="performance-skeleton-row" />
        <div className="performance-skeleton-row" />
      </div>
    );
  }

  return (
    <Table
      columns={PerformanceColumns}
      data={performanceData}
      emptyMessage="No data available"
    />
  );
}

PerformanceTable.propTypes = {
  performanceData: PropTypes.array.isRequired,
  isLoading: PropTypes.bool.isRequired,
  isError: PropTypes.bool.isRequired,
  error: PropTypes.object,
  onRetry: PropTypes.func.isRequired,
};
