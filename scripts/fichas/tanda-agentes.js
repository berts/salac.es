export const meta = {
  name: 'fichas-tanda',
  description: 'Reescribe una tanda de fichas de pruebas: un redactor y un verificador independiente por grupo',
  phases: [
    { title: 'Redactar', detail: 'un agente por grupo temático' },
    { title: 'Verificar', detail: 'otro agente abre las fuentes, corrige y anota dudas' },
  ],
}

const REPO = '/Users/idar/GitHub/salac.es'
const FECHA = args.fecha
const PUBLICADAS = args.publicadas
const GRUPOS = args.grupos
const TANDA = GRUPOS.flatMap((g) => g.ids)
const ENLAZABLES = [...PUBLICADAS, ...TANDA]

const COMUN = `
Repositorio: ${REPO} (web de una sociedad científica de laboratorio clínico; todo en español).
Las fichas están en src/content/pruebas/<id>.md. Son obra derivada de Lab Tests Online España (LTO): más breves y llanas, para público general, contrastadas con fuentes externas citadas.

LEE PRIMERO, enteros: docs/guia-de-fichas.md (reglas obligatorias) y las fichas modelo src/content/pruebas/ferritina.md y src/content/pruebas/creatinina.md.
El texto original de cada ficha: \`git show bb35624:src/content/pruebas/<id>.md\`.

Acceso web: usa las herramientas de búsqueda y lectura web que tengas (WebSearch, WebFetch o las de exa, cargándolas con ToolSearch si hace falta); si fallan, \`curl -sL <url>\` y lee el HTML. La herramienta remio NO está disponible. No descargues nada de labtestsonline.es: su texto ya está en el repositorio. En las peticiones web no incluyas nombres de personas, del proyecto ni correos.

Límites de este encargo:
- Toca SOLO los ficheros de tus fichas. No edites otros ficheros, no ejecutes git add/commit/push, ni npm run build, ni las e2e.
- Otros agentes escriben otras fichas a la vez: en \`npm run check:fichas\` mira solo las líneas de TUS ids. Un aviso «enlace: «x» no es una ficha publicada» es esperable y transitorio si x está en la lista de enlazables.
- Fichas panorámicas de esta tanda (tratan un tema, no una prueba: encabezados ## libres adaptados al tema, hasta 800 palabras, sin «Preguntas comunes»; modelo: src/content/pruebas/marcadores-tumorales.md): ${(args.panoramicas ?? []).join(', ') || 'ninguna'}.
- Enlaces internos (forma /recursos/pruebas-de-laboratorio/catalogo/<id>/) solo a estos ids: ${ENLAZABLES.join(', ')}.
`

const NOTAS = {
  type: 'object',
  properties: {
    fichas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          hecha: { type: 'boolean' },
          fuentesExternas: { type: 'array', items: { type: 'string' }, description: 'Organismo y título de cada página leída' },
          discrepancias: { type: 'string', description: 'Entre LTO y las externas, y cómo se resolvieron; «ninguna» si no hay' },
          omitido: { type: 'string', description: 'Información del original que se deja fuera a propósito' },
          dudas: { type: 'string', description: 'Puntos que debe mirar quien revise en SALAC' },
        },
        required: ['id', 'hecha', 'fuentesExternas', 'discrepancias', 'omitido', 'dudas'],
      },
    },
  },
  required: ['fichas'],
}

const VEREDICTO = {
  type: 'object',
  properties: {
    fichas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          gravedadMaxima: { type: 'string', enum: ['ninguna', 'baja', 'media', 'alta'], description: 'La del peor problema ENCONTRADO, aunque ya esté corregido' },
          cambios: { type: 'string', description: 'Qué se ha corregido en el fichero; «ninguno» si nada' },
          sinResolver: { type: 'string', description: 'Problemas que quedan en el fichero; «ninguno» si nada' },
          urlsNoAbiertas: { type: 'array', items: { type: 'string' } },
          dudasParaSalac: { type: 'string' },
          checkFichasLimpio: { type: 'boolean', description: 'check:fichas sin incumplimientos para este id (salvo enlaces transitorios)' },
        },
        required: ['id', 'gravedadMaxima', 'cambios', 'sinResolver', 'urlsNoAbiertas', 'dudasParaSalac', 'checkFichasLimpio'],
      },
    },
  },
  required: ['fichas'],
}

const redactar = (g) => agent(`Eres redactor de fichas divulgativas de pruebas de laboratorio. Reescribe estas ${g.ids.length} fichas (${g.tema}): ${g.ids.join(', ')}.
${COMUN}
Para cada ficha, sigue el «Procedimiento por ficha» de la guía:
1. Lee el original completo.
2. Busca y LEE de verdad al menos dos fuentes externas admitidas (MedlinePlus, Lab Tests Online UK, NHS, Manual MSD profesional, NIDDK, sociedades científicas y organismos). Cita la URL exacta de la página leída y comprueba que no redirige a otra. Nunca cites una página que no hayas abierto. Si la prueba tiene debate clínico, intenta que una fuente sea una guía o sociedad científica.
3. Reescribe el fichero entero (frontmatter y cuerpo) según la guía: campos conservados intactos (title, alias, relacionadas, enfermedades, origen.url, origen.actualizado y cualquier otro que no se mencione), description ≤ 260 caracteres, general.* reescritos en impersonal sin añadir claves que el original no tuviera NI QUITAR las que tenía, origen.adaptada: true, revision.autor "SALAC (borrador pendiente de revisión)", revision.fecha ${FECHA}, revision.estado "pendiente", revision.fuentes con la ficha de LTO (origen.url) y las externas (titulo y url).
4. Cuerpo: los encabezados ## exactos de la guía, 350–550 palabras (máximo 650; deja margen, porque la verificación suele añadir matices).
5. \`npm run check:fichas\` hasta que tus fichas no tengan incumplimientos.

Lo que más falló en el piloto, evítalo:
- Calcos: no sigas la sintaxis ni el orden de frases de una fuente externa (sobre todo Lab Tests Online UK); solo LTO España está autorizado, y aun así se reescribe.
- Ninguna cifra de referencia ni umbral, ni con unidades ni sin ellas («por encima de 200»). Sí valen duraciones de preparación («ayuno de al menos ocho horas»).
- Nada de «paciente», tuteo ni «usted»; nada que suene a instrucción médica («lo habitual es…», «prevalecen las indicaciones del centro»).
- No pierdas información de seguridad: interferencias (biotina, fármacos), preparación que invalida la muestra, limitaciones de la prueba.
- Verbos prudentes («orienta», «puede indicar»); nunca «diagnostica» ni «descarta».
- Si LTO y las externas se contradicen, prevalecen las externas y lo anotas.
- Si para una ficha no consigues leer dos fuentes externas admitidas, NO la reescribas: déjala como estaba (\`git checkout -- <fichero>\`) y devuélvela con hecha: false explicando por qué en «dudas».

Devuelve las notas de cada ficha para el informe de revisión.`, { label: `redactar:${g.clave}`, phase: 'Redactar', schema: NOTAS })

const verificar = (notas, g) => agent(`Eres verificador independiente de fichas divulgativas de pruebas de laboratorio. Otro agente acaba de reescribir estas fichas (${g.tema}): ${g.ids.join(', ')}. No te fíes de su trabajo: tu función es encontrar lo que esté mal y dejarlo bien.
${COMUN}
Notas del redactor (no verificadas): ${JSON.stringify(notas?.fichas ?? [])}

Para cada ficha (salta las que el redactor marcó hecha: false, devolviéndolas con gravedadMaxima «ninguna» y cambios «no reescrita»):
1. Lee la ficha nueva y el original de LTO.
2. ABRE cada URL externa de revision.fuentes. Comprueba que existe, que no redirige a otra página (si redirige, cita la definitiva) y que es de un tipo admitido por la guía.
3. Afirmación por afirmación: ¿la respalda el original de LTO o alguna fuente citada? Lo que no tenga respaldo se corrige o se quita.
4. Busca: errores de hecho; frases demasiado pegadas a una fuente externa (calcos; reescríbelas); información de seguridad del original que se haya perdido (interferencias, preparación, limitaciones); afirmaciones demasiado rotundas; cifras de referencia o umbrales; «paciente», tuteo, tono de instrucción médica; términos técnicos sin explicar; claves de general.* añadidas o eliminadas respecto al original; campos conservados alterados.
5. Corrige tú mismo en el fichero todo lo objetivo, con el mínimo cambio. Lo que sea cuestión de criterio clínico no lo decidas: déjalo en «dudasParaSalac».
6. Si una URL no se puede abrir de ningún modo, sustitúyela por otra fuente admitida que SÍ leas y que respalde el texto; si no la hay, anótalo en urlsNoAbiertas y sinResolver (gravedad alta).
7. \`npm run check:fichas\`: tus fichas deben quedar sin incumplimientos (máximo 650 palabras; 800 las panorámicas).

Gravedad: alta = error de hecho que puede inducir a una decisión equivocada, fuente inexistente o que no respalda lo esencial; media = imprecisión, calco, omisión de seguridad; baja = estilo. Devuelve el veredicto por ficha, siendo concreto en «cambios».`, { label: `verificar:${g.clave}`, phase: 'Verificar', schema: VEREDICTO })

const resultados = await pipeline(GRUPOS, redactar, async (notas, g) => ({ grupo: g.clave, notas: notas?.fichas ?? [], veredicto: (await verificar(notas, g))?.fichas ?? null }))
const fallidos = GRUPOS.filter((_, i) => !resultados[i] || !resultados[i].veredicto).map((g) => g.clave)
if (fallidos.length) log(`Grupos sin completar: ${fallidos.join(', ')}`)
return { resultados: resultados.filter(Boolean), fallidos }