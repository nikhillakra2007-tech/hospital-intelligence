import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRefresh } from "@/context/refresh";
import { api, extractErrorMessage, getRetryState, subscribeRetryState, type RetryState } from "@/services/api";

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
): ApiState<T> & { refetch: () => void } {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [tick, setTick] = useState(0);
  const { nonce } = useRefresh();
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    fetcherRef
      .current()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (active)
          setState({ data: null, loading: false, error: extractErrorMessage(err) });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, nonce]);

  const refetch = useCallback(() => setTick((t) => t + 1), []);

  return { ...state, refetch };
}

/**
 * Live retry activity, so the UI can say "waking up, retrying" instead of
 * leaving a silent skeleton on screen while the backend spins up.
 */
export function useRetryState(): RetryState {
  return useSyncExternalStore(subscribeRetryState, getRetryState, getRetryState);
}

export type BackendStatus = "checking" | "online" | "offline";

const HEALTH_RETRY_MS = 8_000;
const HEALTH_RECHECK_MS = 60_000;

/**
 * Backend reachability for the header badge. Polls the lightweight /health
 * endpoint: a failed check retries quickly (the Render free tier can take
 * ~30-60s to wake from sleep, longer than any single request timeout), and
 * once online it re-checks periodically so the badge recovers by itself.
 */
export function useBackendStatus(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>("checking");

  useEffect(() => {
    let active = true;
    let timer = 0;

    const check = (wasOnline: boolean) => {
      api
        .get("/health", { timeout: 10_000 })
        .then(() => {
          if (!active) return;
          setStatus("online");
          timer = window.setTimeout(() => check(true), HEALTH_RECHECK_MS);
        })
        .catch(() => {
          if (!active) return;
          setStatus("offline");
          // Keep retrying: a sleeping backend wakes within a minute or two.
          timer = window.setTimeout(
            () => check(false),
            wasOnline ? HEALTH_RECHECK_MS : HEALTH_RETRY_MS,
          );
        });
    };

    check(false);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  return status;
}