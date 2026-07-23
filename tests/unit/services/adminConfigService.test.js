import { describe, it, expect, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../../mocks/server";
import {
  fetchAdminConfig,
  saveSlaRules,
  saveCategoryMappings,
} from "@/services/adminConfigService";

describe("adminConfigService", () => {
  it("fetches configuration successfully (200 OK)", async () => {
    const data = await fetchAdminConfig();
    expect(data.slas).toBeDefined();
    expect(data.categories).toBeDefined();
    expect(data.updatedBy).toBe("Admin");
  });

  it("handles HTTP 400 Bad Request error", async () => {
    server.use(
      http.get("/api/admin/config", () => {
        return new HttpResponse(null, { status: 400 });
      })
    );
    await expect(fetchAdminConfig()).rejects.toThrow("HTTP error! status: 400");
  });

  it("handles HTTP 401 Unauthorized error", async () => {
    server.use(
      http.get("/api/admin/config", () => {
        return new HttpResponse(null, { status: 401 });
      })
    );
    await expect(fetchAdminConfig()).rejects.toThrow("HTTP error! status: 401");
  });

  it("handles HTTP 403 Forbidden error", async () => {
    server.use(
      http.get("/api/admin/config", () => {
        return new HttpResponse(null, { status: 403 });
      })
    );
    await expect(fetchAdminConfig()).rejects.toThrow("HTTP error! status: 403");
  });

  it("handles HTTP 500 Server Error", async () => {
    server.use(
      http.get("/api/admin/config", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(fetchAdminConfig()).rejects.toThrow("HTTP error! status: 500");
  });

  it("handles Network Timeout or Connection Failures", async () => {
    server.use(
      http.get("/api/admin/config", () => {
        return HttpResponse.error();
      })
    );
    await expect(fetchAdminConfig()).rejects.toThrow();
  });

  it("saves SLA rules successfully", async () => {
    const updatedSlas = [
      { priority: "Critical", firstResponseTime: 0.5, resolutionTime: 2, escalationTime: 1, autoEscalation: true, status: "Active" },
    ];
    const result = await saveSlaRules(updatedSlas);
    expect(result.success).toBe(true);
    expect(result.config.slas[0].firstResponseTime).toBe(0.5);
  });

  it("handles SLA save error", async () => {
    server.use(
      http.put("/api/admin/config/slas", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );
    await expect(saveSlaRules([])).rejects.toThrow();
  });

  it("saves category mappings successfully", async () => {
    const updatedCategories = [
      { id: "1", category: "Login Issues", description: "Modified", assignedTeam: "IT Support", backupTeam: "Application Support", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Login" },
    ];
    const result = await saveCategoryMappings(updatedCategories);
    expect(result.success).toBe(true);
    expect(result.config.categories[0].description).toBe("Modified");
  });

  it("handles category mappings save error", async () => {
    server.use(
      http.put("/api/admin/config/category-mapping", () => {
        return new HttpResponse(null, { status: 400 });
      })
    );
    await expect(saveCategoryMappings([])).rejects.toThrow();
  });
});
