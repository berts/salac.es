// Valida las fichas adaptadas por SALAC (origen.adaptada: true) contra las reglas
// mecánicas de docs/guia-de-fichas.md. Uso: npm run check:fichas
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMMIT_BASE, CORRECCIONES, PANORAMICAS, origenDe, validarFicha } from './fichas/validar.mjs';

const CARPETA = 'src/content/pruebas';

const fichas = readdirSync(CARPETA)
  .filter((nombre) => nombre.endsWith('.md'))
  .map((nombre) => {
    const ruta = join(CARPETA, nombre);
    const texto = readFileSync(ruta, 'utf8');
    return { id: nombre.replace(/\.md$/, ''), ruta, texto, ...origenDe(texto) };
  });

const adaptadas = fichas.filter(({ adaptada }) => adaptada);
const publicadas = new Set(fichas.filter(({ publicada }) => publicada).map(({ id }) => id));

const original = (ruta) => {
  try {
    return execFileSync('git', ['show', `${COMMIT_BASE}:${ruta}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    throw new Error(`No se pudo leer el original de ${ruta} en ${COMMIT_BASE}: ${error.stderr || error.message}`);
  }
};

const incumplimientos = adaptadas.flatMap(({ id, ruta, texto }) =>
  validarFicha({ id, texto, original: original(ruta), publicadas, panoramicas: PANORAMICAS, correcciones: CORRECCIONES }).map((motivo) => `${id}: ${motivo}`),
);

for (const linea of incumplimientos) console.error(linea);
console.log(`${adaptadas.length} fichas adaptadas, ${incumplimientos.length} incumplimientos`);
process.exit(incumplimientos.length > 0 ? 1 : 0);
