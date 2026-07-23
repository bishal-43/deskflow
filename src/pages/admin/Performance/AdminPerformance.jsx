import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import { usePerformance } from "./usePerformance";
import PerformanceTable from "./PerformanceTable";

import "@/pages/employee/Dashboard/Dashboard.css";
import "./Performance.css";

export default function AdminPerformance() {
  const { performanceData, isLoading, isError, error, refetch } = usePerformance();

  return (
    <div className="admin-performance-page">
      <div className="admin-header-row">
        <PageTitle
          title="Agent Performance"
          subtitle="Review individual metrics, resolution totals, and customer satisfaction."
        />
      </div>

      <Card padding="sm">
        <PerformanceTable
          performanceData={performanceData}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </Card>
    </div>
  );
}
