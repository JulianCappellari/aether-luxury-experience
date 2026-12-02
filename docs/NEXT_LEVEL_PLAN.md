# AETHER · Plan "Next Level" — orquestación (Opus) para implementación (Sonnet)

- Autor del plan: Claude Opus 5.5 (orquestador) · Fecha: 2026-12-01
- Implementador previsto: Claude Sonnet
- Prompt de origen: P-20261201-010 — "llevar la página a nivel Apple / Lando Norris / Awwwards SOTY usando la mayoría de las librerías de la Guía Maestra".
- Estado: PLANIFICADO. Nada de este documento está implementado todavía.

> **Sonnet: leé este documento completo antes de tocar código.** Después leé, en este orden: `README.md`, `docs/ENGINEERING.md` (incrementos 1–8), `docs/DESIGN.md`, `docs/STORYBOARD.md`, `.ai-memory/handoffs/LATEST_HANDOFF.md`. Respetá los invariantes de la sección 2: los rompieron implementaciones anteriores y costaron horas.

---

## 0. Prompt de arranque para Sonnet (copiar y pegar)

```
Sos el implementador del plan docs/NEXT_LEVEL_PLAN.md del proyecto AETHER (Next.js 16, export estático).
1. Leé el plan completo y los documentos que indica la cabecera. Inicializá el checkpoint en .ai-memory (project-memory-bridge).
2. Implementá las fases EN ORDEN (F0 → F6). No empieces una fase sin cerrar los criterios de aceptación de la anterior.
3. Por cada tarea: respetá los archivos indicados, el contrato reduced-motion / compact / sin JS y los presupuestos de rendimiento.
4. Al cerrar cada fase: `npm run check`, `npm run test:e2e`, capturas de inicio/medio/fin de cada transición nueva en 1440×900 y 390×844
   (scripts/capture-frames), y anotá resultados en docs/ENGINEERING.md ("Incremento 9.x") y en .ai-memory.
5. Si una tarea no se puede cumplir tal como está escrita (alineación de fotos, rendimiento, contraste), aplicá el fallback indicado y
   documentalo; no inventes assets ni declares verificado algo que no viste en el navegador.
6. No instales nada que la sección 3 no autorice. No agregues dependencias "por las dudas".
```

---

## 1. Diagnóstico (auditoría visual del 2026-12-01, export estático en 1440×900)

El sitio ya está muy por encima de una landing común: 7 capítulos, preloader con MorphSVG, hero WebGL, manifiesto con zoom a través de la "I", escenario de interiores fijado, selector de luz con frente WebGL, filmstrip, pin horizontal de materiales, planta interactiva, cierre "Private / Viewing". **Lo que falta para pasar a nivel SOTY no es más cantidad de efectos, sino continuidad, una capa WebGL unificada y escenas finales tan fuertes como las primeras.**

| # | Hallazgo | Evidencia | Impacto |
|---|---|---|---|
| D1 | **Cuadro muerto después del hero.** Al cerrar el hero hacia la franja de la losa queda casi un viewport entero de obsidiana vacía antes del cap. 02 (scroll ≈ 1,2 vh). | Captura a `scrollY = 1080` | Corta el ritmo justo en el momento de mayor atención. Prioridad máxima. |
| D2 | **Apertura lenta.** A los ~4 s de cargar, la ranura del hero todavía es una línea fina. | Captura a 4 s | En Awwwards el primer cuadro "wow" llega antes de 2,5 s. |
| D3 | **Cada capítulo es una isla.** Las transiciones son cortinas y cortes; no hay un hilo visual que viaje de un capítulo al siguiente. | Recorrido completo | Lo que distingue a Apple / Lando Norris es la continuidad: un objeto compartido entre escenas. |
| D4 | **Las fotos son planas fuera del hero y la luz.** No reaccionan a la velocidad del scroll, ni al puntero, ni tienen revelado propio en GPU. | Filmstrip, interiores, materiales | El 60 % de los SOTY usa Three.js justamente para esto. |
| D5 | **El explorador (cap. 06) parece un dashboard**: tarjeta beige con píldoras sobre obsidiana, sin cámara. | Captura a `scrollY = 21000` | Rompe el tono cinematográfico en el capítulo interactivo principal. |
| D6 | **El formulario del cierre es genérico** (grilla de inputs con bordes). | Captura a `scrollY = 24500` | El final debe ser la escena más memorable, no la más administrativa. |
| D7 | **La tipografía se revela siempre igual** (línea enmascarada). Falta variación: por carácter en 3D, desenfoque, peso variable, brillo. | Todos los títulos | Repetición = sensación de plantilla. |
| D8 | **El sonido existe pero no tiene diseño**: solo ambiente de lago. | `SoundToggle` | Los sitios premiados usan sonido de interfaz sutil (opt-in). |
| D9 | Microinteracciones correctas pero discretas: cursor sin estados contextuales, links sin subrayado animado, campos sin feedback de foco cinematográfico. | Recorrido con puntero | Es el "acabado impecable" que pidió el usuario. |

---

## 2. Invariantes que NO se pueden romper

1. **Progressive enhancement**: todo estado inicial oculto vive bajo `html.motion` y, si es coreografía pesada, bajo `MQ.desktopMotion`. Sin JS y con `prefers-reduced-motion` todo el contenido se lee completo.
2. **Un dueño por nodo/propiedad**: GSAP (timelines, scroll, SVG, Flip), Motion (estados React con presencia), CSS (micro-estados), Lenis (solo rueda + velocidad), Three.js (solo `<canvas>`). Flip y Motion `layout` nunca sobre el mismo nodo.
3. **El `<img>` del DOM sigue siendo LCP, alt y fallback.** WebGL nunca reemplaza el contenido; a lo sumo lo oculta visualmente (`opacity: 0`, nunca `display:none`/`visibility:hidden` en el `<img>` del hero) cuando el plano GL ya está dibujando.
4. **Luz honesta**: no se interpolan estados de luz ni se inventan horas intermedias. Las transiciones son barridos entre estudios reales.
5. **Cada selector GSAP con `s.x` (CSS Modules) debe existir en su `.module.css`** (lección del incremento 8: `undefined` = target vacío, efecto muerto silencioso).
6. **Sin scrolljacking**: pines acotados, `snap` solo donde ya existe (interiores). Nada de bloquear la rueda.
7. **Pines con transform** (`pinType: 'transform'`) donde haya pin dentro de pin o pin horizontal (CLS).
8. **Formulario**: nunca transmite ni guarda datos. La validación de `src/lib/validation.ts` y sus tests no se debilitan.
9. **Una sola rama `<picture>` del hero** (test E2E existente).
10. **Contraste AA** verificado con axe en cada estado nuevo (incluidos los tintes por hora de la F3).

---

## 3. Librerías: decisión final contra la Guía Maestra (61 fichas)

El usuario pidió usar "la mayoría". La regla 11 de la propia guía prohíbe duplicar motores. La interpretación correcta es: **explotar a fondo cada librería que tiene un rol real y documentar por qué el resto no entra.**

### 3.1 Adoptadas y explotadas al máximo (ya instaladas)

| Librería | Rol nuevo en este plan |
|---|---|
| **GSAP core + CustomEase** | Ease nuevos: `aether-camera` (dolly largo), `aether-snap` (microinteracciones). Timeline maestra del preloader→hero. |
| **ScrollTrigger** | Hilo del horizonte (F1), letterbox (F1), escena del día (F3), cámara de la planta (F4), `data-speed` global (F1). |
| **SplitText** | Tres "voces" tipográficas nuevas (F2): chars 3D, palabras con desenfoque, líneas con barrido de luz. |
| **ScrambleText** | HUD de timecode y marcas de capítulo (F1). |
| **Flip** | Mosaico del preloader → hero (F2); hotspot de la planta → panel (F4); paso del formulario → resumen (F5). |
| **DrawSVG** | Hilo del horizonte, planta dibujada, subrayados de campos (F1, F4, F5). |
| **MorphSVG** | El hilo cambia de forma por capítulo (línea → arco solar → contorno de planta) (F1). Check del consentimiento (F5). |
| **MotionPath** | El destello del hilo recorre el arco solar y los muros de la planta (F1, F3). |
| **Draggable + Inertia** | Arrastre del sol en la escena del día (se conserva) y lupa de materiales (F4). |
| **Observer** | Swipe entre pasos del formulario en touch (F5), swipe de horas (se conserva). |
| **Lenis** | Velocidad → shader de la Lente (F0), `data-speed`. Sin cambios en su configuración. |
| **Three.js** | **"Lente AETHER"**: un escenario WebGL compartido para todas las fotos limpias (F0). Hero y Luz pasan a ser "escenas" registradas en el mismo gestor. |
| **Motion** | Pasos del formulario concierge con `AnimatePresence` (F5), panel del explorador (se conserva), toasts del HUD de sonido. |
| **CSS scroll-driven + View Transitions** | Progreso por capítulo sin JS por frame; salto del menú de capítulos con `document.startViewTransition` (corte "jump cut") (F1). |
| **Howler.js** | Sprite de sonido de interfaz (tick, whoosh, swell, lights-on) sintetizado con FFmpeg (F5). Sigue opt-in. |
| **Embla Carousel** | Mobile: filmstrip y materiales como carruseles con inercia (F4). |
| **Fontsource** | Sin fuentes nuevas; usar el eje `wght` de Instrument Sans Variable que hoy no se anima. |
| **FFmpeg / Sharp** (producción) | Sprite de audio; AVIF + rendición 2× de las fotos críticas; secuencia de frames si llegan videos (F6). |

### 3.2 Condicionales (solo si el usuario aporta o aprueba el asset)

| Librería | Condición | Uso previsto |
|---|---|---|
| **Video V01–V05 / Canva video** | El usuario aprueba consumir límite de IA de Canva o Codex entrega los videos | Secuencia de frames scrubbeada en el hero tipo AirPods Pro (F6). |
| **Rive** | El usuario entrega un `.riv` del monograma AETHER | Monograma reactivo en el preloader/header. No se puede autorar `.riv` desde código. |
| **Lottie / dotLottie** | Idem con `.lottie` | Mismo rol que Rive; elegir uno solo. |
| **glTF Transform / gltfjsx / Blender** | Existe un modelo fotorrealista de la casa | No aplica hoy: la maqueta procedural se retiró en el incremento 5 porque bajaba la percepción de lujo. |

### 3.3 Descartadas (con motivo, para que nadie las reintroduzca)

| Librería | Motivo |
|---|---|
| OGL, Curtains.js, VFX-JS, PixiJS | Mismo rol que Three.js (ya cargado de forma diferida). Un solo motor de imagen. |
| React Three Fiber + Drei + React Postprocessing / postprocessing | La Lente necesita sincronizar planos con el DOM 60 veces por segundo fuera de React; R3F suma reconciliación y ~200 KB sin beneficio. Grano, viñeta y aberración cromática se hacen en el fragment shader propio. |
| Theatre.js | Editor de timelines útil para escenas 3D largas; aquí las timelines son GSAP con ScrollTrigger y el estudio pesa y no aporta en un export estático. |
| Anime.js, React Spring, Animate.css | Duplican GSAP / Motion / CSS. |
| Barba.js, Swup | Next resuelve rutas; View Transitions cubre los cortes. |
| Spline, Unicorn Studio | SaaS con branding/plan; no hay geometría propia de la casa. |
| Tailwind, shadcn, Radix, React Aria, HeroUI, MUI, PrimeReact, Keep, Bootstrap, Ant Design Vue | Sistema editorial propio con CSS Modules; `<dialog>` nativo ya cubre foco y Escape. |
| React Bits, Magic UI, Aceternity, Motion Primitives, Animate UI | Estética de plantilla (glow, beams, bento) contraria al brief. |
| Swiper | Embla cubre los carruseles. |
| clsx, tailwind-merge, React Icons, Tabler, Heroicons, SweetAlert2, react-intersection-observer | Sin necesidad real: no hay íconos decorativos (brief), ni modales de alerta, y `ScrollTrigger` cubre la visibilidad. |
| Cloudinary | Sitio estático autohospedado; Sharp genera las variantes en build. |

**Dependencias nuevas autorizadas: ninguna.** Todo el plan se construye con lo instalado. Si Sonnet cree que necesita algo nuevo, debe detenerse y documentar el motivo en `.ai-memory` para que lo apruebe el usuario.

---

## 4. Concepto rector del incremento: **"El hilo del horizonte"**

El brief define la experiencia como "la línea habitable". Hoy esa línea aparece en algunas escenas y desaparece entre ellas. En este incremento **la línea se vuelve un personaje persistente**: un trazo champagne de 1 px, fijo en el viewport, que viaja por toda la página y se transforma en el motivo de cada capítulo. Es el "objeto compartido entre escenas" que da continuidad tipo Apple.

| Tramo | El hilo es… | Técnica |
|---|---|---|
| Preloader | La línea de la losa que se dibuja | DrawSVG (existente) |
| Hero → cap. 02 | La franja donde se cierra el hero; baja y se convierte en la línea de suelo de la elevación | ScrollTrigger + transform del SVG fijo |
| Cap. 02 | La línea base de la elevación; recorre suite → pabellón → muro | MotionPath de un destello sobre el trazo |
| Manifiesto | Subrayado que avanza con las palabras iluminadas | scaleX ligado al progreso existente |
| Cap. 03 | Montante vertical (gira 90°) que hace el barrido entre interiores | rotate + el montante existente |
| Cap. 04 | Arco solar | MorphSVG línea → arco |
| Cap. 05 | Veta horizontal sobre la que corre el track de materiales | Línea de progreso del pin horizontal |
| Cap. 06 | Contorno de la planta (los muros se dibujan a partir del hilo) | MorphSVG arco → rectángulo + DrawSVG de muros |
| Cap. 07 | Horizonte del lago al anochecer; termina como subrayado del botón final | MorphSVG + DrawSVG |

Implementación: ver F1.1. El hilo es `aria-hidden`, `pointer-events: none`, y bajo reduced-motion queda oculto (cada capítulo ya tiene su motivo estático).

---

## 5. Fases de implementación

Cada tarea tiene: **Archivos · Técnica · Aceptación · Reduced-motion / compact / sin JS**. Las capturas de verificación van a `docs/visual-review/next/` con el nombre de la tarea (`f1-1-thread-mid-1440.png`).

### F0 · Fundaciones (sin cambios visibles grandes; habilitan todo lo demás)

#### F0.1 Lente AETHER — escenario WebGL compartido
- **Archivos nuevos:** `src/gl/lens/LensStage.ts` (renderer, loop, registro), `src/gl/lens/LensPlane.ts` (un plano por imagen), `src/gl/lens/shaders.ts`, `src/components/motion/Lens.tsx` (monta el stage de forma diferida), `tests/unit/lens-math.test.ts`.
- **Archivos a modificar:** `src/gl/common.ts` (reutilizar `COVER`, `NOISE`, `imageTexture`), `src/app/page.tsx` (montar `<Lens/>`), `src/lib/scroll.ts` (exponer `getVelocity()` además del listener).
- **Técnica:**
  - Un único `WebGLRenderer` sobre un `<canvas>` fijo a pantalla completa, `pointer-events:none`, `z-index` por encima del contenido y por debajo del header, cursor y `<dialog>` (definir `--z-lens` en `globals.css`).
  - Cámara ortográfica en píxeles CSS (0..innerWidth, 0..innerHeight). Cada `LensPlane` lee `getBoundingClientRect()` de su contenedor **solo mientras está en pantalla** (IntersectionObserver con `rootMargin: 25%`); fuera de pantalla no se mide ni se dibuja.
  - Opt-in por atributo: `<img data-lens="bend|liquid|reveal">` dentro de un contenedor con tamaño fijo. Al subir la textura y dibujar el primer frame, se agrega `data-lens-ready` al contenedor y el `<img>` pasa a `opacity:0` (no `visibility`, para no romper lectores ni LCP).
  - Uniforms comunes: `uVelocity` (velocidad de Lenis suavizada con `gsap.quickTo`, clamp ±1), `uMouse` (en UV del plano), `uHover` (0→1 con GSAP), `uReveal` (0→1), `uTime`.
  - Efectos (fragment + vertex):
    - **bend**: el plano se curva en Y según la velocidad (vertex shader, segmentos 32×32, desplazamiento máx. 4 % de la altura) + aberración cromática horizontal ≤ 0,004 UV proporcional a |velocidad|.
    - **liquid**: al pasar el puntero, desplazamiento por ruido alrededor del cursor (radio 0,25 UV, amplitud 0,012) y zoom 1→1,06 en 0,9 s `aether`.
    - **reveal**: disolución por ruido que nace de una franja horizontal a la altura de la losa (eco de la ranura): `step(noise*0.25 + abs(uv.y - 0.42), uReveal*0.8)`, con borde champagne de 1,5 px.
  - Grano y viñeta **no** van en la Lente (ya existe el grano global `body::after`).
  - DPR ≤ 1,5; `powerPreference: 'high-performance'`; un solo RAF vía `gsap.ticker`; pausa total si no hay planos visibles; `webglcontextlost` → quitar `data-lens-ready` de todos (las fotos DOM vuelven) y no reintentar.
  - **Los planos se recortan con el `clip-path`/`overflow` del contenedor**: usar `renderer.setScissor` con el rect del contenedor recortador (`data-lens-clip` en el ancestro que recorta). Si un contenedor usa `clip-path: inset(...)` animado, exponer el progreso como `uReveal` en vez de recortar con scissor.
- **Dónde se aplica (y dónde NO):**
  - SÍ (`bend` + `liquid`): Filmstrip (10 fotos), materiales del cap. 05, A01/A03 del cap. 02, N01/N02, puente A02.
  - SÍ (`reveal`): imágenes que hoy entran con clip-path en los caps. 02, 05 y 06.
  - NO: hero y selector de luz (tienen sus propios shaders; se migran en F0.2), fotos con texto superpuesto (manifiesto, cierre), miniaturas del menú.
- **Aceptación:** un solo contexto WebGL activo en toda la página (verificar con `performance` + contador en `window.__lensStats` solo en dev); scroll rápido en el Filmstrip muestra curvatura y aberración y vuelven a 0 en < 400 ms al frenar; sin desalineación visible entre plano y caja DOM (captura con borde rojo de depuración apagado en producción); 60 fps en el recorrido headless (≤ 8 ms/frame de media con `scripts/measure.mjs`).
- **Fallbacks:** reduced-motion, `pointer: coarse`, `< 1024 px` o sin WebGL → la Lente no se monta y todo queda como hoy. Sin JS → nada cambia.

#### F0.2 Migrar HeroGL y LightGL al gestor de la Lente
- **Archivos:** `src/gl/HeroGL.ts`, `src/gl/LightGL.ts`, `src/chapters/Arrival.tsx`, `src/chapters/ArtOfLight.tsx`.
- **Técnica:** mantener sus canvas propios (tienen UI encima), pero que se registren en un `GLBudget` dentro de `LensStage.ts`: nunca más de 2 contextos vivos; el que sale del viewport por más de 1,5 viewports libera recursos (`dispose()`) y se recrea al volver (desde la misma `<img>` ya decodificada).
- **Aceptación:** al recorrer toda la página, el número máximo de contextos simultáneos es ≤ 2 (log de dev). Hero y luz se ven idénticos a hoy.

#### F0.3 Tokens de motion y z-index
- **Archivo:** `src/lib/gsap.ts`, `src/app/globals.css`.
- Agregar `CustomEase` `aether-camera` (`M0,0 C0.33,0 0.12,1 1,1`, entrada lenta y frenado muy largo) y `aether-snap` (`M0,0 C0.5,0 0.1,1 1,1`). Exportarlos en `EASE`.
- Agregar a `:root`: `--z-lens`, `--z-thread`, `--z-letterbox`, `--z-hud`, `--dur-slow: 900ms`, `--ease-camera`.
- **Aceptación:** `npm run check` verde; ninguna regresión visual.

---

### F1 · Continuidad (el salto de "secciones" a "película")

#### F1.1 El hilo del horizonte
- **Archivos nuevos:** `src/components/motion/HorizonThread.tsx` + `.module.css`.
- **Archivos a modificar:** cada capítulo agrega un ancla de destino `data-thread="<nombre>"` en el elemento que el hilo debe "tocar" (línea de suelo de la elevación, montante, arco, contorno de planta, subrayado del botón final).
- **Técnica:**
  - Un `<svg>` fijo a pantalla completa con un `<path>` (`vector-effect: non-scaling-stroke`, 1 px, `--champagne`, opacidad 0,9) y un `<circle>` de destello (r = 3, con `filter: drop-shadow` champagne 0 0 6px).
  - Para cada par de anclas consecutivas se crea un `ScrollTrigger` con `scrub: 0.8` que interpola la geometría del path: posición/longitud (transform del `<svg>` + `drawSVG`) y forma (`morphSVG` entre: línea recta, arco solar copiado del `d` del cap. 04, rectángulo del contorno de planta del cap. 06).
  - Cuando el hilo "aterriza" en un ancla, se oculta (opacity 0 en 0,2 s) y el ancla real del capítulo toma el relevo (hand-off): así nunca hay dos líneas superpuestas.
  - El destello recorre el path con `motionPath` ligado al mismo scrub.
  - Las anclas se miden en `ScrollTrigger.refresh` (no por frame).
- **Aceptación:** en 1440×900, capturas a 25/50/75 % de cada tramo muestran una sola línea continua; nunca cruza texto de lectura (si lo cruza, bajar `z-index` al del fondo del capítulo o desviarlo por el margen); en `resize` se re-ancla.
- **Reduced / compact / sin JS:** no se monta en `< 1024 px` ni con reduced-motion (los motivos estáticos de cada capítulo ya existen).

#### F1.2 Eliminar el cuadro muerto después del hero (D1)
- **Archivos:** `src/chapters/Arrival.tsx`, `Arrival.module.css`, `src/chapters/FormSpace.tsx`, `FormSpace.module.css`.
- **Técnica:** el cap. 02 (papel marfil) **sube como un telón por encima del hero cerrado**: `FormSpace` con `margin-top: -100vh` en `html.motion` desktop y `position: relative; z-index` mayor; el pin del hero (`end: '+=75%'`) se mantiene y al 60 % del pin el papel ya ocupa el 40 % inferior del viewport. La franja de la losa donde se cerró el hero queda como el hilo (F1.1) y baja hasta convertirse en la línea de suelo de la elevación.
- Ajustar `end` del pin y `pinSpacing` para que no quede altura vacía: medir con captura cada 10 % del tramo `scrollY 0 → 1,6 vh`.
- **Aceptación:** en ningún `scrollY` entre 0 y el título "One line, three bodies." hay más de 25 % del viewport con obsidiana plana sin contenido (comprobar con 10 capturas). Anclas `#form-space` siguen aterrizando bien (E2E existente de navegación por capítulos).
- **Reduced / compact:** sin margen negativo; flujo normal.

#### F1.3 Letterbox de escena
- **Archivos nuevos:** `src/components/motion/Letterbox.tsx` + `.module.css`; atributos `data-scene` en los capítulos con pin (03 Beyond the Walls, 04 Art of Light, cierre Private/Viewing).
- **Técnica:** dos barras obsidiana fijas (arriba/abajo) con `transform: scaleY()` que, al entrar en un pin `data-scene`, cierran el encuadre a 2,39:1 en 0,7 s `aether-camera`, y se abren al salir. Las barras nunca tapan controles: cada escena declara su `--safe-top`/`--safe-bottom` y los controles se ubican dentro del área visible. El header inteligente se oculta durante la escena (ya lo hace al bajar).
- **Aceptación:** capturas inicio/medio/fin al entrar al cap. 03 y al cap. 04; ningún botón o etiqueta queda debajo de una barra (axe + inspección); con teclado (Tab) dentro de la escena las barras se abren (focus-within) para no ocultar el foco.
- **Reduced / compact:** no se monta.

#### F1.4 HUD de timecode y capítulo
- **Archivos:** `src/components/chrome/SiteHeader.tsx` (o nuevo `SceneHUD.tsx`), `.module.css`.
- **Técnica:** abajo a la izquierda, en etiqueta tabular: `03 / 07 · BEYOND THE WALLS · 00:01:24:07`. El timecode es el progreso del documento convertido a un "metraje" ficticio de 4 min (`HH:MM:SS:FF` a 24 fps) — `textContent` actualizado con `gsap.ticker` solo cuando cambia el frame. El nombre del capítulo cambia con `ScrambleText` (chars `upperCase`, 0,6 s). Reemplaza la etiqueta inferior actual del hero (`01 / 07 THE ARRIVAL`), que pasa a ser persistente.
- **Accesibilidad:** el HUD es `aria-hidden`; el capítulo actual ya está en el header para lectores.
- **Aceptación:** sin trabajo por frame cuando el scroll está quieto (Performance panel: 0 tareas en reposo).
- **Reduced:** timecode estático oculto; nombre de capítulo sin scramble.

#### F1.5 Menú de capítulos → salto con View Transition
- **Archivos:** `SiteHeader.tsx`, `src/lib/scroll.ts`.
- **Técnica:** al elegir un capítulo en el `<dialog>`, si `document.startViewTransition` existe y hay motion: cerrar el diálogo, `startViewTransition(() => scrollToElement(target, { immediate: true }))` con un `::view-transition-old/new(root)` que haga un corte por ranura horizontal (`clip-path: inset(50% 0 50% 0)` → 0) en 0,8 s. Sin soporte: comportamiento actual (scroll suave Lenis).
- **Aceptación:** E2E de menú existente pasa; foco termina en el capítulo de destino.

#### F1.6 Parallax global `data-speed`
- **Archivo:** `src/components/motion/ScrollEffects.tsx`.
- **Técnica:** `[data-speed="0.85"]` → `yPercent` por scrub relativo al viewport (como ScrollSmoother, pero sobre Lenis). Aplicar a: numerales de capítulo (ya tienen `--num-y`, unificar), fotos secundarias (A03, N01), etiquetas de material, citas.
- **Aceptación:** sin saltos en `refresh`; no se aplica a elementos dentro de pins horizontales (usan `containerAnimation`).

---

### F2 · Apertura cinematográfica y tipografía

#### F2.1 Preloader → hero: mosaico que se convierte en la losa (D2)
- **Archivos:** `src/components/motion/Preloader.tsx` + `.module.css`, `src/chapters/Arrival.tsx`.
- **Técnica (desktop + motion; timeline maestra, total ≤ 2,4 s hasta hero legible):**
  1. 0–0,6 s: la línea de la losa se dibuja (existente, acortar a 0,5 s) y un contador tabular `000 → 100` refleja la carga real (fuentes + `decode()` del hero; si ya cargó, el contador corre en 0,6 s).
  2. 0,5–1,3 s: cinco miniaturas (`diagrams/thumbs` o las `-960` ya precargables con `fetchpriority="low"`; **usar solo las que ya existan**) caen en cascada sobre la línea con `stagger 0.08`, `yPercent 110 → 0`, apiladas como fotos sobre una mesa.
  3. 1,3–2,1 s: la última miniatura es `arrival-preview.webp`; con **GSAP Flip** se expande hasta la franja de la losa (ancho completo, alto 2 %), y la ranura existente del hero continúa desde ahí (clip `inset(40% 0 58% 0)` → 0). El resto de las miniaturas salen hacia arriba con desenfoque.
  4. 2,1–2,4 s: letras de AETHER (F2.2) + CTA.
- El `<img>` del hero no espera al preloader para cargar (sigue con `fetchpriority="high"`).
- **Aceptación:** capturas a 0,5/1,0/1,5/2,0/2,5 s; hero completamente abierto ≤ 2,6 s tras `load` en desktop sin throttling; LCP no empeora (`scripts/measure.mjs`); failsafe CSS de 7 s se conserva.
- **Compact / reduced / sin JS:** sin preloader (como hoy).

#### F2.2 Tres voces tipográficas (D7)
- **Archivos:** `src/components/motion/TextReveals.tsx`, `globals.css`, títulos de cada capítulo (agregar `data-voice`).
- **Voces (desktop + motion; en compact, la voz "line" para todas):**
  - `data-voice="carve"` (wordmark AETHER, títulos de 01, 04, 07): SplitText `chars`, cada letra `rotateX(-95deg) → 0`, `transformOrigin: 50% 100% -0.3em`, `perspective: 900px` en el padre, `stagger 0.045`, 1,2 s `aether`; al terminar, un **barrido de luz** cruza las letras una vez (`background: linear-gradient(...)` con `background-clip:text` sobre un duplicado `aria-hidden` en `::after`, `background-position` 120 % → -20 %, 1,4 s).
  - `data-voice="focus"` (citas y leads): SplitText `words`, de `filter: blur(8px); opacity: .2; y: 0.2em` → nítido, `stagger 0.03`, scrub al entrar (como el foco del Manifiesto, ya probado).
  - `data-voice="line"` (resto): la revelación por línea actual.
- **Peso variable vivo:** las etiquetas en versalitas (Instrument Sans Variable) pasan `font-variation-settings: 'wght' 380 → 560` al entrar en viewport y vuelven al salir (CSS `animation-timeline: view()` con fallback a ScrollTrigger). Ninguna etiqueta baja del contraste AA.
- Itálicas del serif (palabras en cursiva de cada título): entran 0,15 s después que el resto, con `x: 0.15em` → 0, para que se lean como "segunda toma".
- **Accesibilidad:** SplitText con `aria: 'auto'` (ya se usa) y `autoSplit: true` con `onSplit` que reconstruye tweens; revert al desmontar.
- **Aceptación:** sin saltos de línea distintos al estado estático tras `document.fonts.ready`; captura de 3 fotogramas por voz.

#### F2.3 Agua viva en el hero
- **Archivo:** `src/gl/HeroGL.ts`.
- **Técnica:** máscara procedural del agua: región `uv.y < horizonY` (≈ 0,30 desde abajo en H01 con su `object-position`; **calibrar contra la foto**) suavizada con `smoothstep` y limitada a los píxeles con luminancia/azul compatibles con agua (`b > r*0.9`) para no tocar la losa. Dentro de la máscara: desplazamiento horizontal sinusoidal + ruido (`amp 0.0018`, `freq 90`, velocidad 0,35) y un brillo especular que sigue al puntero en X (`smoothstep` estrecho, intensidad 0,06). La arquitectura no se deforma nunca.
- **Aceptación:** capturas con zoom en el borde piscina/losa: cero deformación en la losa; el movimiento del agua es perceptible pero sutil (revisión humana). Si la máscara toca arquitectura en alguna resolución, reducir a la mitad inferior del agua o descartar y documentar.

#### F2.4 Salida del hero: dolly a través del vidrio
- **Archivos:** `Arrival.tsx`, `HeroGL.ts`.
- **Técnica:** durante el pin de salida, `uScroll` además de empujar la cámara hacia el pabellón (existente) acerca el foco (`focus = vec2(0.62, 0.52)`, zoom total 1,22) mientras las letras de AETHER se separan (existente). Coordinar para que el cierre a la franja ocurra cuando el zoom es máximo: se siente como "entrar" a la casa antes del corte.
- **Aceptación:** 3 fotogramas; sin pixelado visible (si la rendición de 1280 px se ve blanda al 1,22×, usar la de mayor tamaño solo en `min-width: 1600px` / DPR > 1).

---

### F3 · El día como escena (cap. 04 "The Art of Light" pasa a ser el clímax)

#### F3.1 Escena del día fijada y scrubbeada
- **Archivos:** `src/chapters/ArtOfLight.tsx` + `.module.css`, `src/content/light.ts`.
- **Técnica (desktop + motion):**
  - Pin de 400 % con letterbox (F1.3). El scroll mueve el sol de forma continua por el arco (MotionPath existente, ahora con `scrub`) desde el este (mañana) al oeste (noche).
  - Los cuatro estudios reales se reparten en 4 tramos; en cada umbral se dispara el **frente de luz WebGL existente** (no se interpolan horas: solo cambia qué estudio se ve, con el barrido honesto).
  - El arrastre del sol (Draggable + Inertia) y los radios siguen funcionando: al elegir un estado, `scrollToY` al tramo correspondiente (patrón de los botones de escena del cap. 03).
  - "Play the day" recorre los 4 tramos con `scrollTo` animado (Lenis) y respeta la pausa.
  - Hora en grande: `06:40 → 18:10 → 21:05 → 23:30` (tomar las horas reales de `light.ts`), con dígitos que ruedan (cada dígito es una columna 0–9 con `yPercent` — "odómetro").
- **Aceptación:** E2E del selector y del arrastre siguen pasando (actualizar selectores si cambian); con teclado, los radios cambian el estado sin depender del scroll; capturas en los 4 estados + 3 fotogramas de un barrido.
- **Compact / reduced:** se mantiene el selector actual sin pin.

#### F3.2 La interfaz toma el color de la hora
- **Archivos:** `globals.css`, `ArtOfLight.tsx`, `SiteHeader.module.css`, `HorizonThread.module.css`.
- **Técnica:** variables `--hour-accent` y `--hour-tint` en `:root`, animadas con GSAP en los umbrales del pin: mañana (champagne frío `#D9C7A2`), dorada (`#D0B58A` actual), azul (`#9FB2B8`), noche (`#E2B87A`, cálido de 2700 K). Afectan: hilo, acento del header, barra de progreso, cursor, subrayados. Fuera del cap. 04 vuelven a champagne.
- **Aceptación:** axe sin violaciones en los 4 estados; ningún texto de lectura cambia de color (solo acentos).

#### F3.3 Filmstrip con la Lente
- **Archivo:** `src/components/motion/Filmstrip.tsx`.
- Aplicar `data-lens="bend liquid"` a las 10 fotos; el skew CSS (`data-skew`) se **retira** en esas filas cuando la Lente está activa (evitar doble deformación); queda como fallback sin WebGL.

---

### F4 · Capítulos interactivos con cámara

#### F4.1 Cap. 02 — "Del dibujo a la piedra"
- **Archivos:** `src/chapters/FormSpace.tsx`, `Elevation.tsx`, `.module.css`.
- **Técnica (desktop + motion):** pin de 150 % sobre la lámina técnica. Fase 1 (0–40 %): la elevación se dibuja (existente) y los tres cuerpos se separan en profundidad como un despiece (suite `x: -4vw`, muro `x: +4vw`, losa `y: -2vh`), con sus fichas. Fase 2 (40–100 %): la foto frontal A01 aparece **detrás** del dibujo con la Lente en modo `reveal` (disolución desde la franja de la losa) y el dibujo se desvanece hacia arriba: el plano técnico "se convierte" en la casa real.
- **Alineación:** intentar alinear la línea de losa del SVG con la losa de A01 (ajustar `object-position` y escala del SVG). **Si la diferencia supera 1,5 % del ancho**, no superponer: hacer la transición como corte por la franja (fallback) y documentarlo.
- Hover en cada cuerpo (desktop): el cuerpo se rellena de `--limestone` al 30 % y su ficha sube; con teclado, las fichas son focusables y hacen lo mismo.
- **Compact / reduced:** lámina y foto apiladas como hoy.

#### F4.2 Cap. 03 — corte "zoom-through" entre interiores
- **Archivo:** `src/chapters/BeyondWalls.tsx`.
- **Técnica:** el cambio living → cocina se hace entrando por la ventana: escala 1 → 1,9 centrada en el vano del ventanal (calibrar el punto por foto en `content/assets.ts` como `focal: [x, y]`), y en el 70 % del zoom aparece la siguiente foto a 1,3 → 1 (mismo truco que el zoom de la "I" del Manifiesto). Se conserva el barrido de montante para cocina → suite y los listones de nogal para la suite: tres cortes distintos, uno por habitación.
- Lista lateral de habitaciones: la activa a foco nítido, las otras con `filter: blur(1.5px); opacity: .45` (profundidad de campo).
- **Aceptación:** `snap` existente sigue funcionando; 3 fotogramas por corte.

#### F4.3 Cap. 05 — lupa de material
- **Archivo:** `src/chapters/CraftedDetails.tsx` + `.module.css`.
- **Técnica (puntero fino):** sobre cada macro, el cursor se convierte en una lente circular de 180 px que muestra la misma foto a 2,2× (un `<div>` con `background-image` de la rendición grande, `background-position` calculado con `gsap.quickTo`). Etiqueta dentro de la lente: el nombre del material en versalitas. Con Lente activa, el plano también hace `liquid` sutil.
- Nombre del material en grande (serif, `--fs-display`) que se desliza en sentido contrario al track (parallax por `containerAnimation`).
- **Mobile:** el track horizontal se reemplaza por **Embla** con `dragFree` y snap suave (hoy es pila vertical).
- **Aceptación:** la lupa nunca se activa con teclado/touch; el visor Flip existente sigue funcionando (clic/Enter/Escape).

#### F4.4 Cap. 06 — de la vista aérea al plano, con cámara (D5)
- **Archivos:** `src/chapters/ExploreAether.tsx` + `.module.css`, `ResidencePlan.tsx`.
- **Rediseño visual:** eliminar la "tarjeta beige". La planta se dibuja directamente sobre obsidiana: muros en `--ivory` 1,25 px, zonas con relleno `--limestone` al 6 % (al 18 % la activa), piscina en `--lake` al 25 %, cotas en `--champagne`. Hotspots: círculos de 1 px champagne con número en serif; sin píldoras con fondo. Leyenda y escala en etiquetas tabulares.
- **Cámara (desktop + motion):**
  1. Match-cut: la foto aérea N02 (establecimiento existente) rota en `rotateX(0 → 55deg)` con `perspective: 1600px` mientras se oscurece, y el plano aparece en el mismo encuadre girando `55deg → 0` (la cámara "baja" del aire al plano). DrawSVG dibuja los muros desde el hilo (F1.1).
  2. Al seleccionar una zona (hotspot, lista o teclado): **tween del `viewBox`** del SVG hacia la zona (zoom 1,8×, 0,9 s `aether-camera`), y la foto de la zona viaja con **Flip** desde una miniatura junto al hotspot hasta el panel. Motion conserva la presencia del texto del panel (Flip sobre la foto, Motion sobre el texto: nodos distintos).
  3. "Ver planta completa" (o Escape) vuelve al `viewBox` original.
- **Accesibilidad:** la lista de zonas sigue siendo el camino completo; foco visible en hotspots; `aria-live="polite"` para el nombre de la zona (ya existe; verificar).
- **Aceptación:** E2E del explorador pasa; axe sin violaciones; capturas: aérea, mitad del match-cut, plano completo, zona seleccionada (1440 y 390).
- **Compact / reduced:** plano estático sin rotación, selección sin zoom de `viewBox`.

---

### F5 · Cierre memorable y acabado impecable

#### F5.1 Formulario "concierge" en pasos (D6)
- **Archivos:** `src/chapters/ViewingForm.tsx` + `.module.css`; `src/lib/validation.ts` **solo lectura** (reutilizar validadores por campo).
- **Técnica:**
  - Un solo `<form>` con 3 `<fieldset>`: (1) "¿Cómo te llamamos?" nombre + email; (2) "¿Cuándo?" ventana preferida (chips de radio grandes) + tipo de visita (dos tarjetas con la foto N01 y una miniatura de la planta); (3) "Algo más" mensaje + consentimiento.
  - Con JS + motion: se muestra un paso por vez con Motion `AnimatePresence` (`x` ±40 px + `opacity` + `filter: blur`), barra de progreso de 3 segmentos que se dibujan (DrawSVG), botones "Continuar"/"Atrás"; swipe con Observer en touch. Validar el paso antes de avanzar; el error mueve el foco al primer campo inválido (comportamiento actual).
  - Campos: sin caja; solo línea inferior que se dibuja desde la izquierda al enfocar (`scaleX` CSS), etiqueta que sube y se achica, contador de caracteres tabular.
  - Consentimiento: checkbox propio con check dibujado por MorphSVG (no nativo oculto inaccesible: `input` real visualmente oculto con foco visible en el custom).
  - Paso final → resumen: Flip de los valores escritos hacia una "tarjeta de cita" (nombre, ventana, tipo).
  - **Sin JS**: los 3 fieldsets visibles a la vez, como formulario normal.
- **Éxito ("We'll leave the lights on")**: la foto de cierre C01 cambia al estado nocturno con el frente de luz (reutilizar `LightGL` con C01 → `lighting/night` **solo si el encuadre coincide**; si no coincide, usar un barrido de opacidad sobre una capa cálida `mix-blend-mode: screen` sobre las ventanas de C01 y documentarlo). Mensaje en voz `carve`.
- **Aceptación:** todos los tests de validación y E2E del formulario pasan (actualizar los E2E para navegar por pasos); axe sin violaciones; lector de pantalla: cada paso anuncia "Paso 2 de 3" (`aria-live`).

#### F5.2 Footer con reflejo de agua
- **Archivos:** `SiteFooter.tsx` + `.module.css`.
- **Técnica:** debajo del wordmark gigante, su reflejo (`aria-hidden`, `scaleY(-1)`, máscara degradada) con un filtro SVG `feTurbulence` + `feDisplacementMap` cuyo `baseFrequency` se anima con GSAP solo mientras el footer está en pantalla. La velocidad de scroll aumenta la escala del desplazamiento (ondas al llegar).
- **Reduced:** reflejo estático sin filtro animado.

#### F5.3 Cursor contextual
- **Archivos:** `src/components/motion/Cursor.tsx` + `.module.css`.
- **Estados** por atributo `data-cursor`: `view` (círculo 88 px con "View"), `drag` (flechas ← → con "Drag", para el sol, Embla y el Filmstrip), `play`/`pause`, `zoom` (lupa del cap. 05 la reemplaza), `link` (punto se agranda a 40 px con `mix-blend-mode: difference`). Transiciones con `gsap.quickTo` + `aether-snap`. Etiquetas con `RollText`.
- Magnetismo (existente) en todos los CTA principales; fuerza ≤ 0,35.
- **Reduced / touch:** cursor nativo.

#### F5.4 Microinteracciones
- **Archivos:** `globals.css`, componentes afectados.
- Links de texto: subrayado que se dibuja de izquierda a derecha al hover y se retira hacia la derecha al salir (`background-size` + `background-position`, CSS puro).
- Botones: fondo que se llena desde el punto de entrada del puntero (variables `--x/--y` con `pointermove`, `clip-path: circle()`), RollText del texto (existente).
- Foco: anillo de 1 px champagne con offset 4 px que se dibuja (`outline-offset` animado de 8 → 4 px). Nunca quitar el outline.
- Imágenes enlazadas: zoom interno 1 → 1,04 en 1,2 s `aether`.
- Header: el logo AETHER hace "scramble" corto al volver arriba.
- Todo bajo `@media (prefers-reduced-motion: no-preference)` y `(hover: hover)`.

#### F5.5 Diseño de sonido (opt-in)
- **Archivos:** `production/aether/audio/make-ui-sprite.sh` (nuevo, FFmpeg sintetizado: `sine`, `anoisesrc`, envolventes `afade`), `public/assets/aether/audio/ui-sprite.{webm,mp3}`, `src/components/motion/SoundToggle.tsx`, nuevo `src/lib/sound.ts`.
- **Sprite Howler:** `tick` (40 ms, hover de controles), `select` (120 ms, selección de zona/estado), `whoosh` (600 ms, letterbox y cortes de escena), `swell` (1,8 s, pasaje a noche), `lights` (1,2 s, éxito del formulario). Volumen general 0,35; ambiente de lago se atenúa (-6 dB) durante `whoosh`.
- `sound.play(name)` es no-op si el sonido está apagado (por defecto) o con reduced-motion activo.
- **Aceptación:** con sonido apagado, cero requests de audio; con sonido encendido, sprite < 120 KB.

---

### F6 · Medios de nivel Apple (condicional) y cierre de calidad

#### F6.1 AVIF y 2× (sin aprobación necesaria)
- **Archivos:** `production/aether/prepare.py` (o script Sharp nuevo en `scripts/`), `ResponsivePicture.tsx`, `content/assets.ts`, `tests/unit` de contrato de assets.
- Generar AVIF para hero, luz, interiores y cierre desde los PNG originales (`production/aether/originals/`), rendición 2560 px para DPR > 1 en hero y luz. Agregar `<source type="image/avif">` antes del WebP. Actualizar el manifiesto y los tests de contrato.
- **Aceptación:** transferencia inicial no crece en móvil; nitidez mejorada en 2× (captura con DPR 2).

#### F6.2 Secuencia de video scrubbeada en el hero (SOLO con aprobación del usuario)
- Bloqueada hasta que el usuario apruebe generar video (Canva consume límite de IA; V01–V05 de Codex siguen BLOCKED).
- Con un clip de 4–6 s (dolly lento hacia el pabellón): FFmpeg → 120 frames WebP 1600 px (calidad 70) + 60 frames 960 px para mobile; `<canvas>` que dibuja el frame según el progreso del pin de salida del hero (patrón AirPods Pro); precarga progresiva (primero cada 8.º frame, luego el resto); el poster es H01. Sin aprobación, F2.4 cubre el efecto.

#### F6.3 QA final del incremento
- `npm run check` + `npm run test:e2e` verdes; agregar E2E: (a) hilo presente en desktop y ausente en reduced; (b) letterbox no tapa controles; (c) formulario por pasos con teclado completo; (d) Lente desmontada con `prefers-reduced-motion` y con WebGL deshabilitado (`--disable-webgl`); (e) un solo contexto WebGL de la Lente + ≤ 2 contextos totales.
- `scripts/measure.mjs` desktop y móvil simulado: **presupuestos** — LCP desktop ≤ 2,6 s (hero abierto), móvil ≤ 1,5 s; CLS ≤ 0,05; TBT móvil ≤ 500 ms; JS inicial ≤ 380 KB gzip (la Lente y Three siguen diferidos); ≤ 8 ms/frame de media en el recorrido headless.
- Revisión visual: hojas de contacto 1440/1024/768/390 + fotogramas de cada transición nueva en `docs/visual-review/next/`, y una ronda de `impeccable-finish-reviewer` (o la skill `ui-design-review:review`) contra este plan.
- Lighthouse y dispositivos físicos: pedir aprobación al usuario; si no, NOT_RUN.

---

## 6. Orden recomendado y estimación de riesgo

| Orden | Fase | Riesgo | Por qué en este orden |
|---|---|---|---|
| 1 | F0 Fundaciones | Alto (sincronía GL↔DOM) | Todo lo demás se apoya en la Lente y los tokens. Si F0.1 no logra alineación perfecta, limitar la Lente a Filmstrip + materiales y seguir. |
| 2 | F1.2 Cuadro muerto | Bajo | Defecto visible hoy; ganancia inmediata. |
| 3 | F1 resto (hilo, letterbox, HUD, VT, parallax) | Medio | Da la continuidad que define el incremento. |
| 4 | F2 Apertura + tipografía | Medio | Primer impacto. |
| 5 | F3 Escena del día | Medio-alto | Clímax; toca tests E2E existentes del selector. |
| 6 | F4 Capítulos interactivos | Medio | Rediseño del explorador cambia selectores E2E. |
| 7 | F5 Cierre y acabado | Medio | Formulario por pasos cambia E2E del formulario. |
| 8 | F6 Medios y QA | Bajo / bloqueado | AVIF sin bloqueo; video necesita aprobación. |

## 7. Reglas de trabajo para el implementador

- Una fase = un "Incremento 9.x" en `docs/ENGINEERING.md` con tabla Pieza / Archivo / Técnica / Reduced-motion (formato de los incrementos 4–8).
- Antes de cada `gsap.to(s.algo)`: verificar que `.algo` existe en el `.module.css` (grep).
- Todo `ScrollTrigger` nuevo dentro de `gsap.matchMedia()` con `MQ.*` y creado en `useGSAP` (cleanup automático).
- Medir antes y después de F0, F2 y F3 con `scripts/measure.mjs`; si un presupuesto se rompe, el efecto se recorta, no el presupuesto.
- Al terminar cada fase: actualizar `.ai-memory/ACTIVE_TASK.md` y `handoffs/LATEST_HANDOFF.md` con lo verificado y lo pendiente (project-memory-bridge).
- No declarar "verificado" nada que no se haya visto en el navegador con capturas de fotogramas intermedios.
