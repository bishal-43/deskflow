import { describe, it, expect } from "vitest";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw";
import {
  fetchEmployeeTickets,
  createTicket,
  fetchAgentTickets,
  resolveTicket,
  fetchTeamStats,
  fetchRecentActivity,
} from "@/services/ticketService";

describe("ticketService", () => {
  it("fetches employee tickets successfully", async () => {
    const data = await fetchEmployeeTickets();
    expect(data.length).toBeGreaterThan(0);
    expect(data[0].subject).toBe("Laptop screen flickering");
  });

  it("creates a new ticket successfully", async () => {
    const newTicket = { subject: "Keyboard broken", priority: "low" };
    const ticket = await createTicket(newTicket);
    expect(ticket.id).toBeDefined();
    expect(ticket.subject).toBe("Keyboard broken");
    expect(ticket.status).toBe("Pending");
  });

  it("fetches agent tickets successfully", async () => {
    const data = await fetchAgentTickets();
    expect(data.length).toBeGreaterThan(0);
    expect(data[0].subject).toBe("Password reset for M. Rao");
  });

  it("resolves a ticket successfully", async () => {
    const resolved = await resolveTicket(102);
    expect(resolved.id).toBe(102);
    expect(resolved.status).toBe("Resolved");
  });

  it("fetches team stats successfully", async () => {
    const stats = await fetchTeamStats();
    expect(stats.totalTickets).toBe(128);
    expect(stats.activeAgents).toBe(6);
  });

  it("fetches recent activity successfully", async () => {
    const activity = await fetchRecentActivity();
    expect(activity.length).toBeGreaterThan(0);
    expect(activity[0].actor).toBe("Priya Nair");
  });

  it("handles team stats fetch failure", async () => {
    server.use(
      http.get("/api/stats/team", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(fetchTeamStats()).rejects.toThrow();
  });

  it("handles recent activity fetch failure", async () => {
    server.use(
      http.get("/api/activity/recent", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(fetchRecentActivity()).rejects.toThrow();
  });

  it("handles agent tickets fetch failure", async () => {
    server.use(
      http.get("/api/tickets/agent", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(fetchAgentTickets()).rejects.toThrow();
  });

  it("handles resolve ticket failure", async () => {
    server.use(
      http.put("/api/tickets/resolve/:id", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(resolveTicket(102)).rejects.toThrow();
  });

  it("handles employee tickets fetch failure", async () => {
    server.use(
      http.get("/api/tickets/employee", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(fetchEmployeeTickets()).rejects.toThrow();
  });

  it("handles create ticket failure", async () => {
    server.use(
      http.post("/api/tickets", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(createTicket({ subject: "broken keyboard", priority: "low" })).rejects.toThrow();
  });
});
