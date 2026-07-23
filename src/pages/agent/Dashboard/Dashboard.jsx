import { useEffect, useMemo, useState } from "react";

import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { showToast } from "@/components/ui/Toast";
import { useConfig } from "@/context/ConfigContext";

import { fetchAgentTickets, resolveTicket } from "@/services/ticketService";

const STATUS_FILTER_OPTIONS = [
  { value: "Open", label: "Open" },
  { value: "In Progress", label: "In Progress" },
  { value: "Resolved", label: "Resolved" },
];

export default function AgentDashboard() {
  const { savedConfig } = useConfig();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchAgentTickets().then((data) => {
      setTickets(data);
      setIsLoading(false);
    });
  }, []);

  const handleResolve = async (ticketId) => {
    const updated = await resolveTicket(ticketId);
    setTickets((current) =>
      current.map((ticket) => (ticket.id === ticketId ? updated : ticket))
    );
    showToast.success(`Ticket #${ticketId} marked as resolved.`);
  };

  const columns = useMemo(
    () => [
      { key: "subject", header: "Ticket" },
      { key: "requester", header: "Requester" },
      { key: "priority", header: "Priority", render: (value) => <StatusBadge status={value} /> },
      { key: "status", header: "Status", render: (value) => <StatusBadge status={value} /> },
      {
        key: "id",
        header: "",
        render: (id, row) =>
          row.status !== "Resolved" && (
            <Button size="sm" variant="outline" onClick={() => handleResolve(id)}>
              Mark resolved
            </Button>
          ),
      },
    ],
    []
  );

  const filteredTickets = statusFilter
    ? tickets.filter((ticket) => ticket.status === statusFilter)
    : tickets;

  return (
    <>
      <PageTitle
        title="Agent Dashboard"
        subtitle="Review and resolve tickets assigned to you."
      />

      <div className="dashboard-grid">
        <Card title="Active SLA Guidelines">
          <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginBottom: "var(--space-md)" }}>
            Current target times for response and resolution according to admin policies.
          </p>
          <div className="sla-guidelines" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {savedConfig.slas.filter((s) => s.status === "Active").map((s) => (
              <div
                key={s.priority}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid var(--color-border)",
                  paddingBottom: "8px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      backgroundColor:
                        s.priority === "Critical" || s.priority === "High"
                          ? "var(--color-danger)"
                          : s.priority === "Medium"
                          ? "var(--color-warning)"
                          : "var(--color-success)",
                    }}
                  />
                  <span style={{ fontWeight: "600", fontSize: "14px" }}>{s.priority}</span>
                </div>
                <div style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>
                  <span style={{ fontWeight: "600", color: "var(--color-text)" }}>{s.firstResponseTime}h</span> response / <span style={{ fontWeight: "600", color: "var(--color-text)" }}>{s.resolutionTime}h</span> resolution
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Assigned tickets" padding="sm">
          <div className="dashboard-toolbar" style={{ marginBottom: "var(--space-md)", padding: "0 var(--space-sm)" }}>
            <Select
              id="status-filter"
              label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={STATUS_FILTER_OPTIONS}
              placeholder="All statuses"
              fullWidth={false}
            />
          </div>

          {isLoading ? (
            <Loader label="Loading assigned tickets..." />
          ) : (
            <Table
              columns={columns}
              data={filteredTickets}
              emptyMessage="No tickets match this filter."
            />
          )}
        </Card>
      </div>
    </>
  );
}
