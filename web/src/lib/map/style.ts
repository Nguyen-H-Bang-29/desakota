// MapLibre basemap style.
//
// Intent is Protomaps light (see HANDOFF), but the public demo bucket is
// 404 and self-hosting a Vietnam pmtiles extract is an M3-backend concern.
// Falling back to OpenFreeMap — free, no API key, no rate limit, served
// as a MapLibre style JSON by URL. Both the "positron" and "dark" flavours
// are quiet enough to let our LISA red/blue and ochre built_frac dominate.
//
// Swap in buildBaseStyle() to a self-hosted pmtiles source when one exists.

const STYLES: Record<"light" | "dark", string> = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

export function styleUrl(theme: "light" | "dark"): string {
  return STYLES[theme];
}
