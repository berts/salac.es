import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import sitemap from '@astrojs/sitemap';
import { guardiaDeLanzamiento } from './scripts/guardia-lanzamiento.mjs';
import { infoCompilacion } from './scripts/info-compilacion.mjs';
import { imagenesOg } from './scripts/og/integracion.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import { terminosEnListas } from './src/lib/terminos-en-listas.mjs';

/**
 * PUBLIC_LANZADO=true solo en el entorno de producción de Cloudflare Pages
 * cuando la Sociedad haya entregado el contenido definitivo. Activa:
 *  - la indexación en buscadores (sin él, todas las páginas llevan noindex)
 *  - la guardia que hace fallar el build si queda contenido provisional
 */
// Misma resolución que import.meta.env (variables de entorno + ficheros .env*),
// para que indexación y guardia nunca discrepen.
const entorno = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');
const lanzado = (process.env.PUBLIC_LANZADO ?? entorno.PUBLIC_LANZADO) === 'true';

export default defineConfig({
  site: 'https://www.salac.es',
  trailingSlash: 'ignore',
  integrations: [sitemap(), guardiaDeLanzamiento({ activa: lanzado }), imagenesOg()],
  build: { format: 'directory' },
  markdown: { processor: satteri({ hastPlugins: [terminosEnListas] }) },
  // Scripts siempre como fichero externo: permite una CSP estricta (script-src 'self').
  vite: { build: { assetsInlineLimit: 0 }, define: infoCompilacion() },
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
});
