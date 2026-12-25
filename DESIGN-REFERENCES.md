# Interface design references

Use these libraries as sources of interaction patterns, eligible components, and code examples. Verify current component-specific licenses and dependencies before copying any source. Keep the map editor lightweight, retain attribution, and test the complete experience rather than trusting a component playground's performance.

| Library | Best uses | Licensing / implementation notes |
|---|---|---|
| [UI Layouts](https://www.ui-layouts.com/components) | Apple-style liquid glass and glassmorphism; animated tabs; magnifying dock; motion drawers; sliders and color pickers; smooth scrolling, cards, text motion, carousels, masks, and 3D | [Public MIT source](https://github.com/ui-layouts/uilayouts). Some Pro materials have separate terms. Most examples use Motion and Tailwind; adapt to existing React/CSS instead of automatically importing a new stack. |
| [Skiper UI](https://skiper-ui.com/) | Microinteractions, tooltips, fluid menus, navigation, galleries and scroll transitions | Some examples, including Skiper 43, require Pro access. Use public docs for inspiration, and implement independently when source is gated. |
| [Vengeance UI](https://www.vengenceui.com/) | Spotlight navigation, radial glow, hover feedback, input effects, and animated cards | [Public MIT source](https://github.com/Ashutoshx11/VengeanceUI); current studio uses adapted Spotlight Navbar and Radial Glow Button. |
| [Componentry](https://componentry.dev/docs/components/magnetic-dock) | Physics-based dock, galleries, hover transitions, visual effects | [MIT repository](https://github.com/harshjdhv/componentry); magnetic dock alternative is not implemented pending design approval. Use original studio icons instead of bundled macOS branding. |

## Performance policy for this app

- Animate transforms and opacity rather than layout dimensions, shadows, or large blur surfaces every frame.
- Use event delegation; deduplicate pointer targets; update a single hover layer; no delayed stale tooltip transitions.
- Preserve the user's blurred map backdrop using an already downsampled, throttled canvas snapshot. Avoid adding a second render-heavy visual engine.
- Real liquid-glass lens refraction samples pixels from the backdrop; it is not equivalent to a simple frosted panel. Limit it to small elements, make it optional on low-powered devices, and verify actual Safari/Chromium behavior.
- Keep navigation, controls and layouts accessible even without animation; respect reduced motion.
- Use the browser profiler to investigate actual frame drops and long tasks before adding larger libraries. Use real devices and representative viewports.
