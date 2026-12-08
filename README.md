# TuneDrop

Digital music download platform. Live site: https://huangc-x.github.io/tunedrop/

## Pages

- `index.html` — store home: catalog, album spotlight, formats, library; desktop fixed left sidebar with scrollspy, bottom player docked to the content area
- `formats-guide.html` — cornerstone guide: DRM-free music formats (general → precise → detailed)
- `mixing-guide.html` — cornerstone guide: harmonic mixing (general → precise → detailed)
- `faq.html` — FAQ & feedback page
- `checklist.html` — download checklist
- `blog.html` — blog, organised into the two topic pyramids above
- `assets/og-image.jpg` — 1200×630 social share image (dark, lime waveform, absolute URL in `og:image`)
- `assets/favicon.svg` — site icon (lime note mark); `assets/apple-touch-icon.png` — 180×180 iOS home-screen icon

## Themes

- `theme.css` — shared dark + light palettes (`html[data-theme="dark"|"light"]`), theme toggle styles, and the index app-shell/sidebar layout. Every page links it; per-page styles read colours from its variables.
- `theme.js` — theme state: toggle buttons (`[data-theme-toggle]`), persistence in localStorage key `tunedrop-theme`, system preference as the default, cross-tab sync via the `storage` event, and a `tunedrop-theme-change` event (the waveform listens to it). An inline bootstrap script at the top of every page's `<head>` sets `data-theme` before first paint to avoid a theme flash.
- Light theme: warm paper background `#f7f5ef`, white cards, ink text; the brand lime is darkened (`#4a6e00`) so accent text and buttons pass WCAG AA contrast.

## Premium polish (Italian minimal)

- Display type: Bodoni Moda (Google Fonts, weights 400/600, `font-display: swap`, fallback Didot / Bodoni MT / Georgia) for `h1`, `h2` and the brand name; body stays Inter. Fluid sizes via `clamp()` on headings and section spacing.
- Tokens in `theme.css`: radius `--r-sm/md/lg` 4/8/12px (+ `--r-pill`), shadows `--sh-1/2/3`, motion `--dur-fast/med/slow` 200/280/350ms. Lime is used sparingly (key actions, tiny accents); surfaces are flat with hairline rules, gradients/glows stripped (cover art keeps its own gradients).
- Motion: hero fades/slides in on load; sections reveal on scroll via `IntersectionObserver` in `theme.js` (unobserves after revealing); catalog cards stagger in 45ms steps; toast/drawers/modals transition in; buttons have press feedback; the theme toggle icon crossfades. All animation is transform/opacity only, and `prefers-reduced-motion: reduce` disables it all (plus a print override so unrevealed sections still print).
- Theme switching animates colours only while `html.theme-anim` is present — `theme.js` adds it transiently (~320ms) around a toggle and removes it; there is no permanent global colour transition, so the anti-flash bootstrap is unaffected.
- Accessibility: skip-to-main link + `<main id="main" tabindex="-1">` on every page, visible `:focus-visible` rings, touch targets ≥44px on coarse pointers.
- Responsive tiers: ≤380 / ≤680 / ≤960 / ≤1280 / >1280 — sidebar fixed → top bar, catalog 3 → 2 → 1 columns, drawers are full-width sheets on phones, modals/toast/player adapt; no horizontal overflow by design (all fixed widths audited).
