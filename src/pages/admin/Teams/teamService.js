import apiClient from "@/services/apiClient";

export const teamService = {
  getAgents: () => apiClient.get("/admin/agents"),
  createAgent: (agent) => apiClient.post("/admin/agents", agent),
  updateAgent: (id, agent) => apiClient.put(`/admin/agents/${id}`, agent),
  deleteAgent: (id) => apiClient.delete(`/admin/agents/${id}`),
};

export default teamService;
