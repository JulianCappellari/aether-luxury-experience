# AETHER · Revisión visual y técnica

Paquete Creative Showcase. Revisión de los medios entregados y del storyboard con la rúbrica de AI Engineering Skills v2.3.2. El alcance de la revisión termina en los archivos de producción, los recortes representativos y el animatic.

## Evidencia

| Prueba | Resultado | Evidencia |
|---|---|---|
| Inventario y decodificación | PASS | 51 archivos públicos, 17 PNG de producción. Pillow verificó formatos y decodificó raster. Se validaron dimensiones, ratios, hashes, rutas y dependencias. |
| Origen, geometría y escala | PASS editorial | Planta y elevación comparten los tramos 8/14/8 m. Las áreas de la envolvente suman 300 m². Las cinco coordenadas de D03 coinciden con el viewBox y su escala de 24 unidades por metro. |
| Inspección de imágenes | PASS editorial | 16 tomas aprobadas por función. Se revisaron los originales generados y luego las exportaciones agrupadas. [Hoja de contacto](proofs/contact-sheet.jpg) |
| Cotejo de luz | PASS para corte directo | Los cuatro estados tienen 1672 × 941 px, sujeto y composición comparables. Hay desplazamientos visibles al alternar algunos bordes y detalles. [Estudio de luz](proofs/light-study.jpg) |
| Recortes | PASS de composición | H01 a 1440 × 900, C01 a 1440 × 480 y H02/C02 a 390 × 844. Los cuatro conservan protagonista y reserva para texto. [Prueba de encuadre](proofs/viewport-proof.jpg) |
| Contraste previsto | PASS en combinaciones medidas | Min. 4,57:1 para H01 con scrim 63 % y 4,72:1 para C01 con scrim 30 %. H02 con obsidiana da 5,32:1 y C02 con marfil 9,09:1. Se calculó luminancia relativa por píxel en las reservas del manifiesto, sobre recortes de referencia. El antialiasing y la composición del texto se comprueban en integración. [Medición por rectángulo](proofs/contrast-check.json) |
| SVG y datos estáticos | PASS | Sharp rasterizó ambos SVG. Se inspeccionaron fallbacks y marcadores. El comprobador de fuentes rechaza scripts, `foreignObject`, imágenes incrustadas, handlers y referencias `href`. Los JSON se leen localmente y no incluyen credenciales. [Plano y miniaturas](proofs/hotspots-proof.jpg) |
| Animatic editorial Q01 | PASS | FFmpeg decodificó el archivo completo sin errores. FFprobe reportó un stream H.264, 625 fotogramas, 25 fps, 1280 × 720, 25 s y 2 526 274 bytes. Se extrajeron e inspeccionaron los fotogramas 30, 312 y 600. [Fotogramas](proofs/animatic-frames.jpg) · [Datos del montaje](proofs/editorial-animatic.json) |
| UI, teclado, lector de pantalla, motion y Web Vitals | NOT_RUN | Entrega de medios previa a la construcción del sitio. Las pruebas de recorte son imágenes estáticas, no capturas de una web. |
| Video con cámara continua V01–V05 | BLOCKED | FFmpeg codifica y edita. No se encontró Blender ejecutable ni un generador de video accesible con control de escena. Consultá los fallbacks del manifiesto. |

## Revisión de continuidad

| Tomas | Hallazgo |
|---|---|
| H01, H02 | La suite occidental, su hueco único y la llegada del vidrio bajo una losa continua identifican la misma casa. La interpretación móvil concentra el encuadre en suite y agua. Montantes y vegetación local varían. |
| A01, A03 | Se conservan el orden de cuerpos, la losa continua y el único vaso. A03 modifica la forma pequeña de la roca y no muestra el acceso norte. La planta es la referencia para relaciones y dimensiones ficticias. |
| A02, I01, I02 | Se reconocen pavimento continuo, perfiles de bronce y frente al lago. La esquina con vidrio de I02 y el número de montantes varían con respecto a las otras vistas. Usar planos separados con cortes y evitar empalmes por registro geométrico. |
| I03 | La ventana profunda de una sola pieza y el nogal relacionan el interior con la suite visible desde el exterior. Mobiliario y vista se interpretaron de nuevo desde dentro. |
| L01–L04 | Hay reiluminación con cambios visibles de sombras y de brillo y posición de reflejos. La mañana ilumina la piedra hacia la derecha, la hora azul sustituye luz directa por luz ambiente y de interior, y en noche domina el interior. Estas fotos son un estudio editorial. Los bordes finos no tienen registro de render y no se deben interpolar. |
| M01, M02, M03 | La escala del grano es congruente con cada material. M03-D sugería que el agua tocaba el vidrio en contradicción con la terraza. En la revisión M03 se cambió la cámara hacia la superficie y quedaron agua, rebose y reflejo abstracto. |
| C01, C02 | El reflejo cálido sobre la piscina retoma la apertura. La franja 3:1 y el retrato cercano permiten dos reservas textuales. No apareció texto incrustado en las fotos. |

## Rúbrica estática y dinámica

| Criterio | Resultado |
|---|---|
| S1–S3 · Protagonista, composición, jerarquía | Cumple en los medios. La residencia domina las aperturas y el cierre. El resto de los medios reduce distancia y escala de manera deliberada. La jerarquía del CTA se prueba en el sitio. |
| S4, S11 · Tipografía y tamaño | Cumple en las hojas de producción a tamaño de salida. Tipografía de sitio, etiquetas de SVG en móvil y legibilidad de controles quedan para integración. |
| S5 · Color y contraste | Cumple en las combinaciones de recorte de la tabla. Se documenta el scrim o panel para los rectángulos con cielo y roca mezclados. |
| S6 · Alineación | Cumple en recortes y anclas. La planta mantiene orientación norte y escala declarada. |
| S7–S10 · Calidad, integración, identidad y coherencia | Cumple editorialmente. Se corrigió el detalle de agua y se limitó el uso continuo de vistas con variación geométrica. La casa y su situación explican la dirección visual. |
| S12 · Ritmo | Cumple en storyboard y animatic. Los cortes alternan elevación, plano interior, macro y lectura espacial. |
| D1, D4 · Continuidad y cámara | El animatic verifica el orden de los cortes y los ejes de cámara estáticos. Continuidad con cámara en movimiento, NOT_RUN. |
| D2, D3, D5, D6 · Movimiento, interacción, legibilidad y superposiciones | NOT_RUN en UI. No se evaluó easing ni lectura de texto durante transiciones. La lógica de S01 se limita a cambios de estado con corte. |
| D7–D10 · Layout, responsive, reducción y rendimiento | Geometría responsive verificada en las pruebas de recorte indicadas. Estabilidad del layout, movimiento reducido, FPS y respuesta interactiva, NOT_RUN. |

La autocrítica dio prioridad al protagonista en ambos formatos, al encuadre del texto y a una geometría reconocible. Las pruebas señalan dos límites de continuidad en los estados de luz y la esquina de cocina. Un modelo de escena con materiales y cámaras anclados resolvería los dos y habilitaría video. Para el despliegue inicial, su ausencia se cubre con cortes y fotos.

## Entorno, pipeline y alcance de cada skill

| Skill | Aplicación |
|---|---|
| project-architect | Creative Showcase. Coordinó alcance, dirección, producción, QA y handoff como un único paquete de medios. |
| product-engineering | Priorizó uso profesional y definió criterios de aceptación trazables para identidad, cobertura, integración y datos ficticios. [Alcance del paquete](../PRODUCT.md) |
| premium-ux-ui | Transformó identidad en paleta, tipografía, reservas de texto y reglas de proporción. Se midió el contraste en recortes. |
| creative-motion | Definió cortes por continuidad, estados de luz, alternativa estática y armado del animatic. |
| visual-production | Aplicó el **pipeline A** a narrativa, recursos propios, exportaciones optimizadas y fallbacks. Las etapas de frontend corresponden a Claude Code. |
| quality-security | Inspeccionó pruebas, origen, formatos, vetó el macro conflictivo y verificó que los datos y SVG fueran estáticos. |
| imagegen | Generó la imagen maestra, tomas referenciadas, ediciones de luz y revisión del rebose. [Registro de prompts](IMAGEGEN_LOG.md) |
| project-memory-bridge / smart-context-efficiency | Registraron objetivo, puntos de control y handoff con decisiones verificadas y ubicaciones reproducibles. |

ImageGen integrado produjo los originales. Python 3.12.4 con Pillow 13.0.0 confirmó soporte WebP. Sharp de la distribución de Codex rasterizó los dos diagramas y reemplazó un intento fallido de iniciar Chrome headless dentro del sandbox. FFmpeg 9.0.2 y FFprobe se usaron para el montaje. La búsqueda de herramientas, ejecutables y modelos locales disponibles no identificó generación de video ni una escena 3D editable. No se instalaron herramientas, descargaron archivos de stock ni iniciaron servicios pagos. Los pesos son mediciones de disco, no timings ni transferencia de producción.

