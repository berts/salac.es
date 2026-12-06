// Compone el informe de una tanda de fichas para la revisión de SALAC a partir del
// resultado del flujo de agentes (scripts/fichas/tanda-agentes.js).
// Uso: node scripts/fichas/informe-tanda.mjs <resultado.json> <número de tanda> <fecha> > docs/fichas-tanda-N-informe.md
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const [rutaResultado, tanda, fecha] = process.argv.slice(2);
if (!rutaResultado || !tanda || !fecha) {
  console.error('Uso: node scripts/fichas/informe-tanda.mjs <resultado.json> <número de tanda> <fecha>');
  process.exit(1);
}

// El fichero de salida del flujo envuelve el resultado en «result» (a veces como texto)
const desenvolver = (dato) => (dato.resultados ? dato : desenvolver(typeof dato.result === 'string' ? JSON.parse(dato.result) : dato.result));
const { resultados } = desenvolver(JSON.parse(readFileSync(rutaResultado, 'utf8')));

const enLinea = (texto) => (texto ?? '').replace(/\s*\n+\s*/g, ' ').trim();
const esNada = (texto) => /^ningun[oa]\.?$/i.test(enLinea(texto));
const tituloDe = (id) => parse(readFileSync(`src/content/pruebas/${id}.md`, 'utf8').match(/^---\n([\s\S]*?)\n---/)[1]).title;

const fichas = resultados.flatMap(({ grupo, notas, veredicto }) =>
  notas.map((nota) => ({ grupo, nota, veredicto: veredicto?.find(({ id }) => id === nota.id) })),
);
const contar = (gravedad) => fichas.filter(({ veredicto }) => veredicto?.gravedadMaxima === gravedad).length;
const sinHacer = fichas.filter(({ nota }) => !nota.hecha);
const sinVerificar = fichas.filter(({ nota, veredicto }) => nota.hecha && !veredicto);
const conUrlsCerradas = fichas.filter(({ veredicto }) => veredicto?.urlsNoAbiertas?.length);

const seccionDe = ({ nota, veredicto }) =>
  [
    `### ${tituloDe(nota.id)} (\`${nota.id}\`)`,
    ...(nota.hecha ? [] : ['- **No reescrita**: sigue sin publicar.']),
    `- **Fuentes externas**: ${nota.fuentesExternas.map(enLinea).join('; ') || 'ninguna'}.`,
    `- **Discrepancias con LTO**: ${enLinea(nota.discrepancias)}`,
    `- **Fuera a propósito**: ${enLinea(nota.omitido)}`,
    `- **Dudas del redactor**: ${enLinea(nota.dudas)}`,
    ...(veredicto
      ? [
          `- **Verificación** (peor problema encontrado: ${veredicto.gravedadMaxima}): ${enLinea(veredicto.cambios)}`,
          ...(esNada(veredicto.sinResolver) ? [] : [`- **Queda sin resolver**: ${enLinea(veredicto.sinResolver)}`]),
          ...(veredicto.urlsNoAbiertas.length ? [`- **URL que no se pudieron abrir**: ${veredicto.urlsNoAbiertas.join(', ')}`] : []),
          `- **Dudas del verificador para SALAC**: ${enLinea(veredicto.dudasParaSalac)}`,
        ]
      : ['- **Verificación**: NO REALIZADA.']),
  ].join('\n');

const cabecera = `# Fichas, tanda ${tanda}: informe para la revisión de SALAC

Fecha: ${fecha} · ${fichas.length - sinHacer.length} fichas reescritas según [\`guia-de-fichas.md\`](guia-de-fichas.md). Todas están publicadas con el aviso «Borrador pendiente de revisión por SALAC» (\`revision.estado: pendiente\`).

## Cómo se han hecho

1. Un agente redactor por grupo temático reescribió cada ficha a partir del original de Lab Tests Online España (LTO) y de fuentes externas que abrió y leyó.
2. Un agente verificador distinto abrió las URL citadas, contrastó el texto con ellas y con el original, y corrigió lo objetivo. Lo que es cuestión de criterio clínico no lo decidió: está en «Dudas del verificador para SALAC».
3. Validación automática de la forma (\`npm run check:fichas\`).

Resultado de la verificación, por el peor problema encontrado en cada ficha (corregido salvo que se indique «Queda sin resolver»): alta, ${contar('alta')}; media, ${contar('media')}; baja, ${contar('baja')}; ninguna, ${contar('ninguna')}. Fichas no reescritas: ${sinHacer.length}. Fichas sin verificar: ${sinVerificar.length}. Fichas con alguna URL que no se pudo abrir: ${conUrlsCerradas.length}.

Nada de esto sustituye la revisión por un profesional. **Para dar una ficha por buena**: revisar el texto, cambiar \`revision.estado\` a \`"revisada"\` y poner en \`revision.autor\` el nombre de quien la valida.

Las notas que siguen son las que devolvieron los agentes, sin resumir.`;

const grupos = [...new Set(fichas.map(({ grupo }) => grupo))];
const cuerpo = grupos.map((grupo) => [`## Grupo: ${grupo}`, ...fichas.filter((f) => f.grupo === grupo).map(seccionDe)].join('\n\n'));
console.log([cabecera, ...cuerpo].join('\n\n'));
