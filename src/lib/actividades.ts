import { getCollection } from 'astro:content';

/**
 * Actividades visibles: en producción, solo las que no son borrador; en desarrollo,
 * también los borradores (la ficha los marca) para poder revisarlos antes de publicar.
 */
export const actividadesVisibles = () =>
  getCollection('actividades', ({ data }) => !data.borrador || import.meta.env.DEV);
