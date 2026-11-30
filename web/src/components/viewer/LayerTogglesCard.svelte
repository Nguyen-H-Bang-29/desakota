<script lang="ts">
  import type { LayerKind } from "$lib/types";
  import Card from "$components/ui/Card.svelte";

  interface LayerItem {
    kind: LayerKind;
    label: string;
    hint?: string;
  }

  interface Props {
    layers: LayerItem[];
    enabled: Record<string, boolean>;
    onchange: (kind: LayerKind, visible: boolean) => void;
  }
  let { layers, enabled, onchange }: Props = $props();
</script>

<Card title="Layers" eyebrow="Toggle">
  <ul class="list">
    {#each layers as l (l.kind)}
      <li>
        <label>
          <input
            type="checkbox"
            checked={enabled[l.kind] ?? false}
            onchange={(e) => onchange(l.kind, e.currentTarget.checked)}
          />
          <span class="text">
            <span class="label">{l.label}</span>
            {#if l.hint}<span class="hint">{l.hint}</span>{/if}
          </span>
        </label>
      </li>
    {/each}
  </ul>
</Card>

<style>
  .list { list-style: none; display: flex; flex-direction: column; gap: 2px; }
  label {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    padding: 6px 0;
    cursor: pointer;
  }
  input[type="checkbox"] {
    appearance: none;
    width: 14px;
    height: 14px;
    border: 1.5px solid var(--border-strong);
    border-radius: 3px;
    background: var(--surface-raised);
    position: relative;
    cursor: pointer;
    transition:
      border-color var(--duration-fast) var(--ease-out),
      background var(--duration-fast) var(--ease-out);
  }
  input[type="checkbox"]:checked {
    background: var(--accent);
    border-color: var(--accent);
  }
  input[type="checkbox"]:checked::after {
    content: "";
    position: absolute;
    inset: 2px;
    background: oklch(99% 0 0);
    clip-path: polygon(
      14% 50%, 0 65%, 40% 100%, 100% 25%, 85% 10%, 40% 65%
    );
  }
  .text {
    display: inline-flex;
    flex-direction: column;
    line-height: 1.25;
  }
  .label {
    font-size: var(--text-sm);
    color: var(--text);
  }
  .hint {
    font-size: var(--text-xs);
    color: var(--text-faint);
  }
</style>
