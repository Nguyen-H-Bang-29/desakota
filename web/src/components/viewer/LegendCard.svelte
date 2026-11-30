<script module lang="ts">
  export type LegendKind = "built_frac" | "lisa" | "frontage";
</script>

<script lang="ts">
  import Card from "$components/ui/Card.svelte";

  interface Props {
    kinds: LegendKind[];
  }
  let { kinds }: Props = $props();

  // Only render section headings when more than one legend is stacked.
  let showHeadings = $derived(kinds.length > 1);
</script>

<Card title="Legend" eyebrow="Reading the map">
  {#if kinds.length === 0}
    <p class="caption">Toggle a layer to see its legend.</p>
  {:else}
    {#each kinds as k (k)}
      <section class="entry" class:stacked={showHeadings}>
        {#if k === "built_frac"}
          {#if showHeadings}<h4>Polygon built share</h4>{/if}
          <div class="ramp" aria-hidden="true"></div>
          <div class="ramp-labels num">
            <span>0.00</span><span>0.25</span><span>0.50</span><span>0.75</span><span>1.00</span>
          </div>
          <p class="caption">
            Share of 10 m pixels classified as built-up inside each polygon.
          </p>
        {:else if k === "lisa"}
          {#if showHeadings}<h4>LISA quadrant</h4>{/if}
          <ul class="swatches">
            <li><span class="sw" style="background: var(--lisa-hh)"></span>High–High</li>
            <li><span class="sw" style="background: var(--lisa-ll)"></span>Low–Low</li>
            <li><span class="sw" style="background: var(--lisa-hl)"></span>High–Low</li>
            <li><span class="sw" style="background: var(--lisa-lh)"></span>Low–High</li>
            <li><span class="sw" style="background: var(--lisa-ns)"></span>Not significant (p &gt; 0.05)</li>
          </ul>
          <p class="caption">
            Local Moran's I on <code>built_frac</code>, GeoDa quadrant convention.
          </p>
        {:else if k === "frontage"}
          {#if showHeadings}<h4>Frontage built share</h4>{/if}
          <div class="line-ramp" aria-hidden="true"></div>
          <div class="ramp-labels num three">
            <span>0.0</span><span>0.5</span><span>1.0</span>
          </div>
          <p class="caption">
            Drawn as a line next to QL18. Each 100 m station, per side, is
            coloured by the built share of its 30–100 m roadside strip.
          </p>
        {/if}
      </section>
    {/each}
  {/if}
</Card>

<style>
  .entry + .entry {
    margin-top: var(--s-4);
    padding-top: var(--s-3);
    border-top: 1px dashed var(--border);
  }
  h4 {
    font-size: var(--text-xs);
    font-weight: var(--weight-medium);
    color: var(--text-soft);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin: 0 0 var(--s-2);
  }
  .ramp {
    height: 10px;
    border-radius: 2px;
    background: linear-gradient(
      to right,
      var(--bf-0),
      var(--bf-1),
      var(--bf-2),
      var(--bf-3),
      var(--bf-4)
    );
  }
  /* Frontage renders as a line on the map, so echo that with a thin
     horizontal bar sitting on a baseline. Three stops only, matching
     the paint spec. */
  .line-ramp {
    height: 3px;
    border-radius: 2px;
    background: linear-gradient(
      to right,
      var(--bf-0),
      var(--bf-2),
      var(--bf-4)
    );
    margin-top: 6px;
    margin-bottom: 2px;
  }
  .ramp-labels {
    display: flex;
    justify-content: space-between;
    margin-top: 6px;
    font-size: 10px;
    color: var(--text-soft);
  }
  .ramp-labels.three { justify-content: space-between; }
  .swatches {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--text-sm);
    padding: 0;
    margin: 0;
  }
  .swatches li { display: flex; align-items: center; gap: var(--s-2); }
  .sw {
    width: 16px;
    height: 10px;
    border-radius: 2px;
    display: inline-block;
    border: 1px solid oklch(0% 0 0 / 0.08);
  }
  .caption {
    margin-top: var(--s-2);
    font-size: var(--text-xs);
    color: var(--text-soft);
    line-height: 1.5;
  }
  code {
    font-family: var(--font-mono);
    font-size: 0.9em;
    background: var(--surface-sunk);
    padding: 1px 4px;
    border-radius: 3px;
  }
</style>
