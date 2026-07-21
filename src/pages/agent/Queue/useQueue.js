import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import queueService from "./queueService";
import { showToast } from "@/components/ui/Toast";

export function useQueue() {
  const queryClient = useQueryClient();

  const queueQuery = useQuery({
    queryKey: ["agent", "queue"],
    queryFn: queueService.getQueueTickets,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  const assignMutation = useMutation({
    mutationFn: ({ ticketIds, assignee }) => queueService.assignTickets(ticketIds, assignee),
    onSuccess: (_, { assignee }) => {
      queryClient.invalidateQueries({ queryKey: ["agent", "queue"] });
      showToast.success(assignee ? `Tickets successfully assigned to ${assignee}.` : "Tickets successfully unassigned.");
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to assign tickets.");
    },
  });

  const bulkCloseMutation = useMutation({
    mutationFn: ({ ticketIds }) => queueService.bulkCloseTickets(ticketIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent", "queue"] });
      showToast.success("Tickets successfully closed.");
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to close tickets.");
    },
  });

  return {
    tickets: queueQuery.data || [],
    isLoading: queueQuery.isLoading,
    isError: queueQuery.isError,
    error: queueQuery.error,
    refetch: queueQuery.refetch,
    assignTickets: assignMutation.mutateAsync,
    isAssigning: assignMutation.isPending,
    bulkCloseTickets: bulkCloseMutation.mutateAsync,
    isClosing: bulkCloseMutation.isPending,
  };
}

export default useQueue;
