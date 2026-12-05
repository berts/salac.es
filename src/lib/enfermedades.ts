import { ordenarEs, slugificar } from './catalogo';

interface ConEnfermedades {
  id: string;
  data: { title: string; enfermedades: readonly string[] };
}

/** Índice inverso enfermedad → pruebas, calculado desde las fichas. */
export function indiceDeEnfermedades<T extends ConEnfermedades>(pruebas: readonly T[]) {
  const mapa = new Map<string, { nombre: string; pruebas: T[] }>();
  for (const prueba of pruebas) {
    for (const nombre of prueba.data.enfermedades) {
      const id = slugificar(nombre);
      const actual = mapa.get(id) ?? { nombre, pruebas: [] };
      mapa.set(id, { ...actual, pruebas: [...actual.pruebas, prueba] });
    }
  }
  return ordenarEs([...mapa.entries()], ([, v]) => v.nombre).map(([id, v]) => ({
    id,
    nombre: v.nombre,
    pruebas: ordenarEs(v.pruebas, (p) => p.data.title),
  }));
}
