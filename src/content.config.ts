import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { AREAS } from './data/areas';
import { TUBOS } from './data/tubos';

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

/** Noticias y actividad de la Sociedad (jornadas, cursos, congresos). */
const actualidad = defineCollection({
  loader: glob({ base: './src/content/actualidad', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(3),
      description: z.string().min(20).max(200),
      fecha: z.coerce.date(),
      tipo: z.enum(['noticia', 'jornada', 'curso', 'congreso']),
      evento: z
        .object({ inicio: z.coerce.date(), fin: z.coerce.date().optional(), lugar: z.string() })
        .optional(),
      imagen: image().optional(),
      imagenAlt: z.string().optional(),
      placeholder: z.boolean().default(false),
    }),
});

export const collections = { divulgacion, actualidad };
