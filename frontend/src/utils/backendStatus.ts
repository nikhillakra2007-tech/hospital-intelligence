export type BackendStatus = "online" | "checking" | "offline";

export const BACKEND_WAKEUP_HINT =
  "The demo backend runs on a free tier and sleeps when idle, so the first request can take up to about 30 seconds.";

/**
 * Label for the header status badge. A cold free-tier backend answers slowly,
 * so once the check has been running a while say what is happening instead of
 * leaving "Checking backend" on screen indefinitely.
 */
export function backendStatusLabel(status: BackendStatus, waking: boolean): string {
  if (status === "online") return "Backend online";
  if (status === "offline") return "Backend offline";
  return waking ? "Backend waking up…" : "Checking backend";
}
