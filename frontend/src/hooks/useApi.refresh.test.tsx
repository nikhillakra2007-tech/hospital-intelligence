import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RefreshProvider, useRefresh } from "@/context/refresh";
import { useApi } from "@/hooks/useApi";

describe("useApi with the page refresh", () => {
  it("re-runs every mounted query when the page is refreshed", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true });
    const { result } = renderHook(
      () => ({ api: useApi(fetcher, []), page: useRefresh() }),
      { wrapper: RefreshProvider },
    );

    await waitFor(() => expect(result.current.api.loading).toBe(false));
    expect(fetcher).toHaveBeenCalledTimes(1);

    act(() => result.current.page.refresh());

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.api.loading).toBe(false));
    expect(result.current.api.data).toEqual({ ok: true });
  });

  it("keeps queries independent of the refresh nonce when they pass their own deps", async () => {
    const fetcher = vi.fn().mockResolvedValue([1, 2, 3]);
    const { result } = renderHook(() => useApi(fetcher, ["patients"]), { wrapper: RefreshProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual([1, 2, 3]);
  });
});
