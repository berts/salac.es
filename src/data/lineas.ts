import type { NombreIcono } from '../components/ui/iconos';

/**
 * Líneas de actuación de SALAC. Cada una toma un color de tapón: el color
 * identifica la línea en la portada y en las actividades.
 */
export const LINEAS = {
  formacion: {
    nombre: 'Formación',
    descripcion: 'Sesiones, cursos, jornadas y actividades de actualización dirigidas a profesionales y residentes.',
    icono: 'libro',
    color: 'var(--tapon-azul-claro)',
  },
  colaboracion: {
    nombre: 'Colaboración',
    descripcion: 'Conexión entre especialistas, centros, niveles asistenciales y otras sociedades científicas.',
    icono: 'personas',
    color: 'var(--tapon-verde)',
  },
  calidad: {
    nombre: 'Calidad',
    descripcion: 'Promoción de buenas prácticas, seguridad del paciente, uso adecuado de las pruebas y mejora continua.',
    icono: 'escudo',
    color: 'var(--tapon-oro)',
  },
  representacion: {
    nombre: 'Representación',
    descripcion: 'Interlocución profesional ante instituciones y participación en asuntos que afecten al laboratorio clínico en Aragón.',
    icono: 'institucion',
    color: 'var(--tapon-lila)',
  },
} as const satisfies Record<string, { nombre: string; descripcion: string; icono: NombreIcono; color: string }>;

export type ClaveLinea = keyof typeof LINEAS;
