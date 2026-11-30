// Domain types mirroring the pipeline outputs. CRS: all mock GeoJSON is
// EPSG:4326 by the time it hits this layer — the Python side reprojects at
// export. Server-side we stay in EPSG:32648 per CLAUDE.md; the frontend
// contract fixes 4326 as the wire format.

import { z } from "zod";

export const PipelineKind = z.enum(["build_aoi", "hex", "patches", "frontage"]);
export type PipelineKind = z.infer<typeof PipelineKind>;

export const RunStatus = z.enum(["pending", "running", "done", "failed"]);
export type RunStatus = z.infer<typeof RunStatus>;

export const LayerKind = z.enum([
  "communes",
  "highways",
  "hexes_r8",
  "hexes_r9",
  "hexes_r10",
  "hexes_lisa_r9",
  "frontage",
]);
export type LayerKind = z.infer<typeof LayerKind>;

export const Aoi = z.object({
  id: z.string(),
  name: z.string(),
  // bbox in EPSG:4326: [minLon, minLat, maxLon, maxLat].
  bbox_wgs84: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  n_communes: z.number().int(),
  created_at: z.string(),
});
export type Aoi = z.infer<typeof Aoi>;

export const Run = z.object({
  id: z.string(),
  aoi_id: z.string(),
  pipeline: PipelineKind,
  params: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  status: RunStatus,
  started_at: z.string(),
  finished_at: z.string().nullable(),
  // Seconds. null if still running / pending.
  duration_s: z.number().nullable(),
  // Which layer_kinds this run produced; UI uses to populate toggles.
  outputs: z.array(LayerKind),
});
export type Run = z.infer<typeof Run>;

// Summary stats surfaced on the result viewer. Shape intentionally loose:
// each pipeline reports a different vocabulary. Concrete pipelines pick keys.
export const RunStats = z.object({
  built_frac_mean: z.number().optional(),
  built_frac_median: z.number().optional(),
  n_features: z.number().int().optional(),
  moran_i: z.number().optional(),
  moran_p_sim: z.number().optional(),
  n_hh: z.number().int().optional(),
  n_ll: z.number().int().optional(),
  n_hl: z.number().int().optional(),
  n_lh: z.number().int().optional(),
  ribbon_km: z.number().optional(),
  ribbon_frac_non_built_frontage: z.number().optional(),
});
export type RunStats = z.infer<typeof RunStats>;
