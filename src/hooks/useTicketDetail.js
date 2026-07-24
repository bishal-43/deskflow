import { useCallback, useEffect, useState } from "react";

import { fetchTicketById } from "@/services/ticketService";
import { ApiError } from "@/services/apiClient";

/**
 * useTicketDetail
 *
 * Fetches a single ticket for the Ticket Detail page. Per the
 * backend's API doc, there is no separate history endpoint - the
 * timeline is derived from fields already present on the ticket
 * (see `buildTicketTimeline` in `@/utils/formatters`), so only one
 * request is needed here.
 *
 * Distinguishes a documented 404 (`ResourceNotFoundException` - the
 * ticket genuinely doesn't exist) from other failures, since only
 * the latter is worth offering a Retry for.
 *
 * @param {string} ticketId
 *
 * @example
 * const { ticket, isLoading, error, isNotFound, retry } = useTicketDetail(id);
 */
export function useTicketDetail(ticketId) {
  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!ticketId) return undefined;

    let isCancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the loading/error flags for a new fetch triggered by changed id/retry, not a redundant render.
    setIsLoading(true);
    setError(null);
    setIsNotFound(false);

    fetchTicketById(ticketId)
      .then((ticketData) => {
        if (isCancelled) return;
        setTicket(ticketData);
      })
      .catch((err) => {
        if (isCancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setIsNotFound(true);
        } else {
          setError(err.message || "Failed to load this ticket. Please try again.");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [ticketId, retryToken]);

  const retry = useCallback(() => setRetryToken((token) => token + 1), []);

  return { ticket, isLoading, error, isNotFound, retry };
}
