# salac.es — notas para agentes

Web divulgativa de la Sociedad Aragonesa de Laboratorio Clínico. Astro 7, estática, Cloudflare Pages.
Todo el código, los nombres y los textos están en español.

## Decisiones (comité de expertos, 2026-12-05)

- **Audiencia principal: ciudadanía** (divulgación). Socios y profesionales: secundaria pero a un clic (La Sociedad, Actualidad).
- **Contenido sanitario**: cada ficha exige `revision.autor`, `revision.fecha` y `revision.fuentes` (Zod en `src/content.config.ts`). Nunca interpretar resultados individuales; mantener el `AvisoSanitario`.
- **Sin cookies ni terceros**: fuentes vía @fontsource (nada de Google Fonts CDN), imágenes locales, sin embeds. Así no hace falta banner de cookies. La CSP de `public/_headers` es estricta (`script-src 'self'`); por eso `vite.build.assetsInlineLimit: 0`.
- **Guardia de lanzamiento** (`scripts/provisionales.mjs`): con `PUBLIC_LANZADO=true` el build falla si hay `placeholder: true`, imágenes en `src/assets/placeholders/` o `PENDIENTE` en `src/data/`. No relajarla.
- **Imágenes de Unsplash**: solo objetos o ambientes, sin caras identificables (credibilidad ante profesionales y derecho de imagen).
- **Editor de contenidos**: por decidir; la estructura admite Pages CMS o Decap más adelante.

## Diseño

- Concepto: el **código de colores de los tapones** de los tubos de extracción. Los colores `--tapon-*` solo se usan como relleno o marca, nunca como color de texto (contraste).
- La gradilla de la portada sigue el orden de extracción CLSI GP41: citrato → suero → heparina → EDTA → fluoruro. No reordenar.
- Tipografía: Atkinson Hyperlegible Next (texto) + Young Serif (titulares).
- Numeración visible (1, 2, 3) solo en secuencias reales (fases, pasos, orden de extracción).

## Comandos

`npm run dev` · `npm test` · `npm run test:e2e` · `npm run build` · `npm run check:placeholders`
Capturas de revisión: `node scripts/capturas.mjs <carpeta> / /ruta/` (con `astro preview` en marcha).
