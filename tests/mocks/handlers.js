import { http, HttpResponse } from "msw";
import {
  initialConfig,
  employeeTickets,
  agentTickets,
  teamStats,
  recentActivity
} from "./mockData";

export const handlers = [
  // GET admin config
  http.get("/api/admin/config", () => {
    return HttpResponse.json(initialConfig);
  }),

  // PUT admin config SLAs
  http.put("/api/admin/config/slas", async ({ request }) => {
    const slas = await request.json();
    return HttpResponse.json({
      success: true,
      config: {
        ...initialConfig,
        slas,
        lastUpdated: "Today 11:00 AM",
        updatedBy: "Admin"
      }
    });
  }),

  // PUT admin config category mappings
  http.put("/api/admin/config/category-mapping", async ({ request }) => {
    const categories = await request.json();
    return HttpResponse.json({
      success: true,
      config: {
        ...initialConfig,
        categories,
        lastUpdated: "Today 11:00 AM",
        updatedBy: "Admin"
      }
    });
  }),

  // GET employee tickets
  http.get("/api/tickets/employee", () => {
    return HttpResponse.json(employeeTickets);
  }),

  // POST create ticket
  http.post("/api/tickets", async ({ request }) => {
    const { subject, priority } = await request.json();
    const newTicket = {
      id: Math.floor(Math.random() * 1000) + 10,
      subject,
      priority,
      status: "Pending"
    };
    return HttpResponse.json(newTicket);
  }),

  // GET agent tickets
  http.get("/api/tickets/agent", () => {
    return HttpResponse.json(agentTickets);
  }),

  // PUT resolve ticket
  http.put("/api/tickets/resolve/:id", ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
      id: Number(id),
      subject: "Resolved ticket",
      requester: "Requester",
      priority: "medium",
      status: "Resolved"
    });
  }),

  // GET team stats
  http.get("/api/stats/team", () => {
    return HttpResponse.json(teamStats);
  }),

  // GET recent activity
  http.get("/api/activity/recent", () => {
    return HttpResponse.json(recentActivity);
  }),

  // GET agent tickets queue
  http.get("/api/agent/tickets/queue", () => {
    return HttpResponse.json([
      { id: "TKT-2214", subject: "SSO login fails intermittently for EU-region users", requester: "Rina Kapoor", category: "Technical", priority: "Urgent", status: "In Progress", slaText: "1h 42m", assignee: "PS", slaPercentage: 85 },
      { id: "TKT-2213", subject: "Invoice #4471 shows incorrect tax amount", requester: "Marcus Yu", category: "Billing", priority: "High", status: "Triaged", assignee: null, slaPercentage: 65 },
      { id: "TKT-2212", subject: "Cannot reset password — link expired immediately", requester: "Wei Chen", category: "Account Access", priority: "Urgent", status: "Open", assignee: "AK", slaPercentage: 90 },
    ]);
  }),

  // POST assign tickets
  http.post("/api/agent/tickets/assign", () => {
    return HttpResponse.json({ success: true });
  }),

  // POST bulk close tickets
  http.post("/api/agent/tickets/bulk-close", () => {
    return HttpResponse.json({ success: true });
  }),

  // GET agent tickets my
  http.get("/api/agent/tickets/my", () => {
    return HttpResponse.json([
      { id: "TKT-2214", subject: "SSO login fails intermittently for EU-region users", requester: "Rina Kapoor", category: "Technical", priority: "Urgent", status: "In Progress", slaText: "1h 42m", assignee: "PS", slaPercentage: 85 },
    ]);
  }),

  // GET agent leaderboard
  http.get("/api/agent/leaderboard", () => {
    return HttpResponse.json({
      userStats: { rank: 3, points: 1240, streak: 6, badges: 5 },
      rankings: [
        { rank: 1, name: "Arjun Kulkarni", avatar: "AK", streak: "9-day streak", points: 1860, badges: ["🥇"] },
        { rank: 2, name: "Meera Suresh", avatar: "MS", streak: "4-day streak", points: 1510, badges: ["🥈"] },
        { rank: 3, name: "Priya Shah (you)", avatar: "PS", streak: "6-day streak", points: 1240, badges: ["⚡"] },
      ]
    });
  })
];
