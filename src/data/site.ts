/**
 * Datos y textos institucionales. Textos tomados del documento «Contenidos
 * propuestos para la web de SALAC». Todo lo marcado con PENDIENTE requiere una
 * decisión formal de la Sociedad (apartado 10 del documento); la guardia de
 * lanzamiento impide publicar en producción mientras quede alguno.
 */
export const SITIO = {
  nombre: 'Sociedad Aragonesa de Laboratorio Clínico', // PENDIENTE: denominación exacta según estatutos y Registro
  siglas: 'SALAC',
  url: 'https://www.salac.es',
  descripcionCorta:
    'SALAC reúne a profesionales del laboratorio clínico en Aragón para promover la formación, la colaboración, la calidad y la representación científica y profesional.',
  descripcionAmpliada:
    'SALAC es una sociedad científica y profesional de ámbito aragonés orientada al desarrollo del laboratorio clínico. Promueve actividades formativas, proyectos colaborativos, mejora de la calidad, participación de residentes e interlocución con instituciones y otras sociedades científicas.',
  // Nulo mientras no exista el buzón: la web lo muestra como pendiente y no enlaza ninguna dirección
  email: null as string | null, // PENDIENTE: buzón institucional definitivo (secretaria@ o contacto@)
  domicilio: 'Por confirmar', // PENDIENTE: domicilio social que se publica
  cif: 'Por confirmar', // PENDIENTE: NIF de la asociación
  registro: 'Por confirmar', // PENDIENTE: número y sección registral
} as const;

export const NAVEGACION = [
  { href: '/la-sociedad/', texto: 'Quiénes somos' },
  { href: '/la-sociedad/junta-directiva/', texto: 'Junta Directiva' },
  { href: '/actividades/', texto: 'Actividades' },
  { href: '/recursos/', texto: 'Recursos' },
  { href: '/contacto/', texto: 'Contacto' },
] as const;

export const HAZTE_SOCIO = { href: '/socios/', texto: 'Hazte socio' } as const;

/**
 * Junta Directiva. Debe coincidir con la composición formalmente elegida y
 * contar con autorización para publicar los perfiles. Sin teléfonos ni correos
 * personales. PENDIENTE: composición, centros y perfiles.
 */
export const JUNTA: readonly { cargo: string; nombre?: string; centro?: string; perfil?: string }[] = [
  { cargo: 'Presidencia' },
  { cargo: 'Vicepresidencia' },
  { cargo: 'Secretaría' },
  { cargo: 'Tesorería' },
  { cargo: 'Vocalías' },
];
