/**
 * Manifiesto de imágenes provisionales (Unsplash, licencia Unsplash). Para
 * sustituir una, deja la imagen definitiva en src/assets/imagenes/ y cambia el
 * import aquí; cuando src/assets/placeholders/ quede vacía, la guardia de
 * lanzamiento dejará de bloquear.
 */
import celulasFluorescencia from '../assets/placeholders/celulas-fluorescencia.jpg';
import laboratorioInterior from '../assets/placeholders/laboratorio-interior.jpg';
import cuentagotas from '../assets/placeholders/cuentagotas.jpg';

const unsplash = (id: string) => `https://unsplash.com/photos/${id}`;

export const IMAGENES = {
  celulas: {
    src: celulasFluorescencia,
    alt: 'Células teñidas con fluorescencia vistas al microscopio',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1576086213369-97a306d36557', provisional: true,
  },
  laboratorio: {
    src: laboratorioInterior,
    alt: 'Pasillo de un laboratorio con analizadores en las mesas de trabajo',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1579154204601-01588f351e67', provisional: true,
  },
  cuentagotas: {
    src: cuentagotas,
    alt: 'Mano con guante sujetando un cuentagotas sobre un frasco',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1579165466741-7f35e4755660', provisional: true,
  },
} as const;

export type ClaveImagen = keyof typeof IMAGENES;
