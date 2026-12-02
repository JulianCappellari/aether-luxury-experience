## Firefox black-rectangle incident CLOSED (user confirmed): WebGL effects disabled on Firefox (glAllowed), transparent canvases, coverageOk self-check. See docs/ENGINEERING.md "Incidente". Another agent also edited src/gl/common.ts concurrently (ResizeObserver resize) - re-read before editing.

## Batch 3 DONE: light panel redesigned (selector under the frame) + pinned scrubbed day scene (golden->blue->night->morning), hand choices scroll to segment (driving guard). 32 E2E pass.

## Batch 2 DONE (P-20261201-012): stepped form, footer reflection, sound sprite, AVIF, dark plan, loupe, zoom-through, preloader deck, water, hour accent. LESSONS: Python/bash heredocs with backticks break the shell tool -> write scripts with the Write tool; run E2E alone (12 workers + other load causes teardown timeouts); form step animation must not run on first paint (mobile overflow).

# Latest handoff

## Increment 9 batch 1 DONE (Sonnet, P-20261201-011): tokens, dead-frame fix, horizon thread (simple), HUD, letterbox, text voices, hero dolly, Lens (Filmstrip only), micro-interactions. Verified: tsc, eslint, 127 unit, 31 E2E. LESSON: Lens must not touch images inside animated clip-path containers. Next: see unimplemented list in docs/ENGINEERING.md Incremento 9.

## Handoff to Sonnet (2026-12-01, P-20261201-010)
- Start here: [docs/NEXT_LEVEL_PLAN.md](../../docs/NEXT_LEVEL_PLAN.md). Implement F0 → F6 in order; section 2 lists invariants; section 3 is the final library decision against the 61-item guide (none to install).
- Nothing from the plan is implemented yet. Repository state unchanged except the new plan doc.


- From agent: Claude Code · To: any implementing agent · Date: 2026-12-01 (ART)
- Branch / HEAD: none (no Git repository in workspace).
- Task: T-20261201-AETHER-WEB · Prompts P-20261201-002 … -009 · Status: DONE.
- Increment 8 (P-009): fixed Filmstrip top row (`.rowTop` missing in CSS Module) and counters stuck at 0 (now started from ScrollTrigger onEnter). LESSON: every `s.x` used as a GSAP selector must exist in its .module.css (undefined → empty target). Rack-focus words, BeyondWalls snap, thin scrollbar.
- Increment 7 (P-008): stills N01 (north arrival, mirrored to match the bible) and N02 (aerial blue hour) generated with Canva AI, ingested by `production/aether/ingest_canva.py` (idempotent, manifest FINAL entries). Used in ExploreAether (establishing aerial) and PrivateViewing (arrival). Pending: Canva video generation (needs explicit AI-limit approval each conversation), depth map for HeroGL.
- Increment 6 (P-007): `Filmstrip` interlude between ch. 04 and 05 (two scrubbed photo strips, aria-hidden, real h2); walnut-slat cut into the west suite in the BeyondWalls stage (14 slats, scaleX stagger). Docs: ENGINEERING "Incremento 6".
- Increment 5 (P-006): 3D massing model REMOVED (src/model, content/sun.ts, R3F/Drei/postprocessing uninstalled); explorer = plan + list. New: PrivateViewing pinned card between parting words (desktop), hero glint, `data-num` outlined chapter numerals (sections with numerals get `overflow: clip`), global film grain (`body::after`). Ignore older notes below about R3F/Drei.
- Increment 4 (P-005, no new deps): `Manifesto` interlude between ch. 02 and 03 (pinned word-light + knockout zoom through the "I" of LIVING; `mix-blend-mode: darken` plate keeps the photo sharp), `ScrollEffects` (`data-curtain`, `data-skew`, `data-count`), smart header (tucks on scroll down, `:focus-within` keeps it), chapters menu previews, `RollText` buttons, animated footer. E2E `gotoChapter` waits for `[data-preloader]` to leave. Details: docs/ENGINEERING.md "Incremento 4".
- Increment 3: 3D massing model (R3F/Drei/postprocessing, lazy, `src/model/`), sun model `src/content/sun.ts`, draggable sun (Draggable+Inertia), swipe (Observer), ScrambleText, CustomEase, Embla carousel (compact), Howler ambience (opt-in, FFmpeg-made). Drei Html markers need the explicit `portal` (first marker otherwise fails to mount).
- What exists (VERIFIED): AETHER web experience, Next.js 16 static export (`npm run build` → `out/`). Seven chapters + preloader + two marquee interludes. Stack and library decisions: [ENGINEERING](../../docs/ENGINEERING.md). Read [README](../../README.md) first.
- Motion ownership: GSAP (ScrollTrigger, SplitText, Flip, DrawSVG, MorphSVG, MotionPath) for timelines/scroll/SVG; Motion only for the explorer detail panel; Lenis only wheel smoothing + velocity (`src/lib/scroll.ts` bridge); Three.js lazy (`src/gl/`), DOM `<img>` stays LCP/fallback.
- Invariants: initial hidden states only under `html.motion` + desktop media queries; light states never interpolated (WebGL front is a wipe between real studies); one hero `<picture>` branch; form never transmits/stores; crafted pin uses `pinType: 'transform'` (CLS fix); WebGL textures via `CanvasTexture` at natural size (srcset fix).
- QA: tsc, eslint, 119 Vitest, 26 Playwright (installed Chrome; axe), visual review 3 rounds ([REVIEW](../../docs/visual-review/REVIEW.md)), lab vitals ([PERFORMANCE](../../docs/PERFORMANCE.md)). BLOCKED: Lighthouse (permission). NOT_RUN: physical devices, screen readers.
- Commands: `npm run check`, `npm run test:e2e` (starts static server on 4180), `npm run capture`, `node scripts/measure.mjs <url>`.
- Next: user approval for Lighthouse + git init + deploy target; real-device pass; optional pause control for marquee / cursor toggle.
- Session: [20261201-aether-web](../sessions/2026-12/20261201-aether-web.md).
