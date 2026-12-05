/**
 * Datos institucionales. Todo lo marcado con PENDIENTE debe confirmarlo la
 * Sociedad: la guardia de lanzamiento impide publicar en producción mientras
 * quede alguno (Aviso legal exigido por la LSSI, art. 10).
 */
export const SITIO = {
  nombre: 'Sociedad Aragonesa de Laboratorio Clínico',
  siglas: 'SALAC',
  url: 'https://www.salac.es',
  lema: 'Divulgación del laboratorio clínico en Aragón',
  email: 'info@salac.es', // PENDIENTE: confirmar buzón de contacto
  domicilio: 'Zaragoza (dirección postal por confirmar)', // PENDIENTE: domicilio social
  cif: 'Por confirmar', // PENDIENTE: CIF de la asociación
  registro: 'Registro General de Asociaciones de Aragón, n.º por confirmar', // PENDIENTE: n.º de inscripción
} as const;

export const NAVEGACION = [
  { href: '/divulgacion/', texto: 'Divulgación' },
  { href: '/antes-del-analisis/', texto: 'Antes del análisis' },
  { href: '/el-laboratorio/', texto: 'El laboratorio' },
  { href: '/actualidad/', texto: 'Actualidad' },
  { href: '/la-sociedad/', texto: 'La Sociedad' },
] as const;

/** Junta directiva. PENDIENTE: nombres y cargos reales. */
export const JUNTA = [
  { cargo: 'Presidencia', nombre: 'Por confirmar' },
  { cargo: 'Vicepresidencia', nombre: 'Por confirmar' },
  { cargo: 'Secretaría', nombre: 'Por confirmar' },
  { cargo: 'Tesorería', nombre: 'Por confirmar' },
  { cargo: 'Vocalías', nombre: 'Por confirmar' },
] as const;
