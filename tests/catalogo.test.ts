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
