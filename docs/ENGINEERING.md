# AETHER · Ingeniería, arquitectura y selección de librerías

## Arquitectura

```
src/
  app/            layout (boot script, fuentes), page (composición), privacy/, globals.css (tokens)
  chapters/       un componente + CSS Module por capítulo (Arrival … PrivateViewing), Elevation/ResidencePlan SVG
  components/
    chrome/       SiteHeader (menú <dialog>, progreso), SiteFooter, MotionRuntime
    media/        ResponsivePicture (<picture> art-directed, una sola rama)
    motion/       SmoothScroll (Lenis), Preloader, Cursor, TextReveals (SplitText), Marquee
  content/        datos tipados: assets (contrato contra el manifiesto), residence (planta), light (S01), chapters
  gl/             Three.js: common (quad, cover, texturas), HeroGL, LightGL — carga diferida
  lib/            gsap (registro de plugins, MQ, eases), scroll (puente Lenis/anclas), validation (formulario)
tests/unit        contratos de assets, geometría, luz, validación (Vitest)
tests/e2e         flujos, teclado, fallos de carga, reduced-motion, sin JS, axe (Playwright)
scripts/          serve-static, capture (evidencia visual), capture-frames, measure (Web Vitals locales)
```

**Responsabilidades de motion (un dueño por nodo/propiedad):** GSAP controla timelines, scroll, SVG y Flip; Motion solo el intercambio del panel de detalle del explorador; CSS los micro-estados (hover, foco, menú, marquee de botones). Lenis solo suaviza la rueda y entrega velocidad; nunca anima elementos. WebGL dibuja sobre `<canvas>` propios y nunca reemplaza el `<img>` del DOM, que sigue siendo LCP, alt y fallback.

**Estados de progressive enhancement:** el script de arranque agrega `js` y, si no hay `prefers-reduced-motion`, `motion`. Todo estado inicial oculto depende de `html.motion` y de media queries desktop; un failsafe quita `motion` a los 6 s si la app no arranca y el preloader tiene un failsafe CSS de 7 s.

## Librerías: adoptadas, evaluadas y descartadas

Base: la *Guía Maestra de Librerías UX/UI 2026* (61 fichas) aportada por el usuario, que coincide con `premium-ux-ui/references/tool-catalog.md`. Se aplicó su regla: cada herramienta debe tener un rol visible y verificable.

| Tecnología | Decisión | Rol concreto / motivo |
|---|---|---|
| GSAP + ScrollTrigger | Adoptada | Coreografía, pines (hero, interiores, detalles), scrub, `containerAnimation` |
| GSAP SplitText | Adoptada | Revelado enmascarado por líneas en títulos y leads (`autoSplit`, `aria` controlado) |
| GSAP Flip | Adoptada | Macro → visor a pantalla completa y regreso (cap. 05) |
| GSAP DrawSVG | Adoptada | Elevación (cap. 02), muros de la planta (cap. 06), trazo del preloader |
| GSAP MorphSVG | Adoptada | Línea → silueta → línea (preloader); play ⇄ pausa |
| GSAP MotionPath | Adoptada | El sol recorre el arco real E→O (cap. 04) |
| Lenis | Adoptada | Rueda suavizada y velocidad para el marquee; desactivada con reduced-motion; táctil nativo |
| Three.js | Adoptada (lazy) | Shaders fotográficos: hero vivo y frente de luz; chunk diferido 132 KB gzip |
| Motion | Adoptada | `AnimatePresence` del panel del explorador (React state ↔ salida/entrada) |
| CSS scroll-driven + View Transitions | Adoptadas | Barra de progreso sin JS por frame; transición entre documentos (home ⇄ privacidad) |
| Fontsource | Adoptada | Instrument Serif/Sans autohospedadas, sin terceros |
| React Three Fiber + Drei | Adoptadas (incremento 3, lazy) | Maqueta 3D de la residencia en el explorador: RoundedBox, Html (hotspots accesibles con portal), OrbitControls, Environment con Lightformers locales (sin HDR remoto). Los quads fotográficos siguen en Three.js puro |
| postprocessing + @react-three/postprocessing | Adoptadas (lazy) | N8AO (oclusión ambiental), Bloom para las luces de 2700 K, Vignette; solo en la maqueta |
| GSAP Draggable + InertiaPlugin | Adoptadas | Arrastrar/lanzar el sol por el arco; la velocidad decide el estado; los radios siguen siendo el camino por teclado |
| GSAP Observer | Adoptada | Swipe (touch/puntero) sobre la foto para cambiar de hora |
| GSAP ScrambleText | Adoptada | Marcas de capítulo que se "decodifican" al entrar |
| GSAP CustomEase | Adoptada | Ease firma `aether` para revelados tipográficos |
| Embla Carousel | Adoptada | Interiores como carrusel deslizable en compact y reduced-motion (activo por media query; inactivo en el escenario fijo desktop) |
| Howler.js | Adoptada (lazy, opt-in) | Ambiente de lago sintetizado con FFmpeg (`production/aether/audio/make-ambience.sh`); filtro paso bajo Web Audio en interiores; apagado por defecto |
| OGL / Curtains.js / VFX-JS | Descartadas | Mismo rol que Three.js; regla de la guía: un solo motor para efectos de imagen |
| Rive / Lottie / dotLottie | Descartadas | Requieren archivos `.riv`/`.json` producidos en editor; no existen y no se inventaron |
| Barba.js / Swup | Descartadas | Next ya resuelve rutas; transición entre documentos cubierta con View Transitions |
| Anime.js / React Spring | Descartadas | Duplicarían GSAP/Motion |
| Tailwind / shadcn / Radix / kits UI | Descartados | Sistema editorial propio con CSS Modules; `<dialog>` nativo cubre foco y Escape |
| Swiper | Descartado | Embla cubre el único carrusel con menos peso |
| React Bits / Magic UI / Aceternity / 21st.dev | Descartados | Estética de plantilla contraria al brief (sin glow, sin tarjetas genéricas) |
| Spline / Unicorn Studio | Descartados | SaaS con plan/branding; no hay geometría de la casa |

Licencias: GSAP con licencia estándar gratuita (incluye plugins desde 3.13; restricción para constructores de animación competidores, no aplica). Lenis, Three.js, Motion: MIT. Fuentes: SIL OFL. `npm audit`: 0 vulnerabilidades al instalar.

## WebGL

- **HeroGL** (desktop, puntero fino, motion): un quad con la misma matemática `object-fit: cover`/`object-position` del CSS, profundidad aproximada por altura del encuadre (no hay depth map), parallax ≤ 1,5 % del encuadre, dolly por scroll, grano y viñeta. Se inicia 2,6 s después de la apertura; render solo mientras el hero está en pantalla; DPR ≤ 1,5; manejo de `webglcontextlost`.
- **LightGL**: frente de luz con ruido y refracción en el borde; renderiza solo durante la transición (1,6 s). Con progreso 0 y 1 la salida coincide con la foto del DOM, así que el canvas aparece y desaparece sin corte. No genera horas intermedias: cada píxel es un estudio, el otro o el borde.
- Defecto encontrado y corregido: Three dimensionaba la textura con el tamaño de layout del `<img>` y no con la rendición elegida por `srcset` (`GL_INVALID_VALUE`, canvas negro). Solución: copiar a un canvas de tamaño natural (`CanvasTexture`).

## Maqueta 3D (incremento 3)

- Geometría en metros desde la biblia: losa 32 × 12,8 × 0,40 m con vuelo de 1,8 m, suite de nogal 8 m, pabellón vidriado 14 m con 5 montantes, muro de caliza 8 m, terraza 30 × 5 m, piscina 18 × 3,5 m, sobre una base de exposición. Convención de maqueta (árboles abstractos), no fotorrealismo.
- Sol: `src/content/sun.ts`, 41° S en el solsticio de diciembre, mediodía solar 13:30. Al mediodía el sol queda al norte (detrás de la casa), lo que explica por qué la fachada sur solo recibe luz rasante a la mañana y a la tarde. Tiene tests unitarios.
- `frameloop="demand"`: no se renderiza en reposo; DPR ≤ 1,75; sombras 2048; carga diferida por proximidad (1400 px) y solo si hay WebGL. Por defecto en desktop con puntero fino; plano por defecto en el resto y sin JS.
- Defecto corregido: el primer `<Html>` de Drei no montaba (se montaba antes de que el canvas tuviera nodo padre). Ahora usa un portal explícito.

## Seguridad

Sitio estático sin API, cuentas ni almacenamiento. Formulario: validación pura y testeada (longitudes, caracteres de control, listas cerradas para ventana y tipo de visita), sin red, sin `localStorage`/cookies, envío deshabilitado hasta hidratar (nunca datos en la URL), `method="post"`. Sin `dangerouslySetInnerHTML` salvo el script de arranque estático. SVG propios sin scripts ni `href` externos. Servidor de QA con guarda de traversal. Casos antiabuso de API: no aplican (sin servidor).

## Incremento 4 · Capa cinematográfica (P-20261201-005)

Sin dependencias nuevas: la guía (secc. 11 y 15) prohíbe duplicar motores, y el stack ya cubría cada responsabilidad. El salto viene de escenas y microinteracciones nuevas sobre GSAP/Lenis/CSS.

| Pieza | Archivo | Técnica | Tipo | Reduced-motion / sin JS |
|---|---|---|---|---|
| Manifiesto (interludio entre cap. 02 y 03) | `src/chapters/Manifesto.tsx` | Pin + scrub: palabras de 40 %→100 % (40 % mantiene ≥ 3:1 en texto grande; axe lo exigió), "píldoras" fotográficas que se abren dentro de la frase; luego la palabra LIVING recortada sobre la foto (placa oscura con `mix-blend-mode: darken`, la foto queda nítida) y zoom ×90 a través del asta de la "I" hacia el living, que abre el cap. 03 | Narrativo / cinematográfico | Texto estático legible; palabra con `background-clip: text`, sin zoom. En compact las palabras se iluminan por scroll sin pin |
| Cortinas entre capítulos | `ScrollEffects.tsx` + `data-curtain` (03, 05, 06) | `clip-path: inset(... round 40px)` → borde completo por scrub | Narrativo (capas) | Sin efecto |
| Inclinación por velocidad | `data-skew` (fachada, costa, umbral) | `quickTo(skewY)` con velocidad de Lenis, ±2,4°, vuelve a 0 | Decorativo | Sin efecto |
| Contadores | `data-count` (cifras de la residencia) | Interpola todos los números del texto, conserva unidades; restaura el texto exacto | Funcional/decorativo | Texto final directo |
| Header inteligente | `SiteHeader` | Se oculta bajando, vuelve al subir; `:focus-within` lo mantiene visible con teclado | Funcional | Transición anulada |
| Menú con previews | `SiteHeader` | Foto del capítulo a la izquierda (≥1024 px), barrido con clip-path; la anterior espera debajo; precarga al acercar el puntero o abrir | Funcional | Transiciones anuladas |
| Botones con roll | `RollText` + `.roll` | Copia por `::after` con `content: attr() / ''` (no duplica el nombre accesible) | Microinteracción | Transición anulada |
| Footer | `SiteFooter` | Contenido sube desde -28 %, letras se levantan (rotateX) y se rellenan de champagne | Cinematográfico | Contorno estático original |

Test E2E: `gotoChapter` ahora espera a que el preloader salga del DOM (`data-preloader`). El test del sol arrastraba a ~1,9 s de la carga, mientras el telón inferior todavía cubría la página (carrera de tiempos, no un defecto del arrastre).

## Incremento 5 · Más impacto, sin maqueta 3D (P-20261201-006)

**Maqueta 3D retirada.** En captura a 1440×900 se leía como una maqueta de juguete (rocas y árboles en cajas y conos) junto a fotografía de nivel editorial: bajaba la percepción de lujo. Su única función propia (sol continuo) ya la cubre «El arte de la luz» con estudios reales. Se eliminaron `src/model/`, `src/content/sun.ts`, `tests/unit/sun.test.ts`, el selector Planta/Modelo, su E2E y los paquetes `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing` (0 vulnerabilidades tras desinstalar). `three` se mantiene (HeroGL, LightGL). El explorador queda con plano + lista, que ya eran el camino accesible completo.

| Pieza | Archivo | Técnica | Reduced-motion / sin JS |
|---|---|---|---|
| Cierre "Private / Viewing" | `PrivateViewing.tsx` | Desktop: pin 170 %; la casa iluminada es una tarjeta redondeada entre dos palabras gigantes que se abren como puertas mientras la tarjeta llega a pantalla completa; luego aparece la invitación | Compact: apertura desde la franja (anterior). Sin motion: franja estática |
| Destello del hero | `Arrival.tsx` | Un barrido de luz cálida (`mix-blend-mode: screen`) cruza el vidrio una vez al asentarse el encuadre | No se crea |
| Numerales de capítulo | `globals.css` + `data-num` (02, 03, 05, 06) | `::after` con contorno de 1 px, `content: attr() / ''` (no entra al nombre accesible), parallax por variable CSS `--num-y`; secciones con `overflow: clip` para que no invadan la anterior | Numeral estático |
| Grano de película | `globals.css` (`body::after`) | Ruido SVG `feTurbulence` en `overlay` al 6 %, `steps(6)` | Grano fijo, sin parpadeo |

## Incremento 6 · Filmstrip y corte de listones (P-20261201-007)

| Pieza | Archivo | Técnica | Reduced-motion / sin JS |
|---|---|---|---|
| Interludio "A day at Vesper Lake" (entre cap. 04 y 05) | `src/components/motion/Filmstrip.tsx` | Dos tiras de 5 fotos con hora y lugar que se desplazan en sentidos opuestos por scrub; cada foto deriva dentro de su marco; título con máscara; las tiras se inclinan con la velocidad (`data-skew`). Fotos `aria-hidden` (todas aparecen con su alt en los capítulos); el título es un `h2` real | Tiras estáticas |
| Corte de listones a la suite oeste | `BeyondWalls.tsx` | En el escenario fijo, el corte a la suite (revestida en nogal) no usa el barrido del montante: 14 listones de nogal giran (`scaleX` 1→0, stagger) y descubren el cuarto | Sin listones; escena apilada o carrusel |
| Numerales en móvil | `globals.css`, `ScrollEffects.tsx` | 7,5rem, −125 % y parallax ±20 px para no tapar la marca del capítulo | — |

## Incremento 7 · Fotos nuevas generadas con Canva AI (P-20261201-008)

- **Origen:** Canva AI (`generate-image`) en la cuenta del usuario, con H01 y A01 subidas como referencia (autorizado por el usuario). Para descargar a resolución completa, cada imagen se colocó en un diseño contenedor de Canva y se exportó como PNG de 1680 px; esos dos diseños quedan en la cuenta del usuario.
- **Revisión contra la biblia de arquitectura:**
  - **N01 (llegada por el norte):** salió espejada (nogal al este). Se corrigió volteándola horizontalmente: desde el norte la suite queda a la derecha (oeste) y el sol dorado también al oeste. Aprobada.
  - **N02 (aérea en hora azul):** suite de nogal al oeste, pabellón en el centro, muro al este, terraza y piscina desplazada al este. Aprobada sin cambios.
- **Pipeline reproducible:** `python production/aether/ingest_canva.py` toma `production/aether/incoming/`, guarda los originales en `production/aether/originals/N0x.png`, genera los WebP de 1680 y 960 px en `public/assets/aether/architecture/` y agrega las entradas FINAL al manifiesto, ajustando el `summary` por diferencia. Es idempotente.
- **Uso:**
  - N02 es el plano de establecimiento del capítulo 06: la cámara se aleja del pabellón iluminado a todo el sitio (clip redondeado → borde completo, escala 1,6 → 1). Después viene el plano.
  - N01 acompaña la cita privada ("where every visit begins"), con revelado y parallax interno.
  - Ambas tienen alt en inglés y se cargan a demanda.
- **Videos:** siguen pendientes, a la espera de que el usuario confirme el modelo de video (consume límite de IA).
- **Mapa de profundidad:** pendiente; requiere permiso de descarga del modelo o que lo genere el usuario.

## Incremento 8 · Errores encontrados y sensación del scroll (P-20261201-009)

**Barrido de calidad** (Playwright en 1440, 1024, 768 y 390 px, dev y producción; consola, requests, imágenes, desbordes; recorrido visual completo con hojas de contacto):
- **Filmstrip, tira superior inmóvil.** `.rowTop` no existía en el CSS Module, así que `s.rowTop` era `undefined`, GSAP no hallaba el elemento (aviso «GSAP target not found», ~20 repeticiones) y la tira superior no se movía. Mismo tipo de defecto que `.partLeft`. Corregido. Auditoría de todas las clases de CSS Modules usadas en el código: solo quedan sin estilo `arcPath`, `detailBody`, `detailMotion`, `zoneName` y `currentTitle`, que son solo `className` sin selectores GSAP (inofensivas).
- **Contadores atascados en cero** («0 × 0 m», «0.00 m edge»). El tween de `ScrollEffects` pertenecía al `scrollTrigger`, y un `refresh()` posterior lo dejaba sin avanzar. Ahora se lanza desde `onEnter` de un `ScrollTrigger.create({ once: true })`; verificado: llega a 30 × 10 m, 0.40 m, 30 × 5 m, 18 × 3.5 m.
- Sin errores de consola, sin requests fallidos, sin imágenes rotas, sin desborde horizontal; el indicador de Next en dev no reporta incidencias.

**Fluidez medida** (Chrome headless, recorrido completo con rueda): 4,5 ms por frame de media; con o sin el grano de película, sin diferencia. No es una medición en GPU real: Lighthouse y dispositivos siguen NOT_RUN.

**Sensación del scroll**
- Foco de cámara: cada palabra del Manifiesto pasa de borrosa (5 px) a nítida al iluminarse.
- Los tres interiores se asientan en su encuadre cuando la rueda se detiene (`snap` al estado más cercano, 0,2 s de espera). Se probó el mismo asentamiento en Manifiesto y en Private/Viewing y se descartó: saltos de 800–1300 px, equivalentes a secuestrar el scroll.
- Barra de scroll fina en la paleta (bronce sobre obsidiana).

## Incremento 9 · "Next Level" (primera tanda, plan en [NEXT_LEVEL_PLAN.md](NEXT_LEVEL_PLAN.md))

Sin dependencias nuevas. Implementado y verificado (tsc, eslint, 127 Vitest, 31 E2E con axe; captura en 1440×900):

| Pieza | Archivo | Técnica | Reduced-motion / compact / sin JS |
|---|---|---|---|
| Tokens F0.3 | `src/lib/gsap.ts`, `globals.css` | Eases `aether-camera`, `aether-snap`; variables `--z-*`, `--hour-accent` | — |
| Cuadro muerto (F1.2) | `FormSpace.module.css` | Con `html.hero-ready` y ≥1024 px, el capítulo 02 sube con `margin-top: -38vh` sobre el hero cerrado. Medido: `#form-and-space` entra a 633/433/233/33 px con scroll 600/800/1000/1200 | Sin margen negativo |
| Hilo del horizonte (F1.1, versión simple) | `HorizonThread.tsx` | Línea champagne fija que espera al pie y sube con el borde del próximo capítulo; se desvanece al acoplarse. Sin trabajo en reposo | Oculto <1024 px y con reduced-motion |
| HUD de timecode (F1.4) | `SceneHUD.tsx` | Vertical al borde derecho (≥1280 px): `NN / 07 · CAPÍTULO` con ScrambleText + `HH:MM:SS:FF` de un metraje ficticio de 4 min | Oculto |
| Letterbox (F1.3) | `Letterbox.tsx` + `data-scene` (escenario del cap. 03, cierre) | Dos barras de 4,5 vh con `scaleY`; el foco de teclado visible las abre | Oculto |
| Voces tipográficas (F2.2) | `TextReveals.tsx` | `carve` (letras 3D, títulos 04 y 06), `focus` (palabras desde blur, leads), `lines`/`chars` previas | Texto estático |
| Dolly del hero (F2.4) | `HeroGL.ts` | Empuje de cámara por scroll 0,09 → 0,19 | Foto del DOM |
| Lente AETHER (F0.1, alcance reducido) | `src/gl/lens/LensStage.ts`, `Lens.tsx`, `data-lens` | Un único contexto WebGL fijo; plano por `<img data-lens>` con rect vivo y scissor al marco; arco + división cromática por velocidad de Lenis, ondulación líquida al pasar el puntero. El `<img>` pasa a `opacity:0`; pérdida de contexto restaura el DOM. Solo en las 10 fotos del Filmstrip (sin skew CSS mientras la Lente está activa) | Sin Lente <1024 px, sin puntero fino, reduced-motion o sin WebGL |
| Microinteracciones (F5.4, parcial) | `globals.css` | Foco que se dibuja, subrayado `u-link` que entra/sale, zoom lento en enlaces con foto | `prefers-reduced-motion` / `hover: hover` |

NO implementado todavía (siguen en el plan): migración de HeroGL/LightGL al gestor de contextos (F0.2), Lente en materiales/capítulo 02 (requiere resolver `clip-path` animado), preloader con mosaico y Flip (F2.1), agua viva (F2.3), escena del día con pin y color por hora (F3), cap. 02/03/05/06 rediseñados (F4), formulario por pasos, footer con reflejo, cursor nuevo, sprite de sonido (F5), AVIF/2× y video (F6). Lighthouse y dispositivos físicos: NOT_RUN.

### Incremento 9 · segunda tanda (verificado: tsc, eslint, 127 Vitest, 31 E2E con axe; capturas 1440×900)

| Pieza | Archivo | Técnica | Reduced-motion / compact / sin JS |
|---|---|---|---|
| Color de la hora (F3.2) | `ArtOfLight.tsx` | `--hour-accent` animado con GSAP según el estudio y solo con el capítulo en pantalla; lo usan hilo y punto del cursor. Texto de lectura no cambia | Cambio instantáneo |
| Agua viva (F2.3) | `HeroGL.ts` | Solo tercio inferior del cuadro y píxeles azul-verdosos; desplazamiento ≤0,16 % y brillo que sigue al puntero. La losa no se deforma | Foto del DOM |
| Preloader con "mazo" (F2.1, versión reducida) | `Preloader.tsx` | 4 miniaturas (7–23 KB) caen sobre la línea de la losa y salen con blur al abrir. Sin Flip: la ranura del hero ya continúa desde la línea | Sin preloader <1024 px / reduced |
| Plano sobre obsidiana + giro de cámara (F4.4 parcial) | `ResidencePlan.tsx`, `ExploreAether.*` | Sin tarjeta beige; muros marfil, zonas translúcidas, marcadores champagne. La lámina gira `rotateX 52°→0` al entrar (match-cut desde la aérea) | Plano plano estático |
| Lupa de materiales (F4.3 parcial) | `CraftedDetails.tsx` | Lente de 160 px a 2,2× sobre cada macro, recortada por su marco; solo puntero fino | Sin lupa; el visor Flip sigue |
| Zoom-through living→cocina (F4.2) | `BeyondWalls.tsx` | La foto del living entra ×1,9 por el vano y la cocina asienta desde ×1,45 (cocina→suite conserva montante; suite, listones) | Sin pin / carrusel |
| Spotlight de cuerpos (F4.1 parcial) | `FormSpace.tsx` | Hover en cada ficha oscurece los otros dos cuerpos de la elevación | Solo puntero fino |
| Formulario por pasos (F5.1) | `ViewingForm.tsx/.css` | 3 pasos (Tú / La visita / Detalles), validación por paso, foco al primer campo, barra de progreso, resumen de errores, Atrás/Continuar; la animación de paso solo tras interactuar (evita overflow). Sin JS: los 3 pasos visibles. Éxito: cue `lights` | `animation: none` |
| Footer con reflejo (F5.2) | `SiteFooter.tsx` | Reflejo invertido con máscara y filtro SVG `feTurbulence`/`feDisplacementMap`; la turbulencia deriva solo con el footer visible y la velocidad de scroll agranda las ondas | Reflejo estático (el filtro no se anima) |
| Cursor (F5.3, parcial) | `Cursor.*` | Estado "presionado", punto con `--hour-accent`, ease `aether-snap`. Etiquetas View/Drag/Swipe ya existían | Cursor nativo |
| Sonido de interfaz (F5.5) | `production/aether/audio/make-ui-sprite.sh`, `src/lib/sound.ts` | Sprite sintetizado con FFmpeg (24 KB webm / 30 KB mp3, 5 cues: tick, select, whoosh, swell, lights). Cargado solo al activar Sound; no-op con reduced-motion | Apagado por defecto |
| AVIF (F6.1) | `scripts/make-avif.py`, `ResponsivePicture.tsx`, `assets.ts` | 49 WebP → AVIF (5,4 MB → 3,0 MB, −44 %), `<source type="image/avif">` antes del WebP | Fallback WebP/JPEG |

E2E: el test del formulario ahora recorre los 3 pasos. Hallazgo: el primer run falló por carga (12 workers + navegador + build al mismo tiempo, teardown >30 s); solo, los mismos tests tardan 6 s, y la suite completa pasa en 44–54 s.

**No hecho (decisión explícita):**
- ~~F3.1~~ **hecho en la tercera tanda** (ver abajo).
- **F0.2 presupuesto de contextos WebGL:** hoy son hero + luz + Lente (≤3 vivos); no se implementó el gestor que libera contextos.
- **F4.4 zoom del `viewBox` al elegir zona y Flip de la foto:** descartado; los marcadores HTML se desalinearían y los E2E clican marcadores.
- **F4.1 despiece en profundidad, F4.3 Embla en móvil para materiales, Lente en materiales/cap. 02, éxito del formulario con la casa "encendiendo luces", rendición 2×, secuencia de video (F6.2: bloqueada a que apruebes generar video).** Lighthouse y dispositivos físicos: NOT_RUN.

### Incremento 9 · tercera tanda · escena del día fijada (F3.1)

- **Panel rediseñado:** el selector de 4 estudios pasó de una lista vertical a una fila bajo la foto (miniatura 60 px + nombre/hora); la columna derecha queda con título, lectura, arco solar y "Play the day". Todo cabe en una pantalla a 1440×900 (verificado en captura, incluida la barra de cine inferior).
- **Pin + scroll:** `ArtOfLight.tsx` fija el escenario (`+=320%`, desktop con motion) y reparte el día en cuatro tramos: golden → blue → night → morning (un día completo que termina en el alba; el estado inicial sigue siendo golden, así que entrar al capítulo no cambia nada). El scroll solo decide cuál estudio es el actual; el cambio sigue siendo el barrido real entre estudios (nunca interpolado).
- **Controles y scroll en sincronía:** elegir un estudio a mano (clic, teclado, arrastre del sol, swipe, "Play the day") hace `scrollToY` al centro de su tramo; mientras ese desplazamiento ocurre (1,7 s) se ignora la actualización por scroll (`driving`). El pin lleva `data-scene` (barras de cine) y una pista "Scroll: the day moves with you".
- **Compact/reduced/sin JS:** sin pin; el selector va bajo la foto en 2 o 4 columnas como antes.
- **Verificado:** tsc, eslint, 32 E2E (nuevo: la rueda cambia a Blue hour; elegir Night mueve el scroll) y captura; lectura manual: 1100 px → Blue hour, 2300 px → Morning, sin errores de consola. Night por scroll y la secuencia completa con fotogramas intermedios: NOT_RUN.

### Incidente · rectángulos negros en Firefox (verificado por el usuario)

- **Síntoma:** en Firefox (real GPU, 2048×818 @125 %), tras el destello del hero y en el cambio de hora del capítulo 04, parte del canvas WebGL quedaba negra (franja derecha/inferior; foto achicada arriba a la izquierda). En Chrome, con el mismo tamaño y escala, no ocurría; en Chromium headless (SwiftShader) tampoco se pudo reproducir.
- **Descartado:** tamaño del buffer (medido: buffer = caja × DPR en el equipo del usuario), DPR 1/1,25/2, resize tras cargar.
- **Medidas:** `smoothstep` con bordes invertidos reescritos (`1.0 - smoothstep(lo, hi, x)`), canvas `alpha: true` (lo no pintado deja ver el `<img>`), autocomprobación de las 4 esquinas en `HeroGL` (`coverageOk`), buffer sincronizado con `ResizeObserver` y DPR, y **Firefox sin efectos WebGL** (`glAllowed` en `src/gl/common.ts`; `?gl=force` los reactiva; `?nogl=hero,light,lens|all` apaga efectos sueltos para diagnosticar).
- **Resultado:** el usuario confirmó que en Firefox ya no aparece el negro. La causa raíz exacta dentro de Firefox no se aisló (no hay Firefox en el entorno de pruebas): pendiente reproducir con `?gl=force` si se quiere recuperar los efectos allí.
