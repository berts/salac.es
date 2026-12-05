// Fechas en español. Se formatean en UTC porque el frontmatter de las
// colecciones (YYYY-MM-DD) se interpreta como medianoche UTC.

const ZONA = 'UTC';
const diaMesAnio = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: ZONA });
const diaMes = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: ZONA });
const soloDia = new Intl.DateTimeFormat('es-ES', { day: 'numeric', timeZone: ZONA });

export const formatearFecha = (fecha: Date): string => diaMesAnio.format(fecha);

const mismoMes = (a: Date, b: Date) =>
  a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();

export function formatearRango(inicio: Date, fin?: Date): string {
  if (!fin || fin.getTime() === inicio.getTime()) return formatearFecha(inicio);
  if (mismoMes(inicio, fin)) return `${soloDia.format(inicio)}–${formatearFecha(fin)}`;
  return `${diaMes.format(inicio)} – ${formatearFecha(fin)}`;
}

interface ConEvento {
  evento: { inicio: Date; fin?: Date };
}

/** Separa eventos en próximos (más cercano primero) y pasados (más reciente primero). */
export function separarEventos<T extends ConEvento>(eventos: readonly T[], hoy: Date) {
  const terminaEn = (e: T) => (e.evento.fin ?? e.evento.inicio).getTime();
  const ref = hoy.getTime();
  const proximos = eventos
    .filter((e) => terminaEn(e) >= ref)
    .toSorted((a, b) => a.evento.inicio.getTime() - b.evento.inicio.getTime());
  const pasados = eventos
    .filter((e) => terminaEn(e) < ref)
    .toSorted((a, b) => b.evento.inicio.getTime() - a.evento.inicio.getTime());
  return { proximos, pasados };
}
