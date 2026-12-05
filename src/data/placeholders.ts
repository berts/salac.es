/**
 * Manifiesto de imágenes provisionales (Unsplash, licencia Unsplash). Para
 * sustituir una, deja la imagen definitiva en src/assets/imagenes/ y cambia el
 * import aquí; cuando src/assets/placeholders/ quede vacía, la guardia de
 * lanzamiento dejará de bloquear.
 */
import tubosGradilla from '../assets/placeholders/tubos-gradilla.jpg';
import pipetaMicroplaca from '../assets/placeholders/pipeta-microplaca.jpg';
import celulasFluorescencia from '../assets/placeholders/celulas-fluorescencia.jpg';
import laboratorioInterior from '../assets/placeholders/laboratorio-interior.jpg';
import cuentagotas from '../assets/placeholders/cuentagotas.jpg';
import virusRender from '../assets/placeholders/virus-render.jpg';
import adnRender from '../assets/placeholders/adn-render.jpg';
import viales from '../assets/placeholders/viales.jpg';

const unsplash = (id: string) => `https://unsplash.com/photos/${id}`;

export const IMAGENES = {
  tubos: {
    src: tubosGradilla,
    alt: 'Gradilla con tubos de extracción de sangre con tapones de colores',
    credito: 'Testalize.me', fuente: unsplash('0jE8ynV4mis'), provisional: true,
  },
  pipeta: {
    src: pipetaMicroplaca,
    alt: 'Pipeta dispensando un reactivo rosa en una placa de pocillos',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69', provisional: true,
  },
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
  virus: {
    src: virusRender,
    alt: 'Ilustración tridimensional de partículas de virus',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144', provisional: true,
  },
  adn: {
    src: adnRender,
    alt: 'Ilustración de una doble hélice de ADN',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1628595351029-c2bf17511435', provisional: true,
  },
  viales: {
    src: viales,
    alt: 'Viales y ampollas de vidrio sobre fondo oscuro',
    credito: 'Unsplash', fuente: 'https://images.unsplash.com/photo-1576671081837-49000212a370', provisional: true,
  },
} as const;

export type ClaveImagen = keyof typeof IMAGENES;
