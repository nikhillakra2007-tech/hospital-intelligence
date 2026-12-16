import { render, screen, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoadingState } from "@/components/common/states";
import { BACKEND_WAKEUP_HINT } from "@/utils/backendStatus";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("LoadingState", () => {
  it("shows only the label at first", () => {
    render(<LoadingState label="Loading patients…" />);
    expect(screen.getByText("Loading patients…")).toBeTruthy();
    expect(screen.queryByText(BACKEND_WAKEUP_HINT)).toBeNull();
  });

  it("explains the wait once it drags on", () => {
    render(<LoadingState label="Loading patients…" hintAfterSeconds={4} />);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText(BACKEND_WAKEUP_HINT)).toBeTruthy();
  });

  it("does not add the note when unmounted early", () => {
    const { unmount } = render(<LoadingState label="Loading…" hintAfterSeconds={2} />);
    unmount();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByText(BACKEND_WAKEUP_HINT)).toBeNull();
  });
});
