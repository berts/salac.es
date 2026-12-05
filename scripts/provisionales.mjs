// Núcleo puro de la guardia de lanzamiento: decide qué queda provisional.
// Sin E/S para poder testearlo; la lectura de disco vive en guardia-lanzamiento.mjs.

import { parse } from 'yaml';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const MARCA_PLACEHOLDER = /^placeholder:\s*true\s*$/m;
const MARCA_PENDIENTE = /\bPENDIENTE\b/;

// Se interpreta el YAML (y no una expresión regular) para no depender de cómo esté escrita
// la línea: con comentario, entre comillas o en estilo de flujo. Un frontmatter ilegible
// no es asunto de la guardia: Astro ya hace fallar el build.
function estadoDeRevision(texto) {
  try {
    return parse(texto.match(FRONTMATTER)?.[1] ?? '')?.revision?.estado;
  } catch {
    return undefined;
  }
}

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
    .filter(({ texto }) => estadoDeRevision(texto) === 'pendiente')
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
