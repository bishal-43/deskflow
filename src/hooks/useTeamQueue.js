import { useTicketList } from "@/hooks/useTicketList";
import { fetchTeamTickets } from "@/services/ticketService";

/**
 * useTeamQueue
 *
 * Drives the Agent Team Queue page. Delegates all data-fetching,
 * pagination, sorting, and optimistic status-change logic to the
 * shared `useTicketList` hook, passing `fetchTeamTickets` as the
 * fetcher. The backend resolves the team from the JWT automatically
 * — no teamId parameter is needed for the AGENT role.
 *
 * @example
 * const { tickets, isLoading, changeStatus, updatingIds, ... } = useTeamQueue();
 */
export function useTeamQueue() {
  return useTicketList(fetchTeamTickets);
}
