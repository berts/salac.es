// Capturas de revisión visual en los anchos de referencia (no forma parte del build).
// Uso: node scripts/capturas.mjs <carpeta-salida> [ruta...]
import { chromium } from '@playwright/test';

const [salida = 'capturas', ...rutas] = process.argv.slice(2);
const ANCHOS = [375, 768, 1440];
const navegador = await chromium.launch();
for (const ruta of rutas.length ? rutas : ['/']) {
  for (const ancho of ANCHOS) {
    const pagina = await navegador.newPage({ viewport: { width: ancho, height: 900 } });
    await pagina.goto(`http://localhost:4321${ruta}`, { waitUntil: 'networkidle' });
    await pagina.waitForTimeout(900);
    const nombre = `${ruta.replaceAll('/', '_') || 'inicio'}-${ancho}.png`;
    await pagina.screenshot({ path: `${salida}/${nombre}`, fullPage: true });
    await pagina.close();
  }
}
await navegador.close();
