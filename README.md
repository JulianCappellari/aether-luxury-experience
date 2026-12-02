# AETHER — Beyond Living

A cinematic web experience for **Vesper Lake Residence**, a fictional single-storey house of limestone, walnut and glass on an imaginary Patagonian lake. Built as a commercial portfolio piece: seven chapters that move from cinematic contemplation of the exterior to interactive exploration of the plan, ending in a (demonstration) private-viewing request.

> Everything about the property is fictional. Imagery is synthetic and was produced for this concept by the Codex production package in `docs/production/`. The form sends and stores nothing.

## Chapters

| # | Chapter | What happens |
|---|---|---|
| — | Preloader (desktop) | Real load progress (fonts + hero image); the slab line morphs into the residence silhouette (MorphSVG) and the card splits along it |
| 01 | The Arrival | Photograph opens from a slit at the slab line; masked wordmark; WebGL "living photograph" (pointer parallax, grain, scroll dolly); pinned exit that closes back onto the slab line |
| 02 | Form & Space | Façade opens from the same band; south elevation draws itself (DrawSVG) and fills west → centre → east; layered parallax with the facts sheet |
| — | Interlude | Velocity-reactive marquee (Lenis velocity → speed, direction, skew) |
| 03 | Beyond the Walls | Pinned stage; interiors cut by a bronze "mullion" wipe; scene buttons jump to each shot. Compact screens: Embla swipe carousel |
| 04 | The Art of Light | Four real light studies; WebGL light-front transition; drag or fling the sun along its arc (Draggable + Inertia) or swipe the photo (Observer); "Play the day" with morphing play/pause |
| 05 | Crafted Details | Pinned horizontal walk past three macros (containerAnimation); Flip card-to-detail viewer |
| — | Interlude | Paper marquee, reversed |
| 06 | Explore Aether | Plan drawn on scroll (DrawSVG); hotspots + list; Motion detail panel (the 3D massing model was removed in increment 5, see docs/ENGINEERING.md) |
| 07 | Private Viewing | Bookend strip opening from the slab band; accessible demo form with validation, error summary and honest success |

## Stack

Next.js 16 (static export) · React 19 · TypeScript · CSS Modules + design tokens · GSAP 3.15 (ScrollTrigger, SplitText, Flip, DrawSVG, MorphSVG, MotionPath, Draggable, InertiaPlugin, Observer, ScrambleText, CustomEase) · Lenis · Three.js + React Three Fiber + Drei + postprocessing (lazy) · Motion · Embla Carousel · Howler (lazy, optional ambience synthesised with FFmpeg) · self-hosted Instrument Serif / Instrument Sans (Fontsource). Tests: Vitest, Playwright (installed Chrome) + axe-core. Rationale and rejected options: [docs/ENGINEERING.md](docs/ENGINEERING.md).

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to out/
npm start            # serve out/ on http://localhost:4173 (scripts/serve-static.mjs)
npm run check        # typecheck + lint + unit tests + build
npm run test:e2e     # Playwright E2E + axe (uses the installed Google Chrome)
npm run capture      # screenshots and motion frames → docs/visual-review/
node scripts/measure.mjs http://localhost:4173   # local lab Web Vitals → docs/perf/
```

## Deploy

The build is a fully static folder (`out/`) with no server runtime, API or storage.

1. Set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) to the public origin so Open Graph URLs are absolute.
2. `npm run build`.
3. Upload `out/` to any static host (Vercel, Netlify, Cloudflare Pages, S3 + CloudFront, GitHub Pages). `trailingSlash` is enabled, so `/privacy/` resolves to `out/privacy/index.html`.
4. Recommended headers: long-lived `Cache-Control: public, max-age=31536000, immutable` for `/_next/static/*` and `/assets/*`; `X-Content-Type-Options: nosniff`; a CSP such as `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'` (the inline boot script and Next's inline payload need `'unsafe-inline'` or hashes).

Nothing was deployed as part of this work.

## Documentation

- [Product scope](docs/PRODUCT.md) · [Art-direction brief](docs/DESIGN.md) · [Storyboard and motion plan](docs/STORYBOARD.md)
- [Engineering and library decisions](docs/ENGINEERING.md) · [Performance report](docs/PERFORMANCE.md) · [Accessibility report](docs/ACCESSIBILITY.md)
- [Visual QA review (S1–S12, D1–D10)](docs/visual-review/REVIEW.md) · [Execution evidence](docs/EXECUTION_EVIDENCE.json)
- Codex production package: [handoff](docs/production/CLAUDE_HANDOFF.md), [manifest](docs/production/ASSET_MANIFEST.md)
