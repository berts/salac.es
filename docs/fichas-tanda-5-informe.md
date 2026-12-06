# Fichas, tanda 5: informe para la revisión de SALAC

Fecha: 2026-12-06 · 10 fichas reescritas según [`guia-de-fichas.md`](guia-de-fichas.md) (enzimas hepáticas y proteínas/inflamación). Todas están publicadas con el aviso «Borrador pendiente de revisión por SALAC» (`revision.estado: pendiente`).

## Cómo se han hecho

1. Un agente redactor reescribió cada ficha a partir del original de Lab Tests Online España (LTO) y de fuentes externas que abrió y leyó.
2. La verificación independiente quedó interrumpida; conviene que SALAC contraste el texto con las URL citadas y con el original (`git show bb35624:src/content/pruebas/<id>.md`).
3. Validación automática de la forma (`npm run check:fichas`): sin incumplimientos.

Nada de esto sustituye la revisión por un profesional. **Para dar una ficha por buena**: revisar el texto, cambiar `revision.estado` a `"revisada"` y poner en `revision.autor` el nombre de quien la valida.

## Grupo: enzimatico-hepatico

### Alanina aminotransferasa (ALT) (`alt`)
- **Fuentes externas**: MedlinePlus, ALT Blood Test — https://medlineplus.gov/lab-tests/alt-blood-test/; Lab Tests Online UK, Alanine aminotransferase (ALT) Test — https://labtestsonline.org.uk/tests/alanine-aminotransferase-alt-test.
- **Discrepancias con LTO**: LTO España dice que no hace falta preparación; MedlinePlus indica ayuno si la ALT va con otras pruebas. Prevalecen matices externos; sin umbrales.
- **Fuera a propósito**: cociente AST/ALT numérico, plazos de normalización, listas largas de síntomas.
- **Dudas**: ninguna que impida la revisión.

### Aspartato aminotransferasa (AST) (`ast`)
- **Fuentes externas**: MedlinePlus, AST Test — https://medlineplus.gov/lab-tests/ast-test/; Lab Tests Online UK, Aspartate aminotransferase (AST) test — https://labtestsonline.org.uk/tests/aspartate-aminotransferase-ast-test.
- **Discrepancias con LTO**: LTO atribuye la AST baja a varias causas; MedlinePlus considera que los valores bajos suelen ser normales. Prevalece MedlinePlus.
- **Fuera a propósito**: múltiplos del intervalo, cociente 2:1.
- **Dudas**: si SALAC quiere recuperar causas de AST baja del original, hace falta fuente que las respalde.

### Fosfatasa alcalina (`fosfatasa-alcalina`)
- **Fuentes externas**: MedlinePlus, Alkaline Phosphatase — https://medlineplus.gov/lab-tests/alkaline-phosphatase/; Lab Tests Online UK, Alkaline Phosphatase (ALP) test — https://labtestsonline.org.uk/tests/alkaline-phosphatase-alp-test.
- **Discrepancias con LTO**: ninguna de fondo; no se incluyó el magnesio (solo LTO UK).
- **Fuera a propósito**: duración del cólico biliar, grupo sanguíneo tras comidas grasas.
- **Dudas**: si conviene añadir el magnesio cuando solo lo afirma LTO UK.

### Gamma-glutamil transferasa (GGT) (`gamma-gt-f`)
- **Fuentes externas**: MedlinePlus, GGT Test — https://medlineplus.gov/lab-tests/gamma-glutamyl-transferase-ggt-test/; Lab Tests Online UK, GGT Test — https://labtestsonline.org.uk/tests/gamma-glutamyl-transferase-ggt-test.
- **Discrepancias con LTO**: ayuno choca entre externas; la preparación se deja al centro. Edad según LTO UK.
- **Fuera a propósito**: porcentajes de bebedores, lista nominal de fármacos.
- **Dudas**: el ayuno queda condicionado al centro porque las externas no coinciden.

### Lactato deshidrogenasa (LDH) (`lactato-deshidrogenasa`)
- **Fuentes externas**: MedlinePlus, LDH Test — https://medlineplus.gov/lab-tests/lactate-dehydrogenase-ldh-test/; Lab Tests Online UK, LDH — https://labtestsonline.org.uk/tests/lactate-dehydrogenase-ldh.
- **Discrepancias con LTO**: no se presenta la LDH para el infarto (sustituida por troponina).
- **Fuera a propósito**: tabla de isoenzimas, lista larga de causas.
- **Dudas**: las isoenzimas se mencionan solo para decir que hoy se piden poco.

## Grupo: proteinas-inflamacion

### Proteínas totales y cociente A/G (`proteinas-totales-cociente-albumina-globulina-ag`)
- **Fuentes externas**: MedlinePlus, Total Protein and A/G Ratio — https://medlineplus.gov/lab-tests/total-protein-and-albumin-globulin-a-g-ratio/; Lab Tests Online UK, Total Protein Test — https://labtestsonline.org.uk/tests/total-protein-test.
- **Discrepancias con LTO**: ninguna; LTO UK es breve.
- **Fuera a propósito**: porcentajes de albúmina y globulina.
- **Dudas**: ninguna.

### Proteína C reactiva (`proteina-c-reactiva`)
- **Fuentes externas**: MedlinePlus, CRP Test — https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/; Lab Tests Online UK, CRP — https://labtestsonline.org.uk/tests/c-reactive-protein-crp.
- **Discrepancias con LTO**: umbrales distintos entre fuentes; no se elige ninguno.
- **Fuera a propósito**: cifras en mg/L o mg/dL.
- **Dudas**: si la revisión quiere un umbral de inflamación, las fuentes no coinciden.

### Proteína C reactiva ultrasensible (`proteina-c-reactiva-ultrasensible`)
- **Fuentes externas**: MedlinePlus, CRP Test — https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/; Lab Tests Online UK, hs-CRP — https://labtestsonline.org.uk/tests/hs-crp.
- **Discrepancias con LTO**: LTO usa cortes AHA/CDC; LTO UK dice que las guías británicas no la recomiendan de forma sistemática. Sin cifras; se expone la falta de acuerdo.
- **Fuera a propósito**: grupos de riesgo en mg/L.
- **Dudas**: SALAC debe decidir alineación con AHA/CDC o con la postura británica.

### Electroforesis de proteínas e inmunofijación (`electroforesis-de-proteinas-e-inmunofijacion`)
- **Fuentes externas**: MedlinePlus, Protein Electrophoresis by Immunofixation — https://medlineplus.gov/lab-tests/protein-electrophoresis-by-immunofixation-blood-test/; Lab Tests Online UK, Protein Electrophoresis and Immunofixation — https://labtestsonline.org.uk/tests/protein-electrophoresis-and-immunofixation-electrophoresis.
- **Discrepancias con LTO**: orina frente a cadenas ligeras libres (ambas posturas recogidas).
- **Fuera a propósito**: porcentajes de gammapatía, tabla completa de fracciones.
- **Dudas**: si se quiere reponer inmunosustracción y más detalle de fracciones.

### Ácido úrico (`acido-urico`)
- **Fuentes externas**: MedlinePlus, Uric Acid Test — https://medlineplus.gov/lab-tests/uric-acid-test/; Lab Tests Online UK, Uric Acid Test — https://labtestsonline.org.uk/tests/uric-acid-test.
- **Discrepancias con LTO**: objetivos terapéuticos no coinciden; sin umbrales. Crisis de gota con úrico normal (LTO UK) recogida.
- **Fuera a propósito**: nombres de hipouricemiantes, lista de alimentos como instrucción.
- **Dudas**: si SALAC quiere citar el objetivo de la SER (la guía de fichas no admite esa cifra).
