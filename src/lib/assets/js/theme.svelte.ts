import { browser } from "$app/env";

export const THEME_STORAGE_KEY = "theme";
export const THEME_TRANSITION_DURATION = 400;

export type Theme = "light" | "dark";
export interface ThemeRoot {
  dataset: { theme?: string };
  style: { colorScheme?: string };
}

interface ThemeTransitionRoot extends ThemeRoot {
  style: Pick<CSSStyleDeclaration, "colorScheme" | "setProperty" | "removeProperty">;
  getAnimations: Element["getAnimations"];
}

export let theme = $state({
  current: resolveTheme(
    getStoredTheme(),
    browser && window.matchMedia("(prefers-color-scheme: dark)").matches,
  ),
  transitionDuration: 0,
});

let finishTransitionSetup: (() => void) | undefined;

/** Arm appearance transitions for one style change, then restore interaction timings. */
export function transitionTheme(
  nextTheme: Theme,
  root: ThemeTransitionRoot = document.documentElement,
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
) {
  if (root.dataset.theme === nextTheme) return;

  finishTransitionSetup?.();
  theme.transitionDuration = reducedMotion ? 0 : THEME_TRANSITION_DURATION;
  root.style.setProperty("--theme-transition-duration", `${theme.transitionDuration}ms`);
  applyTheme(nextTheme, root);

  let frame = requestAnimationFrame(() => {
    // Resolve the new styles after Svelte has updated the photo and toggle icon.
    // Running transitions retain their timing when the duration variable is removed.
    root.getAnimations({ subtree: true });
    frame = requestAnimationFrame(finish);
  });

  function finish() {
    cancelAnimationFrame(frame);
    root.style.removeProperty("--theme-transition-duration");
    theme.transitionDuration = 0;
    finishTransitionSetup = undefined;
  }

  finishTransitionSetup = finish;
}

export function resolveTheme(storedTheme: string | null | undefined, prefersDark = false): Theme {
  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return prefersDark ? "dark" : "light";
}

export function getStoredTheme(storage?: Pick<Storage, "getItem">) {
  try {
    return (storage ?? localStorage).getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme, storage?: Pick<Storage, "setItem">) {
  try {
    (storage ?? localStorage).setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The active theme still applies when storage is unavailable.
  }
}

export function applyTheme(nextTheme: Theme, root: ThemeRoot = document.documentElement) {
  theme.current = nextTheme;
  root.dataset.theme = nextTheme;
  root.style.colorScheme = nextTheme;
}
