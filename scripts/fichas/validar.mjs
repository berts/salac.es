// Núcleo puro del validador de fichas adaptadas por SALAC (sin E/S, para poder testearlo).
// Comprueba las reglas mecánicas de docs/guia-de-fichas.md; la veracidad del contenido
// y de las fuentes la revisa una persona.
import { parse } from 'yaml';

export const COMMIT_BASE = 'bb35624';
/** Fichas que tratan un tema y no una prueba concreta: encabezados libres y más extensión. */
/**
 * Erratas del original corregidas a propósito: ficha → campos conservados que pueden
 * diferir. Sin esto, una errata heredada de LTO no se podría arreglar nunca.
 */
export const CORRECCIONES = new Map([['tiempo-de-tromboplastina-parcial-ttp', ['alias']]]);

export const PANORAMICAS = new Set(['marcadores-tumorales', 'riesgo-cardiaco']);

const OBLIGATORIOS = ['Qué se analiza', 'Para qué se solicita', 'Qué puede indicar el resultado'];
const OPCIONAL = 'Qué puede influir en el resultado';
const MAX_PALABRAS = 650;
const MAX_PALABRAS_PANORAMICA = 800;
const MAX_DESCRIPCION = 260;
const MIN_FUENTES_EXTERNAS = 2;
const DOMINIO_LTO = 'labtestsonline.es';
const DOMINIOS_NO_ADMITIDOS = ['wikipedia.org'];
const CONSERVADOS = ['title', 'alias', 'relacionadas', 'enfermedades', 'origen.url', 'origen.actualizado'];

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const palabra = (terminos) => new RegExp(`(?<!\\p{L})(?:${terminos})(?!\\p{L})`, 'iu');
const PACIENTE = palabra('pacientes?');
const TUTEO = palabra('tú|tu|tus|te|ti|contigo|usted|ustedes');
// Cifras que parecen valores de referencia o umbrales:
//  - un número con una unidad de laboratorio («120 mg/dL», «5,5 mEq/L», «150 × 10^9/L», «90 fL»)
//  - un número precedido de un comparativo («por encima de 200», «superior al 6,5 %»),
//    salvo que cuente tiempo o casos («más de 8 horas», «menos de 1 de cada 10»)
const NUMERO = String.raw`\d+(?:[.,]\d+)?`;
const CON_UNIDAD = String.raw`${NUMERO}\s*(?:[×x]\s*10|[\p{L}µμ]+\/[\p{L}\d]|(?:fL|pg)(?![\p{L}/]))`;
const COMPARATIVO = String.raw`(?:por encima|por debajo|superior(?:es)?|inferior(?:es)?|mayor(?:es)?|menor(?:es)?|más|menos)\s+(?:de|del|a|al|que)\s+(?:(?:los|las|un|una)\s+)?|[<>≥≤]\s*`;
const NO_ES_MEDIDA = String.raw`(?![\d.,]*\d)(?!\s*(?:horas?|minutos?|días?|semanas?|mes(?:es)?|años?|veces|de cada|tipos?|copias?)(?!\p{L}))`;
const CIFRA = new RegExp(`${CON_UNIDAD}|(?<!\\p{L})(?:${COMPARATIVO})${NUMERO}${NO_ES_MEDIDA}`, 'iu');
const ENLACE_CATALOGO = /\]\(\/recursos\/pruebas-de-laboratorio\/catalogo\/([^/)#]+)\/?[^)]*\)/g;

const separar = (texto) => {
  const coincidencia = texto.match(FRONTMATTER);
  return { datos: coincidencia ? (parse(coincidencia[1]) ?? {}) : {}, cuerpo: coincidencia ? texto.slice(coincidencia[0].length) : texto };
};
const leer = (objeto, ruta) => ruta.split('.').reduce((valor, clave) => valor?.[clave], objeto);
const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const contarPalabras = (texto) => texto.match(/\p{L}+/gu)?.length ?? 0;
const dominio = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};
const esDe = (url, sufijo) => dominio(url) === sufijo || dominio(url).endsWith(`.${sufijo}`);

function encabezados({ cuerpo, esPanoramica }) {
  if (esPanoramica) return [];
  const h2 = [...cuerpo.matchAll(/^## +(.+?)\s*$/gm)].map(([, titulo]) => titulo);
  const esperados = h2.includes(OPCIONAL) ? [...OBLIGATORIOS, OPCIONAL] : OBLIGATORIOS;
  return igual(h2, esperados) ? [] : [`encabezados: se esperaba «${esperados.join('» · «')}» y hay «${h2.join('» · «')}»`];
}

function longitud({ datos, cuerpo, esPanoramica }) {
  const maximo = esPanoramica ? MAX_PALABRAS_PANORAMICA : MAX_PALABRAS;
  const total = contarPalabras(cuerpo.replace(/\]\([^)]*\)/g, ']'));
  return [
    ...(total > maximo ? [`palabras: el cuerpo tiene ${total} y el máximo es ${maximo}`] : []),
    ...((datos.description?.length ?? 0) > MAX_DESCRIPCION ? [`description: supera los ${MAX_DESCRIPCION} caracteres`] : []),
  ];
}

function tono({ datos, cuerpo }) {
  const prosa = [cuerpo.replace(/\]\([^)]*\)/g, ']'), datos.description ?? '', ...Object.values(datos.general ?? {})].join('\n');
  const hallar = (patron) => prosa.match(patron)?.[0];
  return [
    ...(hallar(PACIENTE) ? [`paciente: aparece «${hallar(PACIENTE)}»; usar «la persona» o una forma impersonal`] : []),
    ...(hallar(TUTEO) ? [`tuteo: aparece «${hallar(TUTEO)}»; el registro es impersonal`] : []),
    ...(hallar(CIFRA) ? [`cifra: aparece «${hallar(CIFRA)}»; no se dan valores de referencia ni umbrales`] : []),
  ];
}

function fuentes({ datos }) {
  const lista = datos.revision?.fuentes ?? [];
  const externas = lista.filter((f) => !esDe(f.url ?? '', DOMINIO_LTO));
  const noAdmitidas = lista.filter((f) => DOMINIOS_NO_ADMITIDOS.some((d) => esDe(f.url ?? '', d)));
  return [
    ...(lista.some((f) => esDe(f.url ?? '', DOMINIO_LTO)) ? [] : ['fuentes: falta la ficha de Lab Tests Online en que se basa']),
    ...(externas.some((f) => !dominio(f.url ?? '')) ? ['fuentes: toda fuente externa necesita una URL válida'] : []),
    ...(externas.length < MIN_FUENTES_EXTERNAS ? [`fuentes: hacen falta al menos ${MIN_FUENTES_EXTERNAS} externas y hay ${externas.length}`] : []),
    ...noAdmitidas.map((f) => `fuentes: «${dominio(f.url)}» no es una fuente admitida`),
  ];
}

function conservados({ datos, original, corregidos }) {
  const cambiados = CONSERVADOS.filter((ruta) => !corregidos.includes(ruta) && !igual(leer(datos, ruta), leer(original, ruta))).map(
    (ruta) => `${ruta}: no puede cambiar respecto al original`,
  );
  const inventados = Object.keys(datos.general ?? {})
    .filter((clave) => !original.general?.[clave])
    .map((clave) => `general: «${clave}» no existía en el original y no se inventa`);
  return [...cambiados, ...inventados];
}

function estado({ datos }) {
  return [
    ...(datos.origen?.adaptada === true ? [] : ['adaptada: origen.adaptada debe ser true']),
    ...(['pendiente', 'revisada'].includes(datos.revision?.estado) ? [] : ['estado: revision.estado debe ser «pendiente» o «revisada»']),
  ];
}

function enlaces({ cuerpo, publicadas }) {
  return [...new Set([...cuerpo.matchAll(ENLACE_CATALOGO)].map(([, id]) => id))]
    .filter((id) => !publicadas.has(id))
    .map((id) => `enlace: «${id}» no es una ficha publicada`);
}

/**
 * Origen de una ficha a partir de su Markdown, con la misma regla que `esPublicada`
 * (src/lib/publicacion.ts): se publican las de SALAC y las adaptadas.
 * @param {string} texto
 * @returns {{ adaptada: boolean, publicada: boolean }}
 */
export function origenDe(texto) {
  const origen = separar(texto).datos.origen ?? {};
  const adaptada = origen.adaptada === true;
  return { adaptada, publicada: adaptada || origen.fuente === 'salac' };
}

/**
 * @param {{ id: string, texto: string, original: string, publicadas: Set<string>, panoramicas: Set<string>, correcciones?: Map<string, string[]> }} entrada
 *   `texto` y `original` son el Markdown completo (el actual y el del commit base).
 * @returns {string[]} incumplimientos; vacío si la ficha es válida
 */
export function validarFicha({ id, texto, original, publicadas, panoramicas, correcciones = new Map() }) {
  const { datos, cuerpo } = separar(texto);
  const contexto = { datos, cuerpo, original: separar(original).datos, publicadas, esPanoramica: panoramicas.has(id), corregidos: correcciones.get(id) ?? [] };
  return [encabezados, longitud, tono, fuentes, conservados, estado, enlaces].flatMap((regla) => regla(contexto));
}
