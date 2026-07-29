import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AgentTicketTable from "@/components/agent/AgentTicketTable/AgentTicketTable";
import Button from "@/components/ui/Button";
import { useTicketList } from "@/hooks/useTicketList";
import { fetchMyTickets } from "@/services/ticketService";
import { fetchCategories } from "@/services/categoryService";
import { formatEnumLabel } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import "./Dashboard.css";

/**
 * AgentDashboard — My Tickets
 *
 * Displays tickets directly assigned to the logged-in agent.
 * Click any row to open the ticket detail.
 */
export default function AgentDashboard() {
  const navigate = useNavigate();

  const {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,
    updatingIds,
    changeStatus,
    setPage,
    retry,
  } = useTicketList(fetchMyTickets);

  const [categoryNameById, setCategoryNameById] = useState(new Map());

  useEffect(() => {
    let isCancelled = false;
    async function loadCategories() {
      try {
        const cats = await fetchCategories();
        if (isCancelled) return;
        const map = new Map();
        cats.forEach((c) => map.set(String(c.id), formatEnumLabel(c.name)));
        setCategoryNameById(map);
      } catch {
        // non-critical
      }
    }
    loadCategories();
    return () => { isCancelled = true; };
  }, []);

  const subtitle = isLoading || error
    ? "Tickets currently assigned to you."
    : `${totalElements} ticket${totalElements === 1 ? "" : "s"} assigned to you.`;

  return (
    <div className="my-tickets">
      <div className="my-tickets__header">
        <div>
          <h1 className="my-tickets__title">My Tickets</h1>
          <p className="my-tickets__subtitle">{subtitle}</p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate(ROUTES.TICKET_NEW)}
        >
          New Ticket
        </Button>
      </div>

      <div className="my-tickets__surface">
        <AgentTicketTable
          tickets={tickets}
          isLoading={isLoading}
          error={error}
          updatingIds={updatingIds}
          categoryNameById={categoryNameById}
          page={page}
          totalPages={totalPages}
          emptyMessage="No tickets are currently assigned to you."
          loadingLabel="Loading your tickets…"
          onPageChange={setPage}
          onRetry={retry}
          onStatusChange={changeStatus}
        />
      </div>
    </div>
  );
}
