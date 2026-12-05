import { describe, expect, test } from 'vitest';
import { convertirDescarga, escaparMd, repararCodificacion } from '../scripts/lto/desde-web.mjs';

const BASE = 'https://www.labtestsonline.es';
const parrafo = (text, links = []) => ({ type: 'paragraph', text, links });
const prueba = (extra = {}) => ({
  slug: 'prueba-a',
  url: `${BASE}/tests/prueba-a`,
  name: 'Prueba A',
  also_known_as: ['PA', 'Prueba A'],
  systematic_name: 'Prueba A',
  last_changed: '8/7/2026',
  meta_description: null,
  sections: [
    {
      heading: 'Aspectos generales',
      level: 2,
      subsections: [
        { heading: '¿Por qué hacer el análisis?', level: 3, content: [parrafo('Para estudiar algo.')] },
        { heading: '¿Qué muestra se requiere?', level: 3, content: [parrafo('Sangre venosa.'), { type: 'list', ordered: false, items: ['tubo uno', 'tubo dos'] }] },
        { heading: '¿Se requiere preparación para la prueba?', level: 3, content: [parrafo('Ninguna.')] },
        { heading: 'Intervalos de referencia', level: 3, content: [parrafo('Varían según el método.')] },
      ],
    },
    {
      heading: '¿Qué es lo que se analiza?',
      level: 2,
      content: [
        parrafo('Mide la sustancia B y usa *asteriscos*.', [{ text: 'sustancia B', url: `${BASE}/tests/prueba-b` }, { text: 'Mide', url: `${BASE}/glossary/mide` }]),
        { type: 'image', src: 'https://cdn.example/imagen.webp' },
      ],
    },
    {
      heading: 'Preguntas comunes',
      level: 2,
      subsections: [
        { heading: '¿Cómo se utiliza?', level: 3, content: [{ type: 'list', ordered: true, items: ['Primero', { text: 'Segundo:', items: ['a', 'b'], ordered: false }] }] },
      ],
    },
    { heading: 'Enlaces', level: 2, subsections: [{ heading: 'Pruebas relacionadas:', level: 3, content: [] }] },
  ],
  related_tests: [{ name: 'Prueba B', url: `${BASE}/tests/prueba-b` }],
  related_conditions: [{ name: 'Enfermedad X', url: `${BASE}/conditions/enfermedad-x` }],
  ...extra,
});
const descarga = (tests) => ({ source: `${BASE}/tests`, scraped_at: '2026-12-05T20:58:01+01:00', count: tests.length, tests });

describe('repararCodificacion', () => {
  test('deshace UTF-8 leído como MacRoman', () => {
    expect(repararCodificacion('¬øPor qu√© hacer el an√°lisis?')).toBe('¿Por qué hacer el análisis?');
  });
  test('no toca el texto correcto', () => {
    expect(repararCodificacion('¿Qué? √ no aparece')).toBe('¿Qué? √ no aparece');
  });
});

describe('escaparMd', () => {
  test('neutraliza la sintaxis Markdown del texto original', () => {
    expect(escaparMd('a *b* [c] <d>')).toBe('a \\*b\\* \\[c\\] \\<d\\>');
    expect(escaparMd('1. no es lista')).toBe('1\\. no es lista');
    expect(escaparMd('- no es lista')).toBe('\\- no es lista');
  });
});

describe('convertirDescarga', () => {
  const pruebaB = prueba({ slug: 'prueba-b', url: `${BASE}/tests/prueba-b`, name: 'Prueba B', also_known_as: [], related_tests: [] });

  test('mapea aspectos generales, secciones, alias, fecha y relaciones', () => {
    const { registros } = convertirDescarga(descarga([prueba(), pruebaB]));
    const r = registros[0];
    expect(r).toMatchObject({
      titulo: 'Prueba A',
      slug: 'prueba-a',
      alias: ['PA'],
      actualizado: '2026-07-08',
      formato: 'markdown',
      aspectosGenerales: { porQue: 'Para estudiar algo.', muestra: 'Sangre venosa. Tubo uno; tubo dos.', preparacion: 'Ninguna.' },
      relacionadas: ['prueba-b'],
      enfermedades: ['Enfermedad X'],
    });
    expect(r.nombreSistematico).toBeUndefined();
    expect(r.resumen).toBe('Mide la sustancia B y usa *asteriscos*.');
  });

  test('genera Markdown con enlaces internos, sin imágenes ni «Enlaces»', () => {
    const { registros } = convertirDescarga(descarga([prueba(), pruebaB]));
    const titulos = registros[0].secciones.map((s) => s.titulo);
    expect(titulos).toEqual(['Intervalos de referencia', '¿Qué es lo que se analiza?', 'Preguntas comunes']);
    const analiza = registros[0].secciones[1].contenido;
    expect(analiza).toBe('Mide la [sustancia B](/recursos/pruebas-de-laboratorio/catalogo/prueba-b/) y usa \\*asteriscos\\*.');
    expect(registros[0].secciones[2].contenido).toBe('### ¿Cómo se utiliza?\n\n1. Primero\n2. Segundo:\n   - a\n   - b');
  });

  test('convierte las páginas de redirección en alias de su destino', () => {
    const redir = prueba({
      slug: 'otra-a',
      name: 'Otro nombre de A',
      sections: [{ heading: null, level: 0, content: [parrafo('Ver prueba A', [{ text: 'prueba A', url: `${BASE}/tests/prueba-a` }])] }],
    });
    const { registros, avisos } = convertirDescarga(descarga([prueba(), redir]));
    expect(registros.map((r) => r.slug)).toEqual(['prueba-a']);
    expect(registros[0].alias).toContain('Otro nombre de A');
    expect(avisos).toContain('otra-a: redirige a prueba-a, se añade como nombre alternativo');
  });

  test('normaliza los nombres de enfermedad y descarta los que son URL', () => {
    const conVariantes = (slug, name) =>
      prueba({ slug, url: `${BASE}/tests/${slug}`, name: slug, related_tests: [], related_conditions: [{ name, url: `${BASE}/conditions/sop` }] });
    const { registros } = convertirDescarga(
      descarga([conVariantes('p1', 'Síndrome de ovario poliquístico'), conVariantes('p2', 'Síndromede ovario poliquístico'), conVariantes('p3', 'Síndrome de ovario poliquístico'), conVariantes('p4', `${BASE}/conditions/sop`)]),
    );
    expect(registros.map((r) => r.enfermedades[0])).toEqual(Array(4).fill('Síndrome de ovario poliquístico'));
  });

  test('cuenta las imágenes omitidas', () => {
    const { avisos } = convertirDescarga(descarga([prueba(), pruebaB]));
    expect(avisos).toContain('2 imágenes omitidas (alojadas en Lab Tests Online)');
  });

  test('rechaza un fichero que no es una descarga de Lab Tests Online', () => {
    expect(() => convertirDescarga({ tests: 'no' })).toThrow(/descarga/);
  });
});

describe('convertirDescarga · relaciones defectuosas en origen', () => {
  test('separa URLs pegadas y resuelve slugs con sufijo numérico', () => {
    const a = prueba({
      related_tests: [
        { name: 'Varias', url: `${BASE}/tests/prueba-bhttps://www.labtestsonline.es/tests/monitorizacion` },
      ],
    });
    const b = prueba({ slug: 'prueba-b', url: `${BASE}/tests/prueba-b`, name: 'Prueba B', also_known_as: [], related_tests: [] });
    const m = prueba({ slug: 'monitorizacion-7', url: `${BASE}/tests/monitorizacion-7`, name: 'Monitorización', also_known_as: [], related_tests: [] });
    const { registros } = convertirDescarga(descarga([a, b, m]));
    expect(registros[0].relacionadas).toEqual(['prueba-b', 'monitorizacion-7']);
  });
});

describe('convertirDescarga · enlaces solapados', () => {
  test('no enlaza dentro de un enlace ya creado', () => {
    const mk = (slug, name) => prueba({ slug, url: `${BASE}/tests/${slug}`, name, also_known_as: [], related_tests: [] });
    const a = prueba({
      sections: [
        {
          heading: 'Texto',
          level: 2,
          content: [
            parrafo('Ver colesterol HDL y colesterol.', [
              { text: 'colesterol HDL', url: `${BASE}/tests/colesterol-hdl` },
              { text: 'colesterol', url: `${BASE}/tests/colesterol` },
            ]),
          ],
        },
      ],
    });
    const { registros } = convertirDescarga(descarga([a, mk('colesterol-hdl', 'Colesterol HDL'), mk('colesterol', 'Colesterol')]));
    expect(registros[0].secciones.at(-1).contenido).toBe(
      'Ver [colesterol HDL](/recursos/pruebas-de-laboratorio/catalogo/colesterol-hdl/) y [colesterol](/recursos/pruebas-de-laboratorio/catalogo/colesterol/).',
    );
  });
});
