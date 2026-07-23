import { useEffect, useState } from "react";

import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Loader from "@/components/ui/Loader";
import { useConfig } from "@/context/ConfigContext";

import { fetchTeamStats, fetchRecentActivity } from "@/services/ticketService";

const ACTIVITY_COLUMNS = [
  { key: "actor", header: "Team member" },
  { key: "action", header: "Activity" },
  { key: "status", header: "Status", render: (value) => <StatusBadge status={value} /> },
];

export default function AdminDashboard() {
  const { savedConfig } = useConfig();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTeamStats(), fetchRecentActivity()]).then(
      ([statsData, activityData]) => {
        setStats(statsData);
        setActivity(activityData);
        setIsLoading(false);
      }
    );
  }, []);

  const activeCategoriesCount = savedConfig.categories.filter((c) => c.status === "Active").length;
  const criticalSlaTime = savedConfig.slas.find((s) => s.priority === "Critical")?.firstResponseTime || 1;

  return (
    <>
      <PageTitle
        title="Admin Dashboard"
        subtitle="A high-level overview of the helpdesk."
      />

      {isLoading ? (
        <Loader fullPage label="Loading dashboard..." />
      ) : (
        <>
          <div className="stats-grid">
            <Card title="Total tickets" padding="sm">
              <p className="stat-value">{stats.totalTickets}</p>
            </Card>
            <Card title="Open tickets" padding="sm">
              <p className="stat-value">{stats.openTickets}</p>
            </Card>
            <Card title="Resolved this week" padding="sm">
              <p className="stat-value">{stats.resolvedThisWeek}</p>
            </Card>
            <Card title="Active agents" padding="sm">
              <p className="stat-value">{stats.activeAgents}</p>
            </Card>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "var(--space-md)", marginTop: "var(--space-md)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "var(--space-md)" }}>
              {/* Add a side-by-side config status card to show immediately updated settings */}
              <Card title="System Routing & SLA Rules Summary" padding="sm">
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-md)", justifyContent: "space-between", padding: "var(--space-sm) 0" }}>
                  <div style={{ flex: "1 1 200px" }}>
                    <h4 style={{ fontSize: "14px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Mapped Ticket Categories</h4>
                    <p style={{ fontSize: "20px", fontWeight: "bold", color: "var(--color-primary)" }}>
                      {activeCategoriesCount} Active <span style={{ fontSize: "13px", fontWeight: "normal", color: "var(--color-text-secondary)" }}>/ {savedConfig.categories.length} total</span>
                    </p>
                  </div>
                  <div style={{ flex: "1 1 200px" }}>
                    <h4 style={{ fontSize: "14px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Critical Response SLA</h4>
                    <p style={{ fontSize: "20px", fontWeight: "bold", color: "var(--color-danger)" }}>
                      {criticalSlaTime} Hour{criticalSlaTime > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div style={{ flex: "1 1 200px" }}>
                    <h4 style={{ fontSize: "14px", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Policy Version Status</h4>
                    <p style={{ fontSize: "14px", fontWeight: "semibold", color: "var(--color-success)", marginTop: "8px" }}>
                      Synced ({savedConfig.lastUpdated || "default"})
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <Card title="Recent activity" padding="sm">
              <Table columns={ACTIVITY_COLUMNS} data={activity} />
            </Card>
          </div>
        </>
      )}
    </>
  );
}
