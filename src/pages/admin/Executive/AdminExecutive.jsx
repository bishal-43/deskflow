import PageTitle from "@/components/layout/PageTitle";
import { useExecutive } from "./useExecutive";
import ExecutiveMetrics from "./ExecutiveMetrics";
import TopCategories from "./TopCategories";

import "@/pages/employee/Dashboard/Dashboard.css";
import "./Executive.css";

export default function AdminExecutive() {
  const {
    metrics,
    isMetricsLoading,
    isMetricsError,
    metricsError,
    refetchMetrics,
    categories,
    isCategoriesLoading,
    isCategoriesError,
    categoriesError,
    refetchCategories,
  } = useExecutive();

  return (
    <div className="admin-executive-page">
      <div className="admin-header-row">
        <PageTitle
          title="Executive Summary"
          subtitle="Week of Jul 15 - Jul 21 • auto-refreshes every morning"
        />
      </div>

      <ExecutiveMetrics
        metrics={metrics}
        isLoading={isMetricsLoading}
        isError={isMetricsError}
        error={metricsError}
        onRetry={refetchMetrics}
      />

      <TopCategories
        categories={categories}
        isLoading={isCategoriesLoading}
        isError={isCategoriesError}
        error={categoriesError}
        onRetry={refetchCategories}
      />
    </div>
  );
}
