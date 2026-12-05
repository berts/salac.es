import { describe, expect, test } from 'vitest';
import { esPublicada } from '../src/lib/publicacion';

const LTO = { fuente: 'labtestsonline' as const };

describe('esPublicada', () => {
  test('publica las fichas redactadas por SALAC', () => {
    expect(esPublicada({ origen: { fuente: 'salac' } })).toBe(true);
  });

  test('publica las fichas de Lab Tests Online adaptadas por SALAC', () => {
    expect(esPublicada({ origen: { ...LTO, adaptada: true } })).toBe(true);
  });

  test('no publica las fichas importadas sin adaptar', () => {
    expect(esPublicada({ origen: { ...LTO, adaptada: false } })).toBe(false);
  });
});
