<script lang="ts">
  import type { RunStats } from "$lib/types";
  import Card from "$components/ui/Card.svelte";

  interface Props { stats: RunStats | null; }
  let { stats }: Props = $props();

  function fmt(n: number | undefined, digits = 3): string {
    return n == null ? "—" : n.toFixed(digits);
  }
  function fmtInt(n: number | undefined): string {
    return n == null ? "—" : n.toLocaleString("en-US");
  }
</script>

<Card title="Summary" eyebrow="Statistics">
  {#if stats == null}
    <p class="empty">Loading…</p>
  {:else}
    <dl class="stats">
      {#if stats.n_features != null}
        <div class="row">
          <dt>Features</dt>
          <dd class="num">{fmtInt(stats.n_features)}</dd>
        </div>
      {/if}
      {#if stats.built_frac_mean != null}
        <div class="row">
          <dt>built_frac mean</dt>
          <dd class="num">{fmt(stats.built_frac_mean)}</dd>
        </div>
      {/if}
      {#if stats.built_frac_median != null}
        <div class="row">
          <dt>built_frac median</dt>
          <dd class="num">{fmt(stats.built_frac_median)}</dd>
        </div>
      {/if}
      {#if stats.moran_i != null}
        <div class="row emphasis">
          <dt>Moran's I</dt>
          <dd class="num">{fmt(stats.moran_i)}</dd>
        </div>
        <div class="row">
          <dt>p-sim (999)</dt>
          <dd class="num">{fmt(stats.moran_p_sim, 4)}</dd>
        </div>
      {/if}
      {#if stats.n_hh != null}
        <div class="lisa-grid">
          <div class="cell hh">
            <span class="num">{fmtInt(stats.n_hh)}</span>
            <span class="k">HH</span>
          </div>
          <div class="cell lh">
            <span class="num">{fmtInt(stats.n_lh)}</span>
            <span class="k">LH</span>
          </div>
          <div class="cell hl">
            <span class="num">{fmtInt(stats.n_hl)}</span>
            <span class="k">HL</span>
          </div>
          <div class="cell ll">
            <span class="num">{fmtInt(stats.n_ll)}</span>
            <span class="k">LL</span>
          </div>
        </div>
      {/if}
      {#if stats.ribbon_km != null}
        <div class="row emphasis">
          <dt>Ribbon length</dt>
          <dd class="num">{fmt(stats.ribbon_km, 0)} km</dd>
        </div>
      {/if}
      {#if stats.ribbon_frac_non_built_frontage != null}
        <div class="row">
          <dt>% non-built frontage</dt>
          <dd class="num">{fmt(stats.ribbon_frac_non_built_frontage * 100, 0)}%</dd>
        </div>
      {/if}
    </dl>
  {/if}
</Card>

<style>
  .stats {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: var(--text-sm);
    padding: 2px 0;
  }
  .row dt {
    color: var(--text-soft);
  }
  .row dd {
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }
  .row.emphasis dt { color: var(--text); font-weight: var(--weight-medium); }
  .row.emphasis dd { font-size: var(--text-md); font-weight: var(--weight-semibold); }
  .lisa-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px;
    margin-top: var(--s-2);
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: var(--r-sm);
    overflow: hidden;
  }
  .cell {
    background: var(--surface-raised);
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .cell .num {
    font-size: var(--text-md);
    font-weight: var(--weight-semibold);
  }
  .cell .k {
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .cell.hh { color: var(--lisa-hh); }
  .cell.ll { color: var(--lisa-ll); }
  .cell.hl { color: var(--lisa-hl); }
  .cell.lh { color: var(--lisa-lh); filter: brightness(0.85); }
  .cell.hh .k,
  .cell.ll .k,
  .cell.hl .k,
  .cell.lh .k { color: var(--text-soft); }
  .empty { color: var(--text-soft); font-size: var(--text-sm); }
</style>
