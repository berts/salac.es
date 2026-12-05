# Guía para redactar fichas de pruebas

Las fichas del catálogo (`src/content/pruebas/`) son **obra derivada** de Lab Tests Online España (LTO): versiones más breves y llanas, para público general, contrastadas con otras fuentes reconocibles que se citan en la propia ficha. Ficha modelo: [`ferritina.md`](../src/content/pruebas/ferritina.md).

Solo se publican las fichas adaptadas (`origen.adaptada: true`) o propias de SALAC. Toda ficha reescrita nace como **borrador pendiente de revisión** por la Sociedad.

## Qué no puede pasar

- Afirmar algo que no esté en la ficha de LTO ni en las fuentes citadas.
- Citar una fuente que no se ha abierto y leído, o que no respalda el texto.
- Dar intervalos de referencia, umbrales o cifras con unidades (dependen del laboratorio y del método), o interpretar resultados individuales.
- Tutear, tratar de «usted» o usar «el paciente». Dar instrucciones que suenen a consejo médico.
- Copiar o traducir literalmente una fuente externa. Solo LTO está autorizado, y aun así se reescribe.
- Perder información de seguridad relevante: interferencias (p. ej. la biotina), preparación que invalida la muestra, limitaciones de la prueba.

## Frontmatter

| Campo | Qué se hace |
|---|---|
| `title`, `alias`, `relacionadas`, `enfermedades`, `origen.url`, `origen.actualizado` | **No se tocan** |
| `description` | Una o dos frases que definen la prueba, ≤ 260 caracteres |
| `general.porQue`, `cuando`, `muestra`, `preparacion` | Se reescriben en impersonal, una o dos frases. Si el original no tenía alguna, no se añade |
| `origen.adaptada` | `true` |
| `revision.autor` | `"SALAC (borrador pendiente de revisión)"` |
| `revision.fecha` | Fecha de la reescritura |
| `revision.estado` | `"pendiente"` (pasa a `"revisada"` cuando la valida una persona de SALAC, que firma en `autor`) |
| `revision.fuentes` | La ficha de LTO y al menos dos externas, con `titulo` (organismo y título de la página) y `url` |

## Cuerpo

Máximo 600 palabras; lo normal son 350–500. Encabezados `##`, con este texto exacto y en este orden:

1. **Qué se analiza** — qué es y qué papel tiene en el organismo. De uno a tres párrafos.
2. **Para qué se solicita** — los usos habituales.
3. **Qué puede indicar el resultado** — en términos generales (bajo/alto, positivo/negativo). Recordar que los valores de referencia los da cada laboratorio y que la interpretación corresponde al profesional que solicita la prueba.
4. **Qué puede influir en el resultado** — interferencias, medicamentos, preparación, variabilidad. Se omite si no hay nada con respaldo.

Sin «Preguntas comunes». Sin subencabezados salvo necesidad real.

Las **fichas panorámicas** (tratan un tema, no una prueba; lista en `PANORAMICAS` de `scripts/fichas/validar.mjs`) usan encabezados libres adaptados al tema y admiten hasta 800 palabras.

Los enlaces internos tienen la forma `/recursos/pruebas-de-laboratorio/catalogo/<id>/` y solo pueden apuntar a fichas publicadas.

## Estilo

- Impersonal: «se solicita», «lo habitual es», «prevalecen las indicaciones del centro». Para referirse a quien se hace la prueba: «la persona», «cada persona», «quien se hace la prueba».
- Frases cortas. Cada término técnico se explica la primera vez que aparece («hemocromatosis, una enfermedad hereditaria en la que…»).
- Como mucho, las tres o cuatro situaciones que motivan la petición; nada de listas largas de síntomas.
- Verbos prudentes: «orienta», «puede indicar», «ayuda a». Nunca «diagnostica», «descarta» ni «detecta con seguridad».
- En las listas, el formato «Término: explicación» hace que la web destaque el término en negrita.

## Fuentes admitidas

Base: la ficha de LTO España (el texto original está en el repositorio, en el commit `bb35624`: `git show bb35624:src/content/pruebas/<id>.md`).

Externas, mínimo dos, de tipos distintos si es posible:

- MedlinePlus, sección de pruebas médicas (NLM/NIH), en español o en inglés.
- Lab Tests Online UK, Testing.com / ADLM, NHS.
- Sociedades científicas y organismos: SEMEDLAB/SEQC-ML, SEHH, SEEN, SEIMC, AEMPS, Ministerio de Sanidad, OMS, CDC, ECDC, NICE, guías KDIGO, ESC, ADA, EAU y similares.
- Manual MSD (versión para profesionales) y revisiones en revistas indexadas.

No admitidas: Wikipedia, laboratorios comerciales, clínicas privadas, blogs, prensa.

Se cita la URL exacta de la página leída. Si LTO y las fuentes externas se contradicen, prevalecen las externas y se anota en el informe.

## Procedimiento por ficha

1. Leer el original completo.
2. Buscar y **leer** al menos dos fuentes externas admitidas.
3. Decidir qué es lo esencial. Para cada afirmación que vaya a quedar, saber qué fuente la respalda.
4. Redactar frontmatter y cuerpo.
5. `npm run check:fichas` hasta que no haya incumplimientos.
6. Anotar para el informe: fuentes usadas, discrepancias entre LTO y las externas, información del original que se deja fuera a propósito y dudas para quien revise.

El validador solo comprueba la forma. Que el contenido sea cierto y esté respaldado depende de quien redacta y de quien revisa.
