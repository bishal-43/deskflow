import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LuSearch } from "react-icons/lu";

import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import TicketTable from "@/components/tickets/TicketTable";
import { TicketService } from "@/services/ticketService";

import "./Tickets.css";

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export default function AdminTickets() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const { data: tickets = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "tickets"],
    queryFn: TicketService.getTickets,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, priorityFilter]);

  // Search and filter logic
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesSearch =
        (t.title && t.title.toLowerCase().includes(search.toLowerCase())) ||
        String(t.id).includes(search);

      const matchesStatus =
        statusFilter === "" ||
        (t.status && t.status.toLowerCase() === statusFilter.toLowerCase());

      const matchesPriority =
        priorityFilter === "" ||
        (t.priority && t.priority.toLowerCase() === priorityFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  // Paginated data slice
  const paginatedTickets = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredTickets.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredTickets, currentPage]);

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);

  const handleRowClick = (ticket) => {
    navigate(`/admin/tickets/${ticket.id}`);
  };

  const renderContent = () => {
    if (isError) {
      return (
        <Card padding="lg">
          <div className="tickets-retry-container" role="alert">
            <p className="tickets-retry-error">Failed to load support tickets.</p>
            <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
              {error?.message || "An unexpected error occurred."}
            </p>
            <Button onClick={() => refetch()} variant="secondary">
              Retry Loading
            </Button>
          </div>
        </Card>
      );
    }

    if (isLoading) {
      return (
        <Card padding="sm">
          <div className="tickets-skeleton">
            <div className="tickets-skeleton-row" style={{ width: "30%", marginBottom: "var(--space-md)" }} />
            <div className="tickets-skeleton-row" />
            <div className="tickets-skeleton-row" />
            <div className="tickets-skeleton-row" />
            <div className="tickets-skeleton-row" />
            <div className="tickets-skeleton-row" />
          </div>
        </Card>
      );
    }

    return (
      <Card padding="sm">
        {/* Tickets table wrapper */}
        <div style={{ minHeight: "300px" }}>
          <TicketTable
            tickets={paginatedTickets}
            onRowClick={handleRowClick}
          />
        </div>

        {/* Pagination bar */}
        {totalPages > 1 && (
          <div className="pagination-container">
            <button
              type="button"
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            >
              Previous
            </button>
            <span style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
              Page {currentPage} of {totalPages} ({filteredTickets.length} total)
            </span>
            <button
              type="button"
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            >
              Next
            </button>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className="tickets-page">
      <div className="admin-header-row">
        <PageTitle
          title="Tickets"
          subtitle="Search, filter, and drill down into all active support tickets"
        />
      </div>

      {/* Filter toolbar */}
      <div className="tickets-filter-bar" style={{ display: "flex", gap: "var(--space-md)", alignItems: "flex-end" }}>
        <div className="tickets-filter-left">
          <div style={{ flexGrow: 1, minWidth: "220px", position: "relative" }}>
            <Input
              id="ticket-search"
              placeholder="Search by title or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
            />
          </div>
          <div style={{ width: "160px" }}>
            <Select
              id="ticket-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={STATUS_OPTIONS}
              placeholder="All Statuses"
              fullWidth
            />
          </div>
          <div style={{ width: "160px" }}>
            <Select
              id="ticket-priority-filter"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              options={PRIORITY_OPTIONS}
              placeholder="All Priorities"
              fullWidth
            />
          </div>
        </div>
        <div className="tickets-filter-right">
          {/* Option to clear filters */}
          {(search || statusFilter || priorityFilter) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("");
                setPriorityFilter("");
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {renderContent()}
    </div>
  );
}
