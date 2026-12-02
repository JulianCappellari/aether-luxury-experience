# Session 20261201-aether-web (Claude Code)

## Prompt P-20261201-002 (sanitized)
Build AETHER — Beyond Living as a cinematic luxury real-estate web experience (portfolio piece). Orchestrate with project-architect (Creative Showcase). Use Codex production docs/assets; do not confuse specified with produced assets. Seven chapters (Arrival, Form & Space, Beyond the Walls, Art of Light, Crafted Details, Explore Aether, Private Viewing). Honest light selector, accessible explorer, demo form without real submission. Deliver code, tests, screenshots, performance/a11y reports, deploy instructions, limitations; update memory.

## Discovery (VERIFIED)
- Read: .ai-memory fast files, docs/production/* (handoff, art direction, bible, storyboard, shot list, visual QA, manifest), hotspots.json, light-study.json, D01/D02 SVG sources, contact sheet.
- Skills read: project-architect (+routing, workflow-and-gates, security-and-autonomy, fidelity-contract, execution-evidence), product-engineering (+product-and-mvp, architecture-and-stack), premium-ux-ui (+design-principles, creative-quality-bar, component-selection), creative-motion (+creative-showcase-protocol, motion-choice, gsap-advanced, webgl-3d), visual-production (+asset-pipelines, asset-checklist, availability-and-asset-policy), quality-security (+verification-gates, security-review, visual-acceptance, performance-gates, visual-quality-rubric), project-memory-bridge.

## Increment 1 — build (P-20261201-002) · DONE
- Next.js 16 static export, typed asset contract checked against Codex manifest, 7 chapters, demo form, privacy page.
- QA round 1 fixes: portrait hero alignment, header opacity, interiors rail, light chapter recomposed as "instrument" (S12), labels.
- A11y fixes from E2E/axe: elevation caption contrast, marker accessible names, eager H01 on mobile.

## Increment 2 — cinematic libraries (P-20261201-003) · DONE
- Read user PDF guide (47 pages, extracted with pypdf into scratchpad; same content as premium-ux-ui tool-catalog).
- Added: Lenis (GSAP ticker), SplitText, Flip, DrawSVG, MorphSVG, MotionPath, Three.js (HeroGL, LightGL, lazy), Motion (AnimatePresence), CSS scroll-timeline, View Transitions, preloader, cursor + magnetic, velocity marquees, horizontal crafted walk with Flip viewer.
- Rejected with reasons: R3F/Drei/Postprocessing, OGL/Curtains/VFX-JS, Rive/Lottie/Howler (no assets), Barba/Swup, Anime.js/React Spring, UI kits/catalogs, Embla/Swiper, Spline/Unicorn.
- Defects found & fixed: black WebGL (texture sizing), CLS 2.06 (crafted pin → transform), LCP 4.7 s/6.9 s (shorter desktop-only preloader; compact hero visible from HTML), SplitText aria-label on <p>, viewer focus, hero exit re-hiding tagline/meta.
- Final: 119 unit, 26 E2E PASS; validator PASS DOCUMENTAL (11 PASS checks). Lab vitals desktop LCP 128 ms / CLS 0.089; mobile-sim LCP 1.28 s / CLS 0.018 / TBT 318 ms.
- Blocked: Lighthouse via npx denied by permission classifier. Not run: physical devices, screen readers.

## Increment 3 — more libraries (P-20261201-004) · DONE
- Added: R3F + Drei + postprocessing 3D massing model with 41° S solstice sun (src/model/Residence3D.tsx, src/content/sun.ts + tests), GSAP Draggable/InertiaPlugin (draggable sun), Observer (swipe), ScrambleText (chapter marks), CustomEase ('aether'), Embla (compact interiors carousel), Howler + FFmpeg-synthesised ambience (production/aether/audio/make-ambience.sh).
- Fixes: model framing/material/marker collisions, Drei Html first-marker mount (portal), native img drag blocking swipe, mullion `left` → transform (CLS), plan ScrollTrigger refresh on mode switch, sound toggle name on mobile.
- Final: 124 unit, 32 E2E pass (2 platform skips), validator PASS. Vitals desktop CLS 0.010 / TBT 70 ms; mobile-sim LCP 1.33 s / TBT 482 ms. Audio not listened to (spectrogram only).

## P-20261201-005 · Capa cinematográfica (Claude Code)
- Skill invocada: creative-motion (SKILL.md + creative-showcase-protocol.md + gsap-advanced.md leídos). Guía PDF del usuario leída (secc. 04, 11–15).
- Nuevos: `src/chapters/Manifesto.tsx/.module.css`, `src/components/motion/ScrollEffects.tsx`, `src/components/motion/RollText.tsx`.
- Modificados: `src/app/page.tsx`, `src/app/globals.css`, `SiteHeader.tsx/.module.css`, `SiteFooter.tsx/.module.css`, `Arrival.tsx`, `FormSpace.tsx`, `BeyondWalls.tsx`, `CraftedDetails.tsx`, `ExploreAether.tsx`, `Preloader.tsx` (`data-preloader`), `tests/e2e/experience.spec.ts` (espera preloader), `docs/ENGINEERING.md`.
- Defectos encontrados y corregidos: zoom borroso (background-clip escalado ×70) → placa knockout con `darken`; foto del zoom cargaba tarde (lazy + hidden) → `loading=eager` a 1,5 pantallas; contraste axe de palabras al 14 % → 40 %; LIVING descentrado en 375 px → 23vw; carrera preloader en test del sol.
- QA: tsc, eslint (0), 124 Vitest, build estático OK, Playwright 32 passed / 2 skipped (desktop + mobile, incluye axe y reduced-motion). Capturas en navegador: manifiesto (inicio/medio/fin del zoom), cortina, footer, menú con preview, mobile 375 px.
- NOT_RUN: Lighthouse, dispositivos físicos, lectores de pantalla.

## P-20261201-006 · Más impacto, 3D retirado (Claude Code)
- Maqueta 3D evaluada en navegador (1440×900) y retirada (ADR-20261201-03); paquetes R3F/Drei/postprocessing desinstalados; bundle sin rastros (`grep` en out/).
- Nuevo: cierre "Private / Viewing" con tarjeta que se expande (pin), destello en el hero, numerales gigantes con parallax, grano de película global.
- Defectos encontrados y corregidos: `.partLeft` sin regla CSS (CSS Modules no exportaba la clase, la palabra no se movía); foto del cierre blanda por escala 1.45 → 1.15; numeral "02" invadía el capítulo anterior → `overflow: clip` en secciones con numeral y subido a la zona de padding.
- QA: tsc, eslint, 119 Vitest (−5 de sun), build, Playwright 31 passed / 1 skipped. Capturas Playwright 1440×900 en scratchpad (cierre en 3 fotogramas, hero, numerales, plano, interiores).
- NOT_RUN: Lighthouse, dispositivos físicos, lectores de pantalla.

## P-20261201-007 · Filmstrip y listones (Claude Code)
- Nuevo `src/components/motion/Filmstrip.tsx/.module.css` (interludio entre ArtOfLight y CraftedDetails); corte de listones de nogal a la suite en `BeyondWalls.tsx/.module.css`; numerales ajustados en móvil.
- Defectos corregidos: título del filmstrip descentrado (columna de grid estirada por las tiras `max-content` → `minmax(0,1fr)`); numeral "05" tapaba la marca en 390 px.
- QA: tsc, eslint, 119 Vitest, build, Playwright 31 passed / 1 skipped. Capturas Playwright 1440×900 y 390×844 (filmstrip, listones a mitad del corte).
- NOT_RUN: Lighthouse, dispositivos físicos, lectores de pantalla.

## P-20261201-008 · Fotos generadas con Canva AI (Claude Code)
- Usuario autorizó subir fotos a Canva. Subidas H01 y A01 (JPEG). Generadas N01 (llegada norte) y N02 (aérea hora azul); exportadas vía diseños contenedor (DAHcgAQcVro, DAHcgJ6ypho) a 1680 px.
- N01 venía espejada respecto de la biblia → volteada; N02 aprobada.
- Nuevo `production/aether/ingest_canva.py` (idempotente; el summary del manifiesto se ajusta por diferencia, el primer intento lo recalculaba y cambiaba la semántica de Codex: revertido desde backup).
- Integración: `assets.ts` (N01, N02), plano aéreo de establecimiento en ExploreAether, foto de llegada en PrivateViewing.
- QA: tsc, eslint, 127 Vitest (+8 contratos de assets), build (un EBUSY transitorio en `out/index.txt`, reintentado OK), Playwright 31 passed / 1 skipped. Capturas a 1440×900.
- PENDIENTE: videos (requieren respuesta explícita al aviso del límite de IA de Canva); depth map (permiso de descarga o lo hace el usuario).

## P-20261201-009 · Errores y sensación del scroll (Claude Code)
- Barrido Playwright (4 tamaños, dev+prod) + recorrido visual: encontrados y corregidos (1) `.rowTop` sin CSS → tira superior del Filmstrip inmóvil y 20 avisos de GSAP, (2) contadores de cifras atascados en 0 (tween ligado al scrollTrigger; ahora `onEnter`).
- Auditoría de clases de CSS Modules (script ad hoc): las 5 restantes sin estilo son solo `className`, inofensivas.
- Añadido: foco de cámara (blur→nítido) en palabras del Manifiesto, snap a cada interior en BeyondWalls, scrollbar fina. Probado y descartado: snap en Manifiesto y Private/Viewing (saltos de 800–1300 px).
- Medición: ~4,5 ms/frame en Chrome headless, igual con/sin grano (no es GPU real).
- QA: tsc, eslint, 127 Vitest, build, Playwright 31 passed / 1 skipped.
- Pendiente (decisión del usuario): videos con Canva (aviso de límite de IA sin responder) y depth map.

## P-20261201-010 · Orquestación "Next Level" (Opus → Sonnet)
- Pedido (sanitizado): llevar la página a nivel Apple/Lando Norris/Awwwards usando la mayoría de librerías de la Guía Maestra; Opus orquesta y deja instrucciones detalladas para que Sonnet implemente.
- Trabajo: lectura de memoria, docs (ENGINEERING, DESIGN, STORYBOARD, PERFORMANCE), skill creative-motion + referencias, PDF de la guía (pdftotext), auditoría visual del export estático a 1440×900.
- Resultado: docs/NEXT_LEVEL_PLAN.md (diagnóstico D1–D9, invariantes, decisión de librerías, concepto "hilo del horizonte", fases F0–F6 con archivos, técnica, aceptación y fallbacks).
- Tests: no aplican (sin cambios de código). Pendiente: implementación por Sonnet.
