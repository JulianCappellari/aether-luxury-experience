## P-20261201-012 — Sonnet implemented batch 2 of the Next Level plan (ENGINEERING "Incremento 9 · segunda tanda"). Verified tsc/eslint/127 unit/31 E2E. Explicitly NOT done: F3.1 pinned day scene (panel taller than viewport), F0.2 GL budget, explorer viewBox zoom, video. 
# Active task

## P-20261201-011 — Sonnet implemented first batch of the Next Level plan (see ENGINEERING "Incremento 9"). Remaining: F0.2, F2.1/2.3, F3, F4, F5 (form steps, footer, cursor, sound), F6.
## P-20261201-010 — plan "Next Level" (Opus)
- Opus orchestrated; Sonnet implements. Plan: [docs/NEXT_LEVEL_PLAN.md](../docs/NEXT_LEVEL_PLAN.md) (phases F0–F6, kickoff prompt in section 0).
- Audit findings (VERIFIED in browser 1440x900 on out/): dead obsidian frame after hero exit (~scrollY 1080); hero slot still closed ~4 s after load; explorer looks like a dashboard; form generic; no cross-chapter continuity.
- Key decisions: no new deps; shared Three.js "Lens" for DOM-synced photos (≤2 live GL contexts); persistent "horizon thread" SVG as the shared object between chapters; letterbox for pinned scenes; ch04 becomes scrubbed day scene with UI accent by hour; stepped concierge form; Howler UI sprite (opt-in). Video hero sequence only with user approval.


- Updated: 2026-12-01 (ART)
- Agent: Claude Code
- Task: T-20261201-AETHER-WEB
- Prompts: P-20261201-002 (build), P-20261201-003 (cinematic libraries), P-20261201-004 (3D model + more libraries), P-20261201-005 (cinematic layer), P-20261201-006 (3D model removed; Private/Viewing card scene, numerals, grain, hero glint), P-20261201-007 (Filmstrip interlude, walnut-slat cut), P-20261201-008 (Canva-generated stills N01/N02 integrated; videos + depth map pending user decisions), P-20261201-009 (bug sweep: Filmstrip row + stuck counters fixed; scroll feel)
- Status: DONE (no open blockers). Git: still no repository (not initialised; needs user consent).
- Verified state: Next.js 16 static export builds; 119 unit + 31 E2E pass (re-verified after P-006; 3D tests removed with the model); validator PASS DOCUMENTAL.
- Known limits: Lighthouse BLOCKED (npx download denied); physical devices / screen readers NOT_RUN; V01–V05 video BLOCKED (Codex).
- Next precise action (if resumed): run Lighthouse with user approval; test on real phones; decide deploy target and git init.
- Session: [20261201-aether-web](sessions/2026-12/20261201-aether-web.md).
