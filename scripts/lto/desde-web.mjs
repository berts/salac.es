// Adapta la descarga de las fichas de labtestsonline.es (JSON con `tests[]` y `sections[]`)
// al contrato del importador (ver docs/importacion-lto.md). Sin E/S.
import { normalizar } from '../../src/lib/catalogo.ts';

const RUTA_CATALOGO = '/recursos/pruebas-de-laboratorio/catalogo/';
const GENERALES = [
  ['porQue', /^¿por qué (hacer|realizar) el análisis/i],
  ['cuando', /^¿cuándo (hacer|realizar|solicitar) el análisis/i],
  ['muestra', /^¿qué muestra se requiere/i],
  ['preparacion', /^¿.*preparación/i],
];
const SECCIONES_OMITIDAS = new Set(['Enlaces']);

// --- Codificación: algunas fichas llegan con UTF-8 leído como MacRoman («¬øQu√©») ---
const decodificadorMac = new TextDecoder('macintosh');
const MOJIBAKE = new Map();
for (let cp = 0xa0; cp <= 0x17f; cp++) {
  const caracter = String.fromCodePoint(cp);
  MOJIBAKE.set(decodificadorMac.decode(new TextEncoder().encode(caracter)), caracter);
}
const PATRON_MOJIBAKE = new RegExp([...MOJIBAKE.keys()].map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');

export const repararCodificacion = (texto) => (/[√¬]/.test(texto) ? texto.replace(PATRON_MOJIBAKE, (m) => MOJIBAKE.get(m)) : texto);

const repararTodo = (valor) =>
  typeof valor === 'string'
    ? repararCodificacion(valor)
    : Array.isArray(valor)
      ? valor.map(repararTodo)
      : valor && typeof valor === 'object'
        ? Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, repararTodo(v)]))
        : valor;

// --- Markdown ---
export const escaparMd = (texto) =>
  texto
    .replace(/([\\`*_[\]<>])/g, '\\$1')
    .replace(/^(\s*)(\d+)\.(\s)/, '$1$2\\.$3')
    .replace(/^(\s*)([#+-])(\s)/, '$1\\$2$3');

const slugDeUrl = (url, tipo) => {
  try {
    const { pathname } = new URL(url);
    const [, seccion, slug] = pathname.split('/');
    return seccion === tipo && slug ? slug : null;
  } catch {
    return null;
  }
};

const mayusculaInicial = (t) => t.charAt(0).toLocaleUpperCase('es') + t.slice(1);
const conPunto = (t) => (/[.:;!?…]$/.test(t) ? t : `${t}.`);

function fechaIso(dmy) {
  const [d, m, a] = String(dmy).split('/').map(Number);
  if (!d || !m || !a) throw new Error(`fecha no válida «${dmy}»`);
  return `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Sustituye la primera aparición de `buscado` que no esté dentro de un enlace Markdown ya creado. */
function reemplazarFueraDeEnlaces(md, buscado, nuevo) {
  let hecho = false;
  return md
    .split(/(\[[^\]]*\]\([^)]*\))/)
    .map((parte, i) => {
      if (hecho || i % 2 === 1 || !parte.includes(buscado)) return parte;
      hecho = true;
      return parte.replace(buscado, nuevo);
    })
    .join('');
}

function crearRenderizador(destinos, contador) {
  const enlazar = (texto, links = []) => {
    let md = escaparMd(texto);
    // Primero las etiquetas largas: «colesterol HDL» antes que «colesterol»
    for (const { text, url } of links.toSorted((a, b) => (b.text?.length ?? 0) - (a.text?.length ?? 0))) {
      const destino = destinos.get(slugDeUrl(url, 'tests'));
      const etiqueta = escaparMd(text ?? '');
      if (!destino || !etiqueta) continue;
      md = reemplazarFueraDeEnlaces(md, etiqueta, `[${etiqueta}](${RUTA_CATALOGO}${destino}/)`);
    }
    return md;
  };

  const lista = (bloque, sangria = '') =>
    bloque.items
      .map((item, i) => {
        const marca = bloque.ordered ? `${i + 1}.` : '-';
        if (typeof item === 'string') return `${sangria}${marca} ${enlazar(item, bloque.links)}`;
        const anidada = lista(item, `${sangria}   `);
        return `${sangria}${marca} ${enlazar(item.text ?? '', bloque.links)}${anidada ? `\n${anidada}` : ''}`;
      })
      .join('\n');

  const bloques = (contenido = []) =>
    contenido.flatMap((b) => {
      if (b.type === 'paragraph' && b.text?.trim()) return [enlazar(b.text.trim(), b.links)];
      if (b.type === 'list' && b.items?.length) return [lista(b)];
      if (b.type === 'image') contador.imagenes += 1;
      return [];
    });

  const seccion = (s) =>
    [
      ...bloques(s.content),
      ...(s.subsections ?? []).flatMap((sub) => {
        const cuerpo = seccion(sub);
        if (!cuerpo) return [];
        const nivel = Math.min(6, Math.max(3, sub.level || 3));
        return sub.heading ? [`${'#'.repeat(nivel)} ${sub.heading.trim()}`, cuerpo] : [cuerpo];
      }),
    ].join('\n\n');

  return { seccion };
}

/** Texto plano de un apartado breve (campos «Aspectos generales» y resumen). */
function textoPlano(contenido = []) {
  return contenido
    .flatMap((b) => {
      if (b.type === 'paragraph' && b.text?.trim()) return [conPunto(b.text.trim())];
      if (b.type === 'list' && b.items?.length) {
        const items = b.items.map((i) => (typeof i === 'string' ? i : i.text ?? '').trim().replace(/[.;]$/, '')).filter(Boolean);
        return items.length ? [conPunto(mayusculaInicial(items.join('; ')))] : [];
      }
      return [];
    })
    .join(' ');
}

function nombresDeEnfermedad(tests) {
  const votos = new Map();
  for (const t of tests) {
    for (const { name, url } of t.related_conditions ?? []) {
      const clave = slugDeUrl(url, 'conditions') ?? normalizar(name ?? '');
      const cuenta = votos.get(clave) ?? new Map();
      if (name && !/^https?:/.test(name)) cuenta.set(name.trim(), (cuenta.get(name.trim()) ?? 0) + 1);
      votos.set(clave, cuenta);
    }
  }
  return new Map(
    [...votos].map(([clave, cuenta]) => {
      const mejor = [...cuenta].toSorted((a, b) => b[1] - a[1])[0]?.[0];
      return [clave, mejor ?? mayusculaInicial(clave.replaceAll('-', ' '))];
    }),
  );
}

function esRedireccion(t) {
  const [unica, ...resto] = t.sections ?? [];
  const parrafo = unica?.content?.[0];
  if (resto.length || unica?.heading || unica?.content?.length !== 1 || !/^Ver\b/.test(parrafo?.text ?? '')) return null;
  return parrafo.links?.map((l) => slugDeUrl(l.url, 'tests')).find(Boolean) ?? null;
}

/**
 * Resuelve un enlace de «Pruebas relacionadas» tolerando defectos de la web de origen:
 * varias URL pegadas en una, y slugs con sufijo numérico (-7) que el enlace omite.
 */
function resolverRelacionada({ name, url }, destinos) {
  const urls = String(url ?? '').split(/(?=https?:\/\/)/).filter(Boolean);
  const resueltos = urls.flatMap((u) => {
    const slug = slugDeUrl(u, 'tests');
    if (!slug) return [];
    if (destinos.has(slug)) return [destinos.get(slug)];
    const conSufijo = [...destinos.keys()].find((k) => new RegExp(`^${slug}-\\d+$`).test(k));
    return conSufijo ? [destinos.get(conSufijo)] : [`${name ?? slug}`];
  });
  return resueltos.length ? resueltos : name ? [name] : [];
}

/**
 * @param {unknown} descarga  JSON de la descarga ({ source, scraped_at, tests: [...] }).
 * @returns {{ registros: object[], avisos: string[] }}
 */
export function convertirDescarga(descarga) {
  if (!Array.isArray(descarga?.tests) || !descarga.tests.every((t) => t?.slug && t?.name && Array.isArray(t.sections))) {
    throw new Error('El fichero no es una descarga de fichas de Lab Tests Online (falta tests[] con slug, name y sections).');
  }
  const tests = repararTodo(descarga.tests);
  const avisos = [];
  const contador = { imagenes: 0 };

  const redirecciones = new Map(tests.map((t) => [t.slug, esRedireccion(t)]).filter(([, destino]) => destino));
  const reales = tests.filter((t) => !redirecciones.has(t.slug));
  const destinos = new Map([...reales.map((t) => [t.slug, t.slug]), ...redirecciones]);
  const aliasExtra = new Map();
  for (const [origen, destino] of redirecciones) {
    const t = tests.find((x) => x.slug === origen);
    aliasExtra.set(destino, [...(aliasExtra.get(destino) ?? []), t.name]);
    avisos.push(`${origen}: redirige a ${destino}, se añade como nombre alternativo`);
  }

  const enfermedades = nombresDeEnfermedad(reales);
  const { seccion } = crearRenderizador(destinos, contador);

  const registros = reales.map((t) => {
    const aspectosGenerales = {};
    const secciones = [];
    for (const s of t.sections) {
      if (SECCIONES_OMITIDAS.has(s.heading)) continue;
      if (s.heading === 'Aspectos generales') {
        const directo = seccion({ content: s.content });
        if (directo) secciones.push({ contenido: directo });
        for (const sub of s.subsections ?? []) {
          const campo = GENERALES.find(([c, patron]) => !aspectosGenerales[c] && patron.test(sub.heading ?? ''))?.[0];
          const plano = textoPlano(sub.content);
          if (campo && plano && !sub.subsections?.length) aspectosGenerales[campo] = plano;
          else {
            const cuerpo = seccion({ content: sub.content, subsections: sub.subsections });
            if (cuerpo) secciones.push({ titulo: sub.heading?.trim() || undefined, contenido: cuerpo });
          }
        }
        continue;
      }
      const cuerpo = seccion(s);
      if (cuerpo) secciones.push({ titulo: s.heading?.trim() || undefined, contenido: cuerpo });
    }

    const analiza = t.sections.find((s) => s.heading === '¿Qué es lo que se analiza?');
    const primerParrafo = (secs) => secs?.flatMap((s) => [...(s.content ?? []), ...(s.subsections ?? []).flatMap((x) => x.content ?? [])]).find((b) => b.type === 'paragraph' && b.text?.trim())?.text.trim();
    const resumen = t.meta_description?.trim() || primerParrafo(analiza ? [analiza] : []) || aspectosGenerales.porQue || primerParrafo(t.sections) || t.name;

    const nombre = normalizar(t.name);
    const alias = [...new Set([...(t.also_known_as ?? []), ...(aliasExtra.get(t.slug) ?? [])].map((a) => a.trim()))].filter(
      (a) => a && normalizar(a) !== nombre,
    );
    const sistematico = t.systematic_name?.trim();

    return {
      titulo: t.name.trim(),
      slug: t.slug,
      alias,
      ...(sistematico && normalizar(sistematico) !== nombre ? { nombreSistematico: sistematico } : {}),
      resumen,
      url: t.url,
      actualizado: fechaIso(t.last_changed),
      formato: 'markdown',
      ...(Object.keys(aspectosGenerales).length ? { aspectosGenerales } : {}),
      secciones,
      relacionadas: [...new Set((t.related_tests ?? []).flatMap((r) => resolverRelacionada(r, destinos)))],
      enfermedades: [
        ...new Set((t.related_conditions ?? []).map((c) => enfermedades.get(slugDeUrl(c.url, 'conditions') ?? normalizar(c.name ?? ''))).filter(Boolean)),
      ],
    };
  });

  if (contador.imagenes) avisos.push(`${contador.imagenes} imágenes omitidas (alojadas en Lab Tests Online)`);
  return { registros, avisos };
}
