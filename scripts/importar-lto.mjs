// Importa la exportación de Lab Tests Online España facilitada por SEMEDLAB.
// Uso: npm run importar:lto -- <exportacion.json> [--seco]
//   --seco  muestra lo que haría sin escribir ficheros.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformarExportacion } from './lto/transformar.mjs';

const DIR_PRUEBAS = fileURLToPath(new URL('../src/content/pruebas/', import.meta.url));

async function fichasExistentes() {
  const ficheros = (await readdir(DIR_PRUEBAS)).filter((f) => f.endsWith('.md'));
  const pares = await Promise.all(
    ficheros.map(async (f) => {
      const texto = await readFile(join(DIR_PRUEBAS, f), 'utf8');
      const fuente = /fuente:\s*"?labtestsonline"?/.test(texto) ? 'labtestsonline' : 'salac';
      const adaptada = /^\s*adaptada:\s*true\s*$/m.test(texto);
      const actualizado = texto.match(/^\s*actualizado:\s*"?(\d{4}-\d{2}-\d{2})/m)?.[1];
      return [f.replace(/\.md$/, ''), { fuente, adaptada, actualizado }];
    }),
  );
  return new Map(pares);
}

const [ruta, ...opciones] = process.argv.slice(2);
if (!ruta) {
  console.error('Uso: npm run importar:lto -- <exportacion.json> [--seco]');
  process.exit(2);
}
const seco = opciones.includes('--seco');

try {
  const datos = JSON.parse(await readFile(ruta, 'utf8'));
  if (!Array.isArray(datos)) throw new Error('La exportación debe ser un array JSON de pruebas.');
  const existentes = await fichasExistentes();
  const { fichas, avisos } = transformarExportacion(datos, existentes);

  if (!seco) await Promise.all(fichas.map((f) => writeFile(join(DIR_PRUEBAS, `${f.id}.md`), f.contenido)));

  const nuevas = fichas.filter((f) => !existentes.has(f.id)).length;
  console.log(`${seco ? '[seco] ' : ''}${fichas.length} fichas (${nuevas} nuevas, ${fichas.length - nuevas} actualizadas).`);
  for (const aviso of avisos) console.warn(`  aviso · ${aviso}`);
  if (!seco) console.log('Siguiente paso: npm run build (valida esquema y referencias).');
} catch (error) {
  console.error(`Importación cancelada: ${error.message}`);
  process.exitCode = 1;
}
