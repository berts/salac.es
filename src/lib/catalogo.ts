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

/** Letras de la barra A–Z, en orden; «#» agrupa cifras y símbolos. */
export const ABECEDARIO = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ', '#'] as const;

/** Identificador del grupo de una letra en la página (destino de la barra A–Z). */
export const anclaDeLetra = (letra: string): string => `letra-${letra === '#' ? 'num' : letra}`;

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

const ABREVIATURAS = new Set(['vit', 'ej', 'p', 'aprox', 'dr', 'dra', 'sr', 'sra', 'núm', 'pág', 'fig', 'vs', 'cf', 'ca']);

/**
 * Primera frase de un texto, para entradillas. Corta en «. » seguido de mayúscula,
 * salvo tras abreviaturas («vit. B12»); «1.5» no cuenta porque no lleva espacio. Si excede `max`, recorta por palabra.
 */
export function primeraFrase(texto: string, max = 240): string {
  const limpio = texto.trim();
  const fin = [...limpio.matchAll(/[.!?](?=\s+[A-ZÁÉÍÓÚÑ¿¡])/gu)].find(({ index }) => {
    if (limpio[index] !== '.') return true;
    const palabra = limpio.slice(0, index).match(/(\p{L}+)$/u)?.[1] ?? '';
    return !ABREVIATURAS.has(palabra.toLocaleLowerCase('es'));
  })?.index;
  const frase = fin === undefined ? limpio : limpio.slice(0, fin + 1);
  if (frase.length <= max) return frase;
  const corte = frase.slice(0, max);
  return `${corte.slice(0, corte.lastIndexOf(' '))}…`;
}
