import { describe, expect, it } from "vitest";
import {
  aqiBand,
  cx,
  fmtCoord,
  fmtInt,
  fmtPct,
  fmtScore,
  occupancyTone,
  riskBadgeClass,
  toneBarClass,
} from "@/utils/format";

describe("aqiBand (CPCB National AQI bands)", () => {
  it("returns No data for missing values", () => {
    for (const v of [null, undefined]) {
      expect(aqiBand(v).label).toBe("No data");
      expect(aqiBand(v).badgeClass).toBe("badge-slate");
    }
  });

  it("maps CPCB band boundaries correctly", () => {
    const cases: Array<[number, string]> = [
      [0, "Good"],
      [50, "Good"],
      [51, "Satisfactory"],
      [100, "Satisfactory"],
      [101, "Moderate"],
      [200, "Moderate"],
      [201, "Poor"],
      [300, "Poor"],
      [301, "Very Poor"],
      [400, "Very Poor"],
      [401, "Severe"],
      [999, "Severe"],
    ];
    for (const [aqi, label] of cases) {
      expect(aqiBand(aqi).label).toBe(label);
    }
  });

  it("keeps badge and dot colors consistent within a band", () => {
    expect(aqiBand(300).badgeClass).toBe("badge-orange");
    expect(aqiBand(300).dotClass).toBe("bg-orange-400");
    expect(aqiBand(350).badgeClass).toBe("badge-red");
    expect(aqiBand(350).dotClass).toBe("bg-red-500");
  });
});

describe("occupancyTone", () => {
  it("thresholds at 75 and 90", () => {
    expect(occupancyTone(0)).toBe("ok");
    expect(occupancyTone(74.9)).toBe("ok");
    expect(occupancyTone(75)).toBe("warn");
    expect(occupancyTone(89.9)).toBe("warn");
    expect(occupancyTone(90)).toBe("high");
    expect(toneBarClass[occupancyTone(95)]).toBe("bg-red-500");
  });
});

describe("number formatters", () => {
  it("render an en dash for nullish values", () => {
    expect(fmtInt(null)).toBe("–");
    expect(fmtPct(undefined)).toBe("–");
    expect(fmtScore(null)).toBe("–");
    expect(fmtCoord(undefined)).toBe("–");
  });

  it("format real values", () => {
    expect(fmtInt(6284)).toBe("6,284");
    expect(fmtPct(23.456)).toBe("23.5%");
    expect(fmtPct(23.456, 0)).toBe("23%");
    expect(fmtScore(0.4832)).toBe("0.48");
    expect(fmtCoord(28.61394)).toBe("28.6139");
  });
});

describe("riskBadgeClass", () => {
  it("maps known categories and falls back for unknown ones", () => {
    expect(riskBadgeClass("Low")).toBe("badge-emerald");
    expect(riskBadgeClass("Moderate")).toBe("badge-amber");
    expect(riskBadgeClass("High")).toBe("badge-red");
    expect(riskBadgeClass("Critical" as never)).toBe("badge-slate");
  });
});

describe("cx", () => {
  it("joins truthy class names", () => {
    expect(cx("a", false, null, undefined, "b")).toBe("a b");
  });
});
