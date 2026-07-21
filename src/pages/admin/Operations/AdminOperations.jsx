import { useState } from "react";
import PageTitle from "@/components/layout/PageTitle";
import { useOperations } from "./useOperations";
import OperationsMetrics from "./OperationsMetrics";
import TicketVolumeChart from "./TicketVolumeChart";
import BreachList from "./BreachList";

import "@/pages/employee/Dashboard/Dashboard.css";
import "./Operations.css";

export default function AdminOperations() {
  const [timeFilter, setTimeFilter] = useState("Last 7 days");
  const {
    metrics,
    isMetricsLoading,
    isMetricsError,
    metricsError,
    refetchMetrics,
    volume,
    isVolumeLoading,
    isVolumeError,
    volumeError,
    refetchVolume,
    breaches,
    isBreachesLoading,
    isBreachesError,
    breachesError,
    refetchBreaches,
  } = useOperations(timeFilter);

  return (
    <div className="admin-support-ops-page">
      <div className="admin-header-row">
        <PageTitle
          title="Support Operations"
          subtitle="Volume, backlog, and SLA compliance across all teams"
        />

        <div className="header-button-group" role="group" aria-label="Time filter options">
          {["Last 7 days", "This month", "All teams"].map((filter) => (
            <button
              key={filter}
              type="button"
              className={`header-group-btn ${timeFilter === filter ? "header-group-btn--active" : ""}`}
              onClick={() => setTimeFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <OperationsMetrics
        metrics={metrics}
        isLoading={isMetricsLoading}
        isError={isMetricsError}
        error={metricsError}
        onRetry={refetchMetrics}
      />

      <div className="dashboard-grid">
        <TicketVolumeChart
          volume={volume}
          isLoading={isVolumeLoading}
          isError={isVolumeError}
          error={volumeError}
          onRetry={refetchVolume}
        />

        <BreachList
          breaches={breaches}
          isLoading={isBreachesLoading}
          isError={isBreachesError}
          error={breachesError}
          onRetry={refetchBreaches}
        />
      </div>
    </div>
  );
}
