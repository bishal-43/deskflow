import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import leaderboardService from "./leaderboardService";
import { showToast } from "@/components/ui/Toast";

export function useLeaderboard(filter) {
  const queryClient = useQueryClient();

  const leaderboardQuery = useQuery({
    queryKey: ["agent", "leaderboard", filter],
    queryFn: () => leaderboardService.getLeaderboard(filter),
    retry: 2,
    refetchOnWindowFocus: false,
  });

  const resolveDemoMutation = useMutation({
    mutationFn: leaderboardService.resolveDemoTicket,
    onSuccess: () => {
      // Invalidate both leaderboard and agent ticket queue
      queryClient.invalidateQueries({ queryKey: ["agent", "leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["agent", "queue"] });
      showToast.success("Demo: Ticket resolved cleanly! Streak and points updated.");
    },
    onError: (err) => {
      showToast.error(err.message || "Failed to resolve demo ticket.");
    },
  });

  return {
    data: leaderboardQuery.data,
    isLoading: leaderboardQuery.isLoading,
    isError: leaderboardQuery.isError,
    error: leaderboardQuery.error,
    refetch: leaderboardQuery.refetch,
    resolveDemo: resolveDemoMutation.mutateAsync,
    isResolving: resolveDemoMutation.isPending,
  };
}

export default useLeaderboard;
