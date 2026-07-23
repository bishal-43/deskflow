import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../../mocks/server";
import { ConfigProvider, useConfig } from "@/context/ConfigContext";
import { showToast } from "@/components/ui/Toast";

vi.mock("@/components/ui/Toast", () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe("ConfigContext Integrations", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("handles fetch configuration failure gracefully", async () => {
    server.use(
      http.get("/api/admin/config", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    const wrapper = ({ children }) => <ConfigProvider>{children}</ConfigProvider>;
    const { result } = renderHook(() => useConfig(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe("Unable to load configuration. Please try again.");
    expect(showToast.error).toHaveBeenCalledWith("Failed to load configuration");
  });

  it("handles saveActiveConfig failure and returns false", async () => {
    const wrapper = ({ children }) => <ConfigProvider>{children}</ConfigProvider>;
    const { result } = renderHook(() => useConfig(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Induce error during save
    server.use(
      http.put("/api/admin/config/slas", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    // Make state dirty
    act(() => {
      result.current.updateDraftSla("Critical", { firstResponseTime: 99 });
    });

    let success;
    await act(async () => {
      success = await result.current.saveActiveConfig();
    });

    expect(success).toBe(false);
    expect(showToast.error).toHaveBeenCalledWith("Failed to save configuration.");
  });
});
