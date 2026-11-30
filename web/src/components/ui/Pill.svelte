<script lang="ts">
  import type { Snippet } from "svelte";
  import type { RunStatus } from "$lib/types";

  interface Props {
    status?: RunStatus;
    children: Snippet;
  }
  let { status, children }: Props = $props();
</script>

<span class="pill" data-status={status ?? "neutral"}>
  {#if status}<span class="dot" aria-hidden="true"></span>{/if}
  {@render children()}
</span>

<style>
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: var(--weight-medium);
    letter-spacing: 0.02em;
    background: var(--n-05);
    color: var(--text-soft);
    border: 1px solid var(--border);
    white-space: nowrap;
    flex-shrink: 0;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .pill[data-status="done"] {
    color: oklch(42% 0.12 150);
    background: oklch(95% 0.03 150);
    border-color: oklch(85% 0.05 150);
  }
  .pill[data-status="running"] {
    color: var(--accent-ink);
    background: var(--accent-weak);
    border-color: oklch(from var(--accent) l c h / 0.3);
  }
  .pill[data-status="pending"] {
    color: var(--text-soft);
  }
  .pill[data-status="failed"] {
    color: oklch(42% 0.14 25);
    background: oklch(95% 0.03 25);
    border-color: oklch(85% 0.05 25);
  }
</style>
