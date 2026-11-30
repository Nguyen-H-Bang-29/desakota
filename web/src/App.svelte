<script lang="ts">
  import { route } from "$lib/router.svelte";
  import AoiList from "./routes/AoiList.svelte";
  import AoiRuns from "./routes/AoiRuns.svelte";
  import ResultViewer from "./routes/ResultViewer.svelte";
</script>

{#if route.current.name === "aois"}
  <AoiList />
{:else if route.current.name === "aoi_runs"}
  <AoiRuns aoi_id={route.current.aoi_id} />
{:else if route.current.name === "run"}
  <ResultViewer
    aoi_id={route.current.aoi_id}
    run_id={route.current.run_id}
  />
{:else}
  <div class="notfound">
    <h1>404</h1>
    <p>No route for <code>{window.location.hash || "#/"}</code>.</p>
    <a href="#/">Back to AOIs →</a>
  </div>
{/if}

<style>
  .notfound {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    align-items: center;
    justify-content: center;
    color: var(--text-soft);
    text-align: center;
  }
  .notfound h1 {
    font-size: var(--text-xl);
    color: var(--text);
  }
  .notfound code {
    font-family: var(--font-mono);
    background: var(--surface-sunk);
    padding: 1px 6px;
    border-radius: 3px;
  }
  .notfound a {
    color: var(--accent-ink);
    font-weight: var(--weight-medium);
  }
</style>
