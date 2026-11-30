# Backend contract draft (M3)

This is a **draft** the frontend was built against. It fixes a shape the mock
in `web/src/lib/api.ts` already matches, so swapping the mock for a real
backend is a URL + schema change, not a rewrite. Revise freely when M3 lands;
delete this file once the real spec lives next to the FastAPI code.

## Scope

- FastAPI + PostGIS + procrastinate workers + pg_tileserv, all behind one
  origin (FastAPI mounts pg_tileserv at `/tiles/...` so the browser sees one
  host).
- Single tenant, no auth in v1. Add header-based API keys when a second user
  appears.
- No WebSockets, no SSE, no cross-tab coordination. Everything is polling.

## Conventions

- **Wire CRS is EPSG:4326 everywhere** — GeoJSON, bbox tuples, MVT tiles.
  Server reprojects to 32648 on ingest and back to 4326 on egress. The
  reprojection boundary is a single FastAPI dependency wrapping shapely /
  geopandas I/O; no route body does `.to_crs()` by hand.
- **Resource IDs** are opaque strings (ULIDs). Nothing in the URL leaks the
  pipeline name or insertion order.
- **Errors** use `application/problem+json` (RFC 7807) so the frontend's Zod
  schemas see one error shape.
- **Pagination** is cursor-based: `?cursor=`, `?limit=`. Not needed in v1 for
  AOIs or runs, but hex feature endpoints will need it.
- **No server-side idempotency keys.** The UI de-duplicates by disabling the
  submit button between click and response. "Retry" is always a fresh run,
  explicitly user-triggered.

## Catalog

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | `{ ok, db, worker, queue_depth }` |
| GET | `/pipelines` | Pipeline catalog with param JSON Schemas (drives the "New run" form) and `depends_on` so the UI can surface prerequisites |

## AOIs

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/aois` | — | `Aoi[]` |
| POST | `/aois` | `{ name, polygon: GeoJSON, buffer_m? }` | **201** `Aoi` — synchronous, no heavy work |
| GET | `/aois/{aoi_id}` | — | `Aoi` |
| DELETE | `/aois/{aoi_id}` | — | **204** immediately; cascade to runs + tile views runs in a procrastinate task |
| POST | `/aois/preview` | `{ polygon, buffer_m? }` | `{ n_communes, bbox_wgs84, dist_to_ql18_m: {min,median,max} }` — synchronous; **413** with `{ max_vertices: 1000 }` if the polygon is too complex |

AOI creation is a pure DB write. The heavy ingest (clip LULC, compute
`built_frac` per commune) is an explicit `build_aoi` run — see Runs below.
That keeps the mental model uniform: all expensive work is a Run.

## Runs

The `Run` resource doubles as the job abstraction. The frontend polls it;
there is no separate `/jobs` endpoint.

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/aois/{aoi_id}/runs` | — | `Run[]` |
| POST | `/aois/{aoi_id}/runs` | `{ pipeline, params }` | **202** `Run` (status `pending`); **409** if a required dependency run (e.g. `build_aoi`) hasn't finished yet |
| GET | `/aois/{aoi_id}/runs/{run_id}` | — | `Run` |
| DELETE | `/aois/{aoi_id}/runs/{run_id}` | — | **204**; soft cancel. Worker checks the flag at step boundaries. Cancelling a `done` run is a `409` |
| GET | `/runs/{run_id}/stats` | — | `RunStats` |
| GET | `/runs/{run_id}/logs?tail=N` | — | `text/plain`; worker stdout tail |

The `Run` schema adds one field to what the mock already has:

```ts
step: string | null;   // worker writes "clip_lulc", "compute_moran", ...
```

Worker emits two lines per boundary (write the step, flush). Buys the UI a
label instead of a spinner; costs nothing to maintain.

Progress percentage, heartbeat watchdog, and hard cancellation are
**deliberately absent**. The frontend covers them — see "UX contract" below.

## Layers

Small layers are GeoJSON; large layers are MVT via pg_tileserv. The
frontend hits one descriptor endpoint and renders either way.

| Method | Path | Purpose |
|---|---|---|
| GET | `/runs/{run_id}/layers/{kind}` | **Descriptor** — format, URL, bounds, zoom range, fields |
| GET | `/runs/{run_id}/layers/{kind}.geojson` | Full GeoJSON (small layers only) |
| GET | `/runs/{run_id}/layers/{kind}/{z}/{x}/{y}.pbf` | MVT tile |

Descriptor shape:

```ts
{
  kind: LayerKind,
  format: "geojson" | "mvt",
  url: string,               // ".../layers/hexes_r9/{z}/{x}/{y}.pbf" or ".../communes.geojson"
  bounds: [number, number, number, number],   // EPSG:4326
  minzoom: number,
  maxzoom: number,
  fields: Record<string, "number" | "string" | "bool">,
  generated_at: string,
}
```

Format decision rule: **< 1k features or < 256 KB → GeoJSON, else MVT**.
For the current corridor:

| Layer | Format |
|---|---|
| `communes` (~171) | GeoJSON |
| `highways` (small) | GeoJSON |
| `hexes_r8`, `hexes_r9`, `hexes_r10` | MVT |
| `hexes_lisa_r9` | MVT |
| `frontage` | MVT |

**Layer-ready race:** a run can reach `status=done` before pg_tileserv's
view is queryable (materialization lag). The worker doesn't write `done`
until a probe tile returns 200; if the probe fails after a timeout, the
run goes to `failed` with a specific error code.

## Async model

Three resources can block: AOI ingest (as a `build_aoi` run), any pipeline
run, and AOI delete (cascade). All three expose status through the Run
table or 204-and-forget. The frontend polls.

- **Polling cadence** (set by the client): 2s for the first 30s, 5s to 2min,
  10s after. Paused when the tab is hidden (Page Visibility API).
- **ETag on terminal states.** `GET /runs/{id}` sets `ETag` when
  `status` is `done`, `failed`, or `cancelled`, so a tab left open all day
  only pays for 304s after completion.
- **Backpressure.** If `queue_depth > N`, POSTs return `429` with
  `Retry-After`. Prevents silent queueing when a worker is stuck.

## UX contract (what the frontend absorbs)

These are the compromises the UI covers for a small backend:

1. **Optimistic insert on submit.** New run row appears instantly with a
   client-side temp ID; swapped for the real ID on 2xx, removed on error.
2. **Client-side elapsed timer.** `Running · 1m 42s elapsed`, computed from
   `started_at`, ticks independently of the poll cadence.
3. **Expected-duration hint.** Median `duration_s` of completed runs on the
   same `pipeline`, shown as "Typically ~3 min". After 2× typical, flip to
   "Taking longer than usual" — this is the watchdog-shaped behavior,
   running in the browser.
4. **Layer-ready guard.** On `status=done`, HEAD-probe one tile at the
   layer's center zoom before attaching the MapLibre source. Retries up
   to 10s. Hides any residual materialization lag from the user.
5. **Deletes feel instant.** DELETE removes the row immediately with a 5s
   "Undo" snackbar; the actual `DELETE` fires at snackbar dismissal.
6. **Honest cancellation.** `DELETE` on a running run shows "Cancelling
   (worker will stop at next step)". No pretending it's instant.
7. **Retry is a new run, not a replay.** Failed runs offer a "Retry" that
   POSTs the same params as a fresh run — no idempotency machinery needed.

## Deferred (flag explicitly; do not pull in without being asked)

- Auth and users (single tenant, header-based keys when needed).
- SSE / WebSocket run streams (polling covers this phase).
- `/runs/{id}/export.zip` download.
- Server-side progress percentage, hard cancel, worker heartbeat.
- CORS middleware (same-origin via FastAPI mount).
- Rate limiting beyond `queue_depth` backpressure.
