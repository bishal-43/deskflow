import { useQuery } from "@tanstack/react-query";
import myTicketsService from "./myTicketsService";

export function useMyTickets() {
  const myQuery = useQuery({
    queryKey: ["agent", "tickets", "my"],
    queryFn: myTicketsService.getMyTickets,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  return {
    tickets: myQuery.data || [],
    isLoading: myQuery.isLoading,
    isError: myQuery.isError,
    error: myQuery.error,
    refetch: myQuery.refetch,
  };
}

export default useMyTickets;
