# Offline raster map packs

## Offline maps folder (0.8.33)

The Windows app reads raster MBTiles files from `Documents\Nightlink Maps` in place (map-library.cjs); they are not copied into app storage, so there is no size or tile-count limit. Settings > Data & updates > Offline maps lists each file with its name, size, zoom range and attribution, and turns packs on or off (stored in `%APPDATA%\Meshline\map-library.json`). For each tile the app uses the enabled pack with the highest maximum zoom that contains it, then the smaller file. Tiles are served to the app on the `nltiles:` scheme, read-only.

Requirements: raster PNG, JPEG or WebP MBTiles with `attribution` metadata. Vector (`pbf`/`mvt`) files and files without attribution are listed with the reason and not used. Remove moves the file to the Recycle Bin.

Tile order on street maps: the selected online style, then offline packs on disk, then the older imported pack below. With *Use offline maps first*, areas covered by an enabled pack are drawn from disk without an Internet request.

## Vector maps (0.8.33)

PMTiles (v3) and vector MBTiles (`format` `pbf`/`mvt`) files in the folder are vector packs. Vector tiles are served on `nltiles://vector/{z}/{x}/{y}.mvt` (gzip-compressed MBTiles tiles are decompressed) and drawn with the vendored protomaps-leaflet 5.1.0 (`vendor/PROTOMAPS-SOURCES.md`) in the palettes of `map-vector.js`. The tiles must use the Protomaps basemap layer schema (`earth`, `water`, `landuse`, `roads`, `buildings`, `places`, ...), as the Protomaps builds and area downloads do. PMTiles raster archives (PNG, JPEG, WebP) are raster packs.

## Download an area (0.8.33)

`map-download-core.js` plans an area (tile count, size estimate, 60,000-tile limit, U.S.-only sources) and `map-download.cjs` downloads it in the desktop app into `<name>.mbtiles` in the folder, via `<name>.mbtiles.partial`, which is removed on cancel or failure. Sources:

| Source | Data | Licence | Zoom |
|---|---|---|---|
| Streets – vector | Latest daily OpenStreetMap build from build.protomaps.com (listed by build-metadata.protomaps.dev), read with HTTP range requests | ODbL; attribution "© OpenStreetMap contributors · Protomaps" is stored in the file | 0–15 |
| USGS Topo | basemap.nationalmap.gov USGSTopo tiles | U.S. public domain | 0–16, U.S. only |
| USGS aerial imagery | basemap.nationalmap.gov USGSImageryOnly (NAIP) | U.S. public domain | 0–16, U.S. only |

Requests carry the user agent `Nightlink offline map download`, run 6 at a time and retry twice. Online-only styles (OpenStreetMap tile servers, CARTO, OpenTopoMap, Esri) are never bulk-downloaded.

## Single imported pack (earlier method)

Diagnostics → Maps imports one active JSON pack into IndexedDB, separate from message history. Online maps request visible OpenStreetMap tiles. Offline or failed tile requests use the imported pack. CoreScope automatically switches to the local radio map when Windows/browser reports offline, the frame errors, or its initial load times out. A successfully loaded cross-origin frame can still contain a service error that Nightlink cannot inspect; Radio map remains available manually.

Packs must contain street-map raster images from a provider permitting offline redistribution/use. Do not bulk-download tile.openstreetmap.org. Nightlink does not download packs automatically or imply a license to a provider's tiles.

Format:

```json
{"format":"nightlink-map-pack","version":1,"name":"Area street map","attribution":"Provider and required attribution","tiles":[{"z":12,"x":1000,"y":1500,"image":"data:image/png;base64,..."}]}
```

XYZ coordinates use Web Mercator, zoom 0–19. Images must be embedded PNG/JPEG/WebP, not URLs or SVG. Maximum file/embedded data size: 100 MB, 12,000 tiles, 1.5 MB per encoded tile. Imports replace the previous pack atomically; failure retains it. Coverage is limited to supplied tile coordinates and zooms. The app states when a tile is missing; it cannot manufacture streets outside the pack. Message-path, Overview and Network maps share the same tile source. Map packs are not included in message backups.

A pack import does not alter radio settings or share anything with CoreScope. CoreScope observer data and local radio contacts remain separate.

## Windows import and coverage

Choose MBTiles or JSON map opens a file picker. Raster MBTiles is read-only through built-in SQLite; TMS rows are converted to XYZ. PNG, JPEG and WebP are accepted. Vector PBF/MVT packs are rejected with guidance. Attribution metadata is required. Limits also apply after base64 conversion. No extensions or arbitrary SQL are loaded. The original map file is unchanged.

The installed pack summary lists name, tile count, zoom range, import date and attribution. Show downloaded area opens the local map on an actual supplied tile and outlines the outer tile extent. The rectangle can contain gaps; it is not a guarantee of full coverage. Browser preview retains JSON import.
