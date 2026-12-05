// Integración de Astro: al terminar el build genera la imagen Open Graph de cada página
// en dist/og/, leyendo el título y la descripción del HTML ya compilado. Así no hay lista
// de páginas que mantener: toda página nueva tiene su imagen.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { datosDePagina, etiquetaDe, rutaOg } from '../../src/lib/og.mjs';
import { generarImagenOg } from './generar.mjs';

const SIN_IMAGEN = new Set(['404']);

export function imagenesOg() {
  return {
    name: 'salac:imagenes-og',
    hooks: {
      'astro:build:done': async ({ dir, pages, logger }) => {
        const raiz = fileURLToPath(dir);
        const rutas = pages.map(({ pathname }) => pathname.replace(/^\/+|\/+$/g, '')).filter((ruta) => !SIN_IMAGEN.has(ruta));

        const generadas = await Promise.all(
          rutas.map(async (ruta) => {
            const html = await readFile(join(raiz, ruta, 'index.html'), 'utf8');
            const datos = datosDePagina(html);
            // Una página sin título no puede quedarse apuntando a una imagen que no existe
            if (!datos) throw new Error(`Imagen Open Graph: la página «/${ruta}» no declara og:title`);
            const destino = join(raiz, rutaOg(ruta));
            await mkdir(dirname(destino), { recursive: true });
            await writeFile(destino, await generarImagenOg({ ...datos, etiqueta: etiquetaDe(ruta) }));
            return destino;
          }),
        );
        logger.info(`${generadas.length} imágenes Open Graph generadas`);
      },
    },
  };
}
