import { AxiosError, type AxiosAdapter } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, getRetryState, subscribeRetryState, type RetryState } from "@/services/api";

function adapterFailingFirst(failures: number, status = 503) {
  let calls = 0;
  const adapter: AxiosAdapter = async (config) => {
    calls += 1;
    if (calls <= failures) {
      throw new AxiosError("failed", "ERR_BAD_RESPONSE", config, null, {
        data: { detail: "starting" },
        status,
        statusText: "Service Unavailable",
        headers: {},
        config,
      });
    }
    return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
  };
  return { adapter, calls: () => calls };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("api retry interceptor", () => {
  it("retries a waking backend instead of failing the panel", async () => {
    const { adapter, calls } = adapterFailingFirst(2);
    const request = api.get("/api/dashboard/summary", { adapter });
    await vi.advanceTimersByTimeAsync(2000);
    await vi.advanceTimersByTimeAsync(4000);
    await expect(request).resolves.toMatchObject({ data: { ok: true } });
    expect(calls()).toBe(3);
  });

  it("gives up after four attempts", async () => {
    const { adapter, calls } = adapterFailingFirst(99);
    const request = api.get("/api/dashboard/summary", { adapter });
    const settled = request.catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(30000);
    const error = await settled;
    expect(error).toBeInstanceOf(AxiosError);
    expect(calls()).toBe(4);
  });

  it("does not retry the health check, which polls on its own", async () => {
    const { adapter, calls } = adapterFailingFirst(1);
    await expect(api.get("/health", { adapter })).rejects.toBeInstanceOf(AxiosError);
    expect(calls()).toBe(1);
  });

  it("retries the intermittent 429 the free-tier backend returns", async () => {
    const { adapter, calls } = adapterFailingFirst(1, 429);
    const request = api.get("/api/dashboard/summary", { adapter });
    await vi.advanceTimersByTimeAsync(2000);
    await expect(request).resolves.toMatchObject({ data: { ok: true } });
    expect(calls()).toBe(2);
  });

  it("reports retry activity so the UI can say it is retrying", async () => {
    const seen: RetryState[] = [];
    const unsubscribe = subscribeRetryState((state) => seen.push(state));
    const { adapter } = adapterFailingFirst(1);
    const request = api.get("/api/dashboard/summary", { adapter });
    await vi.advanceTimersByTimeAsync(0);
    expect(getRetryState()).toMatchObject({ active: true, attempt: 2 });
    await vi.advanceTimersByTimeAsync(2000);
    await request;
    expect(getRetryState().active).toBe(false);
    expect(seen.some((state) => state.active && state.attempt === 2)).toBe(true);
    unsubscribe();
  });

  it("does not retry a 404", async () => {
    const { adapter, calls } = adapterFailingFirst(99, 404);
    await expect(api.get("/api/patients/999", { adapter })).rejects.toBeInstanceOf(AxiosError);
    expect(calls()).toBe(1);
  });
});
