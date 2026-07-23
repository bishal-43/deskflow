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
  })
];
