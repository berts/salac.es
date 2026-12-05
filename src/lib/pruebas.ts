import { getCollection } from 'astro:content';
import { esPublicada } from './publicacion';

/**
 * Fichas visibles del catálogo: en producción, solo las publicadas; en desarrollo,
 * también las pendientes de adaptar (la ficha las marca) para poder consultarlas.
 */
export const pruebasVisibles = () => getCollection('pruebas', ({ data }) => esPublicada(data) || import.meta.env.DEV);
