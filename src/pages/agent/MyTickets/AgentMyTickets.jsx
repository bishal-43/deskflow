import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import { useMyTickets } from "./useMyTickets";
import MY_TICKETS_COLUMNS from "./MyTicketsColumns";

import "@/pages/employee/Dashboard/Dashboard.css";
import "@/pages/agent/Queue/Queue.css";

export default function AgentMyTickets() {
  const { tickets, isLoading, isError, error, refetch } = useMyTickets();

  return (
    <div className="agent-my-tickets-page">
      <div className="queue-header-row">
        <PageTitle
          title="My Tickets"
          subtitle="Tickets currently assigned to you"
        />
      </div>

      <Card padding="sm">
        {isError && (
          <div className="queue-retry-container" role="alert">
            <p style={{ color: "var(--color-danger)", fontWeight: "600" }}>
              Failed to load assigned tickets.
            </p>
            <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
              {error?.message}
            </p>
            <Button onClick={refetch} variant="secondary">
              Retry Loading
            </Button>
          </div>
        )}

        {isLoading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)", padding: "var(--space-md)" }}>
            <div className="queue-skeleton" />
            <div className="queue-skeleton" />
            <div className="queue-skeleton" />
          </div>
        ) : (
          <Table
            columns={MY_TICKETS_COLUMNS}
            data={tickets}
            emptyMessage="No tickets currently assigned to you."
          />
        )}
      </Card>
    </div>
  );
}
