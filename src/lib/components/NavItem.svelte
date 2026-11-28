<script lang="ts">
  import type { Snippet } from "svelte";
  import { page } from "$app/state";
  import { isMenuOpen } from "#assets/js/store.ts";

  interface Props {
    href: string;
    children: Snippet;
    mobile?: boolean;
  }

  let { href, children, mobile = false }: Props = $props();

  let isCurrentPage = $derived(page.url.pathname.startsWith(href));
</script>

<li>
  <a
    {href}
    data-sveltekit-preload-data="tap"
    onclick={() => isMenuOpen.set(false)}
    class="nav-link font-600 block px-3 py-2 text-sm tracking-wide"
    class:text-2xl={mobile}
    class:active={isCurrentPage}
    aria-current={isCurrentPage ? "page" : undefined}
  >
    {@render children?.()}
  </a>
</li>

<style>
  .nav-link {
    color: var(--ink);
    --theme-color-duration: var(--theme-transition-duration, var(--theme-interaction-duration));
    text-decoration-color: transparent;
    text-decoration-thickness: 0.13em;
    text-underline-offset: 0.32em;
  }

  .nav-link:hover,
  .nav-link:focus-visible,
  .nav-link.active {
    color: var(--accent);
    --theme-color-duration: var(--theme-transition-duration, var(--theme-interaction-duration));
    text-decoration-color: currentColor;
  }
</style>
