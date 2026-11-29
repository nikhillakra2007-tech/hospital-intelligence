import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";

const getMock = vi.hoisted(() => vi.fn());
vi.mock("@/services/api", () => ({
  api: { get: getMock },
  extractErrorMessage: (e: unknown) => String(e),
}));

import { useBackendStatus } from "@/hooks/useApi";

describe("useBackendStatus", () => {
  beforeEach(() => {
    getMock.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reports online when /health succeeds", async () => {
    getMock.mockResolvedValue({ data: { status: "ok" } });
    const { result } = renderHook(() => useBackendStatus());
    expect(result.current).toBe("checking");
    await waitFor(() => expect(result.current).toBe("online"));
    expect(getMock).toHaveBeenCalledWith("/health", { timeout: 10_000 });
  });

  it("reports offline when /health fails, then recovers on retry", async () => {
    vi.useFakeTimers();
    getMock.mockRejectedValueOnce(new Error("down"));
    const { result } = renderHook(() => useBackendStatus());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(result.current).toBe("offline");

    // Backend wakes up: the 8s retry should flip the badge back to online.
    getMock.mockResolvedValueOnce({ data: { status: "ok" } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8_000);
    });
    expect(result.current).toBe("online");
  });
});
