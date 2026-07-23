import apiClient from "@/services/apiClient";

export const myTicketsService = {
  getMyTickets: () => apiClient.get("/agent/tickets/my"),
};

export default myTicketsService;
