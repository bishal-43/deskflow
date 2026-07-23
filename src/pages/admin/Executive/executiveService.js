import apiClient from "@/services/apiClient";

export const executiveService = {
  getMetrics: () => apiClient.get("/admin/executive/metrics"),
  getTopCategories: () => apiClient.get("/admin/executive/top-categories"),
};

export default executiveService;
