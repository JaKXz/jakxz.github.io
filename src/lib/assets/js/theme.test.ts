import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";

import {
  applyTheme,
  getStoredTheme,
  resolveTheme,
  saveTheme,
  theme,
  transitionTheme,
  type ThemeRoot,
} from "./theme.svelte.ts";

test("uses a valid saved theme before the system preference", () => {
  expect(resolveTheme("light", true)).toBe("light");
  expect(resolveTheme("dark", false)).toBe("dark");
});

describe("animated theme changes", () => {
  let properties: Map<string, string>;
  let root: NonNullable<Parameters<typeof transitionTheme>[1]>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      setTimeout(() => callback(0), 16),
    );
    vi.stubGlobal("cancelAnimationFrame", clearTimeout);
    properties = new Map();
    root = {
      dataset: { theme: "light" },
      style: {
        colorScheme: "light",
        setProperty: (name: string, value: string | null) => {
          properties.set(name, value ?? "");
        },
        removeProperty: (name: string) => {
          const previous = properties.get(name) ?? "";
          properties.delete(name);
          return previous;
        },
      },
      getAnimations: () => [],
    };
    applyTheme("light", root);
  });

  afterEach(() => {
    vi.runAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("applies the theme immediately and restores interaction timing after styles resolve", () => {
    const resolveStyles = vi.spyOn(root, "getAnimations");

    transitionTheme("dark", root, false);

    expect(root.dataset.theme).toBe("dark");
    expect(root.style.colorScheme).toBe("dark");
    expect(theme.current).toBe("dark");
    expect(theme.transitionDuration).toBe(400);
    expect(properties.get("--theme-transition-duration")).toBe("400ms");

    vi.advanceTimersByTime(16);

    expect(resolveStyles).toHaveBeenCalledWith({ subtree: true });
    expect(properties.get("--theme-transition-duration")).toBe("400ms");

    vi.advanceTimersByTime(16);

    expect(properties.has("--theme-transition-duration")).toBe(false);
    expect(theme.transitionDuration).toBe(0);
    expect(theme.current).toBe("dark");
  });

  test("an older request cannot clear a newer request's timing", () => {
    transitionTheme("dark", root, false);
    vi.advanceTimersByTime(16);

    transitionTheme("light", root, false);
    vi.advanceTimersByTime(16);

    expect(theme.current).toBe("light");
    expect(properties.get("--theme-transition-duration")).toBe("400ms");

    vi.advanceTimersByTime(16);

    expect(properties.has("--theme-transition-duration")).toBe(false);
    expect(theme.transitionDuration).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  test("reduced motion overrides even the controls' normal transition durations", () => {
    transitionTheme("dark", root, true);

    expect(theme.current).toBe("dark");
    expect(theme.transitionDuration).toBe(0);
    expect(properties.get("--theme-transition-duration")).toBe("0ms");

    vi.runAllTimers();

    expect(properties.has("--theme-transition-duration")).toBe(false);
  });

  test("requesting the active theme does not arm a transition", () => {
    transitionTheme("light", root, false);

    expect(theme.current).toBe("light");
    expect(properties.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  test("requesting the active theme leaves its pending transition setup intact", () => {
    transitionTheme("dark", root, false);
    vi.advanceTimersByTime(16);

    transitionTheme("dark", root, false);
    vi.advanceTimersByTime(16);

    expect(properties.size).toBe(0);
    expect(theme.current).toBe("dark");
    expect(vi.getTimerCount()).toBe(0);
  });
});

test("uses the system preference when no valid theme is saved", () => {
  expect(resolveTheme(null, true)).toBe("dark");
  expect(resolveTheme("sepia", false)).toBe("light");
});

test("reads and writes the theme through the supplied storage", () => {
  const values = new Map<string, string>();
  const storage: Pick<Storage, "getItem" | "setItem"> = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };

  saveTheme("dark", storage);

  const storedTheme = getStoredTheme(storage);

  expect(storedTheme).toBe("dark");
});

test("continues when storage is unavailable", () => {
  const storage = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };

  const storedTheme = getStoredTheme(storage);

  expect(storedTheme).toBeNull();
  expect(() => saveTheme("dark", storage)).not.toThrow();
});

test("applies theme state to the document root contract", () => {
  const root: ThemeRoot = { dataset: {}, style: {} };

  applyTheme("dark", root);

  expect(root.dataset.theme).toBe("dark");
  expect(root.style.colorScheme).toBe("dark");
});

describe("blocked browser storage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("continues when accessing localStorage itself throws", () => {
    const storageAccess = vi.spyOn(globalThis, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    const storedTheme = getStoredTheme();
    saveTheme("dark");

    expect(storedTheme).toBeNull();
    expect(storageAccess).toHaveBeenCalledTimes(2);
  });
});
