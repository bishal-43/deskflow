import axios from "axios";
import { showToast } from "@/components/ui/Toast";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
const timeout = Number(import.meta.env.VITE_API_TIMEOUT) || 10000;

export const apiClient = axios.create({
  baseURL,
  timeout,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    try {
      const storedAuth = localStorage.getItem("deskflow-auth");
      if (storedAuth) {
        const authData = JSON.parse(storedAuth);
        if (authData?.token) {
          config.headers.Authorization = `Bearer ${authData.token}`;
        }
      }
    } catch (e) {
      console.error("Failed to parse stored auth token", e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Local mock database
const mockAgents = [
  { id: 1, name: "Aman Verma", team: "Platform Support", openTickets: 5, status: "Active" },
  { id: 2, name: "Priya Nair", team: "Finance Support", openTickets: 2, status: "Active" },
  { id: 3, name: "Karan Shah", team: "Identity Team", openTickets: 8, status: "Active" },
  { id: 4, name: "Meera Rao", team: "Product Ops", openTickets: 0, status: "Away" },
  { id: 5, name: "Rohan Joshi", team: "General Support", openTickets: 3, status: "Active" },
];

const mockPerformance = [
  { id: 1, name: "Aman Verma", resolved: 42, avgFrt: "18m", avgMttr: "2.4h", csat: "96%" },
  { id: 2, name: "Priya Nair", resolved: 37, avgFrt: "22m", avgMttr: "3.1h", csat: "94%" },
  { id: 3, name: "Karan Shah", resolved: 29, avgFrt: "15m", avgMttr: "1.8h", csat: "98%" },
  { id: 4, name: "Meera Rao", resolved: 31, avgFrt: "25m", avgMttr: "3.5h", csat: "91%" },
  { id: 5, name: "Rohan Joshi", resolved: 25, avgFrt: "30m", avgMttr: "4.2h", csat: "89%" },
];

const mockOpsMetrics = {
  openTickets: 47,
  openTicketsTrend: "↑ 5 vs last week",
  backlog: 12,
  backlogTrend: "↑ 2 vs last week",
  slaCompliance: "91%",
  slaComplianceTrend: "↑ 3pt vs last week",
  breachesToday: 2,
  breachesTodayTrend: "↑ 1 vs yesterday"
};

const mockTicketVolume = [
  { label: "Mon", value: 55 },
  { label: "Tue", value: 62 },
  { label: "Wed", value: 48 },
  { label: "Thu", value: 80, active: true },
  { label: "Fri", value: 60 },
  { label: "Sat", value: 20 },
  { label: "Sun", value: 15 }
];

const mockBreaches = [
  { id: "TKT-2207", subject: "Mobile app crashes on attach", time: "-14m" },
  { id: "TKT-2189", subject: "Export button unresponsive", time: "-52m" },
  { id: "TKT-2201", subject: "Login redirect loop", time: "-2h 10m" }
];

const mockExecMetrics = {
  totalTickets: 312,
  totalTicketsTrend: "↑ 8% vs last week",
  slaCompliance: "91%",
  slaComplianceTrend: "↑ 3pt vs last week",
  avgResolution: "4h 12m",
  avgResolutionTrend: "↑ 18m vs last week",
  reopenRate: "4.1%",
  reopenRateTrend: "↓ 0.6pt vs last week"
};

const mockTopCategories = [
  { num: 1, title: "SSO / login failures", count: "41 tickets" },
  { num: 2, title: "Billing discrepancies", count: "33 tickets" },
  { num: 3, title: "Mobile app crashes", count: "19 tickets" }
];

// Agent mock database
let mockAgentQueue = [
  { id: "TKT-2214", subject: "SSO login fails intermittently for EU-region users", requester: "Rina Kapoor", category: "Technical", priority: "Urgent", status: "In Progress", slaText: "1h 42m", assignee: "PS", slaPercentage: 85 },
  { id: "TKT-2213", subject: "Invoice #4471 shows incorrect tax amount", requester: "Marcus Yu", category: "Billing", priority: "High", status: "Triaged", slaText: "3h 10m", assignee: null, slaPercentage: 65 },
  { id: "TKT-2212", subject: "Cannot reset password — link expired immediately", requester: "Wei Chen", category: "Account Access", priority: "Urgent", status: "Open", slaText: "22m", assignee: "AK", slaPercentage: 90 },
  { id: "TKT-2211", subject: "Feature request: bulk export tickets to CSV", requester: "Sara Ali", category: "Feature Request", priority: "Low", status: "Open", slaText: "4d 6h", assignee: null, slaPercentage: 10 },
  { id: "TKT-2210", subject: "Dashboard widgets not loading on Safari", requester: "Tom Becker", category: "Technical", priority: "Medium", status: "In Progress", slaText: "5h 58m", assignee: "MS", slaPercentage: 45 },
  { id: "TKT-2209", subject: "Refund request for duplicate charge", requester: "Priya Nair", category: "Billing", priority: "High", status: "Triaged", slaText: "2h 05m", assignee: "DT", slaPercentage: 70 },
  { id: "TKT-2208", subject: "Add support for SAML group mapping", requester: "Ivan Petrov", category: "Feature Request", priority: "Low", status: "Resolved", slaText: "Closed", assignee: "PS", slaPercentage: 0 },
  { id: "TKT-2207", subject: "Mobile app crashes when attaching screenshots", requester: "Grace Lin", category: "Technical", priority: "High", status: "Open", slaText: "14m", assignee: null, slaPercentage: 95 }
];

let mockLeaderboardStats = {
  userStats: {
    rank: 3,
    points: 1240,
    streak: 6,
    badges: 5
  },
  rankings: [
    { rank: 1, name: "Arjun Kulkarni", avatar: "AK", streak: "9-day streak", points: 1860, badges: ["🥇", "⚡", "🎯"] },
    { rank: 2, name: "Meera Suresh", avatar: "MS", streak: "4-day streak", points: 1510, badges: ["🥈", "🎯"] },
    { rank: 3, name: "Priya Shah (you)", avatar: "PS", streak: "6-day streak", points: 1240, badges: ["⚡"] },
    { rank: 4, name: "Devika Thakur", avatar: "DT", streak: "no active streak", points: 980, badges: ["🎯"] }
  ]
};

function handleMockFallback(url, method, requestData) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const u = url.toLowerCase();
      
      // Admin endpoints
      if (u.includes("/agents")) {
        if (method === "get") {
          resolve(mockAgents);
        } else if (method === "post") {
          try {
            const body = typeof requestData === "string" ? JSON.parse(requestData) : requestData;
            const newAgent = {
              id: Date.now(),
              name: body.name,
              team: body.team,
              openTickets: 0,
              status: body.status || "Active"
            };
            mockAgents.push(newAgent);
            resolve(newAgent);
          } catch {
            reject(new Error("Invalid request body"));
          }
        } else {
          resolve({});
        }
      } else if (u.includes("/performance")) {
        resolve(mockPerformance);
      } else if (u.includes("/operations/metrics")) {
        resolve(mockOpsMetrics);
      } else if (u.includes("/operations/ticket-volume") || u.includes("/volume")) {
        resolve(mockTicketVolume);
      } else if (u.includes("/operations/breaches") || u.includes("/breaches")) {
        resolve(mockBreaches);
      } else if (u.includes("/executive/metrics")) {
        resolve(mockExecMetrics);
      } else if (u.includes("/executive/top-categories") || u.includes("/top-categories")) {
        resolve(mockTopCategories);
      } 
      
      // Agent endpoints
      else if (u.includes("/agent/tickets/queue")) {
        resolve(mockAgentQueue);
      } else if (u.includes("/agent/tickets/my")) {
        // filter assigned to logged-in user "Priya Shah" (PS)
        const myTickets = mockAgentQueue.filter(t => t.assignee === "PS");
        resolve(myTickets);
      } else if (u.includes("/agent/tickets/assign")) {
        try {
          const body = typeof requestData === "string" ? JSON.parse(requestData) : requestData;
          const { ticketIds, assignee } = body;
          mockAgentQueue = mockAgentQueue.map(t => 
            ticketIds.includes(t.id) ? { ...t, assignee: assignee || null, status: assignee ? "In Progress" : "Open" } : t
          );
          resolve({ success: true });
        } catch {
          reject(new Error("Invalid assign request body"));
        }
      } else if (u.includes("/agent/tickets/bulk-close")) {
        try {
          const body = typeof requestData === "string" ? JSON.parse(requestData) : requestData;
          const { ticketIds } = body;
          mockAgentQueue = mockAgentQueue.map(t => 
            ticketIds.includes(t.id) ? { ...t, status: "Resolved", slaText: "Closed", slaPercentage: 0 } : t
          );
          resolve({ success: true });
        } catch {
          reject(new Error("Invalid bulk close request body"));
        }
      } else if (u.includes("/agent/leaderboard/resolve-demo")) {
        // Increment demo resolve points
        mockLeaderboardStats.userStats.points += 180;
        mockLeaderboardStats.userStats.streak += 1;
        
        const userRanking = mockLeaderboardStats.rankings.find(r => r.avatar === "PS");
        if (userRanking) {
          userRanking.points += 180;
          userRanking.streak = `${mockLeaderboardStats.userStats.streak}-day streak`;
          
          // Re-sort ranking list
          mockLeaderboardStats.rankings.sort((a, b) => b.points - a.points);
          // Re-index ranks
          mockLeaderboardStats.rankings.forEach((r, idx) => {
            r.rank = idx + 1;
          });
          // Update logged in user stats rank
          mockLeaderboardStats.userStats.rank = mockLeaderboardStats.rankings.findIndex(r => r.avatar === "PS") + 1;
        }
        resolve({ success: true });
      } else if (u.includes("/agent/leaderboard")) {
        resolve(mockLeaderboardStats);
      } else {
        reject(new Error(`Fallback not found for URL: ${url}`));
      }
    }, 300);
  });
}

// Response interceptor to handle 401 and centralize error notifications
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // If it's a network offline error, trigger automatic client-side mock fallback
    const isNetworkError = error.message === "Network Error" || error.code === "ERR_NETWORK" || !error.response;
    
    if (isNetworkError && error.config) {
      console.warn("Spring Boot backend appears to be offline. Falling back to local Mock Mode.");
      const url = error.config.url || "";
      const method = error.config.method?.toLowerCase() || "get";
      return handleMockFallback(url, method, error.config.data);
    }

    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || "An unexpected error occurred.";

    if (status === 401) {
      localStorage.removeItem("deskflow-auth");
      showToast.error("Session expired. Please log in again.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } else {
      showToast.error(message);
    }

    console.error("API error details:", {
      status,
      message,
      url: error.config?.url,
      method: error.config?.method,
    });

    return Promise.reject(new Error(message));
  }
);

export default apiClient;
