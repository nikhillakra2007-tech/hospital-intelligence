import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "@/components/common/ErrorBoundary";

let failNextRender = true;

function FlakyPage() {
  if (failNextRender) throw new Error("unexpected payload");
  return <p>Page content recovered</p>;
}

function renderInRouter(ui: React.ReactNode) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

beforeEach(() => {
  failNextRender = true;
  // React logs the caught error; keep the test output readable.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ErrorBoundary", () => {
  it("renders its children when nothing throws", () => {
    failNextRender = false;
    renderInRouter(
      <ErrorBoundary>
        <p>Page content recovered</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText("Page content recovered")).toBeTruthy();
  });

  it("shows a recoverable message instead of a blank screen", () => {
    renderInRouter(
      <ErrorBoundary>
        <FlakyPage />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText(/unexpected payload/)).toBeTruthy();
    expect(screen.getByText(/Back to the dashboard/)).toBeTruthy();
  });

  it("re-renders the page after retrying", () => {
    renderInRouter(
      <ErrorBoundary>
        <FlakyPage />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    failNextRender = false;
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(screen.getByText("Page content recovered")).toBeTruthy();
  });
});
