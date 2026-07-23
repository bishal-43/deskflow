import { useQuery } from "@tanstack/react-query";
import performanceService from "./performanceService";

export function usePerformance() {
  const performanceQuery = useQuery({
    queryKey: ["performance"],
    queryFn: performanceService.getPerformance,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  return {
    performanceData: performanceQuery.data || [],
    isLoading: performanceQuery.isLoading,
    isError: performanceQuery.isError,
    error: performanceQuery.error,
    refetch: performanceQuery.refetch,
  };
}
export default usePerformance;
