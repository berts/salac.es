import { describe, expect, test } from 'vitest';
import { formatearFecha, formatearRango, separarEventos } from '../src/lib/fechas';

const d = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe('formatearFecha', () => {
  test('formatea en español con el mes en letra', () => {
    expect(formatearFecha(d('2026-12-05'))).toBe('5 de diciembre de 2026');
  });
});

describe('formatearRango', () => {
  test('sin fecha de fin devuelve un único día', () => {
    expect(formatearRango(d('2027-04-22'))).toBe('22 de abril de 2027');
  });

  test('mismo mes compacta los días', () => {
    expect(formatearRango(d('2027-02-10'), d('2027-02-12'))).toBe('10–12 de febrero de 2027');
  });

  test('meses distintos muestra ambos', () => {
    expect(formatearRango(d('2027-03-30'), d('2027-04-01'))).toBe('30 de marzo – 1 de abril de 2027');
  });
});

describe('separarEventos', () => {
  const hoy = d('2027-01-15');
  const ev = (id: string, inicio: string, fin?: string) => ({
    id,
    evento: { inicio: d(inicio), fin: fin ? d(fin) : undefined },
  });

  test('clasifica próximos (orden ascendente) y pasados (orden descendente)', () => {
    const { proximos, pasados } = separarEventos(
      [ev('a', '2027-03-01'), ev('b', '2026-11-01'), ev('c', '2027-02-01'), ev('d', '2026-12-01')],
      hoy,
    );
    expect(proximos.map((e) => e.id)).toEqual(['c', 'a']);
    expect(pasados.map((e) => e.id)).toEqual(['d', 'b']);
  });

  test('un evento en curso (fin posterior a hoy) sigue siendo próximo', () => {
    const { proximos } = separarEventos([ev('x', '2027-01-14', '2027-01-16')], hoy);
    expect(proximos.map((e) => e.id)).toEqual(['x']);
  });

  test('no modifica el array original', () => {
    const lista = [ev('a', '2027-03-01'), ev('c', '2027-02-01')];
    const copia = [...lista];
    separarEventos(lista, hoy);
    expect(lista).toEqual(copia);
  });
});
