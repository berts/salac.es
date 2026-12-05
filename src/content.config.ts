import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { AREAS } from './data/areas';
import { TUBOS } from './data/tubos';
import { LINEAS } from './data/lineas';

const claves = <T extends Record<string, unknown>>(obj: T) =>
  Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]];

/**
 * Catálogo de pruebas de laboratorio (información general). La estructura de secciones sigue el modelo
 * de Lab Tests Online España; `origen` distingue el contenido importado con
 * autorización de SEMEDLAB del redactado por SALAC. Como es información
 * sanitaria, la revisión (autor, fecha y fuentes) es obligatoria.
 */
const pruebas = defineCollection({
  loader: glob({ base: './src/content/pruebas', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(2),
    alias: z.array(z.string()).default([]),
    nombreSistematico: z.string().optional(),
    description: z.string().min(20).max(260),
    area: z.enum(claves(AREAS)).optional(),
    tubo: z.enum(claves(TUBOS)).optional(),
    ayunas: z.enum(['no', 'si', 'segun-centro']).optional(),
    // «Aspectos generales»: las cuatro preguntas rápidas; alguna ficha de Lab Tests Online no las tiene
    general: z
      .object({
        porQue: z.string().min(1).optional(),
        cuando: z.string().min(1).optional(),
        muestra: z.string().min(1).optional(),
        preparacion: z.string().min(1).optional(),
      })
      .default({}),
    relacionadas: z.array(reference('pruebas')).default([]),
    enfermedades: z.array(z.string()).default([]),
    origen: z.discriminatedUnion('fuente', [
      z.object({ fuente: z.literal('salac') }),
      z.object({
        fuente: z.literal('labtestsonline'),
        url: z.url(),
        // Fecha del original de Lab Tests Online en que se basa la ficha
        actualizado: z.coerce.date(),
        // true = texto adaptado por SALAC a su política de comunicación; el importador no la sobrescribe
        adaptada: z.boolean().default(false),
      }),
    ]),
    revision: z.object({
      autor: z.string().min(3),
      fecha: z.coerce.date(),
      // pendiente = redactada pero aún sin validar por SALAC: se avisa en la ficha y bloquea el lanzamiento
      estado: z.enum(['pendiente', 'revisada']).default('revisada'),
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
    // Borrador: no se publica (solo se ve en desarrollo, marcado como tal)
    borrador: z.boolean().default(false),
    placeholder: z.boolean().default(false),
  }),
});

export const collections = { pruebas, actividades };
