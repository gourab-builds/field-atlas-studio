# Field Atlas Studio

A local-first map poster editor for designing personalized city and landscape prints using real geographic data. Search a city, pick a palette, customize the map and typography, add markers or a GPX route, and export your own artwork.

## Open on macOS

Double-click **Open Field Atlas Studio.command**. It starts the production build on `http://127.0.0.1:7200` in your browser. Keep the Terminal window open while using it. If the app is already running, the launcher reuses it. No account, paid API key, or database is required.

## Features

- Worldwide interactive vector maps, with a local searchable index of 172,513 places and coordinate search.
- Preset and custom palettes, seasonal effects, map layers, colors, borders, glow, brightness and contrast.
- Print, social, wallpaper and custom poster layouts; customizable title, subtitle, coordinates, font, alignment and divider.
- Draggable map markers, custom marker uploads and GPX route imports.
- PNG, print PDF and layered raster SVG (RSVG) exports; exact pixel dimensions for supported social/wallpaper sizes.
- Responsive mobile and desktop editor, local preferences, multilingual interface and limited offline tile caching.

## Development

Requires Bun 1.5.x and Python 3. The bundled local launcher serves the prebuilt app with Python. If Bun is not installed:

```sh
npm install --prefix .local-tools --no-save bun@1.5.0
./scripts/build-local.sh
```

The build runs unit tests, TypeScript checking, translation checks and a production bundle; it also packages corresponding source for AGPL compliance. Run development mode using `bun run dev` (or the local Bun executable). Refresh the searchable gazetteer with `python3 scripts/refresh-gazetteer.py`.

## Map coverage and freshness

See [DATA-SOURCES.md](DATA-SOURCES.md). Worldwide maps are supplied by OpenFreeMap / OpenStreetMap, independently of Terraink. City search is local; fresh uncached map areas still require Internet access. This is not a complete offline planet database.

## Deployment

A static hosting service such as Cloudflare Pages can use the following build command with Bun and Python installed:

```sh
bun install --frozen-lockfile && bun run typecheck && bun test && bun run build && python3 scripts/package-source.py
```

Publish the `dist` directory. The default tile provider needs no API token. To use a compatible self-hosted OpenMapTiles TileJSON endpoint, set `VITE_TILEJSON_URL` before building and update the allowed map host in `public/_headers`. Check provider attribution and usage conditions. The local preview is intentionally not indexed; review the domain and robots metadata before a public launch. The source archive is linked from the app's information panel.

## Credits and license

This project is an adapted, independently hosted distribution of [Terraink](https://github.com/yousifamanuel/terraink), upstream commit [d979c8e](https://github.com/yousifamanuel/terraink/tree/d979c8e0ff71834bee6d60bc445477757eb8a3fd), version 0.5.1, originally written by Yousuf Amanuel. Field Atlas Studio adds its own branding, local geocoding data, independent palettes, export and responsive fixes, local startup, security policy, and reproducible build.

The software is licensed under AGPL-3.0 or later with upstream attribution terms retained. See [LICENSE](LICENSE), [full AGPL text](public/licenses/AGPL-3.0.txt), [original trademark terms](TRADEMARK.md), and [data and third-party notices](DATA-SOURCES.md). A public network deployment must offer its corresponding source to users under the applicable AGPL terms. Original Terraink trademarks are not used as this project's branding. No affiliation with Terraink is implied.
