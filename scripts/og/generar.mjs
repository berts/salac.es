// Dibuja la imagen Open Graph de una página: satori compone el SVG y sharp lo pasa a PNG.
// Fuentes locales (@fontsource): la web no depende de ningún CDN, tampoco al compilar.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { ALTO_OG, ANCHO_OG, recortar } from '../../src/lib/og.mjs';

const resolver = createRequire(import.meta.url);

// Mismos valores que src/styles/tokens.css (satori no lee variables CSS)
const COLOR = { fondo: '#f5f8f7', tinta: '#12343b', tintaSuave: '#44606a', acento: '#0f6c74', linea: '#d3dedc' };
// Tapones en el orden de extracción (citrato → suero → heparina → EDTA → fluoruro)
const TAPONES = ['#5aa9d6', '#e0ad2e', '#2e8a5e', '#8d6cc0', '#8f999e'];

const MARGEN = 72;
const MAX_TITULO = 90;
// Dos líneas de descripción como mucho
const MAX_DESCRIPCION = 118;
const TITULO_LARGO = 42;

const FUENTES = [
  { name: 'Young Serif', weight: 400, fichero: '@fontsource/young-serif/files/young-serif-latin-400-normal.woff' },
  { name: 'Atkinson', weight: 400, fichero: '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-400-normal.woff' },
  { name: 'Atkinson', weight: 700, fichero: '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-700-normal.woff' },
];

let fuentesCargadas;
const cargarFuentes = () =>
  (fuentesCargadas ??= Promise.all(
    FUENTES.map(async ({ fichero, ...fuente }) => ({ ...fuente, style: 'normal', data: await readFile(resolver.resolve(fichero)) })),
  ));

const caja = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

const marca = () =>
  caja({ alignItems: 'center', gap: 20 }, [
    caja(
      { gap: 6 },
      TAPONES.map((color) => caja({ width: 14, height: 44, borderRadius: 4, background: color })),
    ),
    caja({ flexDirection: 'column' }, [
      caja({ fontFamily: 'Young Serif', fontSize: 40, lineHeight: 1, color: COLOR.tinta }, 'SALAC'),
      caja({ fontSize: 20, color: COLOR.tintaSuave, marginTop: 6 }, 'Sociedad Aragonesa de Laboratorio Clínico'),
    ]),
  ]);

const texto = ({ titulo, descripcion, etiqueta }) =>
  caja({ flexDirection: 'column', gap: 24 }, [
    ...(etiqueta
      ? [caja({ fontSize: 24, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: COLOR.acento }, etiqueta)]
      : []),
    caja(
      { fontFamily: 'Young Serif', fontSize: titulo.length > TITULO_LARGO ? 60 : 80, lineHeight: 1.08, color: COLOR.tinta },
      recortar(titulo, MAX_TITULO),
    ),
    ...(descripcion ? [caja({ fontSize: 30, lineHeight: 1.4, color: COLOR.tintaSuave, maxWidth: 940 }, recortar(descripcion, MAX_DESCRIPCION))] : []),
  ]);

// La «gradilla»: una banda con los cinco colores de tapón, firma visual de la web
const gradilla = () =>
  caja(
    { height: 18 },
    TAPONES.map((color) => caja({ flex: 1, background: color })),
  );

/**
 * @param {{ titulo: string, descripcion?: string, etiqueta?: string }} pagina
 * @returns {Promise<Buffer>} PNG de 1200 × 630
 */
export async function generarImagenOg(pagina) {
  const arbol = caja({ width: ANCHO_OG, height: ALTO_OG, flexDirection: 'column', background: COLOR.fondo, fontFamily: 'Atkinson' }, [
    caja({ flex: 1, flexDirection: 'column', justifyContent: 'space-between', padding: `${MARGEN}px ${MARGEN}px 56px` }, [
      marca(),
      texto(pagina),
    ]),
    gradilla(),
  ]);
  const svg = await satori(arbol, { width: ANCHO_OG, height: ALTO_OG, fonts: await cargarFuentes() });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
