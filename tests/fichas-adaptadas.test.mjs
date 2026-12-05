import { describe, expect, test } from 'vitest';
import { origenDe } from '../scripts/fichas/validar.mjs';

const md = (frontmatter) => `---\n${frontmatter}\n---\n\nTexto.\n`;

describe('origenDe', () => {
  test('reconoce una ficha adaptada aunque la línea lleve comentario', () => {
    expect(origenDe(md('origen:\n  fuente: labtestsonline\n  adaptada: true # revisada en diciembre'))).toEqual({ adaptada: true, publicada: true });
  });

  test('una ficha de SALAC es publicada pero no adaptada', () => {
    expect(origenDe(md('origen: { fuente: salac }'))).toEqual({ adaptada: false, publicada: true });
  });

  test('una ficha importada sin adaptar no es ninguna de las dos cosas', () => {
    expect(origenDe(md('origen:\n  fuente: labtestsonline\n  adaptada: false'))).toEqual({ adaptada: false, publicada: false });
  });
});
