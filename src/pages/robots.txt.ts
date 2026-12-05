import type { APIRoute } from 'astro';

// Hasta el lanzamiento se bloquea todo (vistas previas de Cloudflare incluidas).
export const GET: APIRoute = ({ site }) => {
  const lanzado = import.meta.env.PUBLIC_LANZADO === 'true';
  const cuerpo = lanzado
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
