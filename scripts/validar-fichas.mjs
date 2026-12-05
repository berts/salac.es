// Valida las fichas adaptadas por SALAC (origen.adaptada: true) contra las reglas
// mecánicas de docs/guia-de-fichas.md. Uso: npm run check:fichas
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMMIT_BASE, PANORAMICAS, validarFicha } from './fichas/validar.mjs';

const CARPETA = 'src/content/pruebas';
const ADAPTADA = /^\s+adaptada:\s*true\s*$/m;
const DE_SALAC = /^\s+fuente:\s*["']?salac["']?\s*$/m;

const fichas = readdirSync(CARPETA)
  .filter((nombre) => nombre.endsWith('.md'))
  .map((nombre) => ({ id: nombre.replace(/\.md$/, ''), ruta: join(CARPETA, nombre), texto: readFileSync(join(CARPETA, nombre), 'utf8') }));

const adaptadas = fichas.filter(({ texto }) => ADAPTADA.test(texto));
const publicadas = new Set(fichas.filter(({ texto }) => ADAPTADA.test(texto) || DE_SALAC.test(texto)).map(({ id }) => id));

const original = (ruta) => {
  try {
    return execFileSync('git', ['show', `${COMMIT_BASE}:${ruta}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    throw new Error(`No se pudo leer el original de ${ruta} en ${COMMIT_BASE}: ${error.stderr || error.message}`);
  }
};

const incumplimientos = adaptadas.flatMap(({ id, ruta, texto }) =>
  validarFicha({ id, texto, original: original(ruta), publicadas, panoramicas: PANORAMICAS }).map((motivo) => `${id}: ${motivo}`),
);

for (const linea of incumplimientos) console.error(linea);
console.log(`${adaptadas.length} fichas adaptadas, ${incumplimientos.length} incumplimientos`);
process.exit(incumplimientos.length > 0 ? 1 : 0);
