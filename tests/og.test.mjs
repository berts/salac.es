import { describe, expect, test } from 'vitest';
import sharp from 'sharp';
import { datosDePagina, etiquetaDe, recortar, rutaOg } from '../src/lib/og.mjs';
import { generarImagenOg } from '../scripts/og/generar.mjs';

describe('rutaOg', () => {
  test('la portada usa index', () => {
    expect(rutaOg('/')).toBe('/og/index.png');
  });

  test('cada página tiene su imagen en la misma ruta, con o sin barra final', () => {
    expect(rutaOg('/recursos/pruebas-de-laboratorio/catalogo/hemograma/')).toBe('/og/recursos/pruebas-de-laboratorio/catalogo/hemograma.png');
    expect(rutaOg('/contacto')).toBe('/og/contacto.png');
  });
});

describe('etiquetaDe', () => {
  test.each([
    ['/recursos/pruebas-de-laboratorio/catalogo/hemograma/', 'Pruebas de laboratorio'],
    ['/recursos/pruebas-de-laboratorio/', 'Pruebas de laboratorio'],
    ['/actividades/jornada/', 'Actividades'],
    ['/recursos/', 'Recursos'],
  ])('%s → %s', (ruta, etiqueta) => {
    expect(etiquetaDe(ruta)).toBe(etiqueta);
  });

  test('la portada y las páginas sueltas no llevan etiqueta', () => {
    expect(etiquetaDe('/')).toBeUndefined();
    expect(etiquetaDe('/contacto/')).toBeUndefined();
  });
});

describe('recortar', () => {
  test('deja intacto un texto corto', () => {
    expect(recortar('Hemograma', 20)).toBe('Hemograma');
  });

  test('corta por palabra y añade puntos suspensivos', () => {
    expect(recortar('El hemograma cuenta las células de la sangre', 20)).toBe('El hemograma cuenta…');
  });
});

describe('datosDePagina', () => {
  const pagina = (titulo, descripcion) =>
    `<html><head><meta property="og:title" content="${titulo}"><meta property="og:description" content="${descripcion}"></head></html>`;

  test('lee el título y la descripción de las etiquetas Open Graph', () => {
    expect(datosDePagina(pagina('Hemograma', 'Análisis de sangre.'))).toEqual({ titulo: 'Hemograma', descripcion: 'Análisis de sangre.' });
  });

  test('descodifica las entidades HTML', () => {
    expect(datosDePagina(pagina('Hierro &amp; ferritina', '&quot;Reservas&quot; de hierro &#39;bajas&#39; &lt;3'))).toEqual({
      titulo: 'Hierro & ferritina',
      descripcion: '"Reservas" de hierro \'bajas\' <3',
    });
  });

  test('devuelve null si la página no declara título', () => {
    expect(datosDePagina('<html><head></head></html>')).toBeNull();
  });
});

describe('generarImagenOg', () => {
  test('produce un PNG de 1200 × 630', async () => {
    const png = await generarImagenOg({
      titulo: 'Mutación del factor V Leiden y mutación 20210',
      descripcion: 'Pruebas genéticas que buscan dos variantes hereditarias que aumentan la tendencia a formar coágulos en las venas.',
      etiqueta: 'Pruebas de laboratorio',
    });
    const { format, width, height } = await sharp(png).metadata();
    expect({ format, width, height }).toEqual({ format: 'png', width: 1200, height: 630 });
  });

  test('funciona sin etiqueta ni descripción', async () => {
    const png = await generarImagenOg({ titulo: 'SALAC' });
    expect((await sharp(png).metadata()).width).toBe(1200);
  });
});
