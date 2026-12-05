// Plugin hast de Sätteri (procesador Markdown de Astro 7): en los elementos de lista
// que empiezan por «Término: explicación», pone el término en negrita para que las
// listas largas se puedan ojear. Se aplica al renderizar, sin tocar el Markdown.
import { defineHastPlugin } from 'satteri';

const TERMINO = /^([^:.;!?]{2,60}:)(\s)/;
const texto = (value) => ({ type: 'text', value });

/** Devuelve un `li` nuevo con el término en negrita, o `null` si no aplica. No muta. */
export function marcarTermino(li) {
  const [primero, ...resto] = li.children ?? [];
  if (primero?.type === 'element' && primero.tagName === 'p') {
    const parrafo = marcarTermino(primero);
    return parrafo ? { ...li, children: [parrafo, ...resto] } : null;
  }
  if (primero?.type !== 'text') return null;
  const coincidencia = primero.value.match(TERMINO);
  if (!coincidencia) return null;
  const [completo, termino, espacio] = coincidencia;
  const negrita = { type: 'element', tagName: 'strong', properties: {}, children: [texto(termino)] };
  return { ...li, children: [negrita, texto(espacio + primero.value.slice(completo.length)), ...resto] };
}

export const terminosEnListas = defineHastPlugin({
  name: 'terminos-en-listas',
  element: [
    {
      filter: ['li'],
      visit(node, ctx) {
        const nuevo = marcarTermino(node);
        if (nuevo) ctx.replaceNode(node, nuevo);
      },
    },
  ],
});
