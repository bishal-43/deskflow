import apiClient from "@/services/apiClient";

export const operationsService = {
  getMetrics: () => apiClient.get("/admin/operations/metrics"),
  getTicketVolume: (filter) => apiClient.get(`/admin/operations/ticket-volume`, { params: { filter } }),
  getBreaches: () => apiClient.get("/admin/operations/breaches"),
};

export default operationsService;
