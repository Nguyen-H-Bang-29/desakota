<script lang="ts">
  import { onMount } from "svelte";
  import { getAoi, listRuns } from "$lib/api";
  import { hrefRun } from "$lib/router.svelte";
  import type { Aoi, Run } from "$lib/types";
  import TopBar from "$components/ui/TopBar.svelte";
  import Pill from "$components/ui/Pill.svelte";
  import Crumbs from "$components/ui/Crumbs.svelte";

  interface Props { aoi_id: string; }
  let { aoi_id }: Props = $props();

  let aoi = $state<Aoi | null>(null);
  let runs = $state<Run[]>([]);
  let loading = $state(true);

  onMount(async () => {
    [aoi, runs] = await Promise.all([getAoi(aoi_id), listRuns(aoi_id)]);
    loading = false;
  });

  function fmtDuration(s: number | null): string {
    if (s == null) return "—";
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m ${r}s` : `${r}s`;
  }

  function fmtParams(p: Run["params"]): string {
    return Object.entries(p)
      .map(([k, v]) => `${k}=${v}`)
      .join("  ");
  }
</script>

<div class="screen">
  <TopBar />
  <div class="body">
    <div class="header">
      <Crumbs
        items={[
          { label: "AOIs", href: "#/" },
          { label: aoi?.name ?? aoi_id },
        ]}
      />
      <h1>Runs</h1>
      {#if aoi}
        <p class="sub">
          <span class="num">{aoi.n_communes}</span> communes ·
          <span class="mono">{aoi.bbox_wgs84.map((n) => n.toFixed(2)).join(", ")}</span>
        </p>
      {/if}
    </div>
    <div class="toolbar">
      <button class="primary" type="button" disabled title="M3 backend">
        + New run
      </button>
      <div class="filters">
        <span class="eyebrow">Filter</span>
        <button class="chip" type="button" disabled>All pipelines</button>
        <button class="chip" type="button" disabled>All statuses</button>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Pipeline</th>
            <th>Params</th>
            <th>Status</th>
            <th>Started</th>
            <th class="num">Duration</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {#if loading}
            <tr><td colspan="6" class="empty">Loading…</td></tr>
          {:else if runs.length === 0}
            <tr><td colspan="6" class="empty">No runs for this AOI yet.</td></tr>
          {:else}
            {#each runs as run (run.id)}
              <tr>
                <td class="pipeline">{run.pipeline}</td>
                <td class="params mono">{fmtParams(run.params)}</td>
                <td>
                  <Pill status={run.status}>{run.status}</Pill>
                </td>
                <td class="mono">
                  {new Date(run.started_at).toISOString().replace("T", " ").slice(0, 16)}
                </td>
                <td class="num">{fmtDuration(run.duration_s)}</td>
                <td class="go">
                  {#if run.status === "done"}
                    <a href={hrefRun(run.aoi_id, run.id)}>Open →</a>
                  {:else}
                    <span class="muted">—</span>
                  {/if}
                </td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    </div>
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
    padding: var(--s-6) var(--s-8);
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
    max-width: 1280px;
    width: 100%;
    margin: 0 auto;
    overflow-y: auto;
  }
  .header {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }
  .sub {
    color: var(--text-soft);
    font-size: var(--text-sm);
  }
  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--s-4);
  }
  .primary {
    padding: var(--s-2) var(--s-3);
    border-radius: var(--r-sm);
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    background: var(--accent);
    color: oklch(99% 0 0);
    border: 1px solid var(--accent);
    display: inline-flex;
    align-items: center;
    gap: var(--s-2);
  }
  .primary:disabled {
    background: var(--surface-raised);
    color: var(--text-faint);
    border: 1px dashed var(--border-strong);
    cursor: not-allowed;
  }
  .primary:disabled::after {
    content: "needs backend";
    font-size: 10px;
    letter-spacing: 0.04em;
    color: var(--text-faint);
    text-transform: uppercase;
  }
  .filters {
    display: inline-flex;
    gap: var(--s-2);
    align-items: center;
  }
  .chip {
    padding: 4px 10px;
    border-radius: var(--r-sm);
    font-size: var(--text-xs);
    border: 1px solid var(--border);
    background: var(--surface-raised);
    color: var(--text-soft);
  }
  .chip:disabled { opacity: 0.7; cursor: not-allowed; }
  .table-wrap {
    border: 1px solid var(--border);
    border-radius: var(--r-md);
    overflow: hidden;
    background: var(--surface-raised);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--text-sm);
  }
  thead th {
    text-align: left;
    padding: var(--s-2) var(--s-3);
    font-weight: var(--weight-medium);
    color: var(--text-soft);
    background: var(--surface-sunk);
    border-bottom: 1px solid var(--border);
    font-size: var(--text-xs);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  tbody td {
    padding: var(--s-3);
    border-bottom: 1px solid var(--border);
    vertical-align: middle;
  }
  tbody tr:last-child td { border-bottom: none; }
  tbody tr:hover { background: var(--surface-sunk); }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  td.pipeline { font-weight: var(--weight-medium); }
  td.params { color: var(--text-soft); font-size: var(--text-xs); }
  td.go a {
    color: var(--accent-ink);
    font-weight: var(--weight-medium);
  }
  td.go a:hover { text-decoration: underline; }
  .empty { padding: var(--s-6); text-align: center; color: var(--text-soft); }
  .muted { color: var(--text-faint); }
</style>
