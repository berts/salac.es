// Filtro en el navegador de un listado agrupado (catálogo de pruebas, enfermedades).
// Marcado que espera, dentro de [data-listado]:
//   [data-buscador] con un <input> y un [data-estado]; entradas [data-busqueda="texto normalizado"];
//   grupos [data-grupo]; y un [data-sin-resultados]. El contenedor declara
//   data-singular y data-plural para el recuento («1 prueba encontrada»).
import { normalizar } from './catalogo';

export function iniciarFiltro(): void {
  const raiz = document.querySelector<HTMLElement>('[data-listado]');
  const formulario = raiz?.querySelector<HTMLFormElement>('[data-buscador]');
  const campo = formulario?.querySelector<HTMLInputElement>('input');
  const estado = raiz?.querySelector<HTMLElement>('[data-estado]');
  const sinResultados = raiz?.querySelector<HTMLElement>('[data-sin-resultados]');
  if (!raiz || !formulario || !campo || !estado || !sinResultados) return;

  const entradas = [...raiz.querySelectorAll<HTMLElement>('[data-busqueda]')];
  const grupos = [...raiz.querySelectorAll<HTMLElement>('[data-grupo]')];
  const { singular = 'resultado', plural = 'resultados' } = raiz.dataset;

  const filtrar = () => {
    const consulta = normalizar(campo.value);
    const visibles = entradas.filter((entrada) => {
      const coincide = !consulta || (entrada.dataset.busqueda ?? '').includes(consulta);
      entrada.hidden = !coincide;
      return coincide;
    }).length;
    for (const grupo of grupos) grupo.hidden = !grupo.querySelector('[data-busqueda]:not([hidden])');
    sinResultados.hidden = visibles > 0;
    estado.textContent = consulta ? `${visibles} ${visibles === 1 ? singular : plural}` : '';
  };

  formulario.hidden = false;
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  campo.addEventListener('input', filtrar);
  campo.value = new URLSearchParams(location.search).get('q') ?? '';
  filtrar();
}
