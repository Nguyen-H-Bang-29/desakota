// Frontend API stub. Everything is mocked against the GeoJSON files under
// /public/mock/. The shape here is the draft contract for the future
// FastAPI backend (see HANDOFF.md). Treat as mutable until M3 lands.

import { z } from "zod";
import type { FeatureCollection } from "geojson";
import {
  Aoi,
  LayerKind,
  Run,
  RunStats,
  type PipelineKind,
} from "./types";

const AOI_LIST: Aoi[] = [
  Aoi.parse({
    id: "aoi_ql18_corridor_2km",
    name: "QL18 corridor — 2 km band",
    // Rough envelope of the QL18 corridor in EPSG:4326.
    bbox_wgs84: [105.95, 20.86, 108.03, 21.63],
    n_communes: 171,
    created_at: "2026-10-18T09:14:00Z",
  }),
];

const RUN_LIST: Run[] = [
  Run.parse({
    id: "run_build_aoi_001",
    aoi_id: "aoi_ql18_corridor_2km",
    pipeline: "build_aoi",
    params: { buffer_m: 2000 },
    status: "done",
    started_at: "2026-10-18T09:14:00Z",
    finished_at: "2026-10-18T09:19:42Z",
    duration_s: 342,
    outputs: ["communes", "highways"],
  }),
  Run.parse({
    id: "run_hex_001",
    aoi_id: "aoi_ql18_corridor_2km",
    pipeline: "hex",
    params: { h3_res: 9, lisa: true, permutations: 999 },
    status: "done",
    started_at: "2026-10-19T11:02:00Z",
    finished_at: "2026-10-19T11:05:17Z",
    duration_s: 197,
    // Analytical outputs + the AOI base layers (highways, communes) so the
    // viewer can overlay the QL18 line without an extra trip to build_aoi.
    outputs: [
      "highways",
      "communes",
      "hexes_r8",
      "hexes_r9",
      "hexes_r10",
      "hexes_lisa_r9",
    ],
  }),
  Run.parse({
    id: "run_frontage_001",
    aoi_id: "aoi_ql18_corridor_2km",
    pipeline: "frontage",
    params: { station_m: 100, frontage_depth_m: 100, background_depth_m: 1500 },
    status: "done",
    started_at: "2026-10-24T14:40:00Z",
    finished_at: "2026-10-24T14:43:28Z",
    duration_s: 208,
    outputs: ["highways", "communes", "frontage"],
  }),
  Run.parse({
    id: "run_patches_pending",
    aoi_id: "aoi_ql18_corridor_2km",
    pipeline: "patches",
    params: { threshold_built_frac: 0.5, min_area_km2: 0.2 },
    status: "running",
    started_at: "2026-11-30T08:12:00Z",
    finished_at: null,
    duration_s: null,
    outputs: [],
  }),
];

const RUN_STATS: Record<string, RunStats> = {
  run_build_aoi_001: {
    n_features: 171,
    built_frac_mean: 0.28,
    built_frac_median: 0.21,
  },
  run_hex_001: {
    n_features: 10008,
    moran_i: 0.72,
    moran_p_sim: 0.001,
    n_hh: 2104,
    n_ll: 1987,
    n_hl: 412,
    n_lh: 375,
  },
  run_frontage_001: {
    n_features: 5640,
    ribbon_km: 164,
    ribbon_frac_non_built_frontage: 0.55,
  },
};

// 200 ms fake latency so loading states are visible during the design pass.
const latency = <T,>(value: T): Promise<T> =>
  new Promise((r) => setTimeout(() => r(value), 200));

export async function listAois(): Promise<Aoi[]> {
  return latency(AOI_LIST);
}

export async function getAoi(id: string): Promise<Aoi | null> {
  return latency(AOI_LIST.find((a) => a.id === id) ?? null);
}

export async function listRuns(aoiId: string): Promise<Run[]> {
  return latency(RUN_LIST.filter((r) => r.aoi_id === aoiId));
}

export async function getRun(aoiId: string, runId: string): Promise<Run | null> {
  return latency(
    RUN_LIST.find((r) => r.aoi_id === aoiId && r.id === runId) ?? null,
  );
}

export async function getRunStats(runId: string): Promise<RunStats> {
  return latency(RUN_STATS[runId] ?? {});
}

// Stub for the eventual POST /aois/{id}/runs call.
export async function startRun(
  aoiId: string,
  pipeline: PipelineKind,
  params: Record<string, string | number | boolean>,
): Promise<{ run_id: string }> {
  console.info("[mock] startRun", { aoiId, pipeline, params });
  return latency({ run_id: `run_${pipeline}_${Date.now()}` });
}

// Layer data. Served as static GeoJSON from /public/mock/. The future
// backend will return either GeoJSON or an MVT tile URL per layer_kind.
const MOCK_PATHS: Record<LayerKind, string> = {
  communes: "/mock/communes.geojson",
  highways: "/mock/highways.geojson",
  hexes_r8: "/mock/hexes_r8.geojson",
  hexes_r9: "/mock/hexes_r9.geojson",
  hexes_r10: "/mock/hexes_r10.geojson",
  hexes_lisa_r9: "/mock/hexes_lisa_r9.geojson",
  frontage: "/mock/frontage.geojson",
};

const FeatureCollectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(z.any()),
});

export async function getLayer(kind: LayerKind): Promise<FeatureCollection> {
  const url = MOCK_PATHS[kind];
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${url}: ${res.status}`);
  const json: unknown = await res.json();
  // Light runtime validation; features themselves are trusted (GeoJSON spec).
  FeatureCollectionSchema.parse(json);
  return json as FeatureCollection;
}

export function layerUrl(kind: LayerKind): string {
  return MOCK_PATHS[kind];
}
