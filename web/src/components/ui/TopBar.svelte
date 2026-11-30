<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    children?: Snippet;
    right?: Snippet;
  }
  let { children, right }: Props = $props();

  let theme = $state<"light" | "dark">(
    (document.documentElement.dataset.theme as "light" | "dark") ?? "light",
  );

  function toggle(): void {
    theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
  }
</script>

<header class="bar">
  <a class="brand" href="#/">
    <span class="mark" aria-hidden="true"></span>
    desakota
    <span class="brand-sub">QL18 corridor</span>
  </a>
  <nav class="mid">
    {#if children}{@render children()}{/if}
  </nav>
  <div class="right">
    {#if right}{@render right()}{/if}
    <button class="icon" type="button" onclick={toggle} title="Toggle theme">
      {theme === "light" ? "◐" : "◑"}
    </button>
  </div>
</header>

<style>
  .bar {
    height: var(--chrome-topbar-h);
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--s-6);
    padding: 0 var(--s-4);
    border-bottom: 1px solid var(--border);
    background: var(--surface-raised);
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .brand {
    display: inline-flex;
    align-items: baseline;
    gap: var(--s-2);
    font-weight: var(--weight-semibold);
    font-size: var(--text-md);
    letter-spacing: -0.015em;
  }
  .mark {
    width: 10px;
    height: 10px;
    background: var(--accent);
    border-radius: 2px;
    display: inline-block;
    transform: translateY(1px);
  }
  .brand-sub {
    color: var(--text-soft);
    font-weight: var(--weight-regular);
    font-size: var(--text-sm);
    letter-spacing: 0;
  }
  .mid {
    display: flex;
    gap: var(--s-2);
    font-size: var(--text-sm);
    color: var(--text-soft);
  }
  .right {
    display: inline-flex;
    gap: var(--s-2);
    align-items: center;
  }
  .icon {
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--border);
    border-radius: var(--r-sm);
    background: var(--surface-raised);
    color: var(--text-soft);
    transition: color var(--duration-fast) var(--ease-out);
  }
  .icon:hover { color: var(--text); }
</style>
