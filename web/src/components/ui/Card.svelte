<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title?: string;
    eyebrow?: string;
    children: Snippet;
    footer?: Snippet;
  }
  let { title, eyebrow, children, footer }: Props = $props();
</script>

<section class="card">
  {#if eyebrow || title}
    <header class="card-head">
      {#if eyebrow}<span class="eyebrow">{eyebrow}</span>{/if}
      {#if title}<h3>{title}</h3>{/if}
    </header>
  {/if}
  <div class="card-body">
    {@render children()}
  </div>
  {#if footer}
    <footer class="card-foot">{@render footer()}</footer>
  {/if}
</section>

<style>
  .card {
    background: var(--surface-raised);
    border: 1px solid var(--border);
    border-radius: var(--r-md);
    display: flex;
    flex-direction: column;
    /* Do not clip. When this card is a child of a flex-column overflow-y:auto
       panel, overflow:hidden combines with the parent's shrinking to crop
       card contents instead of letting the panel scroll. */
    flex-shrink: 0;
  }
  .card-head {
    padding: var(--s-3) var(--s-4) var(--s-2);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .card-body {
    padding: var(--s-2) var(--s-4) var(--s-4);
  }
  .card-head + .card-body {
    padding-top: var(--s-3);
  }
  .card-foot {
    padding: var(--s-2) var(--s-4);
    border-top: 1px solid var(--border);
    font-size: var(--text-xs);
    color: var(--text-soft);
  }
</style>
