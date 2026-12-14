import { useEffect, useRef, useState, type ReactNode } from "react";

interface DeferredProps {
  children: ReactNode;
  /** How far outside the viewport to start mounting, in px. */
  rootMargin?: string;
  /** Shown until the section comes into range. */
  fallback?: ReactNode;
}

/**
 * Mounts its children only once the wrapper is near the viewport, so heavy
 * below-the-fold bundles (Leaflet, charts) stay off the first load.
 * Falls back to mounting immediately where IntersectionObserver is missing.
 */
export default function Deferred({
  children,
  rootMargin = "200px",
  fallback = null,
}: DeferredProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, visible]);

  return <div ref={ref}>{visible ? children : fallback}</div>;
}
