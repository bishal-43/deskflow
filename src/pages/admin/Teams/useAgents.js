import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import teamService from "./teamService";
import { showToast } from "@/components/ui/Toast";

export function useAgents() {
  const queryClient = useQueryClient();

  const agentsQuery = useQuery({
    queryKey: ["agents"],
    queryFn: teamService.getAgents,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  const createAgentMutation = useMutation({
    mutationFn: teamService.createAgent,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      showToast.success(`Agent ${data?.name || "new agent"} added successfully.`);
    },
    onError: (error) => {
      showToast.error(error.message || "Failed to add agent.");
    },
  });

  return {
    agents: agentsQuery.data || [],
    isLoading: agentsQuery.isLoading,
    isError: agentsQuery.isError,
    error: agentsQuery.error,
    refetch: agentsQuery.refetch,
    createAgent: createAgentMutation.mutateAsync,
    isCreating: createAgentMutation.isPending,
  };
}
