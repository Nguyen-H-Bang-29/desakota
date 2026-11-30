<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import maplibregl from "maplibre-gl";
  import { initMap } from "$lib/map/init";
  import { buildBundle, setBundleVisible, type LayerBundle } from "$lib/map/layers";
  import { getAoi, getRun, getRunStats } from "$lib/api";
  import type { Aoi, LayerKind, Run, RunStats } from "$lib/types";
  import TopBar from "$components/ui/TopBar.svelte";
  import Crumbs from "$components/ui/Crumbs.svelte";
  import Pill from "$components/ui/Pill.svelte";
  import LayerTogglesCard from "$components/viewer/LayerTogglesCard.svelte";
  import LegendCard, { type LegendKind } from "$components/viewer/LegendCard.svelte";
  import StatsCard from "$components/viewer/StatsCard.svelte";
  import MetadataCard from "$components/viewer/MetadataCard.svelte";

  interface Props {
    aoi_id: string;
    run_id: string;
  }
  let { aoi_id, run_id }: Props = $props();

  let container = $state<HTMLDivElement | undefined>(undefined);
  let map: maplibregl.Map | undefined;
  let aoi = $state<Aoi | null>(null);
  let run = $state<Run | null>(null);
  let stats = $state<RunStats | null>(null);
  let panelOpen = $state(true);

  // Which analytical layers are currently visible. Keyed by LayerKind.
  let enabled = $state<Record<string, boolean>>({});
  const bundles = new Map<LayerKind, LayerBundle>();

  const LAYER_LABELS: Record<LayerKind, { label: string; hint?: string }> = {
    communes: { label: "Communes", hint: "built_frac per polygon" },
    highways: { label: "QL18 centrelines" },
    hexes_r8: { label: "H3 res 8", hint: "~0.74 km² cells" },
    hexes_r9: { label: "H3 res 9", hint: "~0.11 km² cells" },
    hexes_r10: { label: "H3 res 10", hint: "~0.015 km² (large, lazy)" },
    hexes_lisa_r9: { label: "LISA res 9", hint: "quadrant @ p ≤ 0.05" },
    frontage: { label: "Frontage 100 m", hint: "per-side built share" },
  };

  const DEFAULTS_BY_PIPELINE: Record<string, LayerKind[]> = {
    build_aoi: ["highways", "communes"],
    hex: ["highways", "hexes_lisa_r9"],
    patches: ["highways", "hexes_r9"],
    frontage: ["highways", "frontage"],
  };

  // One legend section per distinct quantity on the map. LISA, polygon
  // built_frac, and frontage built_frac are three different things on three
  // different geometries — a single ramp label hid that. Order matters:
  // LISA first (it's the loudest), then polygon ramp, then frontage.
  function legendKinds(): LegendKind[] {
    const out: LegendKind[] = [];
    if (enabled["hexes_lisa_r9"]) out.push("lisa");
    if (
      enabled["communes"] ||
      enabled["hexes_r8"] ||
      enabled["hexes_r9"] ||
      enabled["hexes_r10"]
    ) {
      out.push("built_frac");
    }
    if (enabled["frontage"]) out.push("frontage");
    return out;
  }

  function toggle(kind: LayerKind, visible: boolean): void {
    enabled = { ...enabled, [kind]: visible };
    if (!map) return;
    let bundle = bundles.get(kind);
    if (!bundle) {
      bundle = buildBundle(kind);
      bundles.set(kind, bundle);
      bundle.attach(map);
    }
    setBundleVisible(map, bundle, visible);
  }

  onMount(async () => {
    [aoi, run, stats] = await Promise.all([
      getAoi(aoi_id),
      getRun(aoi_id, run_id),
      getRunStats(run_id),
    ]);
    if (!container) return;
    const theme =
      (document.documentElement.dataset.theme as "light" | "dark") ?? "light";
    map = initMap({
      container,
      theme,
      bbox: aoi?.bbox_wgs84,
    });
    await new Promise<void>((r) => map!.once("load", () => r()));
    // Turn on sensible defaults for this pipeline + any output this run
    // reports. Any output the pipeline didn't produce stays off.
    const defaults = run ? DEFAULTS_BY_PIPELINE[run.pipeline] ?? [] : [];
    for (const k of defaults) {
      if (run?.outputs.includes(k)) toggle(k, true);
    }
  });

  onDestroy(() => {
    map?.remove();
  });

  let availableLayers = $derived(
    (run?.outputs ?? []).map((k) => ({
      kind: k,
      label: LAYER_LABELS[k].label,
      hint: LAYER_LABELS[k].hint,
    })),
  );
</script>

<div class="screen">
  <TopBar>
    {#snippet right()}
      <button
        class="panel-toggle"
        type="button"
        onclick={() => (panelOpen = !panelOpen)}
      >
        {panelOpen ? "Hide panel" : "Show panel"}
      </button>
    {/snippet}
  </TopBar>
  <div class="body">
    <div class="map-wrap">
      <div class="map" bind:this={container}></div>
      <div class="floating-crumbs">
        <Crumbs
          items={[
            { label: "AOIs", href: "#/" },
            { label: aoi?.name ?? aoi_id, href: `#/aois/${aoi_id}` },
            { label: run?.pipeline ?? run_id },
          ]}
        />
        {#if run}
          <Pill status={run.status}>{run.status}</Pill>
        {/if}
      </div>
    </div>
    {#if panelOpen}
      <aside class="panel">
        {#if run}
          <LayerTogglesCard
            layers={availableLayers}
            {enabled}
            onchange={toggle}
          />
          <LegendCard kinds={legendKinds()} />
          <StatsCard {stats} />
          <MetadataCard {run} />
        {/if}
      </aside>
    {/if}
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
    grid-template-columns: 1fr var(--chrome-panel-w);
    min-height: 0;
    transition: grid-template-columns var(--duration-normal) var(--ease-out);
  }
  .map-wrap {
    position: relative;
    min-height: 0;
  }
  .map { position: absolute; inset: 0; }
  .floating-crumbs {
    position: absolute;
    top: var(--s-3);
    left: var(--s-3);
    display: inline-flex;
    gap: var(--s-2);
    align-items: center;
    background: oklch(99% 0 0 / 0.9);
    border: 1px solid var(--border);
    border-radius: var(--r-sm);
    padding: 6px var(--s-3);
    box-shadow: var(--shadow-sm);
    backdrop-filter: blur(4px);
  }
  :global(:root[data-theme="dark"]) .floating-crumbs {
    background: oklch(14% 0 0 / 0.78);
  }
  .panel {
    border-left: 1px solid var(--border);
    background: var(--surface-sunk);
    padding: var(--s-4);
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    overflow-y: auto;
    min-height: 0;
  }
  .panel-toggle {
    padding: 4px var(--s-3);
    border-radius: var(--r-sm);
    font-size: var(--text-xs);
    border: 1px solid var(--border);
    background: var(--surface-raised);
    color: var(--text-soft);
  }
  .panel-toggle:hover { color: var(--text); }
</style>
