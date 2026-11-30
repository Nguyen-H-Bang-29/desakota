<script lang="ts">
  interface Crumb {
    label: string;
    href?: string;
  }
  interface Props {
    items: Crumb[];
  }
  let { items }: Props = $props();
</script>

<nav class="crumbs" aria-label="Breadcrumb">
  {#each items as item, i (i)}
    {#if item.href}
      <a href={item.href}>{item.label}</a>
    {:else}
      <span class="current">{item.label}</span>
    {/if}
    {#if i < items.length - 1}
      <span class="sep" aria-hidden="true">/</span>
    {/if}
  {/each}
</nav>

<style>
  .crumbs {
    display: inline-flex;
    gap: var(--s-2);
    align-items: center;
    font-size: var(--text-sm);
    color: var(--text-soft);
  }
  .crumbs a {
    color: var(--text-soft);
    transition: color var(--duration-fast) var(--ease-out);
  }
  .crumbs a:hover { color: var(--text); }
  .current { color: var(--text); }
  .sep { color: var(--text-faint); }
</style>
