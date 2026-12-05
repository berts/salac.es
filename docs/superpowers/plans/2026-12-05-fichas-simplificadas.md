# Fichas simplificadas (piloto de 10) — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar solo 10 fichas de pruebas reescritas por SALAC (obra derivada de Lab Tests Online, con fuentes citadas) y despublicar el resto, dejando el molde listo para rehacer las demás.

**Architecture:** Un campo nuevo `revision.estado` y una regla de publicación única (`esPublicada`) deciden qué fichas genera la web. Un validador de reglas mecánicas (`check:fichas`) y una guía de redacción son el molde; el contenido se contrasta además con un agente verificador independiente. La guardia de lanzamiento se amplía para bloquear fichas pendientes de revisión.

**Tech Stack:** Astro 7 (colecciones de contenido, Zod), Vitest, Playwright, Node ≥ 22, paquete `yaml`.

**Spec:** `docs/superpowers/specs/2026-12-05-fichas-simplificadas-design.md`

## Global Constraints

- Todo el código, nombres y textos en español. Tono neutro e impersonal; nunca «usted/tú» ni «el paciente».
- Fichas del piloto: `hemograma`, `glucosa`, `colesterol`, `creatinina`, `ferritina`, `tirotropina-tsh`, `psa`, `urocultivo`, `mutacion-del-factor-v-leiden-y-mutacion-20210`, `marcadores-tumorales` (esta última es panorámica).
- Se conservan idénticos al commit `bb35624`: `title`, `alias`, `relacionadas`, `enfermedades`, `origen.url`, `origen.actualizado`.
- Cuerpo ≤ 600 palabras (≤ 800 la panorámica). Encabezados `##`, en este orden: «Qué se analiza», «Para qué se solicita», «Qué puede indicar el resultado» y, opcional, «Qué puede influir en el resultado». Sin «Preguntas comunes».
- Fuentes: la ficha de LTO más ≥ 2 externas con URL, abiertas y leídas. No admitidas: Wikipedia, laboratorios comerciales, blogs, prensa.
- Sin intervalos de referencia ni umbrales numéricos; sin interpretar resultados individuales. Se parafrasea; nada copiado ni traducido literalmente de fuentes externas.
- `revision.autor: "SALAC (borrador pendiente de revisión)"`, `revision.estado: "pendiente"`, `origen.adaptada: true`.
- Sin cookies ni terceros; CSP `script-src 'self'`. No relajar la guardia de lanzamiento.
- Búsqueda y lectura web con `remio web_search --query "…"` y `remio web_get <url>` (preferencia del usuario).
- Commits con formato `<tipo>: <descripción>` en español, directos a `main`.

## Review Focus

1. Ficha publicada cuyas `relacionadas` están todas despublicadas → no debe pintarse el bloque «Pruebas relacionadas» vacío (Task 4, e2e).
2. URL directa a una ficha despublicada en la web compilada → 404, no una página a medias (Task 4, e2e).
3. Catálogo A–Z con la mayoría de letras sin fichas → letras vacías sin enlace y ninguna sección vacía; la entradilla dice el número real (Task 4, e2e).
4. Ficha sin `revision.estado` (las de origen `salac` futuras) → se trata como `revisada`: sin aviso de borrador y sin bloquear el lanzamiento (Task 1, unitaria).
5. Enlace interno del cuerpo de una ficha adaptada a una ficha despublicada → lo rechaza el validador antes de que `check:enlaces` falle (Task 2, unitaria).

---

### Task 1: Estado de revisión, aviso de borrador, fuentes visibles y guardia

**Files:**
- Modify: `src/content.config.ts` (objeto `revision`)
- Modify: `src/pages/recursos/pruebas-de-laboratorio/catalogo/[id].astro` (bloque `.revision`, líneas ~174-197, y cabecera de la ficha)
- Modify: `scripts/provisionales.mjs`
- Test: `tests/guardia.test.mjs`

**Interfaces:**
- Produces: campo `revision.estado: 'pendiente' | 'revisada'` (por defecto `'revisada'`). `detectarProvisionales` devuelve además `{ ruta, motivo: 'ficha pendiente de revisión por SALAC' }` por cada contenido cuyo frontmatter contenga la línea `estado: "pendiente"` (con o sin comillas, con sangría).

- [ ] **Step 1: Pruebas que fallan** en `tests/guardia.test.mjs`:

```js
test('detecta fichas con revision.estado pendiente', () => {
  const texto = md('title: A\nrevision:\n  autor: "SALAC"\n  estado: "pendiente"');
  expect(detectarProvisionales({ contenidos: [{ ruta: 'a.md', texto }], imagenesProvisionales: [], datos: [] }))
    .toEqual([{ ruta: 'a.md', motivo: 'ficha pendiente de revisión por SALAC' }]);
});
test('no marca fichas revisadas ni las que no declaran estado', () => {
  const contenidos = [
    { ruta: 'a.md', texto: md('title: A\nrevision:\n  estado: revisada') },
    { ruta: 'b.md', texto: md('title: B', 'estado: pendiente') },
  ];
  expect(detectarProvisionales({ contenidos, imagenesProvisionales: [], datos: [] })).toEqual([]);
});
```

- [ ] **Step 2:** `npx vitest run tests/guardia.test.mjs` → FALLA la primera.
- [ ] **Step 3:** Implementar en `scripts/provisionales.mjs` (mismo patrón que `MARCA_PLACEHOLDER`, solo dentro del frontmatter).
- [ ] **Step 4:** Añadir a `revision` en `src/content.config.ts`: `estado: z.enum(['pendiente', 'revisada']).default('revisada')`.
- [ ] **Step 5:** En `[id].astro`:
  - Si `d.revision.estado === 'pendiente'`, mostrar bajo el encabezado un aviso con el texto exacto «Borrador pendiente de revisión por SALAC» seguido de «El contenido de esta ficha todavía no ha sido validado por la Sociedad.» Usar el componente o estilo de aviso que ya exista para provisionales (`mostrarProvisional`); `role="note"`.
  - En el bloque «Procedencia y revisión», para origen `labtestsonline` **adaptado**, mostrar además `d.revision.autor`, la fecha de revisión y la lista `d.revision.fuentes` con el subtítulo «Fuentes consultadas» (reutilizar el marcado de la rama `salac`; extraer la lista para no duplicarla).
- [ ] **Step 6:** `npm test && npx astro check` → en verde.
- [ ] **Step 7:** Commit `feat: estado de revisión de las fichas, aviso de borrador y fuentes visibles`.

### Task 2: Validador de fichas adaptadas

**Files:**
- Create: `scripts/fichas/validar.mjs` (núcleo puro, sin E/S)
- Create: `scripts/validar-fichas.mjs` (CLI)
- Modify: `package.json` (`"check:fichas": "node scripts/validar-fichas.mjs"`; `yaml` como devDependency explícita)
- Test: `tests/validar-fichas.test.mjs`

**Interfaces:**
- Produces:
  - `validarFicha({ id, texto, original, publicadas, panoramicas }) → string[]` — `texto` y `original` son el Markdown completo (actual y el de `bb35624`); `publicadas` es `Set<string>` de ids publicados; `panoramicas` es `Set<string>`. Devuelve los incumplimientos (vacío = válida).
  - `export const PANORAMICAS = new Set(['marcadores-tumorales'])`, `export const COMMIT_BASE = 'bb35624'`.
  - CLI: valida toda ficha con `adaptada: true`; obtiene el original con `git show bb35624:src/content/pruebas/<id>.md`; imprime `id: motivo` por línea y sale con 1 si hay alguno. Con 0 fichas adaptadas, sale con 0 e indica «0 fichas adaptadas».

- [ ] **Step 1: Pruebas que fallan.** Construir un ayudante `ficha({ frontmatter, cuerpo })` y una ficha válida de base. Una prueba por regla, cada una altera solo lo necesario y espera un motivo que contenga la palabra indicada:

| Caso | Motivo esperado contiene |
|---|---|
| ficha válida | (lista vacía) |
| falta `## Para qué se solicita` | `encabezados` |
| encabezados en otro orden | `encabezados` |
| existe `## Preguntas comunes` | `encabezados` |
| panorámica con encabezados libres | (lista vacía) |
| cuerpo de 601 palabras | `palabras` |
| panorámica de 700 palabras | (lista vacía) |
| cuerpo contiene «el paciente» / «Pacientes» | `paciente` |
| cuerpo contiene «usted» o «tu médico» o «te pedirán» | `tuteo` |
| «tubo», «estudio», «ti**tu**lación» no disparan tuteo | (lista vacía) |
| cuerpo contiene «120 mg/dL», «4,5 mUI/L» o «0.5 ng/mL» | `cifra` |
| solo una fuente externa | `fuentes` |
| ninguna fuente de `labtestsonline.es` | `fuentes` |
| fuente externa sin `url` | `fuentes` |
| fuente de `es.wikipedia.org` | `fuentes` |
| `title` distinto del original | `title` |
| `relacionadas` distinta del original | `relacionadas` |
| `origen.adaptada` ausente o `false` | `adaptada` |
| `revision.estado` ausente | `estado` |
| enlace `/recursos/pruebas-de-laboratorio/catalogo/albumina/` con `albumina` fuera de `publicadas` | `enlace` |
| `description` de 261 caracteres | `description` |
| `general.preparacion` presente cuando el original no la tenía | `general` |

- [ ] **Step 2:** `npx vitest run tests/validar-fichas.test.mjs` → FALLAN.
- [ ] **Step 3:** Implementar `validarFicha`. Frontmatter con `yaml`. Palabras: cuerpo sin frontmatter, contando secuencias `\p{L}+`. Tuteo y «paciente»: límites de palabra con `(?<!\p{L})…(?!\p{L})` y bandera `u` (`\b` no sirve con tildes); términos de tuteo: `tú, tu, tus, te, ti, contigo, usted, ustedes`. Cifras: número seguido de una unidad de `mg/dL, g/dL, g/L, mmol/L, µmol/L, umol/L, ng/mL, pg/mL, µg/dL, U/L, UI/L, mUI/L, µUI/mL, fL, pg`. Las reglas de «paciente», tuteo y cifras se aplican también a `description` y `general.*`.
- [ ] **Step 4:** Implementar la CLI y el script de `package.json`.
- [ ] **Step 5:** `npm test && npm run check:fichas` → pruebas en verde; CLI dice «0 fichas adaptadas».
- [ ] **Step 6:** Commit `feat: validador de fichas adaptadas`.

### Task 3: Guía de redacción y las 10 fichas

**Files:**
- Create: `docs/guia-de-fichas.md`
- Modify: las 10 fichas de `src/content/pruebas/` listadas en Global Constraints
- Create: `docs/fichas-piloto-informe.md`

**Interfaces:**
- Consumes: `npm run check:fichas` (Task 2); campo `revision.estado` (Task 1).
- Produces: 10 fichas con `adaptada: true` que pasan el validador; el informe para quien valide en SALAC.

- [ ] **Step 1: Escribir `docs/guia-de-fichas.md`**: forma de la ficha, guía de estilo, fuentes admitidas y lo que haría fracasar el trabajo, tomados de la especificación; más el procedimiento por ficha: (1) leer el original; (2) localizar y leer ≥ 2 fuentes externas con `remio`; (3) anotar para cada afirmación de la ficha nueva qué fuente la respalda; (4) redactar; (5) `npm run check:fichas`. Es el documento que reciben los redactores ahora y en la fase siguiente.
- [ ] **Step 2: Redactar `ferritina` como ficha modelo** siguiendo la guía; pasar el validador; añadirla a la guía como ejemplo enlazado (no copiada).
- [ ] **Step 3: Redactar las otras nueve** en paralelo, con agentes redactores de tres fichas cada uno. Cada agente recibe la guía, la ficha modelo y sus tres ids; solo edita sus tres ficheros; devuelve por ficha: fuentes usadas (título y URL), discrepancias entre LTO y las fuentes, información del original que ha dejado fuera a propósito, y dudas. Los enlaces internos del cuerpo solo pueden apuntar a las 10 del piloto.
- [ ] **Step 4:** `npm run check:fichas` → 10 fichas, 0 incumplimientos.
- [ ] **Step 5: Verificación independiente.** Dos agentes verificadores (cinco fichas cada uno) que no han redactado. Reciben la ficha nueva, el original (`git show bb35624:…`) y la guía, y **abren cada URL citada**. Informan, por ficha: afirmaciones sin respaldo en LTO ni en las fuentes; información esencial o de seguridad perdida; URL que no responde, no es de un tipo admitido o no trata de la prueba; frases calcadas de una fuente externa; deslices de tono. No editan.
- [ ] **Step 6:** Corregir lo que señalen; repetir `npm run check:fichas`. Si una fuente no se sostiene, se sustituye por otra leída o se retira la afirmación.
- [ ] **Step 7: Escribir `docs/fichas-piloto-informe.md`**: por ficha, fuentes, discrepancias con LTO, contenido omitido y dudas abiertas para SALAC; al final, lo aprendido que deba cambiar la guía antes de la fase siguiente.
- [ ] **Step 8:** `npm test && npm run build` → en verde (el catálogo aún publica las 334).
- [ ] **Step 9:** Commit `feat: diez fichas de pruebas adaptadas por SALAC y guía de redacción`.

### Task 4: Publicar solo las fichas adaptadas

**Files:**
- Create: `src/lib/pruebas.ts`
- Modify: `src/pages/recursos/pruebas-de-laboratorio/catalogo/[id].astro`, `catalogo/index.astro`, `enfermedades.astro`, `index.astro` (las cuatro llamadas a `getCollection('pruebas')`)
- Modify: `tests/e2e/sitio.spec.ts`
- Modify: `CLAUDE.md` (decisiones y comandos), `docs/importacion-lto.md` si menciona que todo lo importado se publica
- Test: `tests/pruebas.test.ts`

**Interfaces:**
- Consumes: fichas adaptadas (Task 3).
- Produces:
  - `esPublicada(data: { origen: { fuente: 'salac' } | { fuente: 'labtestsonline'; adaptada: boolean } }): boolean`
  - `pruebasVisibles(): Promise<CollectionEntry<'pruebas'>[]>` — publicadas; en `import.meta.env.DEV`, todas (mismo criterio que `actividadesVisibles`).

- [ ] **Step 1: Pruebas unitarias que fallan** en `tests/pruebas.test.ts`: `esPublicada` es `true` para `{ fuente: 'salac' }` y para `labtestsonline` con `adaptada: true`; `false` con `adaptada: false`.
- [ ] **Step 2: Pruebas e2e que fallan** en `tests/e2e/sitio.spec.ts`:
  - Adaptar el buscador: `?q=FERRITINA` muestra «Ferritina» y oculta «Hemograma»; `azucar en sangre` sigue encontrando «Glucosa».
  - Adaptar el índice de ficha: en `hemograma`, pulsar «Para qué se solicita» y comprobar `aria-current`; sustituir la aserción de `li > strong` por: aviso «Borrador pendiente de revisión por SALAC» visible y ≥ 3 enlaces en la lista «Fuentes consultadas»; se mantiene el enlace «Ver la ficha original».
  - Nueva: `request.get('/recursos/pruebas-de-laboratorio/catalogo/albumina/')` responde 404.
  - Nueva: el catálogo lista exactamente 10 enlaces a fichas, la entradilla empieza por «10 pruebas», y no hay ninguna `section[data-grupo]` sin enlaces.
  - Nueva: en cada una de las 10 fichas, todo enlace dentro de `#relacionado` que apunte a `/catalogo/` responde 200, y si no hay ninguno no existe el título «Pruebas relacionadas».
- [ ] **Step 3:** `npm test` y `npm run test:e2e` → fallan las nuevas.
- [ ] **Step 4:** Implementar `src/lib/pruebas.ts` y usar `pruebasVisibles()` en las cuatro páginas. En `[id].astro`, filtrar `relacionadas` con `esPublicada` (salvo en DEV) y, en DEV, marcar la ficha no publicada con el aviso «No publicada: pendiente de adaptar» (mismo estilo que el borrador de actividades).
- [ ] **Step 5:** Revisar textos que dependan del número de fichas o den por hecho un catálogo amplio (`index.astro` de pruebas, entradilla del catálogo, portada de Recursos, página de enfermedades); ajustar a singular/plural correcto. Si el índice de enfermedades queda con pocas entradas, sigue siendo válido; si quedara vacío, no se enlaza.
- [ ] **Step 6:** `npm run check:fichas && npm test && npm run build && npm run check:enlaces && npm run test:e2e` → todo en verde.
- [ ] **Step 7:** Capturas de revisión del catálogo y de dos fichas (`hemograma`, `marcadores-tumorales`) a 375 y 1440 con `node scripts/capturas.mjs`, y mirarlas.
- [ ] **Step 8:** Actualizar `CLAUDE.md`: regla de publicación, `revision.estado`, `npm run check:fichas`, guía en `docs/guia-de-fichas.md`, y que el resto de fichas espera a la validación del piloto.
- [ ] **Step 9:** Commit `feat: publicar solo las fichas adaptadas por SALAC` y `git push`.
