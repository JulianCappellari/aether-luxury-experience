# AETHER · Revisión visual (rúbrica S1–S12 / D1–D10)

Capturas reales generadas con `scripts/capture.mjs` y `scripts/capture-frames.mjs` (Playwright + Chrome) contra el export estático. Viewports: 1920, 1440, 1024, 768, 390. Se inspeccionaron como imágenes. Estados: cumple / defecto / NOT_RUN.

## Rondas de corrección

| Ronda | Defectos observados (captura) | Corrección |
|---|---|---|
| 1 | Título del hero desplazado a la derecha en retrato (`hero-390`, `hero-768`); header translúcido sobre papel; riel de escenas desalineado y montante fantasma (`ch03-stage-1440`); cap. 04 repetía la composición del hero (S12); etiqueta "Night / Night" | `align-items: stretch`; header 94 %; regla del riel por margen; montante con `set` en el tiempo; cap. 04 como "instrumento" (foto enmarcada + panel); "After dark" |
| 2 (incremento de librerías) | Canvas WebGL negro en el hero y en luz (`motion-hero-exit-mid`, `ch04-state-*`); CLS 2,06 en el pin horizontal; LCP tardío; contraste en estados intermedios; nombres accesibles de marcadores | `CanvasTexture` a tamaño natural; `pinType: 'transform'`; preloader corto y solo desktop; texto sin opacidad parcial; nombre visible + `sr-only` |
| 3 | Tagline y fila meta del hero desaparecían tras el refresh de ScrollTrigger (`motion-hero-intro-t1-mid`) | La salida anima solo contenedores que la intro no toca. Verificado en `motion-hero-intro-t1-end` y `motion-hero-exit-*` |

Bloqueantes abiertos: **0**.

## Estática

| # | Estado | Evidencia y nota |
|---|---|---|
| S1 Protagonista | cumple | `hero-1440`, `hero-390`: la residencia domina; marca en la reserva oscura / cielo |
| S2 Composición | cumple | Composición distinta por capítulo: title card, lámina técnica, escenario fijo, instrumento, recorrido horizontal, mapa + panel, franja |
| S3 Jerarquía | cumple | Una lectura primaria por pantalla; CTA sólido + secundario |
| S4 Tipografía | cumple | Instrument Serif display con itálicas, Sans de lectura, versalitas tabulares |
| S5 Color y contraste | cumple | Axe sin violaciones; scrims medidos |
| S6 Alineación | cumple | Rejilla de 12 columnas; ejes corregidos en la ronda 1 |
| S7 Calidad de recursos | cumple | Fotografías FINAL de Codex; sin primitivas 3D; shaders solo sobre fotos |
| S8 Integración | cumple | Paleta derivada de las fotos; WebGL idéntico a la foto en reposo |
| S9 Identidad | cumple | Motivo de la "línea de losa" en preloader, hero, cap. 02, cap. 07 |
| S10 Coherencia con el producto | cumple | Cada efecto revela arquitectura (elevación, montante, sol, materiales, planta) |
| S11 Legibilidad | cumple | Nada de lectura < 14 px; etiquetas 13 px en versalitas |
| S12 Ritmo | cumple | Alternancia oscuro / papel / imagen y dos interludios tipográficos |

## Dinámica (fotogramas inicio / medio / fin)

| # | Transición | Estado | Fotogramas |
|---|---|---|---|
| D1 Continuidad | Preloader → hero (misma línea de corte); salida del hero → banda → cap. 02 | cumple | `motion-hero-intro-p1…t1-end`, `motion-hero-exit-start/mid/end` |
| D2 Calidad | Eases `expo`/`power` compartidos; ningún lineal salvo scrubs | cumple | idem |
| D3 Interacción | Escenas, luz, planta, visor y formulario controlables | cumple | `ch04-state-*`, `ch06-selected-suite-*`, `motion-flip-open-*`, `ch07-*` |
| D4 Cámara | Push lento en interiores, dolly WebGL en el hero, parallax ≤ 1,5 % | cumple | `motion-interiors-wipe1-*`, `motion-hero-exit-mid` |
| D5 Legibilidad en movimiento | El texto nunca pasa por opacidad parcial estática; títulos por máscara | cumple | `ch02-elevation-*`, `motion-crafted-*` |
| D6 Superposiciones | Sin solapes en los fotogramas revisados | cumple | todos |
| D7 Estabilidad | CLS 0,089 desktop / 0,018 móvil tras recorrer la página | cumple | `docs/perf/web-vitals-local.json` |
| D8 Tamaños | Recomposición real en 390, 768, 1024, 1920 | cumple | `*-390`, `*-768`, `*-1024`, `*-1920` |
| D9 Reduced motion | Versión equivalente estática | cumple | `reduced-*` + E2E |
| D10 Rendimiento en movimiento | 0 ms de TBT durante el scroll (lab) | cumple en lab; dispositivos físicos NOT_RUN | `docs/perf/` |

Frente de luz WebGL, 12 fotogramas cada 150 ms: `frames-light-00…11`. Marquee con velocidad: `frames-marquee-velocity`.

## Autocrítica (Q1–Q10)

1. Sí: la residencia en H01/H02. 2. Composición intencional, distinta por capítulo. 3. No se lee como plantilla: no hay grilla de tarjetas ni estética de kit. 4. Cada recurso muestra la casa o su materia. 5. Nada requiere leyenda, salvo la planta, que tiene escala y norte. 6. WebGL justificado solo sobre fotos (vida y transición), con DOM como fallback. 7. El movimiento es narrativo o funcional; los marquees son interludios decorativos declarados. 8. El acabado corresponde a Creative Showcase. 9. Sin defectos visibles en la última ronda. 10. Responde al pedido de más impacto, cine y microinteracciones, sin sacrificar accesibilidad. El techo es la ausencia de video o 3D real (V01–V05 BLOCKED).

## Ronda 4 — incremento 3 (maqueta 3D, sol arrastrable, carrusel, sonido)

| Defecto (captura) | Corrección |
|---|---|
| Maqueta demasiado cercana, casa recortada (`ch06-model-*` v1) | Cámaras más abiertas (lago, aérea, este) |
| Pabellón opaco beige, terreno de "caja", sombras débiles (v2) | Vidrio oscuro reflectante como en las fotos, montantes visibles, base de exposición con lago encajado, más contraste de sol |
| Etiquetas de hotspots superpuestas (D6) | Solo el activo, hover o foco muestra su nombre |
| Marcador 1 (Suite) ausente | Portal explícito para `<Html>` |
| Swipe en desktop sin efecto | Arrastre nativo de `<img>` desactivado |
| CLS 0,1005 | Montante con `transform` |

Evidencia: `ch06-model-golden/morning/blue/night/noon/aerial/east.png`, `ch03-intro-390.png` (carrusel), `hero-*.png` (control de sonido). Bloqueantes abiertos: 0. Calidad: la maqueta es deliberadamente abstracta; un modelo fotorrealista requeriría Blender/GLB, que no está disponible.
