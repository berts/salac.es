// Núcleo puro de la guardia de lanzamiento: decide qué queda provisional.
// Sin E/S para poder testearlo; la lectura de disco vive en guardia-lanzamiento.mjs.

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const MARCA_PLACEHOLDER = /^placeholder:\s*true\s*$/m;
const MARCA_PENDIENTE = /\bPENDIENTE\b/;
const MARCA_SIN_REVISAR = /^\s+estado:\s*["']?pendiente["']?\s*$/m;

/**
 * @typedef {{ ruta: string, texto: string }} Fichero
 * @typedef {{ ruta: string, motivo: string }} Hallazgo
 * @param {{ contenidos: Fichero[], imagenesProvisionales: string[], datos: Fichero[] }} entrada
 * @returns {Hallazgo[]}
 */
export function detectarProvisionales({ contenidos, imagenesProvisionales, datos }) {
  const deContenido = contenidos
    .filter(({ texto }) => MARCA_PLACEHOLDER.test(texto.match(FRONTMATTER)?.[1] ?? ''))
    .map(({ ruta }) => ({ ruta, motivo: 'contenido marcado como placeholder' }));

  const sinRevisar = contenidos
    .filter(({ texto }) => MARCA_SIN_REVISAR.test(texto.match(FRONTMATTER)?.[1] ?? ''))
    .map(({ ruta }) => ({ ruta, motivo: 'ficha pendiente de revisión por SALAC' }));

  const deImagenes = imagenesProvisionales.map((ruta) => ({
    ruta,
    motivo: 'imagen provisional de Unsplash',
  }));

  const deDatos = datos
    .filter(({ texto }) => MARCA_PENDIENTE.test(texto))
    .map(({ ruta }) => ({ ruta, motivo: 'dato marcado como PENDIENTE' }));

  return [...deContenido, ...sinRevisar, ...deImagenes, ...deDatos];
}
