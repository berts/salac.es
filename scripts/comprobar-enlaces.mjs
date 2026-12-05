// Comprueba que todos los enlaces internos de dist/ apuntan a una página existente.
// Uso: npm run build && npm run check:enlaces
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const paginas = [];
(function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) recorrer(ruta);
    else if (ruta.endsWith('.html')) paginas.push(ruta);
  }
})(DIST);

const existe = (url) => {
  const destino = join(DIST, decodeURI(url));
  return existsSync(destino) && (statSync(destino).isFile() || existsSync(join(destino, 'index.html')));
};

const rotos = [];
let total = 0;
for (const pagina of paginas) {
  for (const [, url] of readFileSync(pagina, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) {
    total += 1;
    if (!existe(url)) rotos.push(`${pagina} → ${url}`);
  }
}
console.log(`${paginas.length} páginas, ${total} enlaces internos, ${rotos.length} rotos.`);
for (const r of rotos.slice(0, 50)) console.error(`  ${r}`);
if (rotos.length) process.exit(1);
