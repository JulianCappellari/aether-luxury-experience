# AETHER · Project context

- Memory schema: 2.0
- Updated: 2026-12-01 (ART)
- Last agent: Claude Code (web experience); Codex (production package)
- Branch/HEAD: unavailable. Git status reports no repository in this workspace.
- Evidence freshness: verified against files and decoded media on 2026-12-01.

## Purpose and scope

AETHER — Beyond Living is a Creative Showcase for an original fictional luxury residence. This workspace contains the production media and handoff for a later frontend commission. See [product brief](../docs/PRODUCT.md).

## Verified production stack

ImageGen integrated for originals. Python 3.12.4 with Pillow 13.0.0 for WebP/JPEG, proof sheets and validation. Sharp for SVG raster fallbacks. FFmpeg 9.0.2 and FFprobe for the editorial animatic. Run `python production/aether/prepare.py`, `python production/aether/review.py` and `python production/aether/animatic.py` from the workspace for derived assets.

## Navigation and invariants

- [Architecture bible](../docs/production/ARCHITECTURE_BIBLE.md) fixes one-story layout, materials, orientation and fictitious dimensions.
- [Manifest](../docs/production/ASSET_MANIFEST.json) is the file/ID contract. `public/assets/aether/` is the serving directory. `production/aether/originals/` contains the preserved PNGs.
- [Handoff](../docs/production/CLAUDE_HANDOFF.md) supplies ordered integration, responsive picture branches, exact plan coordinates, reduced motion and fallback behavior.
- The four light grades use hard cuts. The Q01 file is an animatic made from stills. Video V01–V05 remain BLOCKED.
- Contents are fictitious. Frontend, contact channel, storage and deploy are outside this package.

## Status and next action

See [project state](PROJECT_STATE.md), [active task](ACTIVE_TASK.md) and [latest handoff](handoffs/LATEST_HANDOFF.md). Start downstream integration with H01/H02 and verify actual device/browser behavior before implementing the photo selector and hotspots.

## Web experience (Claude Code, 2026-12-01)

Static Next.js 16 site implementing the seven chapters with a cinematic layer (GSAP + plugins, Lenis, lazy Three.js, Motion). Start at [README](../README.md); decisions in [ENGINEERING](../docs/ENGINEERING.md); QA in [REVIEW](../docs/visual-review/REVIEW.md), [PERFORMANCE](../docs/PERFORMANCE.md), [ACCESSIBILITY](../docs/ACCESSIBILITY.md).
