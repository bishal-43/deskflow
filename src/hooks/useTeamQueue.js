import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchTeamTickets } from "@/services/ticketService";

const PAGE_SIZE = 10;
const DEFAULT_SORT_BY = "createdAt";
const DEFAULT_SORT_DIR = "desc";

/**
 * useTeamQueue
 *
 * Drives the Agent Team Queue page. Page state lives in the URL so
 * the view is bookmarkable. Calls `GET /tickets/team`, which the
 * backend resolves automatically to the authenticated agent's team
 * from the JWT (no teamId parameter needed for the AGENT role).
 *
 * @example
 * const { tickets, isLoading, error, page, totalPages, setPage, retry } = useTeamQueue();
 */
export function useTeamQueue() {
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

    fetchTeamTickets({ page, size: PAGE_SIZE, sortBy, sortDir })
      .then((result) => {
        if (isCancelled) return;
        setTickets(result.items);
        setTotalPages(result.totalPages);
        setTotalElements(result.totalElements);
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(err.message || "Failed to load team tickets. Please try again.");
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [page, sortBy, sortDir, retryToken]);

  return {
    tickets,
    page,
    totalPages,
    totalElements,
    isLoading,
    error,

    sortBy,
    setSortBy: (value) => updateParams({ sortBy: value, page: 0 }),

    sortDir,
    setSortDir: (value) => updateParams({ sortDir: value, page: 0 }),

    setPage: (nextPage) => updateParams({ page: nextPage }),

    retry: useCallback(() => setRetryToken((t) => t + 1), []),
  };
}
