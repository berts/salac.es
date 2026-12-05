import { describe, expect, test } from 'vitest';
import { marcarTermino } from '../src/lib/terminos-en-listas.mjs';

const texto = (value) => ({ type: 'text', value });
const el = (tagName, children) => ({ type: 'element', tagName, properties: {}, children });

describe('marcarTermino', () => {
  test('pone en negrita el término inicial sin mutar el original', () => {
    const li = el('li', [texto('Plaquetas: ayudan a coagular.')]);
    const copia = structuredClone(li);
    expect(marcarTermino(li).children).toEqual([el('strong', [texto('Plaquetas:')]), texto(' ayudan a coagular.')]);
    expect(li).toEqual(copia);
  });

  test('funciona en listas holgadas (li > p)', () => {
    const li = el('li', [el('p', [texto('Hematíes o eritrocitos: transportan oxígeno.')])]);
    expect(marcarTermino(li).children[0].children[0]).toEqual(el('strong', [texto('Hematíes o eritrocitos:')]));
  });

  test('no actúa con frases largas, sin dos puntos o con formato inicial', () => {
    const largo = 'Esta frase es demasiado larga para ser un término porque supera el límite fijado: resto';
    expect(marcarTermino(el('li', [texto(largo)]))).toBeNull();
    expect(marcarTermino(el('li', [texto('Sin dos puntos.')]))).toBeNull();
    expect(marcarTermino(el('li', [el('a', [texto('Hemoglobina')]), texto(' (Hb): proteína.')]))).toBeNull();
  });
});
