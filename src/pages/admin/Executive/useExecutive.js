import { useQuery } from "@tanstack/react-query";
import executiveService from "./executiveService";

export function useExecutive() {
  const metricsQuery = useQuery({
    queryKey: ["executive", "metrics"],
    queryFn: executiveService.getMetrics,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  const categoriesQuery = useQuery({
    queryKey: ["executive", "categories"],
    queryFn: executiveService.getTopCategories,
    retry: 2,
    refetchOnWindowFocus: false,
  });

  return {
    metrics: metricsQuery.data,
    isMetricsLoading: metricsQuery.isLoading,
    isMetricsError: metricsQuery.isError,
    metricsError: metricsQuery.error,
    refetchMetrics: metricsQuery.refetch,

    categories: categoriesQuery.data || [],
    isCategoriesLoading: categoriesQuery.isLoading,
    isCategoriesError: categoriesQuery.isError,
    categoriesError: categoriesQuery.error,
    refetchCategories: categoriesQuery.refetch,
  };
}

export default useExecutive;
