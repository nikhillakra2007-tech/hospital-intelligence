export type RiskFilter = "all" | "High" | "Moderate" | "Low" | "unassessed";

const RISK_VALUES: RiskFilter[] = ["High", "Moderate", "Low", "unassessed"];

/**
 * Reads the patient registry filters from the URL. Unknown or malformed values
 * fall back to the unfiltered view instead of producing an empty list.
 */
export function parsePatientFilters(params: URLSearchParams): {
  search: string;
  district: string;
  riskFilter: RiskFilter;
  page: number;
} {
  const rawRisk = params.get("risk") ?? "all";
  const riskFilter = RISK_VALUES.includes(rawRisk as RiskFilter)
    ? (rawRisk as RiskFilter)
    : "all";
  const parsedPage = Number.parseInt(params.get("page") ?? "0", 10);
  return {
    search: params.get("q") ?? "",
    district: params.get("district") ?? "all",
    riskFilter,
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 0,
  };
}
