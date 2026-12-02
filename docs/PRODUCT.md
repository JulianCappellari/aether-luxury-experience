# AETHER · Alcance del paquete visual

AETHER — Beyond Living muestra cómo una dirección de producción digital puede comunicar el valor espacial de una residencia de alta gama. Se dirige a desarrolladores inmobiliarios, estudios de arquitectura y equipos de marca. El recorrido futuro lleva al visitante de la imagen de llegada a la exploración y al contacto.

| ID | Criterio de aceptación del paquete |
|---|---|
| PR-01 | Hay medios utilizables para identificar una sola residencia en escritorio y móvil. |
| PR-02 | Cada capítulo tiene un visual final o un fallback editorial con ID y estado trazable. |
| PR-03 | Fotografías, diagramas y datos se entregan con originales, pesos, dimensiones, procedencia y uso. |
| PR-04 | Planta, especificaciones y hotspots comparten una escala ficticia consistente. |
| PR-05 | La ficha de entrega explica qué contrastes y pruebas de interfaz quedan para integración. |
| PR-06 | Las vistas de tiempo se pueden listar por nombre y servir sin movimiento. Cualquier interpolación requiere aprobación geométrica adicional. |

MVP artístico: apertura, identidad, espacios, luz, detalle, planta y cierre con medios estáticos. Producción ampliada: cobertura aérea y video desde una escena reconstruida. El contrato futuro del CTA depende de un canal de contacto confirmado. No se usa información personal, ubicación real, mensajería, backend, stack de aplicación ni servicios pagos externos para producir los archivos.

---

# AETHER · Experiencia web (incremento Claude Code, 2026-12-01)

**Problema.** Los estudios, desarrolladores y marcas inmobiliarias de alta gama necesitan comprobar que un proveedor digital puede convertir arquitectura en una experiencia memorable sin sacrificar rendimiento ni accesibilidad. **Propuesta:** una pieza de portfolio funcional que recorre una residencia ficticia desde la llegada hasta la solicitud de visita. **Actor:** visitante anónimo (prospecto del portfolio). No hay roles, cuentas ni backend.

| ID | Requisito funcional | Criterio de aceptación |
|---|---|---|
| RF-01 | Apertura | Hero a pantalla completa con H01/H02 según viewport (una sola rama `picture`), marca, CTA y scroll cue; contenido visible sin JS y con reduced-motion. |
| RF-02 | Recorrido narrativo | Siete capítulos en orden, navegables por anclas desde un menú accesible; el capítulo actual se indica en el header. |
| RF-03 | Interiores | Tres escenas con controles de escena operables por teclado; versión apilada en móvil y reduced-motion. |
| RF-04 | Luz | Selector con 4 estados reales (L01–L04), estado dorado por defecto, radiogroup con flechas, conserva la toma anterior si la carga falla; reproducción opcional pausable. |
| RF-05 | Explorador | Planta con 5 hotspots (D03) y lista equivalente; la selección muestra foto, superficie ficticia y descripción; operable por mouse, touch y teclado. |
| RF-06 | Visita privada | Formulario con validación en cliente, errores accesibles, éxito explícito «demostración: nada se envía ni se guarda»; enlace a política de privacidad. |

**RNF.** WCAG 2.2 AA como meta; 375–1920 px; sin peticiones a terceros en runtime (fuentes autohospedadas); LCP objetivo < 2,5 s en laboratorio desktop; CLS < 0,1; sin errores de consola; export estático desplegable en cualquier CDN.

**Reglas.** Toda la información de la propiedad se declara ficticia y visible. El formulario no persiste ni transmite datos (no existe canal de contacto confirmado). Los estados de luz no se interpolan. Ningún asset BLOCKED se sustituye silenciosamente.

**Fuera de alcance (MVP):** envío real del formulario, CMS, analítica, i18n, video V01–V05.
