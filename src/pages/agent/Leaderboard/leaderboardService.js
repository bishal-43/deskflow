import apiClient from "@/services/apiClient";

export const leaderboardService = {
  getLeaderboard: (filter) => apiClient.get("/agent/leaderboard", { params: { filter } }),
  resolveDemoTicket: () => apiClient.post("/agent/leaderboard/resolve-demo"),
};

export default leaderboardService;
