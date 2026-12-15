import { describe, expect, it } from "vitest";
import { backendStatusLabel } from "@/utils/backendStatus";

describe("backendStatusLabel", () => {
  it("reports the settled states", () => {
    expect(backendStatusLabel("online", false)).toBe("Backend online");
    expect(backendStatusLabel("offline", true)).toBe("Backend offline");
  });

  it("starts with a neutral check label", () => {
    expect(backendStatusLabel("checking", false)).toBe("Checking backend");
  });

  it("explains the wait once the check drags on", () => {
    expect(backendStatusLabel("checking", true)).toBe("Backend waking up…");
  });
});
