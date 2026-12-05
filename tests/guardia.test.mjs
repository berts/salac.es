import { describe, expect, test } from 'vitest';
import { detectarProvisionales } from '../scripts/provisionales.mjs';

const md = (frontmatter, cuerpo = 'Texto') => `---\n${frontmatter}\n---\n${cuerpo}\n`;

describe('detectarProvisionales', () => {
  test('no devuelve nada cuando todo es definitivo', () => {
    const resultado = detectarProvisionales({
      contenidos: [{ ruta: 'a.md', texto: md('title: A\nplaceholder: false') }],
      imagenesProvisionales: [],
      datos: [{ ruta: 'site.ts', texto: "export const x = 'ok';" }],
    });
    expect(resultado).toEqual([]);
  });

  test('detecta contenido marcado con placeholder: true en el frontmatter', () => {
    const resultado = detectarProvisionales({
      contenidos: [{ ruta: 'hemograma.md', texto: md('title: Hemograma\nplaceholder: true') }],
      imagenesProvisionales: [],
      datos: [],
    });
    expect(resultado).toEqual([{ ruta: 'hemograma.md', motivo: 'contenido marcado como placeholder' }]);
  });

  test('ignora "placeholder: true" si aparece en el cuerpo y no en el frontmatter', () => {
    const resultado = detectarProvisionales({
      contenidos: [{ ruta: 'a.md', texto: md('title: A', 'placeholder: true') }],
      imagenesProvisionales: [],
      datos: [],
    });
    expect(resultado).toEqual([]);
  });

  test('detecta cualquier imagen que siga en la carpeta de provisionales', () => {
    const resultado = detectarProvisionales({
      contenidos: [],
      imagenesProvisionales: ['tubos.jpg'],
      datos: [],
    });
    expect(resultado).toEqual([{ ruta: 'tubos.jpg', motivo: 'imagen provisional de Unsplash' }]);
  });

  test('detecta datos pendientes de confirmar marcados con PENDIENTE', () => {
    const resultado = detectarProvisionales({
      contenidos: [],
      imagenesProvisionales: [],
      datos: [{ ruta: 'site.ts', texto: "cif: 'G00000000', // PENDIENTE: confirmar" }],
    });
    expect(resultado).toEqual([{ ruta: 'site.ts', motivo: 'dato marcado como PENDIENTE' }]);
  });

  test('detecta fichas con revision.estado pendiente', () => {
    const texto = md('title: A\nrevision:\n  autor: "SALAC"\n  estado: "pendiente"');
    expect(detectarProvisionales({ contenidos: [{ ruta: 'a.md', texto }], imagenesProvisionales: [], datos: [] })).toEqual([
      { ruta: 'a.md', motivo: 'ficha pendiente de revisión por SALAC' },
    ]);
  });

  test('no marca fichas revisadas ni las que no declaran estado', () => {
    const contenidos = [
      { ruta: 'a.md', texto: md('title: A\nrevision:\n  estado: revisada') },
      { ruta: 'b.md', texto: md('title: B', 'estado: pendiente') },
    ];
    expect(detectarProvisionales({ contenidos, imagenesProvisionales: [], datos: [] })).toEqual([]);
  });

  test.each([
    ['con comentario', 'title: A\nrevision:\n  estado: pendiente # falta la firma'],
    ['en estilo de flujo', 'title: A\nrevision: { autor: x, estado: pendiente }'],
  ])('detecta el estado pendiente escrito %s', (_, frontmatter) => {
    const resultado = detectarProvisionales({ contenidos: [{ ruta: 'a.md', texto: md(frontmatter) }], imagenesProvisionales: [], datos: [] });
    expect(resultado).toEqual([{ ruta: 'a.md', motivo: 'ficha pendiente de revisión por SALAC' }]);
  });

  test('no confunde el estado de otros campos con el de la revisión', () => {
    const texto = md('title: A\nacreditacion:\n  estado: pendiente');
    expect(detectarProvisionales({ contenidos: [{ ruta: 'a.md', texto }], imagenesProvisionales: [], datos: [] })).toEqual([]);
  });
});
