// Utilidades del catálogo de pruebas: búsqueda sin tildes, orden alfabético
// español (la Ñ va tras la N) e índice A–Z.

const SIN_ENYE = '\u0000';

/** Minúsculas sin tildes ni diéresis, conservando la ñ (para buscar y agrupar). */
export function normalizar(texto: string): string {
  return texto
    .toLocaleLowerCase('es')
    .replaceAll('ñ', SIN_ENYE)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll(SIN_ENYE, 'ñ')
    .trim();
}

/** Letra del índice A–Z; cifras y símbolos van a «#». */
export function letraInicial(texto: string): string {
  const primera = normalizar(texto).charAt(0);
  return /[a-zñ]/.test(primera) ? primera.toLocaleUpperCase('es') : '#';
}

const colador = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

export function ordenarEs<T>(lista: readonly T[], clave: (x: T) => string): T[] {
  return lista.toSorted((a, b) => colador.compare(clave(a), clave(b)));
}

export function agruparPorLetra<T>(lista: readonly T[], clave: (x: T) => string) {
  const grupos = new Map<string, T[]>();
  for (const elemento of ordenarEs(lista, clave)) {
    const letra = letraInicial(clave(elemento));
    grupos.set(letra, [...(grupos.get(letra) ?? []), elemento]);
  }
  return [...grupos.entries()]
    .toSorted(([a], [b]) => (a === '#' ? 1 : b === '#' ? -1 : colador.compare(a, b)))
    .map(([letra, elementos]) => ({ letra, elementos }));
}

/** Slug para URL: sin tildes, ñ → n, solo [a-z0-9-]. */
export function slugificar(texto: string): string {
  return texto
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
