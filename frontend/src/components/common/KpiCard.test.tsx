import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import KpiCard from "@/components/common/KpiCard";

describe("KpiCard", () => {
  it("renders label, value and hint", () => {
    render(
      <MemoryRouter>
        <KpiCard label="Total Hospitals" value="663" hint="Delhi facilities" />
      </MemoryRouter>,
    );
    expect(screen.getByText("Total Hospitals")).toBeInTheDocument();
    expect(screen.getByText("663")).toBeInTheDocument();
    expect(screen.getByText("Delhi facilities")).toBeInTheDocument();
  });

  it("renders a badge when provided", () => {
    render(
      <MemoryRouter>
        <KpiCard
          label="Average AQI"
          value="105"
          badge={{ label: "Moderate", className: "badge-amber" }}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("Moderate")).toBeInTheDocument();
  });

  it("links to a route when 'to' is set", () => {
    render(
      <MemoryRouter>
        <KpiCard label="Patients Linked" value="50" to="/patients" />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/patients");
  });
});
