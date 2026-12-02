# AETHER · Informe de rendimiento

**Alcance:** mediciones de laboratorio en esta máquina (Windows 11, Google Chrome instalado), contra el export estático servido en `localhost`. **No son datos de campo ni de dispositivos físicos.** Rendimiento en móviles reales: NOT_RUN.

## Herramientas

- `scripts/measure.mjs`: Playwright + Chrome + `PerformanceObserver` (LCP, CLS, long tasks/TBT), CDP para caché deshabilitada y throttling. 3 corridas por perfil, mediana. Datos crudos: [perf/web-vitals-local.json](perf/web-vitals-local.json).
- Lighthouse: **BLOCKED** — la ejecución vía `npx lighthouse` (descarga de paquete) fue denegada por la política de permisos de la sesión. Puede correrse manualmente (ver al final).

## Resultados (mediana de 3)

| Perfil | FCP | LCP | CLS (carga + recorrido completo) | TBT carga | TBT durante scroll | Transferencia (sin caché) | Heap JS |
|---|---:|---:|---:|---:|---:|---:|---:|
| Desktop 1440×900, sin throttling | 140 ms | 140 ms* | 0,010 | 70 ms | 22 ms | 4,4 MB** | 16 MB |
| Móvil simulado (Pixel 7, CPU ×4, 1,6 Mbps, 150 ms RTT) | 1 332 ms | 1 332 ms | 0,018 | 482 ms | 0 ms | 2,3 MB** | 8 MB |

Incremento 3 (maqueta 3D, Embla, Howler, más plugins GSAP). Antes: desktop TBT 16 ms / CLS 0,089; móvil TBT 318 ms. El TBT móvil subió por el JS inicial adicional; el desktop incluye la maqueta 3D cargada al recorrer la página.

\* En desktop el elemento LCP es la tarjeta del preloader; la foto del hero se vuelve visible ≈2,4 s después de cargar (decisión de dirección: apertura cinematográfica). En móvil no hay preloader ni texto oculto: el hero es visible desde el HTML.
\** Incluye el recorrido completo de la página (las imágenes diferidas de todos los capítulos). La carga inicial es mucho menor.

## Correcciones guiadas por la medición

| Problema medido | Causa | Corrección | Antes → después |
|---|---|---|---|
| CLS 2,06 al recorrer la página (desktop) | Pin horizontal del cap. 05 alternando `position: fixed` | `pinType: 'transform'` en ese pin | 2,06 → 0,089 |
| LCP 4,7 s desktop | Preloader de 3 s + foto oculta en la ranura | Preloader más corto (mín. 0,6 s), solo desktop | 4,7 s → tarjeta a 0,13 s; foto ≈2,4 s |
| LCP 6,9 s móvil simulado | Texto y foto del hero ocultos hasta hidratar | Sin coreografía de entrada en compact; hero visible desde el HTML | 6,9 s → 1,28 s |
| Canvas WebGL negro | Textura dimensionada con el tamaño de layout | `CanvasTexture` a tamaño natural | defecto eliminado |
| CLS 0,1005 tras sumar el carrusel | Montante animado con `left` | Animación con `transform: x` | 0,1005 → 0,010 |
| H01 descargado al inicio en móvil | Capa dorada del cap. 04 con `loading="eager"` | Carga perezosa hasta acercarse al capítulo | una sola rama de hero al cargar (test E2E) |

## Presupuesto y estrategia

- **Incremento 5:** se retiraron R3F, Drei y postprocessing (y el chunk diferido de 221 KB gzip de la maqueta). Sin medición nueva de Web Vitals en este incremento (NOT_RUN).
- **JS inicial:** ≈355 KB gzip tras el incremento 3 (antes ≈317 KB) (Next/React ≈ 1/3, GSAP + plugins + Lenis + Motion, código propio). **Three.js, R3F, Drei y postprocessing fuera de la carga inicial** (chunks diferidos de 185 KB y 221 KB gzip). Howler (10 KB) y el audio (235 KB) solo cargan al activar el sonido. CSS: ≈11 KB gzip.
- **Imágenes:** `<picture>` con una sola rama según orientación (H01/H02, C01/C02), `srcset` + `sizes`, `fetchpriority="high"` solo en el hero, `loading="lazy"` en el resto, estados de luz alternativos diferidos hasta 900 px antes del capítulo, dimensiones intrínsecas para evitar CLS.
- **Trabajo en reposo:** un único RAF (ticker de GSAP alimenta Lenis); el hero WebGL renderiza solo mientras está en pantalla; LightGL solo durante transiciones; marquee pausado fuera de pantalla; indicador de scroll con 3 ciclos.
- **Memoria/limpieza:** `useGSAP`/`gsap.matchMedia` revierten tweens, ScrollTriggers y SplitText; recursos WebGL con `dispose()` y manejo de contexto perdido.
- **Fuentes:** autohospedadas, `font-display: swap`, `ScrollTrigger.refresh()` tras `document.fonts.ready`.

## Pendiente

- Lighthouse completo: `npx lighthouse http://localhost:4173 --preset=desktop` (requiere aprobar la descarga del paquete).
- Pruebas en dispositivos físicos (gama media Android, iPhone, Safari) y Web Vitals de campo tras desplegar.
- AVIF y una rendición 2× para pantallas de alta densidad dependerían de reexportar desde los PNG originales.
