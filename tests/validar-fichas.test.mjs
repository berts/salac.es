import { describe, expect, test } from 'vitest';
import { validarFicha } from '../scripts/fichas/validar.mjs';

const CATALOGO = '/recursos/pruebas-de-laboratorio/catalogo';
const LTO = { titulo: 'Lab Tests Online España', url: 'https://www.labtestsonline.es/tests/ferritina' };
const MEDLINE = { titulo: 'MedlinePlus', url: 'https://medlineplus.gov/spanish/pruebas-de-laboratorio/prueba-de-ferritina/' };
const NHS = { titulo: 'NHS', url: 'https://www.nhs.uk/conditions/ferritin-test/' };

const FRONTMATTER_BASE = {
  title: 'Ferritina',
  alias: ['Ferritina sérica'],
  description: 'La ferritina es la proteína que almacena el hierro en el organismo.',
  general: { porQue: 'Para conocer las reservas de hierro.', muestra: 'Sangre venosa.' },
  relacionadas: ['hemograma'],
  enfermedades: ['Anemia'],
  origen: { fuente: 'labtestsonline', url: LTO.url, actualizado: '2024-12-22', adaptada: true },
  revision: { autor: 'SALAC (borrador pendiente de revisión)', fecha: '2026-12-05', estado: 'pendiente', fuentes: [LTO, MEDLINE, NHS] },
};

const CUERPO_BASE = [
  '## Qué se analiza',
  'La ferritina almacena hierro. El tubo se envía al laboratorio para su estudio y titulación.',
  '## Para qué se solicita',
  `Se solicita junto con el [hemograma](${CATALOGO}/hemograma/).`,
  '## Qué puede indicar el resultado',
  'Los valores bajos orientan hacia unas reservas escasas.',
  '## Qué puede influir en el resultado',
  'La inflamación puede elevarla.',
].join('\n\n');

const palabras = (n) => Array.from({ length: n }, () => 'hierro').join(' ');
const ficha = (frontmatter, cuerpo = CUERPO_BASE) => `---\n${JSON.stringify(frontmatter)}\n---\n\n${cuerpo}\n`;
const con = (cambios) => ({ ...FRONTMATTER_BASE, ...cambios });
const ORIGINAL = ficha(con({ origen: { ...FRONTMATTER_BASE.origen, adaptada: false } }), '## ¿Qué es lo que se analiza?\n\nTexto original.');

const validar = ({ frontmatter = FRONTMATTER_BASE, cuerpo = CUERPO_BASE, id = 'ferritina', panoramicas = new Set() } = {}) =>
  validarFicha({
    id,
    texto: ficha(frontmatter, cuerpo),
    original: ORIGINAL,
    publicadas: new Set(['ferritina', 'hemograma']),
    panoramicas,
  });

const motivos = (opciones) => validar(opciones).join(' | ');

describe('validarFicha', () => {
  test('acepta una ficha adaptada correcta', () => {
    expect(validar()).toEqual([]);
  });

  describe('encabezados', () => {
    test('rechaza si falta un apartado obligatorio', () => {
      expect(motivos({ cuerpo: CUERPO_BASE.replace('## Para qué se solicita', 'Texto') })).toContain('encabezados');
    });

    test('rechaza los apartados en otro orden', () => {
      const cuerpo = CUERPO_BASE.replace('## Qué se analiza', '## X').replace('## Para qué se solicita', '## Qué se analiza').replace('## X', '## Para qué se solicita');
      expect(motivos({ cuerpo })).toContain('encabezados');
    });

    test('rechaza «Preguntas comunes»', () => {
      expect(motivos({ cuerpo: `${CUERPO_BASE}\n\n## Preguntas comunes\n\nTexto.` })).toContain('encabezados');
    });

    test('acepta la ficha sin el apartado opcional', () => {
      expect(validar({ cuerpo: CUERPO_BASE.split('## Qué puede influir')[0] })).toEqual([]);
    });

    test('una ficha panorámica admite encabezados libres', () => {
      const cuerpo = '## Qué son\n\nTexto.\n\n## Para qué sirven\n\nTexto.';
      expect(validar({ cuerpo, panoramicas: new Set(['ferritina']) })).toEqual([]);
    });
  });

  describe('longitud', () => {
    test('rechaza un cuerpo de más de 650 palabras', () => {
      expect(motivos({ cuerpo: `${CUERPO_BASE}\n\n${palabras(650)}` })).toContain('palabras');
    });

    test('admite un cuerpo de entre 600 y 650 palabras', () => {
      expect(validar({ cuerpo: `${CUERPO_BASE}\n\n${palabras(580)}` })).toEqual([]);
    });

    test('una panorámica admite hasta 800', () => {
      const cuerpo = `## Qué son\n\n${palabras(700)}`;
      expect(validar({ cuerpo, panoramicas: new Set(['ferritina']) })).toEqual([]);
      expect(motivos({ cuerpo: `## Qué son\n\n${palabras(801)}`, panoramicas: new Set(['ferritina']) })).toContain('palabras');
    });

    test('rechaza una description de más de 260 caracteres', () => {
      expect(motivos({ frontmatter: con({ description: 'a'.repeat(261) }) })).toContain('description');
    });
  });

  describe('tono', () => {
    test.each(['Cuando el paciente presenta anemia.', 'Pacientes con anemia.'])('rechaza «paciente»: %s', (frase) => {
      expect(motivos({ cuerpo: `${CUERPO_BASE}\n\n${frase}` })).toContain('paciente');
    });

    test.each(['Consulte usted el resultado.', 'Pregunta a tu médico.', 'Es posible que te pidan ayuno.', 'Tú decides.'])(
      'rechaza el tuteo y el usted: %s',
      (frase) => {
        expect(motivos({ cuerpo: `${CUERPO_BASE}\n\n${frase}` })).toContain('tuteo');
      },
    );

    test('aplica el tono también a los aspectos generales', () => {
      const general = { ...FRONTMATTER_BASE.general, porQue: 'Para saber si el paciente tiene anemia.' };
      expect(motivos({ frontmatter: con({ general }) })).toContain('paciente');
    });

    test.each(['Se mide en 120 mg/dL.', 'Por encima de 4,5 mUI/L.', 'Menos de 0.5 ng/mL.'])('rechaza cifras con unidades: %s', (frase) => {
      expect(motivos({ cuerpo: `${CUERPO_BASE}\n\n${frase}` })).toContain('cifra');
    });

    test.each([
      'Un filtrado inferior a 60 mL/min/1,73 m² se considera bajo.',
      'Potasio de 5,5 mEq/L.',
      'Una T4 de 2 ng/dL.',
      'Una hemoglobina glicada superior al 6,5 %.',
      'Un colesterol por encima de 200 es alto.',
      'Plaquetas de 150 × 10^9/L.',
    ])('rechaza umbrales con otras unidades o sin unidad: %s', (frase) => {
      expect(motivos({ cuerpo: `${CUERPO_BASE}\n\n${frase}` })).toContain('cifra');
    });

    test.each([
      'Suele estudiarse antes de los 50 años.',
      'Se pide un ayuno de más de 8 horas.',
      'Varía hasta un 10 % entre un análisis y otro.',
      'Se espera al menos 6 semanas.',
      'Ocurre en menos de 1 de cada 10 personas.',
    ])('admite cifras que no son valores de laboratorio: %s', (frase) => {
      expect(validar({ cuerpo: `${CUERPO_BASE}\n\n${frase}` })).toEqual([]);
    });

    test('no confunde cifras sin unidad de laboratorio', () => {
      expect(validar({ cuerpo: `${CUERPO_BASE}\n\nSe recomienda un ayuno de 8 horas. Hay 3 tipos.` })).toEqual([]);
    });
  });

  describe('fuentes', () => {
    const conFuentes = (fuentes) => con({ revision: { ...FRONTMATTER_BASE.revision, fuentes } });

    test('rechaza menos de dos fuentes externas', () => {
      expect(motivos({ frontmatter: conFuentes([LTO, MEDLINE]) })).toContain('fuentes');
    });

    test('rechaza si no cita la ficha de Lab Tests Online', () => {
      expect(motivos({ frontmatter: conFuentes([MEDLINE, NHS]) })).toContain('fuentes');
    });

    test('rechaza una fuente externa sin URL', () => {
      expect(motivos({ frontmatter: conFuentes([LTO, MEDLINE, { titulo: 'Manual' }]) })).toContain('fuentes');
    });

    test('rechaza Wikipedia', () => {
      const wiki = { titulo: 'Ferritina', url: 'https://es.wikipedia.org/wiki/Ferritina' };
      expect(motivos({ frontmatter: conFuentes([LTO, MEDLINE, wiki]) })).toContain('fuentes');
    });
  });

  describe('campos que se conservan', () => {
    test.each([
      ['title', { title: 'Ferritina sérica' }],
      ['alias', { alias: [] }],
      ['relacionadas', { relacionadas: ['hemograma', 'hierro-serico'] }],
      ['enfermedades', { enfermedades: [] }],
      ['origen.url', { origen: { ...FRONTMATTER_BASE.origen, url: 'https://www.labtestsonline.es/tests/otra' } }],
      ['origen.actualizado', { origen: { ...FRONTMATTER_BASE.origen, actualizado: '2025-01-01' } }],
    ])('rechaza un cambio en %s', (campo, cambios) => {
      expect(motivos({ frontmatter: con(cambios) })).toContain(campo);
    });

    test('admite corregir una errata del original en un campo declarado como corrección', () => {
      const entrada = {
        id: 'ferritina',
        texto: ficha(con({ alias: ['Ferritina en suero'] })),
        original: ORIGINAL,
        publicadas: new Set(['ferritina', 'hemograma']),
        panoramicas: new Set(),
      };
      expect(validarFicha(entrada).join(' | ')).toContain('alias');
      expect(validarFicha({ ...entrada, correcciones: new Map([['ferritina', ['alias']]]) })).toEqual([]);
    });

    test('rechaza un aspecto general que el original no tenía', () => {
      const general = { ...FRONTMATTER_BASE.general, preparacion: 'Ayuno.' };
      expect(motivos({ frontmatter: con({ general }) })).toContain('general');
    });
  });

  describe('estado', () => {
    test('rechaza si no está marcada como adaptada', () => {
      expect(motivos({ frontmatter: con({ origen: { ...FRONTMATTER_BASE.origen, adaptada: false } }) })).toContain('adaptada');
    });

    test('rechaza si no declara el estado de revisión', () => {
      const { estado: _, ...revision } = FRONTMATTER_BASE.revision;
      expect(motivos({ frontmatter: con({ revision }) })).toContain('estado');
    });
  });

  describe('enlaces internos', () => {
    test('rechaza un enlace a una ficha no publicada', () => {
      expect(motivos({ cuerpo: `${CUERPO_BASE}\n\nVéase la [albúmina](${CATALOGO}/albumina/).` })).toContain('enlace');
    });
  });
});
