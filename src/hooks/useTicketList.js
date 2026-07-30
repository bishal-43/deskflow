import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { updateTicketStatus } from "@/services/ticketService";
import { showToast } from "@/components/ui/Toast";
import notificationEvents from "@/services/notificationEvents";

const PAGE_SIZE = 10;
const DEFAULT_SORT_BY = "createdAt";
const DEFAULT_SORT_DIR = "desc";

/**
 * useTicketList
 *
 * Generic hook that drives any paginated ticket list backed by a
 * provided async `fetcher` function. Used by both the My Tickets
 * (AgentDashboard) and Team Queue pages to eliminate duplicated
 * data-fetching, status-change, and optimistic-update logic.
 *
 * Page state lives in the URL so the view is bookmarkable.
 *
 * @param {(params: object) => Promise<{ items, page, totalPages, totalElements }>} fetcher
 *   Async function that accepts `{ page, size, sortBy, sortDir }` and
 *   returns a normalised page result. Swap the function to change
 *   which endpoint is called without touching any UI component.
 *
 * @example
 * // My Tickets
 * const list = useTicketList(fetchMyTickets);
 *
 * // Team Queue
 * const list = useTicketList(fetchTeamTickets);
 */
export function useTicketList(fetcher) {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page") ?? 0);
  const sortBy = searchParams.get("sortBy") ?? DEFAULT_SORT_BY;
  const sortDir = searchParams.get("sortDir") ?? DEFAULT_SORT_DIR;

  const [tickets, setTickets] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  /**
   * Tracks which ticket IDs have an in-flight status update.
   * Components use this to disable their controls while the request
   * is pending.
   */
  const [updatingIds, setUpdatingIds] = useState(new Set());

  const updateParams = useCallback(
    (updates) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        Object.entries(updates).forEach(([key, value]) => {
          if (value === "" || value === undefined || value === null) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  useEffect(() => {
    let isCancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true);
    setError(null);

    fetcher({ page, size: PAGE_SIZE, sortBy, sortDir })
      .then((result) => {
        if (isCancelled) return;
        setTickets(result.items);
        setTotalPages(result.totalPages);
        setTotalElements(result.totalElements);
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(err.message || "Failed to load tickets. Please try again.");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [fetcher, page, sortBy, sortDir, retryToken]);

  /**
   * changeStatus
   *
   * Optimistically updates the ticket's status in local state, fires
   * `PUT /tickets/{id}`, then confirms with the server's response or
   * rolls back and shows an error toast on failure.
   *
   * @param {object} ticket    - Full ticket object from local state.
   * @param {string} newStatus - Target status enum value.
   */
  const changeStatus = useCallback(async (ticket, newStatus) => {
    if (newStatus === ticket.status) return;

    const previousStatus = ticket.status;

    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id ? { ...t, status: newStatus } : t))
    );
    setUpdatingIds((prev) => new Set(prev).add(ticket.id));

    try {
      const updated = await updateTicketStatus(ticket, newStatus);
      setTickets((prev) =>
        prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t))
      );
      showToast.success("Status updated.");
      // Signal notification system — a status change may have created a
      // STATUS_CHANGE notification for the ticket creator.
      notificationEvents.emit("ticketMutated");
    } catch (err) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticket.id ? { ...t, status: previousStatus } : t
        )
      );
      showToast.error(
        err?.message || "Failed to update status. Please try again."
      );
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(ticket.id);
        return next;
      });
    }
  }, []);

  return {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,
    updatingIds,
    changeStatus,
    setTickets,

    sortBy,
    setSortBy: (value) => updateParams({ sortBy: value, page: 0 }),

    sortDir,
    setSortDir: (value) => updateParams({ sortDir: value, page: 0 }),

    setPage: (nextPage) => updateParams({ page: nextPage }),

    retry: useCallback(() => setRetryToken((t) => t + 1), []),
  };
}
