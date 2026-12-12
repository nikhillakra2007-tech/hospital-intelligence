import type { StateHospital } from "@/data/indiaStates";

/**
 * Case-insensitive substring filter over hospital names. A blank query returns
 * every hospital; unnamed hospitals only appear when no query is active.
 */
export function filterStateHospitals(
  hospitals: StateHospital[],
  rawQuery: string,
): StateHospital[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return hospitals;
  return hospitals.filter((h) => h.n != null && h.n.toLowerCase().includes(q));
}

/** Center + span of a state's hospitals, for framing the map. */
export function stateBounds(
  hospitals: StateHospital[],
): { center: [number, number]; minLa: number; maxLa: number; minLo: number; maxLo: number } | null {
  if (hospitals.length === 0) return null;
  let minLa = 90, maxLa = -90, minLo = 180, maxLo = -180;
  for (const h of hospitals) {
    if (h.la < minLa) minLa = h.la;
    if (h.la > maxLa) maxLa = h.la;
    if (h.lo < minLo) minLo = h.lo;
    if (h.lo > maxLo) maxLo = h.lo;
  }
  return { center: [(minLa + maxLa) / 2, (minLo + maxLo) / 2], minLa, maxLa, minLo, maxLo };
}

/**
 * Resolve a `?state=` value against the known states, falling back to the
 * default state when it is missing or unknown (e.g. a hand-edited link).
 */
export function resolveStateSlug(
  raw: string | null | undefined,
  knownSlugs: readonly string[],
  fallback: string,
): string {
  const slug = (raw ?? "").trim().toLowerCase();
  return knownSlugs.includes(slug) ? slug : fallback;
}
