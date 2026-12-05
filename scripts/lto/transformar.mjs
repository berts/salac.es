// Núcleo puro del importador de Lab Tests Online España: valida la exportación
// facilitada por SEMEDLAB y la convierte en fichas Markdown de la colección
// `pruebas`. Sin E/S, para poder testearlo. Contrato: docs/importacion-lto.md
import TurndownService from 'turndown';
import { z } from 'astro/zod';
import { normalizar, slugificar } from '../../src/lib/catalogo.ts';

const MAX_DESCRIPCION = 260;
const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*' });

const texto = z.string().trim().min(1);
const Registro = z.object({
  titulo: texto,
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  alias: z.array(texto).default([]),
  nombreSistematico: texto.optional(),
  resumen: texto,
  url: z.url(),
  actualizado: z.iso.date(),
  formato: z.enum(['html', 'markdown']).default('html'),
  aspectosGenerales: z.object({ porQue: texto, cuando: texto, muestra: texto, preparacion: texto }),
  queSeAnaliza: texto,
  preguntasComunes: z.array(z.object({ pregunta: texto, respuesta: texto })).default([]),
  relacionadas: z.array(texto).default([]),
  enfermedades: z.array(texto).default([]),
});

const aMarkdown = (valor, formato) => (formato === 'html' ? turndown.turndown(valor) : valor).trim();

/** Texto plano de una línea (para los campos cortos del frontmatter). */
const aTextoPlano = (valor, formato) =>
  aMarkdown(valor, formato)
    .replace(/(\*\*|__|\*|_)(.+?)\1/g, '$2')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

const yaml = (valor) => JSON.stringify(valor); // JSON es YAML válido y escapa comillas y saltos

function recortar(textoPlano) {
  if (textoPlano.length <= MAX_DESCRIPCION) return textoPlano;
  const corte = textoPlano.slice(0, MAX_DESCRIPCION - 1);
  return `${corte.slice(0, corte.lastIndexOf(' '))}…`;
}

function validar(registros) {
  return registros.map((bruto, i) => {
    const resultado = Registro.safeParse(bruto);
    if (resultado.success) return resultado.data;
    const titulo = typeof bruto?.titulo === 'string' ? bruto.titulo : 'sin título';
    const errores = resultado.error.issues.map((e) => `${e.path.join('.') || '(raíz)'}: ${e.message}`).join('; ');
    throw new Error(`Exportación no válida en registro ${i + 1} (${titulo}): ${errores}`);
  });
}

function componer(r, id, relacionadas) {
  const f = r.formato;
  const g = r.aspectosGenerales;
  const frontmatter = [
    `title: ${yaml(r.titulo)}`,
    `alias: ${yaml(r.alias)}`,
    ...(r.nombreSistematico ? [`nombreSistematico: ${yaml(r.nombreSistematico)}`] : []),
    `description: ${yaml(recortar(aTextoPlano(r.resumen, f)))}`,
    'general:',
    `  porQue: ${yaml(aTextoPlano(g.porQue, f))}`,
    `  cuando: ${yaml(aTextoPlano(g.cuando, f))}`,
    `  muestra: ${yaml(aTextoPlano(g.muestra, f))}`,
    `  preparacion: ${yaml(aTextoPlano(g.preparacion, f))}`,
    `relacionadas: ${yaml(relacionadas)}`,
    `enfermedades: ${yaml(r.enfermedades)}`,
    'origen:',
    `  fuente: ${yaml('labtestsonline')}`,
    `  url: ${yaml(r.url)}`,
    `  actualizado: ${r.actualizado}`,
    'revision:',
    `  autor: ${yaml('Lab Tests Online España (SEMEDLAB)')}`,
    `  fecha: ${r.actualizado}`,
    '  fuentes:',
    `    - titulo: ${yaml('Lab Tests Online España')}`,
    `      url: ${yaml(r.url)}`,
  ];
  const preguntas = r.preguntasComunes.length
    ? ['## Preguntas comunes', ...r.preguntasComunes.flatMap((p) => [`### ${aTextoPlano(p.pregunta, f)}`, aMarkdown(p.respuesta, f)])]
    : [];
  const cuerpo = ['## ¿Qué es lo que se analiza?', aMarkdown(r.queSeAnaliza, f), ...preguntas].join('\n\n');
  return `---\n${frontmatter.join('\n')}\n---\n\n${cuerpo}\n`;
}

/**
 * @param {unknown[]} registros  Exportación de SEMEDLAB (array JSON).
 * @param {Map<string, { fuente: 'salac' | 'labtestsonline', adaptada?: boolean, actualizado?: string }>} existentes
 *   id → origen de las fichas ya presentes. Las propias de SALAC y las adaptadas nunca se sobrescriben.
 * @returns {{ fichas: { id: string, contenido: string }[], avisos: string[] }}
 */
export function transformarExportacion(registros, existentes) {
  const validos = validar(registros);
  const conId = validos.map((r) => ({ r, id: r.slug ?? slugificar(r.titulo) }));

  // Resolver relacionadas por slug o por título normalizado, contra lo importado y lo existente.
  const porClave = new Map([...existentes.keys()].map((id) => [id, id]));
  for (const { r, id } of conId) {
    porClave.set(id, id);
    porClave.set(normalizar(r.titulo), id);
  }

  const avisos = [];
  const fichas = [];
  for (const { r, id } of conId) {
    const actual = existentes.get(id);
    if (actual?.fuente === 'salac') {
      avisos.push(`${id}: ya existe una ficha propia de SALAC, no se sobrescribe`);
      continue;
    }
    if (actual?.adaptada) {
      avisos.push(
        actual.actualizado && r.actualizado > actual.actualizado
          ? `${id}: ficha adaptada por SALAC (basada en el original de ${actual.actualizado}); el original se actualizó el ${r.actualizado}, conviene revisar la adaptación`
          : `${id}: ficha adaptada por SALAC, no se sobrescribe`,
      );
      continue;
    }
    const relacionadas = [];
    for (const ref of r.relacionadas) {
      const destino = porClave.get(ref) ?? porClave.get(normalizar(ref)) ?? porClave.get(slugificar(ref));
      if (destino && destino !== id) relacionadas.push(destino);
      else if (!destino) avisos.push(`${id}: relacionada desconocida «${ref}», se omite`);
    }
    fichas.push({ id, contenido: componer(r, id, [...new Set(relacionadas)]) });
  }
  return { fichas, avisos };
}
