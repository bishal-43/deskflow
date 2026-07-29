import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchTickets } from "@/services/ticketService";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

const PAGE_SIZE = 10;
const FILTER_DEBOUNCE_MS = 400;

const DEFAULT_SORT_BY = "createdAt";
const DEFAULT_SORT_DIR = "desc";

/**
 * useTicketQueue
 *
 * Drives the Ticket Queue page. Search, filters, sorting, and the
 * current page all live in the URL (so the queue is bookmarkable/
 * shareable) and every change re-queries the backend - pagination,
 * search, filtering, and sorting are all server-side, per the
 * documented `GET /tickets` contract (`page`, `size`, `search`,
 * `status`, `priority`, `category`, `assignee`, `sortBy`, `sortDir`).
 *
 * @example
 * const { tickets, isLoading, error, retry, ...filters } = useTicketQueue();
 */
export function useTicketQueue() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page") ?? 0);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const priority = searchParams.get("priority") ?? "";
  const category = searchParams.get("category") ?? "";
  const assignee = searchParams.get("assignee") ?? "";
  const sortBy = searchParams.get("sortBy") ?? DEFAULT_SORT_BY;
  const sortDir = searchParams.get("sortDir") ?? DEFAULT_SORT_DIR;

  // Free-text inputs are debounced locally before they update the URL/API.
  const [searchInput, setSearchInput] = useState(search);
  const [assigneeInput, setAssigneeInput] = useState(assignee);
  const debouncedSearch = useDebouncedValue(searchInput, FILTER_DEBOUNCE_MS);
  const debouncedAssignee = useDebouncedValue(assigneeInput, FILTER_DEBOUNCE_MS);

  const [tickets, setTickets] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const updateParams = useCallback(
    (updates) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        Object.entries(updates).forEach(([key, value]) => {
          if (value === "" || value === undefined || value === null) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  // Sync debounced free-text inputs into the URL/API, resetting to page 0.
  useEffect(() => {
    if (debouncedSearch !== search) {
      updateParams({ search: debouncedSearch, page: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    if (debouncedAssignee !== assignee) {
      updateParams({ assignee: debouncedAssignee, page: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedAssignee]);

  useEffect(() => {
    let isCancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the loading/error flags for a new fetch triggered by changed params/retry, not a redundant render.
    setIsLoading(true);
    setError(null);

    fetchTickets({ page, size: PAGE_SIZE, search, status, priority, category, assignee, sortBy, sortDir })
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
  }, [page, search, status, priority, category, assignee, sortBy, sortDir, retryToken]);

  return {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,

    searchInput,
    setSearchInput,

    status,
    setStatus: (value) => updateParams({ status: value, page: 0 }),

    priority,
    setPriority: (value) => updateParams({ priority: value, page: 0 }),

    category,
    setCategory: (value) => updateParams({ category: value, page: 0 }),

    assigneeInput,
    setAssigneeInput,

    sortBy,
    setSortBy: (value) => updateParams({ sortBy: value, page: 0 }),

    sortDir,
    setSortDir: (value) => updateParams({ sortDir: value, page: 0 }),

    setPage: (nextPage) => updateParams({ page: nextPage }),

    // Expose updateParams so callers can batch multiple filter changes in one URL update
    updateParams,

    retry: () => setRetryToken((token) => token + 1),
  };
}
