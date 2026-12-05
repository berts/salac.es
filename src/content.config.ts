import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { AREAS } from './data/areas';
import { TUBOS } from './data/tubos';
import { LINEAS } from './data/lineas';

const claves = <T extends Record<string, unknown>>(obj: T) =>
  Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]];

/**
 * Fichas divulgativas sobre pruebas de laboratorio. Al ser información
 * sanitaria, la revisión (autor, fecha y fuentes) es obligatoria: sin ella
 * el build falla y la ficha no se publica.
 */
const divulgacion = defineCollection({
  loader: glob({ base: './src/content/divulgacion', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(3),
      description: z.string().min(20).max(180),
      area: z.enum(claves(AREAS)),
      tubo: z.enum(claves(TUBOS)).optional(),
      muestra: z.string(),
      ayunas: z.enum(['no', 'si', 'segun-centro']),
      imagen: image().optional(),
      imagenAlt: z.string().optional(),
      revision: z.object({
        autor: z.string().min(3),
        fecha: z.coerce.date(),
        fuentes: z.array(z.object({ titulo: z.string(), url: z.url().optional() })).min(1),
      }),
      placeholder: z.boolean().default(false),
    }),
});

/**
 * Actividades de SALAC. Campos según la «ficha de cada actividad» del documento
 * de contenidos. La acreditación solo se muestra como concedida si lo está.
 */
const actividades = defineCollection({
  loader: glob({ base: './src/content/actividades', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(3),
    description: z.string().min(20).max(220),
    tipo: z.enum(['jornada', 'sesion', 'curso', 'taller', 'residentes', 'grupo-trabajo', 'conjunta']),
    linea: z.enum(claves(LINEAS)).optional(),
    inicio: z.coerce.date(),
    fin: z.coerce.date().optional(),
    horario: z.string().optional(),
    modalidad: z.enum(['presencial', 'hibrida', 'en-linea']),
    lugar: z.string(),
    destinatarios: z.string().optional(),
    inscripcion: z
      .object({
        plazo: z.string().optional(),
        plazas: z.number().int().positive().optional(),
        precio: z.string().optional(),
        url: z.url().optional(),
      })
      .optional(),
    acreditacion: z
      .discriminatedUnion('estado', [
        z.object({ estado: z.literal('no-solicitada') }),
        z.object({ estado: z.literal('solicitada') }),
        z.object({ estado: z.literal('concedida'), creditos: z.number().positive(), entidad: z.string() }),
      ])
      .default({ estado: 'no-solicitada' }),
    organizacion: z.string().optional(),
    documentos: z.array(z.object({ titulo: z.string(), url: z.string() })).default([]),
    placeholder: z.boolean().default(false),
  }),
});

export const collections = { divulgacion, actividades };
