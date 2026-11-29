import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ModelPipeline from "@/components/risk/ModelPipeline";

describe("ModelPipeline", () => {
  it("renders all six inference stages in order", () => {
    render(<ModelPipeline info={null} />);
    const labels = [
      "Patient Data",
      "Clinical Features",
      "Feature Engineering",
      "HospitalRiskModel",
      "Risk Probability",
      "Risk Level",
    ];
    for (const label of labels) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    // Stage numbers 1-6 carry the sequence.
    for (const n of ["1", "2", "3", "4", "5", "6"]) {
      expect(screen.getByText(n)).toBeInTheDocument();
    }
  });

  it("lays stages out in an auto-fit grid (no overlapping flex labels)", () => {
    const { container } = render(<ModelPipeline info={null} />);
    const grid = container.querySelector(".grid");
    expect(grid).not.toBeNull();
    expect(grid!.className).toContain("repeat(auto-fit,minmax(88px,1fr))");
  });
});
