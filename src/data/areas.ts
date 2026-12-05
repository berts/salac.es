import type { NombreIcono } from '../components/ui/iconos';

/** Áreas del laboratorio clínico, usadas para clasificar las fichas. */
export const AREAS = {
  hematologia: {
    nombre: 'Hematología',
    icono: 'gota',
    resumen: 'Estudia las células de la sangre y la coagulación.',
  },
  bioquimica: {
    nombre: 'Bioquímica clínica',
    icono: 'matraz',
    resumen: 'Mide sustancias en sangre y orina: glucosa, lípidos, enzimas, hormonas.',
  },
  coagulacion: {
    nombre: 'Hemostasia y coagulación',
    icono: 'coagulo',
    resumen: 'Valora la capacidad de la sangre para coagular y controla tratamientos anticoagulantes.',
  },
  microbiologia: {
    nombre: 'Microbiología',
    icono: 'bacteria',
    resumen: 'Identifica bacterias, virus, hongos y parásitos, y su sensibilidad a los tratamientos.',
  },
  inmunologia: {
    nombre: 'Inmunología',
    icono: 'escudo',
    resumen: 'Analiza el sistema inmunitario: anticuerpos, alergias, autoinmunidad.',
  },
  genetica: {
    nombre: 'Genética y biología molecular',
    icono: 'adn',
    resumen: 'Estudia el ADN y el ARN para diagnosticar enfermedades y orientar tratamientos.',
  },
} as const satisfies Record<string, { nombre: string; icono: NombreIcono; resumen: string }>;

export type ClaveArea = keyof typeof AREAS;
