"""Dump pipeline GeoPackages to EPSG:4326 GeoJSON under web/public/mock/.

Used by the frontend-design pass to seed MapLibre with the real pipeline
outputs from a sibling worktree, without wiring up the backend. See
HANDOFF.md.

Run from WSL (needs pyogrio + geopandas):

    ~/.venvs/desakota/bin/python scripts/make_mock_geojson.py \\
        --src /mnt/c/Users/ADMIN/Desktop/projects/ai_tools/ntl_analysis/data/processed

Coordinate precision is capped (5 decimals ~ 1.1 m at the equator) because
h3r10 has ~69k cells and a raw GeoJSON is prohibitively large to serve
during dev. Attribute columns are kept as-is.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Final

import geopandas as gpd
from shapely import set_precision  # pyright: ignore[reportUnknownVariableType]

CRS_WGS84: Final = "EPSG:4326"

# Degrees. 5 decimals ~ 1.1 m at the equator; plenty for H3 cell edges and
# commune boundaries at any sensible map zoom.
COORD_PRECISION_DEG: Final = 1e-5

# (source stem, output name).
LAYERS: Final[list[tuple[str, str]]] = [
    ("communes_ql18_corridor", "communes.geojson"),
    ("highways_ql18", "highways.geojson"),
    ("hexes_built_frac_h3r8", "hexes_r8.geojson"),
    ("hexes_built_frac_h3r9", "hexes_r9.geojson"),
    ("hexes_built_frac_h3r10", "hexes_r10.geojson"),
    ("hexes_lisa_built_frac_h3r9", "hexes_lisa_r9.geojson"),
    ("frontage_built_frac_station100m", "frontage.geojson"),
]


def _dump_one(src_path: Path, out_path: Path) -> dict[str, int | str]:
    layer = gpd.read_file(src_path)
    layer_4326 = layer.to_crs(CRS_WGS84)
    layer_4326["geometry"] = set_precision(
        layer_4326.geometry.array, COORD_PRECISION_DEG
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    # pyogrio writes a GeoJSON FeatureCollection; compact (no indent) keeps
    # files small enough to serve from vite dev.
    layer_4326.to_file(out_path, driver="GeoJSON")  # pyright: ignore[reportUnknownMemberType]
    return {
        "file": out_path.name,
        "features": len(layer_4326),
        "size_mb": round(out_path.stat().st_size / 1_000_000, 2),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--src",
        type=Path,
        required=True,
        help="Source data/processed/ directory (from a populated worktree).",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("web/public/mock"),
        help="Output directory (default: web/public/mock/).",
    )
    args = parser.parse_args()

    src_dir: Path = args.src
    out_dir: Path = args.out

    if not src_dir.is_dir():
        raise SystemExit(f"--src not a directory: {src_dir}")

    manifest: list[dict[str, int | str]] = []
    for stem, out_name in LAYERS:
        src_path = src_dir / f"{stem}.gpkg"
        if not src_path.exists():
            print(f"skip {stem}: not found in {src_dir}")
            continue
        out_path = out_dir / out_name
        info = _dump_one(src_path, out_path)
        print(f"wrote {info['file']:28s}  n={info['features']:>6}  "
              f"size={info['size_mb']} MB")
        manifest.append(info)

    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2))
    print(f"\nmanifest -> {manifest_path}")


if __name__ == "__main__":
    main()
