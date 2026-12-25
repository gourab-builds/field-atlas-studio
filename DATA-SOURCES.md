# Data sources and coverage

| Data | Provider | Coverage / update |
|---|---|---|
| Streets, buildings, land, water, transport and boundaries | [OpenStreetMap](https://www.openstreetmap.org/copyright), via [OpenFreeMap](https://openfreemap.org/) and OpenMapTiles | Worldwide Web Mercator tiles, longitude −180° to 180°, latitude approximately −85.05113° to 85.05113°. Observed provider snapshot 2026-12-20; the unversioned metadata is revalidated to discover newer snapshots. |
| Local place search | [GeoNames](https://www.geonames.org/export/) | Downloaded 2026-12-25; 172,513 populated places, country metadata for 252 countries and territories. |
| Fonts | Bundled font packages | See public/licenses/fonts.txt and individual package licenses. |

OpenStreetMap data is provided under the ODbL. GeoNames data is provided under Creative Commons Attribution (see the [official data dump readme](https://download.geonames.org/export/dump/readme.txt)). Attribution remains visible in the editor and generated map artwork.

Search includes GeoNames cities1000 populated places and administrative seats. It does not index every street address, hamlet, landmark or building; enter latitude and longitude or pan the map to reach any supported location. Geographic labels/borders reflect the underlying map provider, including potentially disputed boundaries.

Fresh uncached map tiles are fetched directly from OpenFreeMap. The site is independent of terraink.app, but this does not make the entire world's map data offline: a limited cache retains recently viewed tiles. For an offline regional collection or a full offline globe, procure an appropriately licensed OpenMapTiles-compatible dataset, host its TileJSON and tiles locally, and adjust configuration and CSP. Do not bulk download from the public tile endpoint. Map accuracy and update cadence depend on upstream mapping and tile generation; a newly edited street may not appear immediately.

To refresh the local place index, run `python3 scripts/refresh-gazetteer.py`, then rebuild. Source files are downloaded from GeoNames; no API key is needed. The generated metadata is in public/data/sources.json.

## Interface components (December 25 redesign)
- Vengeance UI by Ashutoshx7 (MIT), [Spotlight Navbar](https://www.vengenceui.com/components/spotlight-navbar) and [Radial Glow Button](https://www.vengenceui.com/components/radial-glow-button), adapted to native CSS and the existing React controls to avoid extra motion runtimes. License: public/licenses/VENGEANCE-UI.txt.
- Skiper UI [Vercel Tooltip](https://skiper-ui.com/v1/skiper43) is a design reference; the studio's independently implemented tooltip uses CSS entrance motion and keyboard-focus feedback. No gated component source was imported.
