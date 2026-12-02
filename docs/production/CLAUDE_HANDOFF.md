# AETHER · Handoff para Claude Code

**AETHER — Beyond Living.** Vesper Lake Residence es una propiedad ficticia sobre un lago patagónico imaginario. Una losa de caliza, el vidrio y el borde de piscina hacen visible la continuidad entre la casa y la costa. El paquete cubre los siete capítulos con 16 imágenes de campaña aprobadas, planta, elevación, cinco miniaturas, cuatro estados de luz y un animatic editorial. La forma, escala y orientación de referencia se documentan en la [biblia arquitectónica](ARCHITECTURE_BIBLE.md).

## Punto de partida

1. Leé la [dirección artística](ART_DIRECTION.md) y el [storyboard](STORYBOARD.md). Usá el [manifiesto JSON](ASSET_MANIFEST.json) como fuente de rutas, variantes, dimensiones, alt en español, fallback y estado.
2. Revisá la [hoja de contacto](proofs/contact-sheet.jpg), el [moodboard](proofs/moodboard.jpg) y las [pruebas de recorte](proofs/viewport-proof.jpg).
3. Serví `public/assets/aether/` como `/assets/aether/`. Los PNG en `production/aether/originals/` se reservan para producción y exportaciones futuras. Para generar derivados, consultá los comandos al final.
4. Usá archivos `FINAL`. G01 es la previsualización de 48 px y su uso es opcional, con reemplazo en cuanto cargue H01. M03-D queda en archivo de producción. Los clips V01–V05 usan sus sustitutos estáticos indicados en el manifiesto.

## Orden de integración

| Capítulo | Recurso | Aplicación |
|---|---|---|
| 01 · The Arrival | H01 desktop, H02 móvil, P01 poster | Cargá una única rama responsive de inmediato. Fijá el tamaño del contenedor. Usá `picture` con fuentes móviles WebP y JPEG y, después, fuentes desktop WebP con el JPEG de H01 como respaldo. |
| 02 · The Architecture | A01, A02, A03, D02 | Empezá por la elevación completa. Cortá siguiendo el alero hacia la terraza. A03 aporta ubicación y escala visual. |
| 03 · Inside Aether | I01, I02, I03, A02 | Abrí con I01 y continuá con cocina y suite. Cada imagen conserva su proporción. La terraza sirve de plano puente. |
| 04 · Light & Time | L01–L04, S01 | Cuatro estados elegibles. Dorado por defecto. Fondo estable mientras aparece un estado. Mirá los metadatos del selector y la prueba de registro. |
| 05 · The Details | M01–M03 | Acercamientos cuadrados. Piedra y metal, nogal y lámina de agua. Captions fuera del cuadro. |
| 06 · Explore the Residence | D01, D02, D03, T01–T05 | Planta en `contain`. Foto ampliada a demanda desde su ID en D03. Elevación como complemento de lectura. |
| 07 · Your Private Viewing | C01 desktop, C02 móvil | Franja desktop en 3:1. Alineá titular, texto y botón fuera del edificio. C02 tiene zona de texto en el cielo alto. |

## Apertura, cierre y legibilidad

- En escritorio, H01 mide 1672 × 941 px. Probá el recorte a 1440 × 900 con `object-position: 57% 50%`. En el rectángulo de texto del manifiesto, la imagen sola presenta luminancias mixtas. Si elegís tipografía marfil, un scrim localizado de obsidiana con 63 % de opacidad en todo el rectángulo dio 4,57:1 en el peor píxel de la prueba. Suavizá el borde exterior del scrim o sacá el texto a un panel si el bloque crece.
- H02 y C02 son composiciones específicas a 941 × 1672 px. Usá `object-position: 54% 50%` como punto inicial en 390 × 844. Obsidiana sobre el cielo alto de H02 y marfil sobre el de C02 dieron mínimos de 5,32:1 y 9,09:1 en los rectángulos de referencia. Para CTA, fondo sólido con foco visible.
- C01 es 2172 × 724 px y funciona en franja 3:1. El marfil necesita scrim localizado de obsidiana sobre la reserva izquierda. El 30 % de opacidad dio 4,72:1 en la prueba a 1440 × 480. Si en tablet usás otro recorte, pasá texto y CTA al panel adyacente.
- Los rectángulos del manifiesto se expresan como fracciones `[x, y, ancho, alto]`. Aplicá los controles sobre el recorte resultante y verificá contraste, foco y alturas reales en integración.
- Titular de marca propuesto: **AETHER. Beyond Living.** Para explorar, **Explore the residence**. Para el cierre, **Request a private viewing** si existe un destino real confirmado. Mantené visible la indicación de propiedad ficticia y usá un enlace funcional. La identidad visual se apoya en Instrument Serif e Instrument Sans. [Instrument Serif](https://github.com/Instrument/instrument-serif) · [Instrument Sans](https://github.com/Instrument/instrument-sans)

## Selector de luz y plano

S01 define `manual-cut`, el estado inicial y dos tamaños por instante. Las variantes se generaron como ediciones de luz del mismo encuadre y conservan la identidad de la escena. Hay diferencias pequeñas en el registro de los bordes y en detalles de rocas, vidrios y reflejos. Mantené la misma caja de imagen y el mismo ratio en los cuatro botones. Aplicá un corte al terminar la carga y conservá la toma anterior si el archivo falla. Mostrá botones por nombre con estado seleccionado y foco distinguible. Con teclado y movimiento reducido, la selección usa la misma actualización inmediata. En ausencia de interacción, presentá L02, que reutiliza H01. [Datos de Light & Time](../../public/assets/aether/sequences/light-study.json) · [Prueba comparativa](proofs/light-study.jpg)

D01 usa `viewBox="0 0 900 640"`. D03 ubica cinco puntos en coordenadas intrínsecas. Calculá cada posición sobre el rectángulo **dibujado** del SVG usando `x / 900` e `y / 640`. Si el contenedor añade espacio al ajustar la imagen, excluí esos márgenes de la zona de anclaje. Colocá botones HTML encima y conservá una lista equivalente de habitaciones y medidas ficticias para móvil, teclado y lector de pantalla. Al fallar el SVG, usá D01 WebP o la lista de zonas. Evitá hacer depender los nombres o detalles del tamaño de la leyenda incrustada. [Datos de hotspots](../../public/assets/aether/diagrams/hotspots.json) · [Prueba de planta y miniaturas](proofs/hotspots-proof.jpg)

## Carga, movimiento y producción adicional

- H01 pesa 227,0 KiB a tamaño nativo o 143,7 KiB a 1280 px. H02 pesa 159,6 KiB a 780 px. Reservá prioridad alta para el hero visible. Usá `sizes` coherente con su tamaño real y evitá pedir ambas ramas. P01 es el mismo encuadre en 960 px y 84,3 KiB.
- Cargá fachada, interiores y macros al acercarse su capítulo. S01 puede diferir sus estados alternativos hasta la entrada al capítulo o la primera intención. Medí LCP, CLS, transferencia y memoria en los dispositivos de destino.
- Usá scroll nativo y cortes por borde de losa, montante y rebose. En movimiento reducido, mantené imágenes estáticas, CTA visible y cambios de selección inmediatos. Guardá el animatic para revisión y mantené la apertura y el cierre con las fotos para web.
- Q01 es un **animatic editorial de 25 segundos**, H.264 a 1280 × 720 y 25 fps, sin audio. Muestra 13 planos fijos cortados en montaje. Los clips V01–V05 requieren una escena reconstruida con cámara y geometría controladas. Validá primero V01 y el registro temporal V04 con las cámaras y la planta de la biblia. Aplicá luego el mismo modelo a travelling, umbral y cierre. [Animatic](proofs/editorial-animatic.mp4) · [Ficha de montaje](proofs/editorial-animatic.json)

## Reproducción y alcance

- `python production/aether/prepare.py` comprueba y exporta WebP/JPEG a partir de las fuentes con Pillow. Escribe los manifiestos desde `asset-spec.json`. `python production/aether/review.py` vuelve a generar las hojas y recortes. `python production/aether/animatic.py` vuelve a montar Q01 con FFmpeg y lo comprueba con FFprobe.
- Los dos fallbacks WebP de diagramas se rasterizaron con Sharp usando densidad 96, ancho final 900 y calidad WebP 90. El SVG es la fuente editable.
- El paquete es una producción local de medios, sin instalación, despliegue ni compra. ImageGen integrado sirvió de generador. Python/Pillow y Sharp optimizaron los derivados, y FFmpeg/FFprobe montaron y verificaron el animatic. La [revisión visual](VISUAL_QA.md) registra capacidades, límites y trabajo pendiente de integración.

