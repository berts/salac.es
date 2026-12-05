// Lee el proyecto y aplica detectarProvisionales. Se usa como integración de
// Astro (falla el build en producción) y como CLI (npm run check:placeholders).
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectarProvisionales } from './provisionales.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const IMAGEN = /\.(jpe?g|png|webp|avif|gif)$/i;

async function listar(dir, filtro) {
  try {
    const entradas = await readdir(join(RAIZ, dir), { recursive: true, withFileTypes: true });
    return entradas
      .filter((e) => e.isFile() && filtro.test(e.name))
      .map((e) => relative(RAIZ, join(e.parentPath, e.name)));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function leer(rutas) {
  return Promise.all(rutas.map(async (ruta) => ({ ruta, texto: await readFile(join(RAIZ, ruta), 'utf8') })));
}

export async function revisarProyecto() {
  const [contenidos, imagenesProvisionales, datos] = await Promise.all([
    listar('src/content', /\.mdx?$/).then(leer),
    listar('src/assets/placeholders', IMAGEN),
    Promise.all(
      ['src/data', 'src/pages', 'src/layouts', 'src/components'].map((d) => listar(d, /\.(ts|json|astro)$/)),
    ).then((listas) => leer(listas.flat())),
  ]);
  return detectarProvisionales({ contenidos, imagenesProvisionales, datos });
}

export function informe(hallazgos) {
  return hallazgos.map(({ ruta, motivo }) => `  · ${ruta}: ${motivo}`).join('\n');
}

/** Integración de Astro: con `activa`, aborta el build si queda algo provisional. */
export function guardiaDeLanzamiento({ activa }) {
  return {
    name: 'salac:guardia-lanzamiento',
    hooks: {
      'astro:build:start': async ({ logger }) => {
        const hallazgos = await revisarProyecto();
        if (hallazgos.length === 0) return;
        if (!activa) {
          logger.info(`${hallazgos.length} elementos provisionales (permitido: el sitio no está lanzado).`);
          return;
        }
        throw new Error(
          `No se puede publicar en producción: quedan ${hallazgos.length} elementos provisionales.\n${informe(hallazgos)}`,
        );
      },
    },
  };
}

// Uso directo: node scripts/guardia-lanzamiento.mjs
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const hallazgos = await revisarProyecto();
  if (hallazgos.length === 0) {
    console.log('Sin contenido provisional. Listo para lanzar.');
  } else {
    console.log(`Quedan ${hallazgos.length} elementos provisionales:\n${informe(hallazgos)}`);
    process.exitCode = 1;
  }
}
