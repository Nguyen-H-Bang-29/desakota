// Minimal hash router. Three routes, no need for a dep.
//
// Why hash: no server-side routing config required (static dev server),
// no vite history-fallback config to carry, and the URL pattern is still
// readable (#/aois/:id/runs/:run_id). Can swap to pushState if we ever ship
// behind a proper server.

type RouteName =
  | { name: "aois" }
  | { name: "aoi_runs"; aoi_id: string }
  | { name: "run"; aoi_id: string; run_id: string }
  | { name: "notfound" };

function parse(hash: string): RouteName {
  // Strip leading "#" and any "/".
  const path = hash.replace(/^#\/?/, "");
  const parts = path.split("/").filter(Boolean);

  if (parts.length === 0) return { name: "aois" };
  if (parts[0] === "aois" && parts.length === 1) return { name: "aois" };
  if (parts[0] === "aois" && parts.length === 2 && parts[1] !== undefined) {
    return { name: "aoi_runs", aoi_id: parts[1] };
  }
  if (
    parts[0] === "aois" &&
    parts.length === 4 &&
    parts[2] === "runs" &&
    parts[1] !== undefined &&
    parts[3] !== undefined
  ) {
    return { name: "run", aoi_id: parts[1], run_id: parts[3] };
  }
  return { name: "notfound" };
}

// $state-exported reactive route. Imported by App.svelte to switch screens.
export const route = $state<{ current: RouteName }>({
  current: parse(window.location.hash),
});

window.addEventListener("hashchange", () => {
  route.current = parse(window.location.hash);
});

export function navigate(to: string): void {
  window.location.hash = to.startsWith("#") ? to : `#${to}`;
}

export function hrefAoi(id: string): string {
  return `#/aois/${id}`;
}

export function hrefRun(aoi_id: string, run_id: string): string {
  return `#/aois/${aoi_id}/runs/${run_id}`;
}
