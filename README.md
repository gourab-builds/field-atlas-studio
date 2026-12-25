<div align="center">

# Field Atlas Studio

**Design personal map posters from real places.**

[![Live demo](https://img.shields.io/badge/Live%20demo-Launch-bba16a?style=for-the-badge)](https://field-atlas-studio.pages.dev/)
[![Project](https://img.shields.io/badge/Project-Map%20Design-17242d?style=for-the-badge)](https://github.com/gourab-builds/field-atlas-studio)
[![Source](https://img.shields.io/badge/Source-GitHub-24292e?style=for-the-badge&logo=github)](https://github.com/gourab-builds/field-atlas-studio)

[**Open live website**](https://field-atlas-studio.pages.dev/) · [Download ZIP](https://github.com/gourab-builds/field-atlas-studio/archive/refs/heads/main.zip) · [Quick start](#run-locally) · [Features](#features)

</div>

**Create personal map art from real places.** An interactive, local-first cartographic editor for custom city maps, print posters and wallpapers, with complete control over how your map looks.

[**Open Field Atlas Studio →**](https://field-atlas-studio.pages.dev/)

[![Build checks](https://github.com/gourab-builds/field-atlas-studio/actions/workflows/checks.yml/badge.svg)](https://github.com/gourab-builds/field-atlas-studio/actions/workflows/checks.yml)
[![License: AGPL v3+](https://img.shields.io/badge/License-AGPL--3.0%2B-428540)](LICENSE)

<p align="center">
  <img src="docs/images/tokyo-example.jpg" width="480" alt="A custom green and copper Tokyo map poster created in Field Atlas Studio">
</p>
<p align="center"><em>Example artwork: Tokyo, Japan. Map data © OpenStreetMap contributors; tiles from OpenFreeMap and OpenMapTiles.</em></p>

## Why Field Atlas Studio?

Map images are often generic, low-resolution, or difficult to customize. Field Atlas Studio makes it possible to turn a meaningful location into an original piece of artwork without relying on a drawing app, paid map API, account, or an external poster-generation service. The source is available for self-hosting and local use.

## Features

| Feature | What you can do |
| --- | --- |
| Worldwide maps | Explore OpenStreetMap vector tiles, search 172,513 populated places in 252 countries and territories, or enter coordinates directly. |
| Design tools | Customize map colors, themes, seasonal decorations, land/water/road layers, borders, text, fonts, layouts and effects. |
| Personal details | Add custom markers, import static SVG or raster marker artwork, and import GPX routes with adjustable styling and endpoints. |
| Export | Download PNG, print PDF, or layered raster SVG (RSVG); social and wallpaper presets include exact pixel dimensions. |
| Responsive workspace | Modern, keyboard-accessible controls, separate desktop/mobile editors, local preferences and reduced-motion support. |
| Local-first | No login, database, paid API key or account required. Optional, consent-only page-view analytics on the public deployment; no editor telemetry. Local search and recently viewed tile caching; fresh uncached map areas need Internet access. |

## Technology

React · TypeScript · Vite · MapLibre GL · Bun · CSS · OpenStreetMap · OpenFreeMap · GeoNames. Static deployment on Cloudflare Pages.

## Run locally

### Get the project

**Download ZIP:** visit the [repository](https://github.com/gourab-builds/field-atlas-studio), choose **Code → Download ZIP** (or use the [direct download](https://github.com/gourab-builds/field-atlas-studio/archive/refs/heads/main.zip)), then extract the archive and open the project folder in VS Code or a terminal.

**Clone using Git:**

```bash
git clone https://github.com/gourab-builds/field-atlas-studio.git
cd field-atlas-studio
```

Follow the requirements and startup commands below.


Requirements: Bun 1.5.x and Python 3.

```sh
git clone https://github.com/gourab-builds/field-atlas-studio.git
cd field-atlas-studio
./scripts/build-local.sh
python3 scripts/serve-local.py 7200
```

Open [http://127.0.0.1:7200](http://127.0.0.1:7200). On macOS, after building, you can instead double-click **Open Field Atlas Studio.command**. If Bun is not installed, use `npm install --prefix .local-tools --no-save bun@1.5.0` first. The source archive linked in the app also includes the source manifest needed to rebuild without a Git checkout.

For development run `bun run dev`; refresh the place database with `python3 scripts/refresh-gazetteer.py`.

## Verification

```sh
bun test
bun run typecheck
bun run i18n:check
bun run build
```

The release was tested with automated unit tests and manual browser checks covering local search, map rendering, themes, effects, layouts, typography, color controls, markers, GPX import, preferences, and actual PNG, PDF and RSVG exports. See [REVIEW.md](REVIEW.md) for known boundaries and the detailed release review.

The Checks workflow validates the code on pushes and pull requests. The [Website quality workflow](https://github.com/gourab-builds/field-atlas-studio/actions/workflows/quality.yml) runs Lighthouse on mobile and desktop against a production preview, with an optional manual run against the live website. Each run publishes its measured scores and report artifacts. These are informational lab checks, not search-engine rankings or real-user performance measurements.

## Deployment

Build using `./scripts/build-local.sh` and deploy the resulting `dist/` directory to a static host. The build creates a downloadable corresponding-source archive linked from the app's About panel. The included `public/_headers` defines Cloudflare Pages security headers. No secret is required for the default configuration.

Optional [IndexNow](https://www.indexnow.org/documentation) submissions require a deployment-specific ownership proof: a privately generated 32-character hexadecimal key stored as UTF-8 text at `public/<key>.txt`, containing only the exact key. Keep this proof and its location out of GitHub; the build copies the ignored local file to the deployment root, while the corresponding-source archive excludes it. Notify participating search engines only when public URLs genuinely change.

## Data sources and limitations

See [DATA-SOURCES.md](DATA-SOURCES.md) for geographic data, update strategy and attribution. Map coverage is worldwide Web Mercator (excluding true poles). The local place index is not a full address directory. The default map provider is independent of Terraink, but its tiles remain an external data dependency. Fully offline planet coverage would require a separately licensed and self-hosted tile dataset.

## Credits and license

Field Atlas Studio is an independently adapted and hosted derivative of [Terraink](https://github.com/yousifamanuel/terraink), based on [upstream commit d979c8e](https://github.com/yousifamanuel/terraink/tree/d979c8e0ff71834bee6d60bc445477757eb8a3fd) (v0.5.1), originally written by Yousuf Amanuel. This distribution adds its own identity, local geocoding, map-data configuration, visual workspace, responsive interactions, export fixes, privacy controls and reproducible builds. It is not affiliated with Terraink.

The project is licensed under [AGPL-3.0 or later](LICENSE); the original copyright and additional attribution terms are preserved in [NOTICE](NOTICE) and [TRADEMARK.md](TRADEMARK.md). Vengeance UI's adapted components retain their [MIT notice](public/licenses/VENGEANCE-UI.txt). Geographic datasets and fonts have separate applicable licenses, listed in [DATA-SOURCES.md](DATA-SOURCES.md).

Made for the enjoyment of maps, design and exploration.
