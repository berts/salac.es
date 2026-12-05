import { describe, expect, test } from 'vitest';
import { transformarExportacion } from '../scripts/lto/transformar.mjs';

const registro = (extra = {}) => ({
  titulo: 'Ácido úrico',
  alias: ['Urato'],
  resumen: 'Mide la concentración de ácido úrico en sangre u orina para estudiar la gota y la función renal.',
  url: 'https://www.labtestsonline.es/tests/acido-urico',
  actualizado: '2024-03-01',
  aspectosGenerales: {
    porQue: '<p>Para <strong>detectar</strong> niveles altos.</p>',
    cuando: '<p>Ante dolor articular.</p>',
    muestra: '<p>Sangre venosa.</p>',
    preparacion: '<p>Ninguna.</p>',
  },
  queSeAnaliza: '<p>El ácido úrico es un producto de desecho.</p>',
  preguntasComunes: [{ pregunta: '¿Qué significa el resultado?', respuesta: '<p>Depende del contexto.</p>' }],
  relacionadas: ['Creatinina', 'prueba-inexistente'],
  enfermedades: ['Gota'],
  ...extra,
});

const existentes = new Map([
  ['creatinina', { fuente: 'labtestsonline' }],
  ['hemograma', { fuente: 'salac' }],
]);

describe('transformarExportacion', () => {
  test('genera una ficha Markdown con frontmatter válido y secciones del modelo LTO', () => {
    const { fichas, avisos } = transformarExportacion([registro()], existentes);
    expect(fichas).toHaveLength(1);
    const [ficha] = fichas;
    expect(ficha.id).toBe('acido-urico');
    expect(ficha.contenido).toMatch(/^---\ntitle: "Ácido úrico"\n/);
    expect(ficha.contenido).toContain('porQue: "Para detectar niveles altos."');
    expect(ficha.contenido).toContain('fuente: "labtestsonline"');
    expect(ficha.contenido).toContain('## ¿Qué es lo que se analiza?\n\nEl ácido úrico es un producto de desecho.');
    expect(ficha.contenido).toContain('## Preguntas comunes\n\n### ¿Qué significa el resultado?\n\nDepende del contexto.');
    expect(avisos).toContain('acido-urico: relacionada desconocida «prueba-inexistente», se omite');
  });

  test('resuelve relacionadas por título o slug y descarta las desconocidas', () => {
    const { fichas } = transformarExportacion([registro()], existentes);
    expect(fichas[0].contenido).toContain('relacionadas: ["creatinina"]');
  });

  test('no sobrescribe fichas redactadas por SALAC', () => {
    const { fichas, avisos } = transformarExportacion([registro({ titulo: 'Hemograma' })], existentes);
    expect(fichas).toHaveLength(0);
    expect(avisos).toContain('hemograma: ya existe una ficha propia de SALAC, no se sobrescribe');
  });

  test('rechaza registros que no cumplen el contrato indicando cuál y por qué', () => {
    expect(() => transformarExportacion([registro({ url: 'no-es-url' })], existentes)).toThrow(/registro 1 \(Ácido úrico\).*url/s);
  });

  test('escapa comillas y saltos de línea en el frontmatter', () => {
    const { fichas } = transformarExportacion([registro({ resumen: 'Texto con "comillas" y\nsalto de línea suficiente para validar.' })], existentes);
    expect(fichas[0].contenido).toContain('description: "Texto con \\"comillas\\" y salto de línea suficiente para validar."');
  });

  test('no sobrescribe fichas adaptadas y avisa si el original es más reciente', () => {
    const adaptadas = new Map([['acido-urico', { fuente: 'labtestsonline', adaptada: true, actualizado: '2023-06-01' }]]);
    const { fichas, avisos } = transformarExportacion([registro()], adaptadas);
    expect(fichas).toHaveLength(0);
    expect(avisos).toContain(
      'acido-urico: ficha adaptada por SALAC (basada en el original de 2023-06-01); el original se actualizó el 2024-03-01, conviene revisar la adaptación',
    );
  });

  test('una ficha adaptada al día no genera aviso de revisión', () => {
    const adaptadas = new Map([['acido-urico', { fuente: 'labtestsonline', adaptada: true, actualizado: '2024-03-01' }]]);
    const { fichas, avisos } = transformarExportacion([registro()], adaptadas);
    expect(fichas).toHaveLength(0);
    expect(avisos.filter((a) => a.startsWith('acido-urico:') && !a.includes('relacionada'))).toEqual([
      'acido-urico: ficha adaptada por SALAC, no se sobrescribe',
    ]);
  });
});


describe('transformarExportacion · formato flexible', () => {
  const base = {
    titulo: 'Prueba libre',
    resumen: 'Registro inventado sin las cuatro preguntas fijas, solo con secciones libres.',
    url: 'https://www.labtestsonline.es/tests/prueba-libre',
    actualizado: '2025-01-01',
    formato: 'markdown',
  };

  test('admite secciones libres y omite «general» si no hay aspectos generales', () => {
    const { fichas } = transformarExportacion(
      [{ ...base, secciones: [{ contenido: 'Introducción.' }, { titulo: 'Detalles', contenido: '- uno\n- dos' }] }],
      new Map(),
    );
    const c = fichas[0].contenido;
    expect(c).not.toContain('general:');
    expect(c).toContain('---\n\nIntroducción.\n\n## Detalles\n\n- uno\n- dos\n');
  });

  test('incluye solo los aspectos generales presentes', () => {
    const { fichas } = transformarExportacion([{ ...base, aspectosGenerales: { muestra: 'Sangre.' } }], new Map());
    expect(fichas[0].contenido).toContain('general:\n  muestra: "Sangre."\nrelacionadas');
  });

  test('rechaza una ficha sin contenido', () => {
    expect(() => transformarExportacion([base], new Map())).toThrow(/sin contenido|no tiene contenido/);
  });
});
