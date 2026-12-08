# TuneDrop

Digital music download platform. Live site: https://huangc-x.github.io/tunedrop/

## Pages

- `index.html` — store home: catalog, album spotlight, formats, library; desktop fixed left sidebar with scrollspy, bottom player docked to the content area
- `formats-guide.html` — cornerstone guide: DRM-free music formats (general → precise → detailed)
- `mixing-guide.html` — cornerstone guide: harmonic mixing (general → precise → detailed)
- `faq.html` — FAQ & feedback page
- `checklist.html` — download checklist
- `blog.html` — blog, organised into the two topic pyramids above

## Themes

- `theme.css` — shared dark + light palettes (`html[data-theme="dark"|"light"]`), theme toggle styles, and the index app-shell/sidebar layout. Every page links it; per-page styles read colours from its variables.
- `theme.js` — theme state: toggle buttons (`[data-theme-toggle]`), persistence in localStorage key `tunedrop-theme`, system preference as the default, cross-tab sync via the `storage` event, and a `tunedrop-theme-change` event (the waveform listens to it). An inline bootstrap script at the top of every page's `<head>` sets `data-theme` before first paint to avoid a theme flash.
- Light theme: warm paper background `#f7f5ef`, white cards, ink text; the brand lime is darkened (`#4a6e00`) so accent text and buttons pass WCAG AA contrast.
