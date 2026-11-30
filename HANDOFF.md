# Handoff: frontend-design pass for `desakota`

This file exists only to brief a fresh session. Delete it before merging.

## Project in one sentence

Notebook-first ESDA study of urban sprawl along Vietnam's QL18 highway, pivoting to a fullstack web app where users pick an AOI on a map and see spatial-stats outputs. This worktree is only the **frontend design** slice — no backend code.

## Locked in from earlier sessions (do not re-litigate)

| Decision | Choice |
|---|---|
| Frontend | **Svelte + Vite + MapLibre GL JS** |
| Target dir | `web/` (sibling of `desakota/`) |
| Backend (future) | FastAPI + Postgres/PostGIS + procrastinate + pg_tileserv — **not built yet**; mock everything for now |
| Container stack | `docker-compose.yml` already has `postgres`, `dev`, `jupyter`; frontend will add a `web` service later |
| Working CRS | EPSG:32648 server-side; MapLibre needs EPSG:3857/4326 — reprojection boundary is a design decision |
| Repo conventions | See `CLAUDE.md`. Strict typing (TS strict), no emojis, terse comments, atomic commits, verb catalog (`compute_`/`add_`/`build_`/`detect_`), CRS discipline |

## What this session should produce

1. **Pick a visual direction first.** Use the `frontend-design` skill. Not dark-by-default. Candidates that'd read well for a map-centric spatial research tool: editorial/magazine, Swiss/International, scrollytelling, bento. Decide with the user.
2. **Scaffold `web/`** with Vite+Svelte+TS, MapLibre, a type-checked `src/api.ts` stub (Zod schemas, TODO fetch calls) that assumes the backend contract below.
3. **Core screens, minimum:**
   - AOI picker (draw polygon or click admin boundary)
   - Run list (pending / running / done, with timestamps)
   - Result viewer (map + layer toggles for communes / hexes / patches / frontage stations / ribbon runs + stats side panel)
4. **Mock data from notebook outputs.** On this branch, `data/processed/*.gpkg` has the real pipeline outputs:
   - `communes_ql18_corridor.gpkg` — study-area polygons with `built_frac`
   - `hexes_built_frac_h3r{8,9,10}.gpkg`, `hexes_lisa_built_frac_h3r9.gpkg`
   - `frontage_built_frac_station100m.gpkg`
   - `highways_ql18.gpkg`

   Convert to GeoJSON (reproject to EPSG:4326) and park under `web/public/mock/` (gitignored). Script:
   ```bash
   uv run python -c "import geopandas as gpd; gpd.read_file('data/processed/communes_ql18_corridor.gpkg').to_crs('EPSG:4326').to_file('web/public/mock/communes.geojson', driver='GeoJSON')"
   ```

   Note: `.gpkg` files are gitignored per `.gitignore` conventions — they don't exist until notebooks have been run. If this worktree's `data/processed/` is empty, either run the notebooks (see README "Docker" → run notebook 01 in the container with the Geofabrik `.gpkg` bind-mounted) or copy the files from the sibling worktree.

## Assumed backend contract (sketch — stabilize when M3 lands)

```
POST   /aois                  body: { name, polygon: GeoJSON }         -> { id }
POST   /aois/{id}/runs        body: { pipeline: "build_aoi" | "hex" | "patches" | "frontage", params }  -> { run_id }
GET    /aois/{id}/runs/{run_id}                                        -> { status, started_at, ... }
GET    /aois/{id}/layers/{kind}  (kind = communes | hexes | patches | frontage_stations | ribbons)
                                                                        -> GeoJSON or MVT tile URL
```

Stub these with fetch-returning-mock-JSON for now. Don't over-commit to the exact shape — treat it as a contract draft.

## Out of scope for this session

- FastAPI code, Alembic migrations, procrastinate worker, pg_tileserv config — M3 backend, separate worktree later.
- Auth, deployment, CI.
- Touching Python (`desakota/`, `notebooks/`, `tests/`).
- Choosing a tile server (pg_tileserv vs Martin) — defer.

## Links to read on first boot

- `CLAUDE.md` — conventions, CRS rules, promoted/lab split
- `README.md` "Docker" section — how the stack will spin up
- `data/processed/*.gpkg` — the actual data the UI will show (once generated)

## First actions in the new session

1. Read `CLAUDE.md` end-to-end.
2. Invoke the `frontend-design` skill to establish visual direction with the user **before** writing any code.
3. Once direction is locked in, scaffold `web/` with Vite+Svelte-TS.
