import { describe, expect, it } from "vitest";
import { parsePatientFilters } from "@/utils/patientFilters";

describe("parsePatientFilters", () => {
  it("returns the unfiltered defaults for an empty query", () => {
    expect(parsePatientFilters(new URLSearchParams())).toEqual({
      search: "",
      district: "all",
      riskFilter: "all",
      page: 0,
    });
  });

  it("reads a full filter set", () => {
    const params = new URLSearchParams("q=p01&district=Central&risk=High&page=2");
    expect(parsePatientFilters(params)).toEqual({
      search: "p01",
      district: "Central",
      riskFilter: "High",
      page: 2,
    });
  });

  it("ignores unknown risk values and malformed pages", () => {
    const params = new URLSearchParams("risk=apocalyptic&page=-3");
    expect(parsePatientFilters(params).riskFilter).toBe("all");
    expect(parsePatientFilters(params).page).toBe(0);
    expect(parsePatientFilters(new URLSearchParams("page=abc")).page).toBe(0);
  });
});
