# AETHER · Informe de accesibilidad

Meta de referencia: WCAG 2.2 AA. Resultado de las comprobaciones ejecutadas en esta sesión; no reemplaza una auditoría con lectores de pantalla reales (NOT_RUN: NVDA, JAWS, VoiceOver).

| Área | Estado | Evidencia |
|---|---|---|
| Axe (wcag2a/aa, 21a/aa, 22aa) | PASS sin violaciones serias/críticas | E2E `axe` en desktop 1440 y Pixel 7, tras recorrer todos los capítulos |
| Teclado | PASS | Skip link; menú `<dialog>` con Escape y retorno de foco; selector de luz como radiogroup (flechas, Home/End); planta y lista con flechas; visor de materiales con Escape y retorno de foco; formulario completo (E2E) |
| Foco visible | PASS (inspección) | Outline 2 px champagne en oscuro / obsidiana en papel; marcadores con anillo propio |
| Semántica | PASS | Un `h1`; `h2` por capítulo con `aria-labelledby`; figuras con `figcaption`; `dl` para datos; botones reales para acciones |
| Texto alternativo | PASS | Alt traducido del manifiesto (test unitario exige alt en todas las fotos; miniaturas decorativas `alt=""`) |
| Contraste | PASS en axe + mediciones de Codex | Texto sobre foto solo en reservas medidas con scrim; los textos animados ya no pasan por opacidad parcial (corregido) |
| Formularios | PASS | Labels, requerido/opcional en texto, `aria-invalid`, `aria-describedby`, resumen de errores enfocable con enlaces, éxito anunciado y enfocado |
| Reduced motion | PASS | Sin Lenis, sin pines, sin preloader, sin cursor; selecciones inmediatas; contenido visible (E2E + capturas `reduced-*`) |
| Sin JavaScript | PASS | Todos los capítulos, imágenes y la lista de zonas se muestran; el envío queda deshabilitado (E2E + capturas `nojs-*`) |
| Táctil | PASS (emulación) | Objetivos ≥ 40–48 px; sin hover obligatorio; scroll táctil nativo |
| Decorativo | PASS | Cursor, marquees, preloader y canvas WebGL con `aria-hidden` |

## Defectos encontrados y corregidos

1. **Contraste en estados intermedios:** los captions de la elevación usaban opacidad 0,28 y las specs del cap. 05 un fundido. Ahora el texto mantiene contraste completo y solo se mueve o se dibuja su regla.
2. **`label-content-name-mismatch`** en los marcadores de la planta: `aria-label` distinto del texto visible. Ahora el nombre es el texto visible más un complemento en `sr-only`.
3. **Marcadores sin nombre** mientras estaban ocultos con `autoAlpha` (visibility). Se anima `opacity`.
4. **`aria-label` prohibido en `<p>`** generado por SplitText. Ahora usa `aria: 'none'` en párrafos y `auto` en títulos.
5. **Foco inicial del visor** perdido por `visibility: hidden` durante la animación. Se anima `opacity` y se enfoca explícitamente tras `showModal()`.

## Riesgos abiertos

- El cursor personalizado oculta el cursor nativo en desktop (salvo en campos de formulario). Es decorativo, pero algunos usuarios prefieren el nativo. No hay un interruptor visible.
- El movimiento automático del marquee no tiene botón de pausa. Es decorativo, está oculto a la tecnología asistiva, solo corre en pantalla y se desactiva con reduced-motion.
- Falta verificar con lectores de pantalla reales la lectura de SplitText y del selector de luz.

## Incremento 3

| Elemento | Accesibilidad |
|---|---|
| Maqueta 3D (retirada en el incremento 5; fila histórica) | Alternativa completa: plano y lista de zonas. El selector Planta/Modelo usa `aria-pressed`. Los hotspots 3D son botones HTML reales. Hay botones de cámara además del arrastre. El slider de hora es un `input range` nativo con `aria-valuetext`, presets y lectura en vivo. Tests E2E del slider y de la selección por zona |
| Sol arrastrable / swipe | Mejoras para puntero y touch; el radiogroup con flechas sigue siendo el camino principal |
| Carrusel Embla | Flechas y puntos como botones con nombre y `aria-current`; contador en vivo; sin autoplay; probado con E2E en móvil |
| Sonido | Apagado por defecto, sin autoplay, nombre accesible con estado, se atenúa al ocultar la pestaña. Solo se verificó el espectrograma; **no se escuchó** |
| ScrambleText | El texto final queda igual al original; durante ≈1 s el contenido de la etiqueta cambia (riesgo menor para lectores de pantalla) |
