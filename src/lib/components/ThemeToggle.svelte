<script lang="ts">
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";

  import {
    applyTheme,
    getStoredTheme,
    resolveTheme,
    saveTheme,
    transitionTheme,
    theme as themeState,
    type Theme,
  } from "#assets/js/theme.svelte.ts";

  let theme = $state<Theme>("light");
  let followsSystem = true;

  let nextTheme = $derived<Theme>(theme === "dark" ? "light" : "dark");

  onMount(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const storedTheme = getStoredTheme();
    followsSystem = storedTheme !== "light" && storedTheme !== "dark";

    theme = resolveTheme(
      document.documentElement.dataset.theme || storedTheme,
      colorScheme.matches,
    );
    applyTheme(theme);

    const followSystemTheme = (event: MediaQueryListEvent) => {
      if (followsSystem) {
        theme = resolveTheme(null, event.matches);
        transitionTheme(theme);
      }
    };

    colorScheme.addEventListener("change", followSystemTheme);

    return () => colorScheme.removeEventListener("change", followSystemTheme);
  });

  function toggleTheme() {
    theme = nextTheme;
    followsSystem = false;
    transitionTheme(theme);
    saveTheme(theme);
  }
</script>

<button
  type="button"
  class="theme-toggle rounded-1 m-0 inline-grid h-8 w-8 shrink-0 cursor-pointer place-items-center border-none bg-[var(--sheet)] p-0 text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:border-[var(--accent)]"
  aria-label={`Switch to ${nextTheme} theme`}
  title={`Switch to ${nextTheme} theme`}
  aria-pressed={theme === "dark"}
  onclick={toggleTheme}
>
  {#if theme === "dark"}
    <span
      class="i-radix-icons-sun h-4 w-4"
      aria-hidden="true"
      transition:fade={{ duration: themeState.transitionDuration }}
    ></span>
  {:else}
    <span
      class="i-radix-icons-moon h-4 w-4"
      aria-hidden="true"
      transition:fade={{ duration: themeState.transitionDuration }}
    ></span>
  {/if}
</button>

<style>
  .theme-toggle {
    --theme-interaction-duration: 150ms;
  }

  .theme-toggle span {
    grid-area: 1 / 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .theme-toggle {
      transition: none;
    }
  }
</style>
