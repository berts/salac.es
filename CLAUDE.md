# salac.es — notas para agentes

Web institucional de la Sociedad Aragonesa de Laboratorio Clínico (SALAC). Astro 7, estática, Cloudflare Pages.

**Fuente de verdad de textos y estructura:** documento «Contenidos propuestos para la web de SALAC» (recibido 2026-12-05).
Lanzamiento mínimo: Inicio · Quiénes somos · Junta Directiva · Actividades · Hazte socio · Contacto · Legal.
No publicar como definitivo nada que la Sociedad no haya aprobado (denominación, Junta, estatutos, historia, socios).
Todo el código, los nombres y los textos están en español.

## Decisiones (comité de expertos, 2026-12-05)

- **Audiencia: profesionales del laboratorio clínico** (cambio tras el documento de contenidos; antes era divulgativa). «Hazte socio» siempre visible en la cabecera.
- **Divulgación** reubicada en Recursos → Pruebas de laboratorio (`/recursos/pruebas-de-laboratorio/`), incluida la gradilla de tubos. **Tono neutro** (decisión 2026-12-05): no usar «pacientes» como etiqueta ni tutear con instrucciones; registro impersonal de información general («lo habitual es…», «prevalecen las indicaciones del centro»), para que no parezca consejo médico.
- **Catálogo de pruebas** (colección `pruebas`, `/recursos/pruebas-de-laboratorio/catalogo/`) con el modelo de Lab Tests Online España (A–Z, buscador, «Aspectos generales», índice de enfermedades). SEMEDLAB ha autorizado reproducir su contenido (2026-12-05): se importa **solo desde la exportación que facilite SEMEDLAB** (`npm run importar:lto`, contrato en `docs/importacion-lto.md`), nunca descargando su web. Las fichas `origen.fuente: salac` y las `origen.adaptada: true` no se sobrescriben. Importadas 334 fichas el 2026-12-05 (descarga facilitada por el usuario). Tras reimportar: `npm run build && npm run check:enlaces`. Texto de atribución en `src/data/atribucion.ts` (PENDIENTE de confirmar por escrito).
- **Fichas simplificadas** (decisión 2026-12-05): las fichas se rehacen como **obra derivada** de LTO, más breves y llanas para público general, contrastadas con fuentes externas citadas. Reglas en `docs/guia-de-fichas.md`; diseño en `docs/superpowers/specs/2026-12-05-fichas-simplificadas-design.md`. **Solo se publican las fichas adaptadas** (`origen.adaptada: true`) o de origen `salac` (`src/lib/publicacion.ts`); las importadas sin adaptar siguen en el repositorio y solo se ven en `npm run dev`. Piloto de 10 fichas (informe en `docs/fichas-piloto-informe.md`); desde el 2026-12-05 el resto se rehace **por tandas con agentes** (un redactor y un verificador independiente por grupo temático; informe de cada tanda en `docs/fichas-tanda-N-informe.md`; guion del flujo en `scripts/fichas/tanda-agentes.js` e informe con `scripts/fichas/informe-tanda.mjs`), sin esperar a la validación del piloto. La validación de SALAC sigue siendo obligatoria ficha a ficha antes del lanzamiento. Toda ficha reescrita nace con `revision.estado: pendiente` (aviso visible y bloqueo en la guardia de lanzamiento); pasa a `revisada` cuando la firma una persona de SALAC. `npm run check:fichas` valida la forma, no la veracidad. Pendiente que la autorización de SEMEDLAB cubra adaptar además de reproducir.
- **Correo de contacto pendiente** (decisión 2026-12-05): `SITIO.email` es `null` hasta que exista el buzón institucional; la web muestra «pendiente de confirmar» (`Correo.astro`) y no enlaza ninguna dirección provisional. Cuando se confirme, contacto y alta de socios vuelven a ir por `mailto:`; el formulario (Pages Function + Turnstile) es fase 2.
- **No crear secciones vacías**: Recursos solo lista lo que existe; Actualidad, grupos de trabajo y área privada son fase 2. Si no hay actividades próximas, portada y Actividades muestran la ficha «No hay actividades programadas» (`SinActividades.astro`). Las actividades con `borrador: true` no se publican (solo se ven en `npm run dev`, marcadas); las dos de ejemplo son borradores inventados.
- **Contenido sanitario**: cada ficha exige `revision.autor`, `revision.fecha` y `revision.fuentes` (Zod en `src/content.config.ts`). Nunca interpretar resultados individuales; mantener el `AvisoSanitario`.
- **Sin cookies ni terceros**: fuentes vía @fontsource (nada de Google Fonts CDN), imágenes locales, sin embeds. Así no hace falta banner de consentimiento; solo un aviso informativo no bloqueante «Esta web no usa cookies» (`AvisoCookies.astro`, se recuerda en localStorage, nunca con cookie). Textos legales (aviso legal, privacidad, cookies, política de calidad) redactados con la estructura de los de SEMEDLAB pero propios de SALAC; pendientes de revisión jurídica y aprobación de la Junta. La CSP de `public/_headers` es estricta (`script-src 'self'`); por eso `vite.build.assetsInlineLimit: 0`.
- **Guardia de lanzamiento** (`scripts/provisionales.mjs`): con `PUBLIC_LANZADO=true` el build falla si hay `placeholder: true`, imágenes en `src/assets/placeholders/` o `PENDIENTE` en `src/data/` o fichas con `revision.estado: pendiente`. No relajarla.
- **Imágenes**: el documento prohíbe fotos genéricas de tubos o microscopios como sustituto de contenido real; priorizar fotos propias de actividades. Unsplash solo como provisional.
- **Editor de contenidos**: por decidir; la estructura admite Pages CMS o Decap más adelante.

## Diseño

- Concepto: el **código de colores de los tapones**. En la parte institucional cada color identifica una **línea de actuación** (`src/data/lineas.ts`: formación, colaboración, calidad, representación) y etiqueta las actividades. Los colores `--tapon-*` nunca se usan como color de texto pequeño (contraste).
- La gradilla de la portada sigue el orden de extracción CLSI GP41: citrato → suero → heparina → EDTA → fluoruro. No reordenar.
- Tipografía: Atkinson Hyperlegible Next (texto) + Young Serif (titulares).
- **Imagen Open Graph**: una por página, generada al compilar (`scripts/og/`, satori + sharp) con el título y la descripción que la página ya declara; queda en `dist/og/<ruta>.png`. No hay lista que mantener ni imagen que elegir por página. Fuentes desde `@fontsource`, nunca de un CDN. En `npm run dev` las imágenes no existen (solo tras `npm run build`).
- Numeración visible (1, 2, 3) solo en secuencias reales (fases, pasos, orden de extracción).

## Comandos

`npm run dev` · `npm test` · `npm run check:fichas` · `npm run check:enlaces` · `npm run importar:lto -- <json> [--seco]` · `npm run test:e2e` · `npm run build` · `npm run check:placeholders`
Capturas de revisión: `node scripts/capturas.mjs <carpeta> / /ruta/` (con `astro preview` en marcha).
Las e2e compilan y sirven la web en el puerto 4322 para no reutilizar un `astro dev` abierto en 4321.
