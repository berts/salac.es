# Fichas de pruebas simplificadas (obra derivada de Lab Tests Online)

Fecha: 2026-12-05 · Estado: aprobado por el usuario (2026-12-05)

## Intención

Las 334 fichas del catálogo (`src/content/pruebas/*.md`) son hoy copia literal de Lab Tests Online España (LTO): unas 1.900 palabras de media, dirigidas al «paciente», con síntomas e interpretación detallada. Se quiere **simplificarlas sin perder la esencia** para que las entienda un público general, como **obra derivada** de SALAC, con el contenido **contrastado en fuentes reconocibles y citadas** en cada ficha.

## Objetivos de esta fase

- **Despublicar las 334 fichas originales**: dejan de generarse en la web; siguen en el repositorio.
- **Reescribir y publicar 10 fichas** para que SALAC valide plantilla, tono y fuentes.
- Dejar el molde (plantilla, guía de estilo, validador) listo para rehacer el resto cuando las 10 estén validadas.

## Fuera de alcance

- Reescribir las otras 324 fichas (fase siguiente, tras la validación; se planificará entonces).
- Clasificar por `area`, `tubo` o `ayunas`.
- Añadir fichas, renombrar slugs o cambiar `relacionadas`/`enfermedades`.
- Rediseñar la página de ficha más allá de lo que piden las nuevas secciones y la lista de fuentes.

## Lo que haría fracasar el trabajo aunque «funcione»

- Afirmaciones que no estén en LTO ni en las fuentes citadas.
- Fuentes citadas que no se han abierto, no existen o no respaldan el texto.
- Intervalos de referencia numéricos o umbrales diagnósticos, e interpretación de resultados individuales.
- Tuteo, «el paciente» como etiqueta, o instrucciones que suenen a consejo médico.
- Texto copiado o traducido literalmente de fuentes externas (solo hay autorización para LTO).
- Perder información de seguridad relevante (interferencias, preparación que invalida la muestra).
- Enlaces rotos o secciones vacías por la despublicación.

## Restricciones

- Normas del proyecto (`CLAUDE.md`): tono neutro e impersonal; `AvisoSanitario` se mantiene; nada se publica como definitivo sin aprobación de la Sociedad; no crear secciones vacías; todo en español.
- Esquema Zod: `description` 20–260 caracteres; `revision.fuentes` ≥ 1.
- La autorización de SEMEDLAB consta para reproducir; que cubra **adaptar** está pendiente de confirmar por escrito (`src/data/atribucion.ts` sigue PENDIENTE). No bloquea este trabajo; sí el lanzamiento.
- `npm test`, `npm run build`, `npm run check:enlaces` y `npm run test:e2e` en verde.

## Enfoques considerados

1. **Piloto de unas 10 fichas y luego tandas.** Corrige el criterio antes de escalar.
2. **Las 334 de una pasada con agentes en paralelo.** Rápido; un fallo de criterio se repite 334 veces. El usuario lo eligió primero y después lo cambió.
3. **Solo recortar el texto de LTO.** Ni propio ni contrastado. Descartado.

**Elegido por el usuario: el 1, con un añadido suyo**: mientras se valida, las fichas no rehechas se despublican, de modo que la web solo muestra contenido adaptado.

## Diseño

### Qué se publica

Regla única (decisión mía): una ficha se publica si `origen.fuente` es `salac` o si `origen.adaptada` es `true`. Las demás no generan página ni aparecen en el catálogo A–Z, el buscador, el índice de enfermedades ni en «relacionadas». En `npm run dev` sí se ven, marcadas como no publicadas, igual que las actividades en borrador.

- Un único filtro en `src/lib/` que usan las cuatro páginas que leen la colección.
- «Relacionadas» y enfermedades se filtran al pintar; el frontmatter no se toca.
- El índice de enfermedades solo lista las que tengan alguna ficha publicada; si la página o algún bloque de portada/Recursos quedara pobre o cita «334 pruebas», se ajusta el texto al número real.
- El importador de LTO no cambia: sigue sin sobrescribir las adaptadas.

### Las 10 fichas

Elegidas por variedad de tipo de prueba y de dificultad (decisión mía; se pueden cambiar):

`hemograma`, `glucosa`, `colesterol`, `creatinina`, `ferritina`, `tirotropina-tsh`, `psa`, `urocultivo` (microbiología), `mutacion-del-factor-v-leiden-y-mutacion-20210` (genética), `marcadores-tumorales` (ficha panorámica, no una prueba concreta).

### Forma de la ficha

Frontmatter:

| Campo | Qué se hace |
|---|---|
| `title`, `alias`, `relacionadas`, `enfermedades`, `origen.url`, `origen.actualizado` | Se conservan |
| `description` | Una frase que define la prueba (≤ 260 caracteres) |
| `general.*` | Se reescriben en impersonal, una o dos frases; si el original no tenía alguna, no se inventa |
| `origen.adaptada` | `true` (atribución «Adaptado por SALAC a partir de…») |
| `revision.autor` | `"SALAC (borrador pendiente de revisión)"` |
| `revision.fecha` | Fecha de la reescritura |
| `revision.estado` | **Campo nuevo**: `pendiente` \| `revisada`, por defecto `revisada`; las reescritas nacen `pendiente` |
| `revision.fuentes` | LTO (base) + ≥ 2 externas con `titulo` y `url` |

Cuerpo, 300–600 palabras, con estos encabezados `##` en este orden:

1. **Qué se analiza** — qué es y qué papel tiene en el organismo.
2. **Para qué se solicita** — usos habituales.
3. **Qué puede indicar el resultado** — en términos generales, sin cifras; la interpretación corresponde al profesional que la solicita.
4. **Qué puede influir en el resultado** — interferencias, medicamentos, preparación. Se omite si no hay nada con respaldo.

Sin «Preguntas comunes». La ficha panorámica usa encabezados libres adaptados al tema y admite hasta 800 palabras. Los enlaces internos del cuerpo solo apuntan a fichas publicadas (en esta fase, a las otras nueve).

### Guía de estilo

- Impersonal: «se solicita», «lo habitual es», «prevalecen las indicaciones del centro». Nunca «usted/tú» ni «el paciente» como sujeto genérico.
- Frases cortas; cada término técnico se explica la primera vez.
- Como mucho los 3–4 síntomas o situaciones que motivan la petición.
- Sin cifras de referencia ni umbrales. Sin «detecta con seguridad» ni «descarta».

### Fuentes admitidas

Base: la ficha de LTO España. Externas, mínimo dos por ficha, abiertas y leídas:

- MedlinePlus en español, «Pruebas médicas» (NLM/NIH).
- Testing.com / ADLM, Lab Tests Online UK, NHS.
- Sociedades y organismos: SEMEDLAB/SEQC-ML, SEHH, SEEN, SEIMC, AEMPS, Ministerio de Sanidad, OMS, CDC, ECDC, NICE, guías KDIGO/ESC/ADA y similares.
- MSD Manual (versión profesional) y revisiones en revistas indexadas.

No admitidas: Wikipedia, laboratorios comerciales, blogs, prensa.

Se parafrasea siempre. Si LTO contradice a las fuentes externas, prevalecen estas y se anota en el informe.

### Página y guardias

- `[id].astro`: aviso visible «Borrador pendiente de revisión por SALAC» cuando `revision.estado` sea `pendiente`; mostrar la lista `revision.fuentes` también en fichas de origen LTO (hoy solo se ve la atribución); índice lateral con los nuevos encabezados.
- Guardia de lanzamiento: con `PUBLIC_LANZADO=true` el build falla si hay alguna ficha publicada con `revision.estado: pendiente` (se amplía, no se relaja).
- Validador `scripts/validar-fichas.mjs` (`npm run check:fichas`, con pruebas unitarias escritas antes): para cada ficha adaptada comprueba encabezados y orden, longitud máxima, ausencia de tuteo/«paciente»/cifras de referencia, ≥ 2 fuentes externas con URL fuera de labtestsonline, campos conservados idénticos a los del commit `bb35624`, y enlaces internos a fichas publicadas.

### Cómo se producen las 10

Cada ficha: leer el original de LTO, consultar las fuentes externas, redactar, pasar el validador. Después, una **verificación independiente** (un agente que no ha redactado) contrasta cada ficha con el original y con las fuentes citadas: afirmaciones sin respaldo, información esencial perdida, URL que no responden o no tratan de la prueba. Se corrige lo que encuentre.

Cierre: `npm run check:fichas && npm test && npm run build && npm run check:enlaces && npm run test:e2e`, commit y push a `main` (práctica del proyecto), y un informe breve por ficha con fuentes usadas, discrepancias con LTO y dudas para quien valide en SALAC.

## Queda a criterio de quien lo construya

- Nombre y ubicación exactos del filtro de publicación.
- Expresiones del validador y sus excepciones.
- Redacción y estilo del aviso de borrador, dentro del sistema de diseño existente.
- Ajustes de textos que citen el número de fichas.
