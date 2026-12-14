import { render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Deferred from "@/components/common/Deferred";

type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;

function stubObserver(trigger: "intersect" | "never") {
  const callbacks: ObserverCallback[] = [];
  class FakeObserver {
    constructor(cb: ObserverCallback) {
      callbacks.push(cb);
    }
    observe() {}
    disconnect() {}
    unobserve() {}
  }
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  return {
    fire(isIntersecting: boolean) {
      act(() => {
        callbacks.forEach((cb) => cb([{ isIntersecting }]));
      });
    },
    trigger,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Deferred", () => {
  it("renders the fallback until the section is in range", () => {
    const observer = stubObserver("never");
    render(
      <Deferred fallback={<p>placeholder</p>}>
        <p>heavy content</p>
      </Deferred>,
    );
    expect(screen.getByText("placeholder")).toBeTruthy();
    expect(screen.queryByText("heavy content")).toBeNull();

    observer.fire(true);
    expect(screen.getByText("heavy content")).toBeTruthy();
  });

  it("keeps the fallback while still out of range", () => {
    const observer = stubObserver("never");
    render(
      <Deferred fallback={<p>placeholder</p>}>
        <p>heavy content</p>
      </Deferred>,
    );
    observer.fire(false);
    expect(screen.queryByText("heavy content")).toBeNull();
  });

  it("mounts immediately when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(
      <Deferred fallback={<p>placeholder</p>}>
        <p>heavy content</p>
      </Deferred>,
    );
    expect(screen.getByText("heavy content")).toBeTruthy();
  });
});
