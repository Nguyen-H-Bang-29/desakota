<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import maplibregl from "maplibre-gl";
  import { initMap } from "$lib/map/init";
  import { listAois } from "$lib/api";
  import { hrefAoi } from "$lib/router.svelte";
  import type { Aoi } from "$lib/types";
  import TopBar from "$components/ui/TopBar.svelte";
  import Pill from "$components/ui/Pill.svelte";

  let container = $state<HTMLDivElement | undefined>(undefined);
  let map: maplibregl.Map | undefined;
  let aois = $state<Aoi[]>([]);
  let loading = $state(true);
  let selectedId = $state<string | undefined>(undefined);

  onMount(async () => {
    const theme =
      (document.documentElement.dataset.theme as "light" | "dark") ?? "light";
    if (container) map = initMap({ container, theme });
    aois = await listAois();
    loading = false;
    if (aois.length === 1) selectedId = aois[0]?.id;
    // Fit to first AOI once loaded.
    if (map && aois[0]) {
      const b = aois[0].bbox_wgs84;
      map.fitBounds(
        [
          [b[0], b[1]],
          [b[2], b[3]],
        ],
        { padding: 40, duration: 0 },
      );
    }
  });

  onDestroy(() => {
    map?.remove();
  });
</script>

<div class="screen">
  <TopBar />
  <div class="body">
    <aside class="rail">
      <div class="rail-head">
        <span class="eyebrow">Areas of interest</span>
        <h2>AOIs</h2>
      </div>
      <div class="rail-actions">
        <button class="primary" type="button" disabled title="M3 backend">
          Draw new polygon
        </button>
        <button class="ghost" type="button" disabled title="M3 backend">
          Pick commune
        </button>
      </div>
      <ul class="aoi-list">
        {#if loading}
          <li class="empty">Loading…</li>
        {:else if aois.length === 0}
          <li class="empty">No AOIs yet. Draw one to begin.</li>
        {:else}
          {#each aois as aoi (aoi.id)}
            <li>
              <a
                class="aoi"
                class:selected={selectedId === aoi.id}
                href={hrefAoi(aoi.id)}
                onmouseenter={() => (selectedId = aoi.id)}
              >
                <div class="aoi-top">
                  <span class="name">{aoi.name}</span>
                  <Pill>{aoi.n_communes} communes</Pill>
                </div>
                <div class="aoi-meta">
                  <span class="mono">
                    {aoi.bbox_wgs84.map((n) => n.toFixed(2)).join(", ")}
                  </span>
                  <span>·</span>
                  <time datetime={aoi.created_at}>
                    {new Date(aoi.created_at).toISOString().slice(0, 10)}
                  </time>
                </div>
              </a>
            </li>
          {/each}
        {/if}
      </ul>
      <footer class="rail-foot">
        <span class="eyebrow">About</span>
        <p>
          Detect, then aggregate. Pick an AOI to see detection runs
          (hex / patches / frontage) and their outputs.
        </p>
      </footer>
    </aside>
    <main class="map-area">
      <div class="map" bind:this={container}></div>
    </main>
  </div>
</div>

<style>
  .screen {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .body {
    flex: 1;
    display: grid;
    grid-template-columns: var(--chrome-rail-w) 1fr;
    min-height: 0;
  }
  .rail {
    background: var(--surface-sunk);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .rail-head {
    padding: var(--s-5) var(--s-4) var(--s-3);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .rail-actions {
    padding: 0 var(--s-4) var(--s-4);
    display: grid;
    gap: var(--s-2);
  }
  .primary,
  .ghost {
    padding: var(--s-2) var(--s-3);
    border-radius: var(--r-sm);
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    border: 1px solid var(--border-strong);
    background: var(--surface-raised);
    color: var(--text);
    text-align: left;
    transition:
      border-color var(--duration-fast) var(--ease-out),
      background var(--duration-fast) var(--ease-out);
  }
  .primary {
    background: var(--accent);
    color: oklch(99% 0 0);
    border-color: var(--accent);
  }
  .primary:not(:disabled):hover { background: var(--accent-ink); }
  .ghost:not(:disabled):hover { border-color: var(--text-soft); }
  /* Disabled stubs: desaturate completely so they read as "not yet wired"
     rather than "working call-to-action". Backend arrives in M3. */
  .primary:disabled,
  .ghost:disabled {
    background: var(--surface-raised);
    color: var(--text-faint);
    border: 1px dashed var(--border-strong);
    cursor: not-allowed;
  }
  .primary:disabled::after,
  .ghost:disabled::after {
    content: "needs backend";
    margin-left: auto;
    font-size: 10px;
    letter-spacing: 0.04em;
    color: var(--text-faint);
    text-transform: uppercase;
  }
  .primary:disabled,
  .ghost:disabled { display: flex; align-items: center; gap: var(--s-2); }
  .aoi-list {
    list-style: none;
    border-top: 1px solid var(--border);
  }
  .empty {
    padding: var(--s-4);
    color: var(--text-soft);
    font-size: var(--text-sm);
  }
  .aoi {
    display: block;
    padding: var(--s-3) var(--s-4);
    border-bottom: 1px solid var(--border);
    transition: background var(--duration-fast) var(--ease-out);
  }
  .aoi:hover,
  .aoi.selected {
    background: var(--surface-raised);
  }
  .aoi-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--s-2);
  }
  .name {
    font-weight: var(--weight-medium);
    color: var(--text);
  }
  .aoi-meta {
    display: flex;
    gap: var(--s-2);
    align-items: center;
    margin-top: 4px;
    color: var(--text-soft);
    font-size: var(--text-xs);
  }
  .rail-foot {
    margin-top: auto;
    padding: var(--s-4);
    border-top: 1px solid var(--border);
    color: var(--text-soft);
    font-size: var(--text-xs);
    line-height: 1.6;
    display: flex;
    flex-direction: column;
    gap: var(--s-1);
  }
  .map-area {
    position: relative;
    min-height: 0;
  }
  .map {
    position: absolute;
    inset: 0;
  }
</style>
