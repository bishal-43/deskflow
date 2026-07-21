import apiClient from "@/services/apiClient";

export const queueService = {
  getQueueTickets: () => apiClient.get("/agent/tickets/queue"),
  assignTickets: (ticketIds, assignee) => apiClient.post("/agent/tickets/assign", { ticketIds, assignee }),
  bulkCloseTickets: (ticketIds) => apiClient.post("/agent/tickets/bulk-close", { ticketIds }),
};

export default queueService;
