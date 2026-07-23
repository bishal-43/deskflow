import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Table from "@/components/ui/Table";
import { useQueue } from "./useQueue";
import { getQueueColumns } from "./QueueColumns";
import { ROUTES } from "@/constants/routes";

import "@/pages/employee/Dashboard/Dashboard.css";
import "./Queue.css";

export default function AgentTeamQueue() {
  const navigate = useNavigate();
  const {
    tickets,
    isLoading,
    isError,
    error,
    refetch,
    assignTickets,
    bulkCloseTickets,
  } = useQueue();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [selectedIds, setSelectedIds] = useState([]);
  const [targetAssignee, setTargetAssignee] = useState("");

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleAssignBulk = async () => {
    if (selectedIds.length === 0) return;
    const assigneeVal = targetAssignee === "unassign" ? "" : targetAssignee;
    await assignTickets({ ticketIds: selectedIds, assignee: assigneeVal });
    setSelectedIds([]);
    setTargetAssignee("");
  };

  const handleCloseBulk = async () => {
    if (selectedIds.length === 0) return;
    await bulkCloseTickets({ ticketIds: selectedIds });
    setSelectedIds([]);
  };

  // Filter tickets based on status tab
  const tabFiltered = useMemo(() => {
    return tickets.filter((t) => {
      if (activeTab === "All") return true;
      if (activeTab === "Unassigned") return !t.assignee;
      if (activeTab === "Urgent") return t.priority === "Urgent";
      if (activeTab === "Breaching soon") return t.slaPercentage >= 80 && t.status !== "Resolved";
      if (activeTab === "Billing") return t.category === "Billing";
      if (activeTab === "Technical") return t.category === "Technical";
      return true;
    });
  }, [tickets, activeTab]);

  // Filter tickets based on search
  const filteredTickets = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return tabFiltered;
    return tabFiltered.filter(
      (t) =>
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.requester.toLowerCase().includes(q)
    );
  }, [tabFiltered, search]);

  // Calculate dynamic tab counts
  const counts = useMemo(() => {
    return {
      all: tickets.length,
      unassigned: tickets.filter((t) => !t.assignee).length,
      urgent: tickets.filter((t) => t.priority === "Urgent").length,
      breaching: tickets.filter((t) => t.slaPercentage >= 80 && t.status !== "Resolved").length,
    };
  }, [tickets]);

  const columns = useMemo(
    () => getQueueColumns(selectedIds, handleToggleRow),
    [selectedIds]
  );

  return (
    <div className="agent-queue-page">
      <div className="queue-header-row">
        <div className="queue-header-title">
          <PageTitle
            title="Team Queue"
            subtitle={`Support · General & Billing teams · ${counts.all} open`}
          />
        </div>
        <Button onClick={() => navigate(ROUTES.EMPLOYEE_NEW_TICKET)} variant="secondary">
          + New ticket
        </Button>
      </div>

      {/* Tabs */}
      <div className="queue-tabs" role="tablist" aria-label="Ticket filters">
        <button
          className={`queue-tab ${activeTab === "All" ? "queue-tab--active" : ""}`}
          onClick={() => setActiveTab("All")}
        >
          All ({counts.all})
        </button>
        <button
          className={`queue-tab ${activeTab === "Unassigned" ? "queue-tab--active" : ""}`}
          onClick={() => setActiveTab("Unassigned")}
        >
          Unassigned ({counts.unassigned})
        </button>
        <button
          className={`queue-tab ${activeTab === "Urgent" ? "queue-tab--active" : ""}`}
          onClick={() => setActiveTab("Urgent")}
        >
          Urgent ({counts.urgent})
        </button>
        <button
          className={`queue-tab ${activeTab === "Breaching soon" ? "queue-tab--active" : ""}`}
          onClick={() => setActiveTab("Breaching soon")}
        >
          Breaching soon ({counts.breaching})
        </button>
        <button
          className={`queue-tab ${activeTab === "Billing" ? "queue-tab--active" : ""}`}
          onClick={() => setActiveTab("Billing")}
        >
          Billing
        </button>
        <button
          className={`queue-tab ${activeTab === "Technical" ? "queue-tab--active" : ""}`}
          onClick={() => setActiveTab("Technical")}
        >
          Technical
        </button>
      </div>

      {/* Search and Table */}
      <Card padding="sm">
        <Input
          id="queue-search"
          placeholder="Search tickets, requesters, or #ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="queue-search-input"
          fullWidth={false}
        />

        {/* Selection Bar */}
        {selectedIds.length > 0 && (
          <div className="queue-action-bar" role="toolbar" aria-label="Bulk actions">
            <span className="queue-action-selected">
              {selectedIds.length} selected
            </span>
            <div className="queue-action-controls">
              <select
                className="queue-assign-select"
                value={targetAssignee}
                onChange={(e) => setTargetAssignee(e.target.value)}
                aria-label="Assign selected to"
              >
                <option value="">Assign to...</option>
                <option value="PS">Priya Shah (PS)</option>
                <option value="AK">Arjun Kulkarni (AK)</option>
                <option value="MS">Meera Suresh (MS)</option>
                <option value="DT">Devika Thakur (DT)</option>
                <option value="unassign">Unassign</option>
              </select>
              <Button onClick={handleAssignBulk} variant="secondary" size="sm">
                Assign
              </Button>
              <Button onClick={handleCloseBulk} variant="danger" size="sm">
                Bulk close
              </Button>
              <button onClick={handleClearSelection} className="queue-action-clear">
                Clear selection
              </button>
            </div>
          </div>
        )}

        {isError && (
          <div className="queue-retry-container" role="alert">
            <p style={{ color: "var(--color-danger)", fontWeight: "600" }}>
              Failed to load queue tickets.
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
            <div className="queue-skeleton" />
            <div className="queue-skeleton" />
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredTickets}
            emptyMessage="No tickets found in this queue."
          />
        )}
      </Card>
    </div>
  );
}
