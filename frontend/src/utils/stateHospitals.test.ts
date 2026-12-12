import { describe, expect, it } from "vitest";
import { filterStateHospitals, resolveStateSlug, stateBounds } from "@/utils/stateHospitals";
import { INDIA_STATES } from "@/data/indiaStates";
import type { StateHospital } from "@/data/indiaStates";

const h = (n: string | null, la = 19.07, lo = 72.87): StateHospital => ({ n, la, lo });

describe("INDIA_STATES dataset index", () => {
  it("covers all 36 states and union territories", () => {
    expect(INDIA_STATES).toHaveLength(36);
    const slugs = new Set(INDIA_STATES.map((s) => s.slug));
    expect(slugs.size).toBe(36);
    for (const s of INDIA_STATES) {
      expect(s.count).toBeGreaterThan(0);
      expect(s.name.length).toBeGreaterThan(0);
    }
  });

  it("includes the major states and Delhi", () => {
    const names = INDIA_STATES.map((s) => s.name);
    for (const expected of ["Maharashtra", "Tamil Nadu", "Uttar Pradesh", "Delhi", "Kerala"]) {
      expect(names).toContain(expected);
    }
  });
});

describe("filterStateHospitals", () => {
  const hospitals = [h("AIIMS Nagpur"), h("Lilavati Hospital"), h(null), h("aiims Raipur")];

  it("returns everything on a blank query, including unnamed", () => {
    expect(filterStateHospitals(hospitals, "  ")).toHaveLength(4);
  });

  it("matches case-insensitively by name substring", () => {
    const out = filterStateHospitals(hospitals, "aiims");
    expect(out.map((x) => x.n)).toEqual(["AIIMS Nagpur", "aiims Raipur"]);
  });

  it("excludes unnamed hospitals while searching", () => {
    expect(filterStateHospitals(hospitals, "hospital").every((x) => x.n != null)).toBe(true);
  });

  it("returns empty when nothing matches", () => {
    expect(filterStateHospitals(hospitals, "zzz")).toHaveLength(0);
  });
});

describe("stateBounds", () => {
  it("returns null for empty data", () => {
    expect(stateBounds([])).toBeNull();
  });

  it("computes center and extents", () => {
    const b = stateBounds([h("a", 18, 72), h("b", 20, 76)]);
    expect(b).not.toBeNull();
    expect(b!.center).toEqual([19, 74]);
    expect(b!.minLo).toBe(72);
    expect(b!.maxLo).toBe(76);
  });
});

describe("resolveStateSlug", () => {
  const known = ["maharashtra", "kerala", "delhi"];

  it("keeps a known slug", () => {
    expect(resolveStateSlug("kerala", known, "maharashtra")).toBe("kerala");
  });

  it("falls back for missing or unknown slugs", () => {
    expect(resolveStateSlug(null, known, "maharashtra")).toBe("maharashtra");
    expect(resolveStateSlug("", known, "maharashtra")).toBe("maharashtra");
    expect(resolveStateSlug("atlantis", known, "maharashtra")).toBe("maharashtra");
  });

  it("normalises case and surrounding whitespace", () => {
    expect(resolveStateSlug("  Kerala ", known, "maharashtra")).toBe("kerala");
  });
});
