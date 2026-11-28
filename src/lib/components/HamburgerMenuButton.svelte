<script lang="ts">
  import { onMount, tick } from "svelte";

  import { isMenuOpen } from "#assets/js/store.ts";
  import HamburgerSVG from "./svg/HamburgerSVG.svelte";
  import XSVG from "./svg/XSVG.svelte";

  let { closeOnly = false } = $props();
  let button: HTMLButtonElement | undefined;

  onMount(() => {
    if (closeOnly) button?.focus();
  });

  async function toggleIsMenuOpen() {
    const willOpen = !$isMenuOpen;
    isMenuOpen.set(willOpen);

    if (!willOpen) {
      await tick();
      document.querySelector<HTMLButtonElement>("header .menu-button")?.focus();
    }
  }
</script>

<button
  bind:this={button}
  onclick={toggleIsMenuOpen}
  aria-controls="mobile-navigation"
  aria-expanded={closeOnly ? undefined : $isMenuOpen}
  aria-label={closeOnly ? "Close navigation" : "Open navigation"}
  class="menu-button inline-grid h-10 w-10 cursor-pointer place-items-center border-none bg-[var(--sheet)] p-0 text-[var(--ink)] [--theme-interaction-duration:150ms] hover:border-[var(--accent)] hover:text-[var(--accent)] sm:hidden"
  tabindex={$isMenuOpen || !closeOnly ? 0 : -1}
>
  {#if closeOnly}
    <XSVG />
  {:else}
    <HamburgerSVG />
  {/if}
</button>

<style>
  .menu-button :global(svg) {
    width: 1.35rem;
    height: 1.35rem;
  }

  .menu-button:focus-visible {
    outline: 3px solid var(--focus-ring);
    outline-offset: 3px;
  }
</style>
