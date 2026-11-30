<script lang="ts">
  import type { Run } from "$lib/types";
  import Card from "$components/ui/Card.svelte";

  interface Props { run: Run; }
  let { run }: Props = $props();
</script>

<Card title="Run" eyebrow="Metadata">
  <dl class="meta">
    <div>
      <dt>Pipeline</dt>
      <dd class="mono">{run.pipeline}</dd>
    </div>
    <div>
      <dt>Started</dt>
      <dd class="mono">
        {new Date(run.started_at).toISOString().replace("T", " ").slice(0, 19)} UTC
      </dd>
    </div>
    <div>
      <dt>Finished</dt>
      <dd class="mono">
        {run.finished_at
          ? new Date(run.finished_at).toISOString().replace("T", " ").slice(0, 19) + " UTC"
          : "—"}
      </dd>
    </div>
    <div>
      <dt>Run ID</dt>
      <dd class="mono small">{run.id}</dd>
    </div>
  </dl>
  <h4 class="eyebrow params-h">Parameters</h4>
  <ul class="params">
    {#each Object.entries(run.params) as [k, v] (k)}
      <li>
        <span class="k mono">{k}</span>
        <span class="v mono num">{v}</span>
      </li>
    {/each}
  </ul>
</Card>

<style>
  .meta {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    font-size: var(--text-sm);
  }
  .meta > div { display: flex; justify-content: space-between; gap: var(--s-3); }
  .meta dt { color: var(--text-soft); }
  .meta dd { color: var(--text); text-align: right; }
  .meta dd.small { font-size: var(--text-xs); }
  .params-h { margin-top: var(--s-3); }
  .params {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin-top: var(--s-2);
    font-size: var(--text-xs);
  }
  .params li {
    display: flex;
    justify-content: space-between;
    padding: 3px 8px;
    background: var(--surface-sunk);
    border-radius: 3px;
  }
  .params .k { color: var(--text-soft); }
  .params .v { color: var(--text); }
</style>
