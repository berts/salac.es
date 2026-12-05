// Regla de publicación del catálogo de pruebas. Pura (sin astro:content) para poder testearla.

type Origen = { fuente: 'salac' } | { fuente: 'labtestsonline'; adaptada: boolean };

/**
 * Solo se publican las fichas redactadas por SALAC o adaptadas por SALAC a partir de
 * Lab Tests Online. Las importadas sin adaptar se conservan en el repositorio sin publicar.
 */
export const esPublicada = ({ origen }: { origen: Origen }): boolean => origen.fuente === 'salac' || origen.adaptada;
