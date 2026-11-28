import { describe, expect, it } from "vitest";
import {
  geoLabel,
  hospitalRiskMeta,
  rankHospitals,
  relevanceScore,
} from "@/utils/searchRanking";
import type { Hospital } from "@/types";

function hospital(partial: Partial<Hospital>): Hospital {
  return partial as Hospital;
}

describe("relevanceScore", () => {
  const aiims = hospital({
    hospital_name: "AIIMS New Delhi",
    locality: "Ansari Nagar",
    district: "South Delhi",
  });

  it("rejects blank queries", () => {
    expect(relevanceScore(aiims, "  ")).toBe(-1);
  });

  it("ranks exact > prefix > word-prefix > contains", () => {
    expect(relevanceScore(aiims, "aiims new delhi")).toBe(100);
    expect(relevanceScore(aiims, "aiims new")).toBe(90);
    expect(relevanceScore(aiims, "delhi")).toBe(70); // word "Delhi" starts with query
    expect(relevanceScore(aiims, "ims new")).toBe(60); // substring inside name
  });

  it("falls back to locality then district", () => {
    expect(relevanceScore(aiims, "ansari")).toBe(40);
    expect(relevanceScore(aiims, "south del")).toBe(30);
    expect(relevanceScore(aiims, "kanpur")).toBe(-1);
  });
});

describe("rankHospitals", () => {
  it("filters non-matches and sorts by relevance then name", () => {
    const list = [
      hospital({ hospital_name: "Batra Hospital", locality: "Tughlakabad", district: "South East" }),
      hospital({ hospital_name: "AIIMS New Delhi", locality: "Ansari Nagar", district: "South Delhi" }),
      hospital({ hospital_name: "AIIMS Trauma Centre", locality: "Ansari Nagar", district: "South Delhi" }),
    ];
    const ranked = rankHospitals(list, "aiims");
    expect(ranked.map((r) => r.hospital_name)).toEqual([
      "AIIMS New Delhi",
      "AIIMS Trauma Centre",
    ]);
    expect(ranked.every((r) => r._rank >= 70)).toBe(true);
  });
});

describe("geoLabel", () => {
  it("joins locality and district, skipping empties", () => {
    expect(geoLabel({ locality: "Rohini", district: "North West" })).toBe("Rohini · North West");
    expect(geoLabel({ locality: null, district: "East" })).toBe("East");
    expect(geoLabel({})).toBe("");
  });
});

describe("hospitalRiskMeta", () => {
  it("returns null without a model score", () => {
    expect(hospitalRiskMeta({})).toBeNull();
    expect(hospitalRiskMeta({ avg_ml_score: null })).toBeNull();
  });

  it("bands scores at 0.4 and 0.7", () => {
    expect(hospitalRiskMeta({ avg_ml_score: 0.39 })?.label).toBe("Low");
    expect(hospitalRiskMeta({ avg_ml_score: 0.4 })?.label).toBe("Moderate");
    expect(hospitalRiskMeta({ avg_ml_score: 0.7 })?.label).toBe("High risk");
    expect(hospitalRiskMeta({ avg_ml_score: 0.7 })?.badgeClass).toBe("badge-red");
  });
});
