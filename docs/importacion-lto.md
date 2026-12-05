# Importación de Lab Tests Online España

SEMEDLAB autoriza a SALAC a reproducir el contenido de [Lab Tests Online España](https://www.labtestsonline.es).
El contenido **no se descarga de su web**: se importa desde una exportación que facilita SEMEDLAB.

> Antes de publicar, confirmar por escrito: alcance de la autorización (incluido el contenido original de
> AACC/ADLM), texto exacto de atribución (`src/data/atribucion.ts`, marcado PENDIENTE) y si hay que enlazar
> cada ficha original (el sitio ya lo hace).

## Uso

```bash
npm run importar:lto -- ruta/exportacion.json --seco   # simulación: qué crearía y avisos
npm run importar:lto -- ruta/exportacion.json          # escribe en src/content/pruebas/
npm run build                                          # valida esquema y referencias
```

- Las fichas propias de SALAC (`origen.fuente: salac`) **nunca se sobrescriben**.
- Reimportar actualiza las fichas que ya venían de Lab Tests Online, **salvo las adaptadas**.
- **Fichas adaptadas.** Al adaptar una ficha a la política de comunicación de SALAC, añadir `adaptada: true` dentro de `origen`
  y dejar en `origen.actualizado` la fecha del original del que se partió. El importador no la toca y, si llega una
  versión más reciente del original, avisa para revisar la adaptación. La ficha muestra «Adaptado por SALAC a partir de…».
- Las pruebas relacionadas se resuelven por slug o por título; las desconocidas se omiten con aviso.

## Contrato de la exportación

Un array JSON. Cada elemento (ver `docs/ejemplo-exportacion-lto.json`):

| Campo | Tipo | Obligatorio | Notas |
|-------|------|-------------|-------|
| `titulo` | texto | sí | Nombre de la prueba |
| `slug` | texto `[a-z0-9-]` | no | Si falta, se genera del título |
| `alias` | lista de textos | no | «También conocido como» |
| `nombreSistematico` | texto | no | |
| `resumen` | texto/HTML | sí | Se recorta a 260 caracteres |
| `url` | URL | sí | Ficha original en labtestsonline.es |
| `actualizado` | fecha `AAAA-MM-DD` | sí | Fecha de la ficha original |
| `formato` | `html` \| `markdown` | no | Por defecto `html` |
| `aspectosGenerales` | objeto | sí | `porQue`, `cuando`, `muestra`, `preparacion` |
| `queSeAnaliza` | texto/HTML | sí | Cuerpo de «¿Qué es lo que se analiza?» |
| `preguntasComunes` | lista `{pregunta, respuesta}` | no | |
| `relacionadas` | lista de títulos o slugs | no | |
| `enfermedades` | lista de textos | no | Alimenta el índice de enfermedades |

Si un registro no cumple el contrato, la importación se cancela indicando el número de registro, el título y el campo.
