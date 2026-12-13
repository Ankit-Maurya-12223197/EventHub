import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Mock the browser matchMedia API for jsdom.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,

  value: (query) => ({
    matches: false,
    media: query,
    onchange: null,

    addListener: vi.fn(),
    removeListener: vi.fn(),

    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),

    dispatchEvent: vi.fn(),
  }),
});

afterEach(() => {
  cleanup();

  vi.restoreAllMocks();
  vi.unstubAllGlobals();

  localStorage.clear();
});

if (
  typeof HTMLDialogElement.prototype.showModal
  !== "function"
) {
  HTMLDialogElement.prototype.showModal =
    function () {
      this.setAttribute("open", "");
    };
}

if (
  typeof HTMLDialogElement.prototype.close
  !== "function"
) {
  HTMLDialogElement.prototype.close =
    function () {
      this.removeAttribute("open");
    };
}