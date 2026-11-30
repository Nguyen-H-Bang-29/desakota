// Analytical layer definitions. Each layer is a source + one-or-more
// MapLibre layer specs, keyed by LayerKind. Attached to the map on demand
// via attachLayer(); toggled via setLayerVisible().

import type { LayerSpecification, Map as MLMap } from "maplibre-gl";
import { layerUrl } from "$lib/api";
import type { LayerKind } from "$lib/types";

// Read a CSS custom property off :root, resolved to sRGB hex. MapLibre 4's
// style parser predates `oklch()`; `getComputedStyle` and `ctx.fillStyle`
// both preserve oklch literals in Chrome. We force conversion by painting
// one pixel and reading it back as bytes — the only reliable sRGB coercion
// in-browser today. Cached per (theme, token).
const colorCache = new Map<string, string>();
let ctx: CanvasRenderingContext2D | null = null;

function toHex(n: number): string {
  return n.toString(16).padStart(2, "0");
}

export function clearColorCache(): void {
  colorCache.clear();
}

function cssVar(name: string): string {
  const theme = document.documentElement.dataset.theme ?? "light";
  const key = `${theme}:${name}`;
  const cached = colorCache.get(key);
  if (cached !== undefined) return cached;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  // Tokens already in hex / rgb / named pass through unchanged.
  if (!raw.startsWith("oklch") && !raw.startsWith("oklab") && !raw.startsWith("color(")) {
    colorCache.set(key, raw);
    return raw;
  }
  if (!ctx) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    ctx = canvas.getContext("2d", { colorSpace: "srgb" });
  }
  if (!ctx) {
    colorCache.set(key, raw);
    return raw;
  }
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = raw;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  const hex =
    a! < 255
      ? `#${toHex(r!)}${toHex(g!)}${toHex(b!)}${toHex(a!)}`
      : `#${toHex(r!)}${toHex(g!)}${toHex(b!)}`;
  colorCache.set(key, hex);
  return hex;
}

export interface LayerBundle {
  sourceId: string;
  layerIds: string[];
  attach(map: MLMap): void;
}

function bundleCommunes(): LayerBundle {
  const sourceId = "communes";
  const fillId = "communes-fill";
  const lineId = "communes-line";
  return {
    sourceId,
    layerIds: [fillId, lineId],
    attach(map) {
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: "geojson",
          data: layerUrl("communes"),
        });
      }
      if (!map.getLayer(fillId)) {
        map.addLayer({
          id: fillId,
          type: "fill",
          source: sourceId,
          paint: {
            "fill-color": [
              "interpolate",
              ["linear"],
              ["get", "built_frac"],
              0,
              cssVar("--bf-0"),
              0.25,
              cssVar("--bf-1"),
              0.5,
              cssVar("--bf-2"),
              0.75,
              cssVar("--bf-3"),
              1,
              cssVar("--bf-4"),
            ],
            "fill-opacity": 0.72,
          },
        });
      }
      if (!map.getLayer(lineId)) {
        map.addLayer({
          id: lineId,
          type: "line",
          source: sourceId,
          paint: {
            "line-color": cssVar("--border-strong"),
            "line-width": 0.5,
          },
        });
      }
    },
  };
}

function bundleHighways(): LayerBundle {
  const sourceId = "highways";
  const caseId = "highways-case";
  const lineId = "highways-line";
  return {
    sourceId,
    layerIds: [caseId, lineId],
    attach(map) {
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: "geojson",
          data: layerUrl("highways"),
        });
      }
      if (!map.getLayer(caseId)) {
        map.addLayer({
          id: caseId,
          type: "line",
          source: sourceId,
          paint: {
            "line-color": cssVar("--n-00"),
            "line-width": 3.5,
          },
        });
      }
      if (!map.getLayer(lineId)) {
        map.addLayer({
          id: lineId,
          type: "line",
          source: sourceId,
          paint: {
            "line-color": cssVar("--accent-ink"),
            "line-width": 1.6,
          },
        });
      }
    },
  };
}

function bundleHexesBuiltFrac(kind: "hexes_r8" | "hexes_r9" | "hexes_r10"): LayerBundle {
  const sourceId = kind;
  const fillId = `${kind}-fill`;
  return {
    sourceId,
    layerIds: [fillId],
    attach(map) {
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: "geojson",
          data: layerUrl(kind),
        });
      }
      if (!map.getLayer(fillId)) {
        map.addLayer({
          id: fillId,
          type: "fill",
          source: sourceId,
          paint: {
            "fill-color": [
              "interpolate",
              ["linear"],
              ["get", "built_frac"],
              0,
              cssVar("--bf-0"),
              0.25,
              cssVar("--bf-1"),
              0.5,
              cssVar("--bf-2"),
              0.75,
              cssVar("--bf-3"),
              1,
              cssVar("--bf-4"),
            ],
            "fill-opacity": 0.78,
            "fill-outline-color": "transparent",
          } satisfies LayerSpecification["paint"],
        });
      }
    },
  };
}

function bundleLisa(): LayerBundle {
  const sourceId = "hexes_lisa_r9";
  const fillId = "hexes_lisa_r9-fill";
  return {
    sourceId,
    layerIds: [fillId],
    attach(map) {
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: "geojson",
          data: layerUrl("hexes_lisa_r9"),
        });
      }
      if (!map.getLayer(fillId)) {
        map.addLayer({
          id: fillId,
          type: "fill",
          source: sourceId,
          // lisa_quadrant encoding (GeoDa convention):
          //   0 = not significant, 1 = HH, 2 = LH, 3 = LL, 4 = HL
          // Significance mask applied via lisa_p_sim filter at the layer
          // level so only significant cells get coloured.
          paint: {
            "fill-color": [
              "case",
              [">", ["get", "lisa_p_sim"], 0.05],
              cssVar("--lisa-ns"),
              ["==", ["get", "lisa_quadrant"], 1],
              cssVar("--lisa-hh"),
              ["==", ["get", "lisa_quadrant"], 3],
              cssVar("--lisa-ll"),
              ["==", ["get", "lisa_quadrant"], 4],
              cssVar("--lisa-hl"),
              ["==", ["get", "lisa_quadrant"], 2],
              cssVar("--lisa-lh"),
              cssVar("--lisa-ns"),
            ],
            "fill-opacity": 0.78,
            "fill-outline-color": "transparent",
          },
        });
      }
    },
  };
}

function bundleFrontage(): LayerBundle {
  const sourceId = "frontage";
  const lineId = "frontage-line";
  return {
    sourceId,
    layerIds: [lineId],
    attach(map) {
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: "geojson",
          data: layerUrl("frontage"),
        });
      }
      if (!map.getLayer(lineId)) {
        map.addLayer({
          id: lineId,
          type: "line",
          source: sourceId,
          paint: {
            "line-color": [
              "interpolate",
              ["linear"],
              ["get", "frontage_built_frac"],
              0,
              cssVar("--bf-0"),
              0.5,
              cssVar("--bf-2"),
              1,
              cssVar("--bf-4"),
            ],
            "line-width": 2,
          },
        });
      }
    },
  };
}

export function buildBundle(kind: LayerKind): LayerBundle {
  switch (kind) {
    case "communes":
      return bundleCommunes();
    case "highways":
      return bundleHighways();
    case "hexes_r8":
    case "hexes_r9":
    case "hexes_r10":
      return bundleHexesBuiltFrac(kind);
    case "hexes_lisa_r9":
      return bundleLisa();
    case "frontage":
      return bundleFrontage();
  }
}

export function setBundleVisible(
  map: MLMap,
  bundle: LayerBundle,
  visible: boolean,
): void {
  for (const id of bundle.layerIds) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
    }
  }
}
