# salac.es

Web institucional de la **Sociedad Aragonesa de Laboratorio Clínico (SALAC)**, según el documento «Contenidos propuestos para la web de SALAC».
Sitio 100 % estático hecho con [Astro 7](https://astro.build), alojado en Cloudflare Pages.

## Desarrollo

```bash
npm install
npm run dev          # http://localhost:4321
npm test             # tests unitarios (vitest)
npm run test:e2e     # tests E2E (Playwright; requiere `npx playwright install chromium`)
npm run build        # astro check + build en dist/
npm run check:placeholders   # lista lo que queda provisional
```

## Estructura

| Ruta | Qué contiene |
|------|--------------|
| `src/content/actividades/` | Agenda y archivo de actividades (campos de la «ficha de cada actividad») |
| `src/content/pruebas/` | Catálogo de pruebas de laboratorio (Recursos). La revisión (autor, fecha, fuentes) es obligatoria |
| `src/data/site.ts` | Datos y textos institucionales, navegación y Junta Directiva |
| `src/data/lineas.ts` | Líneas de actuación y su color |
| `src/data/tubos.ts` | Tubos de extracción en orden CLSI (portada y fichas) |
| `src/data/areas.ts` | Áreas del laboratorio |
| `src/data/placeholders.ts` | Manifiesto de imágenes provisionales (Unsplash) |
| `src/components/ui/iconos.ts` | Iconos SVG propios |
| `scripts/` | Guardia de lanzamiento y capturas de revisión |

## Contenido provisional y lanzamiento

Hasta que la Sociedad entregue el contenido definitivo:

- Todas las páginas llevan `noindex` y `robots.txt` bloquea a los buscadores.
- Las imágenes provisionales muestran la etiqueta «Imagen provisional».
- Los contenidos de ejemplo llevan `placeholder: true` y los datos sin confirmar el comentario `PENDIENTE`.

**Para lanzar**, define `PUBLIC_LANZADO=true` en el entorno de *Production* de Cloudflare Pages.
Con esa variable el build **falla** si queda algo provisional (`npm run check:placeholders` muestra qué).

### Sustituir una imagen

1. Copia la imagen definitiva en `src/assets/imagenes/`.
2. Cambia su `import` en `src/data/placeholders.ts`, pon `provisional: false` y actualiza `alt` y `credito`.
3. Borra la imagen antigua de `src/assets/placeholders/`.

## Despliegue en Cloudflare Pages

Conectar el repositorio desde *Workers & Pages → Create → Pages → Connect to Git*:

| Ajuste | Valor |
|--------|-------|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Variable `NODE_VERSION` | `22` |
| Variable `PUBLIC_LANZADO` | solo en Production y solo al lanzar: `true` |

Después, en *Custom domains*, añadir `www.salac.es` (y redirigir `salac.es` → `www`).
Las cabeceras de seguridad (CSP, HSTS…) están en `public/_headers`.

## Catálogo de pruebas (Lab Tests Online España)

Ver [docs/importacion-lto.md](docs/importacion-lto.md): `npm run importar:lto -- exportacion.json --seco` y después sin `--seco`; `npm run build` valida el resultado.
