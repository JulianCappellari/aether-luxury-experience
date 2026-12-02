# AETHER · Storyboard de implementación y plan de motion

Contrato de partida: [storyboard de Codex](production/STORYBOARD.md). Aquí se fija la versión web: escenas, cámara, disparadores, reduced-motion y fallback. Todos los tramos de scroll son nativos.

## Escenas

| # | Objetivo narrativo | Cámara / encuadre | Coreografía | Disparador / tramo | Transición de salida | Reduced-motion / sin JS |
|---|---|---|---|---|---|---|
| 01 Arrival | Reconocer la casa como una línea sobre el lago | H01 a sangre, `object-position 57% 50%`; H02 en móvil | Ranura en la losa (clip `inset(40% 0 58% 0)` → 0) + escala 1.12→1 (cámara que se asienta), línea champagne que se dibuja, letras AETHER suben desde máscara, CTA | Carga (≈2.6 s; texto legible a 1.4 s) | Scrub 0→70 % del viewport: la imagen se cierra hacia la franja de la losa y el título sube | Estático, todo visible; sin JS: HTML completo |
| 02 Form & Space | Entender suite / pabellón / muro | A01 frontal, luego A03 elevada | A01 se abre desde la franja; elevación SVG se dibuja (stroke) y resalta oeste→centro→este en sincronía con tres datos | Scrub ligado al paso de la lámina (sin pin) | Parallax por capas A03 / ficha técnica | Elevación completa, sin resaltes secuenciales |
| 03 Beyond the Walls | Seguir el piso del salón al lago | Escenario fijo 3:2, empuje lento 1→1.06 por escena | Barrido de montante (clip desde la derecha + línea de bronce en el borde) I01→I02→I03 | Pin desktop ≥ 1024 px, 300 % de alto; botones de escena saltan al tramo | Puente A02 a sangre con cita | Móvil/reduced: escenas apiladas con proporción propia |
| 04 The Art of Light | Comparar la luz en un encuadre fijo | H01 como cámara maestra | Barrido en la dirección de la luz (este = derecha) tras la carga; arco solar desplaza el sol | Selección (clic/teclado), «Play the day» opcional con pausa | Corte a papel | Corte inmediato; sin JS: estado dorado + lista de estados |
| 05 Crafted Details | Leer materia a distancia de mano | M01–M03 cuadrados | Revelado por línea motivada (horizontal piedra, vertical listón, diagonal rebose) + parallax interno ±6 % | Scrub por cuadro | — | Estático |
| 06 Explore Aether | Ubicar lo visto y volver | Planta cenital (900×640) | Zona resaltada, panel con foto, clip-reveal de la foto | Selección por hotspot, lista o teclado | — | Cambio inmediato; sin JS: lista con todas las zonas |
| 07 Private Viewing | Cerrar con la casa habitada | C01 franja 3:1 / C02 retrato | Se abre desde la franja de losa (eco del hero) | Entrada en viewport | — | Estático |

## Plan de motion

| Elemento | Propiedad | Disparador | Duración / easing | Herramienta | Tipo | Propósito |
|---|---|---|---|---|---|---|
| Hero imagen | clip-path, scale | carga | 1.6 s `expo.inOut` / 2.6 s `power3.out` | GSAP | Cinematográfico | Abrir la casa desde su línea |
| Hero título | yPercent por letra | carga | 1.1 s `expo.out`, stagger 0.06 | GSAP | Narrativo | Marca anclada a la losa |
| Hero salida | clip-path, y, opacity | scroll scrub | ligado al scroll | ScrollTrigger | Cinematográfico | Corte desde el canto de losa |
| Elevación | stroke-dashoffset, fill opacity | scroll scrub | ligado | ScrollTrigger | Narrativo | Construir la volumetría |
| Interiores | clip-path, scale | pin + scrub | ligado | ScrollTrigger | Cinematográfico | Cruzar montantes |
| Selector de luz | clip-path | clic/teclado tras `decode()` | 0.9 s `power2.inOut` | GSAP | Funcional | Cambiar estado con orientación |
| Arco solar | cx/cy por path | selección | 0.9 s | GSAP | Funcional | Leer la dirección del sol |
| Macros | clip-path, yPercent interno | scrub | ligado | ScrollTrigger | Narrativo | Acercar materia |
| Planta | fill, opacity, clip | selección | 0.5 s CSS | CSS | Funcional | Feedback de zona |
| Header progreso | scaleX | scroll | ligado | ScrollTrigger | Funcional | Orientación |
| Indicador de scroll | translateY | carga | 3 ciclos y se detiene | CSS | Funcional | Invitar sin bucle infinito |

GSAP: sólo núcleo + ScrollTrigger (sin SplitText: las letras se dividen en JSX con texto accesible único). Limpieza con `useGSAP` (contexto revertido al desmontar). `ScrollTrigger.refresh()` tras `document.fonts.ready`. `gsap.matchMedia()` separa desktop / móvil / reduced-motion.

## Incremento 2 — capa cinematográfica (librerías de la guía)

| Elemento | Propiedad | Disparador | Herramienta | Tipo | Reduced-motion / fallback |
|---|---|---|---|---|---|
| Preloader (desktop) | drawSVG, morphSVG, yPercent de dos mitades | carga real (fuentes + foto del hero) | GSAP DrawSVG/MorphSVG | Cinematográfico | No se muestra; sin JS oculto; failsafe CSS 7 s |
| Hero vivo | uniforms (parallax por profundidad aprox., dolly, grano) | puntero + scroll | Three.js (lazy) | Cinematográfico | Foto del DOM |
| Salida del hero | xPercent de letras, opacidad del bloque, clip a la banda | scroll (pin) | ScrollTrigger | Narrativo | Sin pin |
| Títulos y leads | yPercent por línea enmascarada | entrada en viewport (una vez) | SplitText | Narrativo | Texto estático |
| Scroll | suavizado de rueda + velocidad | rueda | Lenis + ticker GSAP | Funcional | Scroll nativo |
| Interludios | xPercent continuo, timeScale y skew por velocidad | en pantalla + scroll | GSAP + Lenis | Decorativo | Estático |
| Elevación / planta | drawSVG | scrub | DrawSVG | Narrativo | Dibujo completo |
| Frente de luz | uniform progress (frente con ruido + refracción) | selección tras `decode()` | Three.js | Funcional/narrativo | Barrido clip-path; con reduced-motion, corte |
| Sol | motionPath sobre el arco | selección | MotionPath | Funcional | Posición inmediata |
| Play/pausa | morphSVG | toggle | MorphSVG | Funcional | Cambio inmediato |
| Detalles | x del track, clip y parallax con `containerAnimation` | scroll (pin horizontal, `pinType: transform`) | ScrollTrigger | Cinematográfico | Pila vertical |
| Visor de materiales | Flip card→detalle→card | clic / Enter / Escape | GSAP Flip + `<dialog>` | Funcional | Apertura inmediata |
| Panel del explorador | presence (y, opacity, clip) | selección | Motion `AnimatePresence` | Funcional | Opacidad |
| Cursor / magnéticos | x/y con quickTo | puntero fino | GSAP | Decorativo | Cursor nativo |
| Progreso del header | scaleX | `animation-timeline: scroll()` | CSS (fallback GSAP) | Funcional | — |
| Navegación entre documentos | `::view-transition` | navegación | View Transitions API | Funcional | Navegación normal |
