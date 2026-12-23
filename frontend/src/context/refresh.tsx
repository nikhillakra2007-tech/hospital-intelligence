import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface RefreshContextValue {
  /** Bumped by refresh(); every mounted useApi() includes it in its deps. */
  nonce: number;
  refresh: () => void;
}

const RefreshContext = createContext<RefreshContextValue>({
  nonce: 0,
  refresh: () => {},
});

/**
 * One refresh action for the whole page. A visitor who wants current numbers
 * had to reload the browser tab, which also threw away scroll position, the
 * open panel and the theme toggle animation; this re-runs the queries the page
 * already has instead.
 */
export function RefreshProvider({ children }: { children: ReactNode }) {
  const [nonce, setNonce] = useState(0);
  const refresh = useCallback(() => setNonce((value) => value + 1), []);
  const value = useMemo(() => ({ nonce, refresh }), [nonce, refresh]);
  return <RefreshContext.Provider value={value}>{children}</RefreshContext.Provider>;
}

export function useRefresh(): RefreshContextValue {
  return useContext(RefreshContext);
}
