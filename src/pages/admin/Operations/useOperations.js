import { useQuery } from "@tanstack/react-query";
import operationsService from "./operationsService";

export function useOperations(timeFilter) {
  const metricsQuery = useQuery({
    queryKey: ["operations", "metrics"],
    queryFn: operationsService.getMetrics,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  const volumeQuery = useQuery({
    queryKey: ["operations", "volume", timeFilter],
    queryFn: () => operationsService.getTicketVolume(timeFilter),
    retry: 2,
    refetchOnWindowFocus: false,
  });

  const breachesQuery = useQuery({
    queryKey: ["operations", "breaches"],
    queryFn: operationsService.getBreaches,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  return {
    metrics: metricsQuery.data,
    isMetricsLoading: metricsQuery.isLoading,
    isMetricsError: metricsQuery.isError,
    metricsError: metricsQuery.error,
    refetchMetrics: metricsQuery.refetch,

    volume: volumeQuery.data || [],
    isVolumeLoading: volumeQuery.isLoading,
    isVolumeError: volumeQuery.isError,
    volumeError: volumeQuery.error,
    refetchVolume: volumeQuery.refetch,

    breaches: breachesQuery.data || [],
    isBreachesLoading: breachesQuery.isLoading,
    isBreachesError: breachesQuery.isError,
    breachesError: breachesQuery.error,
    refetchBreaches: breachesQuery.refetch,
  };
}

export default useOperations;
