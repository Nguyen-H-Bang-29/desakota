// MapLibre init. Returns a Map bound to the given container; caller owns
// teardown. The pmtiles protocol registration lives next to the pmtiles
// source when we switch style.ts off CARTO raster — see style.ts.

import maplibregl from "maplibre-gl";
import { styleUrl } from "./style";

export interface InitOptions {
  container: HTMLElement;
  theme: "light" | "dark";
  // EPSG:4326, [minLon, minLat, maxLon, maxLat]. Null => default center.
  bbox?: [number, number, number, number];
}

export function initMap(opts: InitOptions): maplibregl.Map {
  const map = new maplibregl.Map({
    container: opts.container,
    style: styleUrl(opts.theme),
    // Default view: Red River Delta + QL18 corridor envelope.
    center: [106.9, 21.1],
    zoom: 8.2,
    attributionControl: { compact: true },
    // We hand-pick which controls appear.
  });

  map.addControl(
    new maplibregl.NavigationControl({
      showCompass: false,
      visualizePitch: false,
    }),
    "top-right",
  );
  map.addControl(
    new maplibregl.ScaleControl({ unit: "metric", maxWidth: 120 }),
    "bottom-left",
  );

  if (opts.bbox) {
    map.fitBounds(
      [
        [opts.bbox[0], opts.bbox[1]],
        [opts.bbox[2], opts.bbox[3]],
      ],
      { padding: 40, duration: 0 },
    );
  }

  return map;
}
