# AETHER · Brief de dirección artística (experiencia web)

Modo de experiencia: **Creative Showcase** (superficie única de marketing). Base visual: paquete de Codex ([dirección artística](production/ART_DIRECTION.md), [biblia](production/ARCHITECTURE_BIBLE.md)). Este brief traduce esa identidad a interfaz, ritmo y movimiento.

## 1. Concepto derivado del producto

**«La línea habitable».** Vesper Lake Residence es, literalmente, una losa horizontal de 30 m suspendida entre la roca y el lago. La experiencia usa esa línea —canto de losa, labio de piscina, horizonte— como gramática: las imágenes se abren desde una ranura horizontal a la altura de la losa, los capítulos se encadenan por esa misma franja y el índice de progreso es un horizonte que se completa.

**Prueba de pertinencia:** la metáfora no sirve para cualquier inmueble de lujo; sólo funciona porque esta casa es una línea paralela a la orilla y su biblia fija tres horizontales a distinta profundidad. Una torre o una casa de varios niveles la contradiría.

## 2. Protagonista por escena

| Cap. | Protagonista | Recurso |
|---|---|---|
| 01 Arrival | La residencia dorada sobre la costa | H01 (desktop) / H02 (móvil), tipografía AETHER |
| 02 Form & Space | La losa y sus tres cuerpos | A01 + elevación dibujada en SVG (redibujo de D02 con tokens) + A03 |
| 03 Beyond the Walls | El piso que sigue hasta el agua | I01 → I02 → I03, puente A02 |
| 04 The Art of Light | La misma toma bajo cuatro luces | L01–L04 (S01), arco solar SVG |
| 05 Crafted Details | La materia a distancia de la mano | M01–M03 |
| 06 Explore Aether | La planta como mapa navegable | Planta SVG interactiva (geometría de D01/D03) + fotos por zona |
| 07 Private Viewing | La casa habitada al anochecer | C01 / C02 |

## 3. Lenguaje gráfico

Línea fina champagne (1 px) como único ornamento; sin iconos decorativos, sin glow, sin vidrio esmerilado salvo el header compacto. Fotografía siempre a sangre o en marcos con proporción propia; ningún borde redondeado (arquitectura ortogonal; radio 0). Profundidad por capas de parallax suaves, no por sombras. Texturas sólo las de la fotografía.

## 4. Composición y ritmo

Rejilla de 12 columnas con márgenes `clamp(20px, 4vw, 64px)`. Alternancia deliberada de fondo y escala:

`oscuro (01) → papel marfil (02) → nogal oscuro (03) → imagen a sangre (04) → papel marfil (05) → obsidiana (06) → imagen a sangre (07)`

Cada capítulo tiene una composición distinta: apertura panorámica asimétrica, lámina técnica con elevación, escenario fijo con barridos, escenario a sangre con control, retícula escalonada de macros, mapa + panel, franja panorámica + formulario. Se descarta explícitamente «imagen + título + párrafo + tres tarjetas».

## 5. Tipografía

Instrument Serif (display, regular + itálica) e Instrument Sans (variable) autohospedadas vía Fontsource (OFL), sin peticiones a terceros. Escala: wordmark `clamp(4.5rem, 15vw, 13rem)`, títulos de capítulo `clamp(2.75rem, 6.2vw, 6.25rem)`, lead 1.25–1.5 rem, cuerpo 1.0625 rem / 1.6, etiquetas 0.8125 rem en versalitas con tracking 0.16 em y cifras tabulares. Ningún texto de lectura < 14 px.

## 6. Color y contraste

| Token | Valor | Función |
|---|---|---|
| `--obsidian` | `#171A18` | Fondo nocturno, tinta sobre papel |
| `--walnut-night` | `#1C1915` | Fondo cálido del capítulo interior |
| `--ivory` | `#F3EBDF` | Tinta sobre oscuro, papel |
| `--limestone` | `#CEC0AA` | Planos minerales, zonas de planta |
| `--champagne` | `#D0B58A` | Acento, selección, línea firma (sólo sobre oscuro) |
| `--bronze` | `#8C7053` | Decoración y acento sobre papel (no texto pequeño) |
| `--bronze-ink` | `#6E5640` | Etiquetas sobre papel (contraste AA) |
| `--pine` / `--lake` | `#455148` / `#667574` | Profundidad y zonas de agua |

Texto sobre foto sólo dentro de los rectángulos `copySafeRect` del manifiesto con los scrims medidos por Codex (H01 63 %, C01 30 %); obsidiana sobre el cielo de H02, marfil sobre C02. El contraste se verifica en navegador (axe + capturas).

## 7. Texto, imagen, espacio y movimiento

La imagen se lee primero; el titular después; el control al final. El movimiento es **narrativo** cuando revela arquitectura (ranura de losa, barrido de montante, dibujo de la elevación), **funcional** en controles (selector de luz, planta, menú, formulario) y nunca decorativo en bucle. Sin scrolljacking: scroll nativo, pines acotados en desktop, todo desactivado con `prefers-reduced-motion`.

## 8. Diferenciación (3 decisiones)

1. **Ranura de losa** como transición firma: la apertura y el cierre se abren desde la franja de la losa; la salida del hero se cierra sobre ella y la elevación del capítulo 02 nace de esa línea.
2. **Barrido de montante** entre interiores: el corte avanza como un montante de bronce que cruza el encuadre (motivado por el storyboard: «corte por el montante del ventanal»).
3. **Luz honesta**: el selector corta entre cuatro estudios reales y lo declara; el arco solar indica la orientación según la biblia (este a la derecha mirando desde el lago).

## 9. Producción necesaria

Todos los recursos fotográficos existen (16 FINAL). No se generan imágenes nuevas. Se producen en código: redibujo SVG de la elevación y la planta con tokens (misma geometría y escala 24 px/m que D01/D02), arco solar, línea de progreso. V01–V05 (video) siguen BLOCKED: el movimiento de cámara se resuelve con recortes, escala y barridos sobre fotos, sin presentar interpolaciones como video. No se usa WebGL: no existe geometría ni mapa de profundidad; primitivas 3D degradarían la calidad fotográfica (Q6).

## 10. Incremento cinematográfico (2026-12-01)

El usuario pidió llevar la pieza a nivel Apple, Lando Norris o Awwwards usando las librerías de su guía. Cada librería se adoptó solo si refuerza el concepto de la "línea habitable" (detalle en [ENGINEERING.md](ENGINEERING.md)):
- El **preloader** dibuja la línea de la losa, la convierte en la silueta de la casa y se abre por esa misma línea.
- **WebGL** solo da vida y transición a las fotos reales; nunca sustituye la arquitectura por primitivas.
- La **galería horizontal** recorre los materiales "a lo largo de la fachada".
- Los **interludios tipográficos** reaccionan a la velocidad del scroll y marcan los cambios de ritmo.
