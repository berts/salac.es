import { describe, expect, test } from 'vitest';
import { agruparPorLetra, letraInicial, normalizar, ordenarEs, slugificar } from '../src/lib/catalogo';

describe('normalizar', () => {
  test('quita tildes, diéresis y mayúsculas pero conserva la ñ', () => {
    expect(normalizar('Ácido ÚRICO')).toBe('acido urico');
    expect(normalizar('Pingüino')).toBe('pinguino');
    expect(normalizar('Señal')).toBe('señal');
  });
});

describe('letraInicial', () => {
  test('agrupa vocales acentuadas con su letra', () => {
    expect(letraInicial('Ácido úrico')).toBe('A');
  });
  test('la Ñ es una letra propia', () => {
    expect(letraInicial('Ñame')).toBe('Ñ');
  });
  test('cifras y símbolos van a #', () => {
    expect(letraInicial('17-hidroxiprogesterona')).toBe('#');
    expect(letraInicial('(1-3)-beta-D-glucano')).toBe('#');
  });
});

describe('ordenarEs', () => {
  test('ordena según el español sin mutar el original', () => {
    const lista = [{ t: 'Ñame' }, { t: 'Zinc' }, { t: 'Ácido úrico' }, { t: 'Nitrógeno' }, { t: 'albúmina' }];
    const copia = structuredClone(lista);
    expect(ordenarEs(lista, (x) => x.t).map((x) => x.t)).toEqual(['Ácido úrico', 'albúmina', 'Nitrógeno', 'Ñame', 'Zinc']);
    expect(lista).toEqual(copia);
  });
});

describe('agruparPorLetra', () => {
  test('devuelve grupos ordenados, con # al final', () => {
    const grupos = agruparPorLetra([{ t: 'Glucosa' }, { t: '17-OH' }, { t: 'Amilasa' }, { t: 'Albúmina' }], (x) => x.t);
    expect(grupos.map((g) => g.letra)).toEqual(['A', 'G', '#']);
    expect(grupos[0].elementos.map((x) => x.t)).toEqual(['Albúmina', 'Amilasa']);
  });
});

describe('slugificar', () => {
  test('genera slugs estables y legibles', () => {
    expect(slugificar('Anticuerpos antinucleares (ANA)')).toBe('anticuerpos-antinucleares-ana');
    expect(slugificar('  Ácido úrico  ')).toBe('acido-urico');
    expect(slugificar('Proteína C reactiva (PCR) — alta sensibilidad')).toBe('proteina-c-reactiva-pcr-alta-sensibilidad');
    expect(slugificar('Año')).toBe('ano');
  });
});

import { indiceDeEnfermedades } from '../src/lib/enfermedades';

describe('indiceDeEnfermedades', () => {
  const p = (id: string, title: string, enfermedades: string[]) => ({ id, data: { title, enfermedades } });

  test('invierte la relación y fusiona variantes con distinta tilde o mayúscula', () => {
    const indice = indiceDeEnfermedades([
      p('glucosa', 'Glucosa', ['Diabetes']),
      p('hba1c', 'Hemoglobina glicada', ['diabetes', 'Anemia']),
      p('hemograma', 'Hemograma', ['Anemia']),
    ]);
    expect(indice.map((e) => e.id)).toEqual(['anemia', 'diabetes']);
    expect(indice[1].pruebas.map((x) => x.id)).toEqual(['glucosa', 'hba1c']);
  });
});

import { conPruebasSuficientes } from '../src/lib/enfermedades';

describe('conPruebasSuficientes', () => {
  const entrada = (id: string, pruebas: number) => ({ id, nombre: id, pruebas: Array.from({ length: pruebas }, (_, i) => ({ id: `${id}-${i}` })) });

  test('deja fuera las enfermedades con una sola prueba publicada', () => {
    const indice = [entrada('anemia', 3), entrada('bioterrorismo', 1), entrada('diabetes', 2)];
    expect(conPruebasSuficientes(indice).map((e) => e.id)).toEqual(['anemia', 'diabetes']);
  });
});

import { primeraFrase } from '../src/lib/catalogo';

describe('primeraFrase', () => {
  test('devuelve la primera frase completa', () => {
    expect(primeraFrase('El hemograma evalúa las células. Sirve para mucho.')).toBe('El hemograma evalúa las células.');
  });
  test('no corta en abreviaturas ni decimales', () => {
    expect(primeraFrase('Mide la vit. B12 a 1.5 mg en el suero. Otra.')).toBe('Mide la vit. B12 a 1.5 mg en el suero.');
  });
  test('quita los puntos suspensivos de un resumen recortado', () => {
    expect(primeraFrase('Texto sin punto final que fue recortado…')).toBe('Texto sin punto final que fue recortado…');
    expect(primeraFrase('Una frase. Y otra recortada…')).toBe('Una frase.');
  });
  test('si la frase es muy larga, recorta por palabra', () => {
    const larga = `${'palabra '.repeat(60)}fin.`;
    const r = primeraFrase(larga, 100);
    expect(r.length).toBeLessThanOrEqual(101);
    expect(r.endsWith('…')).toBe(true);
  });
});
