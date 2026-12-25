# Release readiness review — 2026-12-25

Initial production release prepared on macOS and published at [Field Atlas Studio](https://field-atlas-studio.pages.dev/). The notes below distinguish original release checks from later improvements.

## Verification performed

- Upstream reference examined and original application built before adaptation.
- Final build: **40 unit tests passed, zero failed**; TypeScript checks and 620-key translation consistency across 11 translated languages passed. Production bundle generated successfully. Bun audit returned no known dependency advisories at review time.
- Geographic search checked against the downloaded 172,513-place dataset: Tokyo, Paris, Bengaluru, New York, Rio de Janeiro, Cape Town, Sydney, Cairo, Reykjavík and Suva. All resolved to appropriate cities and coordinates.
- Actual live maps rendered for Tokyo, Paris, Bengaluru and Rio de Janeiro; map metadata confirmed worldwide Web Mercator coverage and the provider's December 20 snapshot.
- Functional browser checks: city search, theme and custom road palette, effects and decorations, layout selection, typography and divider, color and glow, map-layer controls, marker positioning and custom SVG marker, GPX route import and style, local news, About links, preference save and reset.
- Opened real Safari on this Mac: Paris rendered, Terracotta applied, print PNG downloaded at 2451×3467. Chromium-based in-app browser verified 320×568, 390×844, 768×1024, 1024×768 and 1440×900; no page-wide horizontal overflow. Repaired drawer state during mobile-to-desktop resize.
- Actual generated exports: 1080×1080 PNG and 3840×2160 PNG; final 1080×1080 PDF (embedded image dimensions confirmed) and 1080×1080 RSVG (23 layer groups, valid XML). Sample files retained privately.
- Browser verified with restrictive production-equivalent CSP: rendered actual Rio map, local search, news, settings and PDF/RSVG exports. No console errors in sampled logs; MapLibre can report an internal canvas-size warning, with preview auto-fitting correctly. Supersampled preview size is bounded and background ghost snapshots downscaled/throttled to improve GPU performance.
- Clean local Git repository separate from upstream history, source archive offered in About, no configured account secrets or API keys required, no analytics loading at initial review; source subsequently published on GitHub.

## Known boundaries

- Physical iOS and Android hardware, Firefox and every GPU/browser version have not been tested. Responsive testing was performed at representative viewport sizes, not a guarantee of flawless behavior on every device.
- Inherited placeholders for manual route drawing and some preference options are not advertised as active features. GPX import and current theme/layout/font defaults work.
- Worldwide map imagery/data is fetched from an independent third-party tile provider; recent tile caching is limited. The complete planet is not installed locally. The app has no guaranteed map-provider uptime or data freshness SLA.
- Large print exports are bounded by safe canvas limits. RSVG is layered raster content inside SVG, not raw vector geometry.
- Dependency audit and functional review are not a comprehensive security certification. Recheck dependencies and configuration when publicly deploying, then test the real production URL.

## Publication candidate — December 25, 2026

The updated inspector includes keyboard-operable segmented controls, compact palette/layout previews, consistent switches, sliders, marker and GPX route controls, and responsive mobile grids. Verified actual theme changes, effect selection, typography edits, layer switching, add-marker flow, imported GPX route (2.19 km), route style selection, settings dialog, and an exact 1080×1080 PNG export. Public deployment includes canonical URL, sitemap, share metadata, dependency audit, a restrictive content security policy and corresponding-source archive. Explicitly marked upcoming manual route drawing and selected future preference options remain outside the active feature set.
