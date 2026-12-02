# Decisions (append-only ADRs)

No decisions recorded yet.

## ADR-20261201-01 · Editorial media pipeline
Accepted for T-20261201-AETHER-VISUAL. Anchor one fictional residence to H01 and its bible, publish responsive stills and actual diagrams, use hard cuts for edited light states, preserve one canonical asset model. Continuous video requires an editable scene or video generator with scene control. Evidence: ../../docs/production/ARCHITECTURE_BIBLE.md and ../../docs/production/VISUAL_QA.md.

## ADR-20261201-02 · Cinematic layer without new dependencies
Accepted for P-20261201-005. The installed stack (GSAP + plugins, Lenis, Three/R3F, Motion, Embla, Howler) already covers every responsibility in the user's guide; adding OGL/Curtains/VFX-JS/Swiper/kits would duplicate engines (guide sections 11 and 15). New impact comes from scenes: Manifesto zoom-through (knockout plate with mix-blend darken so the photo stays sharp), chapter curtains, velocity skew, counters, smart header, menu previews, label roll, footer reveal. Evidence: ../../docs/ENGINEERING.md "Incremento 4".

## ADR-20261201-03 · Remove the 3D massing model
Accepted for P-20261201-006 (user allowed removal). Captured at 1440×900 it read as a toy maquette beside editorial photography and lowered perceived luxury; its unique role (continuous sun) is covered by The Art of Light with real studies. Removed src/model, src/content/sun.ts and the R3F/Drei/postprocessing packages; plan + list remain. Evidence: ../../docs/ENGINEERING.md "Incremento 5".
