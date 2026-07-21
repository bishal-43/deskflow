import apiClient from "@/services/apiClient";

export const performanceService = {
  getPerformance: () => apiClient.get("/admin/performance"),
};

export default performanceService;
