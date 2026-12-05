/**
 * Tubos de extracción de sangre por color de tapón, en el ORDEN DE EXTRACCIÓN
 * recomendado (CLSI GP41). El orden evita que el aditivo de un tubo contamine
 * el siguiente. Los colores son los habituales en España; algunos fabricantes
 * usan variantes (p. ej. suero con tapón rojo o amarillo).
 */
export const TUBOS = {
  'azul-claro': {
    nombre: 'Tapón azul claro',
    aditivo: 'Citrato sódico',
    uso: 'Coagulación: tiempo de protrombina (INR), TTPA, fibrinógeno.',
    detalle: 'Debe llenarse hasta la marca: la proporción sangre/anticoagulante (9:1) altera el resultado si no es exacta.',
    color: 'var(--tapon-azul-claro)',
    ficha: 'tiempo-de-protrombina-tp-y-ratio-internacional-normalizada-inr',
  },
  oro: {
    nombre: 'Tapón amarillo / oro',
    aditivo: 'Activador de coágulo y gel separador',
    uso: 'Bioquímica en suero: glucosa, colesterol, función renal y hepática, hormonas.',
    detalle: 'La sangre coagula y, tras centrifugar, el gel separa el suero de las células.',
    color: 'var(--tapon-oro)',
    ficha: 'perfil-lipidico',
  },
  verde: {
    nombre: 'Tapón verde',
    aditivo: 'Heparina de litio',
    uso: 'Bioquímica en plasma, muy usada en urgencias por su rapidez.',
    detalle: 'No hay que esperar a que la sangre coagule, lo que acorta el tiempo de respuesta.',
    color: 'var(--tapon-verde)',
    ficha: undefined,
  },
  lila: {
    nombre: 'Tapón lila',
    aditivo: 'EDTA',
    uso: 'Hematología: hemograma, hemoglobina glicada, grupo sanguíneo.',
    detalle: 'El EDTA conserva la forma de las células sanguíneas para poder contarlas y estudiarlas.',
    color: 'var(--tapon-lila)',
    ficha: 'hemograma',
  },
  gris: {
    nombre: 'Tapón gris',
    aditivo: 'Fluoruro sódico y oxalato',
    uso: 'Glucosa y lactato cuando la muestra tardará en analizarse.',
    detalle: 'El fluoruro frena el consumo de glucosa por las células de la propia muestra.',
    color: 'var(--tapon-gris)',
    ficha: 'glucosa',
  },
} as const;

export type ClaveTubo = keyof typeof TUBOS;
