// Importa la exportación de Lab Tests Online España facilitada por SEMEDLAB.
// Uso: npm run importar:lto -- <exportacion.json | descarga.json> [--seco]
//   --seco  muestra lo que haría sin escribir ficheros.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformarExportacion } from './lto/transformar.mjs';
import { convertirDescarga } from './lto/desde-web.mjs';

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
  // Dos formatos: el contrato de docs/importacion-lto.md (array) o la descarga de la web ({ tests: [...] })
  const previos = [];
  let registros = datos;
  if (!Array.isArray(datos)) {
    const convertido = convertirDescarga(datos);
    registros = convertido.registros;
    previos.push(...convertido.avisos);
    console.log(`Descarga de Lab Tests Online: ${registros.length} fichas.`);
  }
  const existentes = await fichasExistentes();
  const resultado = transformarExportacion(registros, existentes);
  const fichas = resultado.fichas;
  const avisos = [...previos, ...resultado.avisos];

  if (!seco) await Promise.all(fichas.map((f) => writeFile(join(DIR_PRUEBAS, `${f.id}.md`), f.contenido)));

  const nuevas = fichas.filter((f) => !existentes.has(f.id)).length;
  console.log(`${seco ? '[seco] ' : ''}${fichas.length} fichas (${nuevas} nuevas, ${fichas.length - nuevas} actualizadas).`);
  for (const aviso of avisos) console.warn(`  aviso · ${aviso}`);
  if (!seco) console.log('Siguiente paso: npm run build (valida esquema y referencias).');
} catch (error) {
  console.error(`Importación cancelada: ${error.message}`);
  process.exitCode = 1;
}
