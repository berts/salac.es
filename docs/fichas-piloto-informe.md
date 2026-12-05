# Fichas piloto: informe para la revisión de SALAC

Fecha: 2026-12-05 · Diez fichas reescritas según [`guia-de-fichas.md`](guia-de-fichas.md). Todas están publicadas con el aviso «Borrador pendiente de revisión por SALAC» (`revision.estado: pendiente`).

## Cómo se han hecho

1. Redacción a partir del original de Lab Tests Online España (LTO) y de fuentes externas leídas, con asistencia de IA.
2. Validación automática de la forma (`npm run check:fichas`).
3. Verificación independiente: un segundo revisor automático, distinto del redactor, comparó cada ficha con el original y abrió las 24 URL externas citadas. No encontró errores de gravedad alta; sus observaciones de gravedad media y baja se han incorporado (se indican abajo).

Nada de esto sustituye la revisión por un profesional. **Para dar una ficha por buena**: revisar el texto, cambiar `revision.estado` a `"revisada"` y poner en `revision.autor` el nombre de quien la valida.

## Qué conviene mirar primero

| Ficha | Punto que requiere criterio de SALAC |
|---|---|
| PSA | El párrafo sobre el cribado. LTO España es más favorable al cribado que el NHS y LTO UK; la ficha expone ventajas e inconvenientes sin recomendar |
| Creatinina | Se dice que un valor normal no garantiza riñones sanos (MedlinePlus), al contrario que LTO España. La fórmula del filtrado se describe con «edad y sexo», sin la raza que aún cita LTO |
| Colesterol | Frase añadida por coherencia, no tomada literalmente de una fuente: «un valor alto no indica por sí solo cuál de los dos [LDL o HDL] está elevado» |
| Factor V Leiden | Se han quitado todas las cifras de riesgo (LTO se contradice entre párrafos) y se han corregido dos imprecisiones del original |
| Urocultivo | La descripción de la recogida de orina: comprobar que no se lee como instrucción |

## Por ficha

### Ferritina
- **Fuentes externas**: MedlinePlus (Ferritin Blood Test); Lab Tests Online UK (Ferritin Test); Manual MSD profesional (Anemia ferropénica).
- **Discrepancias con LTO**: ninguna.
- **Fuera a propósito**: gráfico de Thomas, síntomas detallados de anemia y de sobrecarga, intoxicación aguda por hierro, hemosiderina.
- **Tras la verificación**: el ayuno pasa de «unas horas» a «hasta 12 horas» (coinciden las tres fuentes); «indican» → «suelen indicar».

### Hemograma
- **Fuentes externas**: MedlinePlus (Complete Blood Count); Lab Tests Online UK (Full blood count).
- **Discrepancias con LTO**: ninguna de fondo. Proceden solo de las externas: posible ayuno si se piden otras pruebas, influencia de hidratación, menstruación, alimentación, ejercicio, alcohol y medicamentos.
- **Fuera a propósito**: detalle de cada índice (VCM, HCM, CCMH, RDW, VPM) y de los cinco tipos de leucocitos; parámetros de investigación; tabla de valores.
- **Dudas**: «médula ósea» va sin definir; solo hay dos fuentes externas, ambas divulgativas.
- **Tras la verificación**: el punto de las plaquetas bajas ya no da solo la consecuencia (riesgo de sangrado), sino sus causas y el matiz de que depende del grado.

### Glucosa
- **Fuentes externas**: MedlinePlus (Blood Glucose Test); Lab Tests Online UK (Glucose Tests); OMS (nota descriptiva sobre diabetes).
- **Discrepancias con LTO**: LTO dice que la glucosa es «la única fuente de energía» del cerebro; se ha puesto «dependen de ella». El protocolo de cribado gestacional difiere entre España y Reino Unido; no se describe ninguno.
- **Fuera a propósito**: todos los umbrales y tablas, recomendaciones de cribado por edad, tratamientos, monitorización continua, tipos y complicaciones de la diabetes.
- **Dudas**: `preparacion` dice «al menos ocho horas» de ayuno (única cifra; es preparación, no valor de referencia). No enlaza a hemoglobina glicada porque esa ficha no está publicada.

### Colesterol
- **Fuentes externas**: MedlinePlus (Cholesterol Levels); Lab Tests Online UK (Cholesterol test).
- **Discrepancias con LTO**: ayuno (MedlinePlus habla de 9–12 horas; LTO y LTO UK, que en general no hace falta: se sigue a estos). LTO incluye la vitamina D entre lo que eleva el colesterol; ninguna externa lo respalda y se ha omitido.
- **Fuera a propósito**: cifras y objetivos, SCORE2, cribado pediátrico, tratamientos, VLDL, colesterol no-HDL y ApoB.
- **Dudas**: ¿mencionar el cribado en infancia y adolescencia? Se mantienen dos cifras que no son valores de referencia: «hasta un 10 %» de variación y «al menos seis semanas» de espera.
- **Tras la verificación**: añadida la limitación del colesterol total y el matiz de que un colesterol bajo no causa problemas por sí mismo; «unas seis semanas» → «al menos seis semanas».

### Creatinina
- **Fuentes externas**: MedlinePlus (Creatinine Test); Lab Tests Online UK (Creatinine); NIDDK (Chronic Kidney Disease Tests & Diagnosis).
- **Discrepancias con LTO**: las dos de la tabla inicial; preparación (ayuno o carne) distinta en cada fuente, resuelta con «algunos centros piden…».
- **Fuera a propósito**: anatomía del riñón, cociente urea/creatinina, aclaramiento, tabla de intervalos, uso en pruebas de drogas.
- **Dudas**: la página del NIDDK es de 2016 y dedica poco a la creatinina; una guía KDIGO o un documento SEN/SEQC-ML sería mejor fuente. ¿Decir expresamente que las fórmulas actuales no usan la raza?
- **Tras la verificación**: reescritas dos frases demasiado pegadas a LTO UK; explicado «filtrado glomerular estimado».

### Tirotropina (TSH)
- **Fuentes externas**: MedlinePlus (TSH Test); Lab Tests Online UK (TSH test); American Thyroid Association (Thyroid Function Tests).
- **Discrepancias con LTO**: biotina (B8 en LTO España, B7 en LTO UK: se citan ambas; plazo «varios días» frente a 2 días: «unos días, según indique el profesional»). Cribado en adultos sin síntomas: recomendaciones dispares, resumidas en «no hay acuerdo».
- **Fuera a propósito**: TRH, resistencia a hormonas tiroideas, detalle del cribado en el embarazo, generaciones del ensayo, cáncer de tiroides.
- **Dudas**: los fármacos citados (litio, amiodarona, corticoides) proceden solo de LTO UK.
- **Tras la verificación**: recuperada la limitación de que, en los trastornos de la hipófisis, la TSH puede ser normal aunque falte hormona tiroidea.

### PSA
- **Fuentes externas**: MedlinePlus (PSA Test); NHS (PSA test); Lab Tests Online UK (PSA test).
- **Discrepancias con LTO**: cribado (tabla inicial); eyaculación (24 h frente a 48 h: «uno o dos días»); se añade que finasterida y dutasterida reducen el PSA (LTO UK) y la espera tras una infección urinaria.
- **Fuera a propósito**: umbrales y «zona gris», porcentaje de PSA libre, densidad y velocidad, PHI, PCA3, Gleason, vigilancia activa, edades de inicio del cribado.
- **Dudas**: el enlace al urocultivo se apoya solo en LTO UK.
- **Tras la verificación**: `description` menos rotunda («puede aumentar»); se menciona la resonancia magnética antes de la biopsia; «en lo que coinciden» → «en lo que suelen coincidir».

### Urocultivo
- **Fuentes externas**: Lab Tests Online UK (Urine culture); MedlinePlus (Bacteria Culture Test).
- **Discrepancias con LTO**: ninguna de fondo.
- **Fuera a propósito**: umbrales de recuento de colonias, lista de bacterias, antibióticos empíricos, párrafo sobre ITS y micobacterias (confuso en el original), sepsis.
- **Dudas**: la página de MedlinePlus es genérica de cultivos bacterianos; convendría una tercera fuente específica (SEIMC, NHS o Manual MSD). ¿Recuperar una frase sobre el riesgo de que la infección ascienda al riñón?
- **Tras la verificación**: la recogida remite expresamente a las instrucciones del centro; se explica por qué importa el tiempo hasta el análisis.

### Mutación del factor V Leiden y mutación 20210
- **Fuentes externas**: MedlinePlus Genetics (Factor V Leiden thrombophilia; Prothrombin thrombophilia); Manual MSD profesional (dos capítulos, edición en inglés).
- **Discrepancias con LTO**: cifras de riesgo contradictorias dentro de LTO y con MedlinePlus: se han quitado todas salvo «alrededor de una de cada diez» portadoras de factor V Leiden presenta un coágulo (coinciden LTO y MedlinePlus). LTO dice que el gen 20210 «codifica para la trombina»: se sigue a MedlinePlus y MSD (se produce más protrombina). Añadido de MSD: no son factor de riesgo de trombosis arterial.
- **Fuera a propósito**: tratamiento anticoagulante, variante R2, abortos recurrentes como indicación, otras pruebas de trombofilia.
- **Dudas**: ¿deben figurar los abortos de repetición como motivo de petición? ¿Mantener «antes de los 50 años»? Confirmar que «no suelen cambiar el tratamiento de una trombosis ya ocurrida» refleja la práctica actual.
- **Tras la verificación**: corregida una frase ambigua que podía leerse al revés; actualizadas las dos URL del Manual MSD, que redirigían.
- No tiene apartado «Qué puede influir en el resultado»: ninguna fuente describe interferencias en la prueba genética.

### Marcadores tumorales (ficha panorámica)
- **Fuentes externas**: National Cancer Institute (Tumor Markers); MedlinePlus (Tumor Marker Tests).
- **Discrepancias con LTO**: LTO afirma que si el marcador baja «el tratamiento está funcionando»; se ha suavizado. El fichero importado anuncia una tabla de marcadores que no contiene: los ejemplos (PSA, CA 125, CA 15-3, CEA, AFP) salen de MedlinePlus.
- **Fuera a propósito**: CA 19-9 y calcitonina (no se leyó fuente), paneles genéticos, pruebas multicáncer en investigación.
- **Dudas**: ¿ampliar la lista de ejemplos?
- **Tras la verificación**: sustituida la frase «rara vez son exclusivos de un órgano», que ninguna fuente respaldaba; explicados «sensibilidad» y «especificidad».

## Para la fase siguiente

- **Longitud**: 600 palabras resulta justo en las pruebas con mucho que decir (PSA, TSH, glucosa, creatinina, colesterol); varias quedaron en el límite tras incorporar las correcciones. Valorar subirlo a 650 antes de rehacer el resto.
- **Fuentes**: MedlinePlus y Lab Tests Online UK cubren casi todo, pero son divulgativas. Para las pruebas con debate clínico conviene exigir además una guía o sociedad científica.
- **MedlinePlus**: se han citado las páginas en inglés, que son las que se leyeron. Si se prefieren las equivalentes en español, hay que abrirlas y comprobarlas una a una.
- **Calcos**: los redactores tienden a seguir de cerca la sintaxis de LTO UK; la verificación independiente los detecta y debe mantenerse.
- **Enlaces internos**: mientras haya pocas fichas publicadas, casi no se puede enlazar entre fichas.
- **Herramientas**: remio no estaba abierto durante el trabajo; las páginas se leyeron con otras herramientas de lectura web.
