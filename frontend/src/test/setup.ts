import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// globals are disabled in vitest config, so wire up RTL cleanup explicitly.
afterEach(() => {
  cleanup();
});
