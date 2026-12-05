// Utilidades puras de las imágenes Open Graph. Cada página tiene la suya, generada al
// compilar (scripts/og/) con su título y su descripción. En .mjs porque también las usa
// la integración de Astro, que se ejecuta fuera de Vite.

export const ANCHO_OG = 1200;
export const ALTO_OG = 630;

/** Ruta pública de la imagen de una página: «/» → /og/index.png; «/a/b/» → /og/a/b.png. */
export function rutaOg(pathname) {
  const limpia = pathname.replace(/^\/+|\/+$/g, '');
  return `/og/${limpia || 'index'}.png`;
}

// De más específica a más general: gana la primera que coincide
const SECCIONES = [
  ['/recursos/pruebas-de-laboratorio/', 'Pruebas de laboratorio'],
  ['/recursos/', 'Recursos'],
  ['/actividades/', 'Actividades'],
];

/** Sección a la que pertenece una página, para rotular su imagen; las sueltas no llevan. */
export function etiquetaDe(pathname) {
  const ruta = `/${pathname.replace(/^\/+|\/+$/g, '')}/`;
  return SECCIONES.find(([prefijo]) => ruta.startsWith(prefijo))?.[1];
}

/** Recorta por palabra, con puntos suspensivos, si el texto supera `max` caracteres. */
export function recortar(texto, max) {
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max);
  return `${corte.slice(0, corte.lastIndexOf(' ')).replace(/[\s,;:.]+$/, '')}…`;
}

const ENTIDADES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
const descodificar = (texto) =>
  texto
    .replace(/&#(\d+);/g, (_, codigo) => String.fromCodePoint(Number(codigo)))
    .replace(/&#x([0-9a-f]+);/gi, (_, codigo) => String.fromCodePoint(parseInt(codigo, 16)))
    .replace(/&([a-z]+);/g, (entidad, nombre) => ENTIDADES[nombre] ?? entidad);

const meta = (html, propiedad) => {
  const etiqueta = html.match(new RegExp(`<meta[^>]*property="${propiedad}"[^>]*>`))?.[0];
  const contenido = etiqueta?.match(/content="([^"]*)"/)?.[1];
  return contenido === undefined ? undefined : descodificar(contenido);
};

/**
 * Título y descripción de una página ya compilada, leídos de sus etiquetas Open Graph.
 * @returns {{ titulo: string, descripcion?: string } | null} null si la página no declara título
 */
export function datosDePagina(html) {
  const titulo = meta(html, 'og:title');
  if (!titulo) return null;
  const descripcion = meta(html, 'og:description');
  return descripcion ? { titulo, descripcion } : { titulo };
}
