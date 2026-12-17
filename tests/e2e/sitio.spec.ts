import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { origenDe } from '../../scripts/fichas/validar.mjs';
import { expect, test } from '@playwright/test';

const PAGINAS = [
  '/', '/la-sociedad/', '/la-sociedad/junta-directiva/', '/actividades/',
  '/socios/', '/recursos/', '/recursos/pruebas-de-laboratorio/', '/recursos/pruebas-de-laboratorio/catalogo/', '/recursos/pruebas-de-laboratorio/catalogo/hemograma/',
  '/recursos/pruebas-de-laboratorio/enfermedades/',
  '/recursos/pruebas-de-laboratorio/antes-del-analisis/', '/recursos/pruebas-de-laboratorio/el-laboratorio/', '/contacto/',
  '/aviso-legal/', '/privacidad/', '/cookies/', '/politica-de-calidad/', '/accesibilidad/', '/creditos/',
];

for (const ruta of PAGINAS) {
  test(`${ruta} carga sin errores y tiene un único h1`, async ({ page }) => {
    const errores: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    page.on('pageerror', (e) => errores.push(e.message));

    const respuesta = await page.goto(ruta);
    expect(respuesta?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    // «Hazte socio» siempre visible en la cabecera (documento de contenidos, apartado 1)
    await expect(page.getByRole('banner').getByRole('link', { name: 'Hazte socio' }).first()).toBeVisible();
    expect(errores).toEqual([]);
  });
}

test('la gradilla cambia de tubo con clic y con flechas del teclado', async ({ page }) => {
  await page.goto('/recursos/pruebas-de-laboratorio/');
  const lila = page.getByRole('tab', { name: /Tapón lila/ });
  await lila.click();
  await expect(lila).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: /Tapón lila/ })).toBeVisible();
  await expect(page.locator('[role="tabpanel"]:visible')).toHaveCount(1);

  await page.keyboard.press('ArrowRight');
  const gris = page.getByRole('tab', { name: /Tapón gris/ });
  await expect(gris).toBeFocused();
  await expect(gris).toHaveAttribute('aria-selected', 'true');
});

test('los enlaces internos no están rotos', async ({ page, request }) => {
  const hrefs = new Set<string>();
  for (const ruta of PAGINAS) {
    await page.goto(ruta);
    const enPagina = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    enPagina.forEach((h) => hrefs.add(h.split('#')[0]));
  }
  for (const href of hrefs) {
    const r = await request.get(href);
    expect(r.status(), href).toBe(200);
  }
});

test('la portada usa los textos del documento de contenidos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Laboratorio clínico en Aragón');
  await expect(page).toHaveTitle('SALAC | Sociedad Aragonesa de Laboratorio Clínico');
  await expect(page.getByRole('link', { name: 'Quiero formar parte de SALAC' })).toBeVisible();
});

test('ruta inexistente muestra la página 404', async ({ page }) => {
  const r = await page.goto('/no-existe/');
  expect(r?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta muestra no ha llegado');
});

test('el menú móvil se abre y se cierra con Escape devolviendo el foco', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const boton = page.locator('.menu-movil summary');
  await boton.click();
  await expect(page.getByRole('navigation', { name: 'Principal (móvil)' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Principal (móvil)' })).toBeHidden();
  await expect(boton).toBeFocused();
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('la gradilla no expone pestañas y todos los paneles son legibles', async ({ page }) => {
    await page.goto('/recursos/pruebas-de-laboratorio/');
    await expect(page.getByRole('tab')).toHaveCount(0);
    await expect(page.locator('.panel')).toHaveCount(5);
    for (const panel of await page.locator('.panel').all()) await expect(panel).toBeVisible();
  });
});

test('el buscador del catálogo filtra sin tildes y admite ?q=', async ({ page }) => {
  await page.goto('/recursos/pruebas-de-laboratorio/catalogo/?q=FERRITINA');
  await expect(page.getByRole('link', { name: 'Ferritina', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hemograma', exact: true })).toBeHidden();
  await page.getByLabel('Buscar una prueba').fill('zzzz');
  await expect(page.getByText('No hay ninguna prueba con ese nombre')).toBeVisible();
  await page.getByLabel('Buscar una prueba').fill('azucar en sangre');
  await expect(page.getByRole('link', { name: 'Glucosa', exact: true })).toBeVisible();
});

test('la ficha muestra los aspectos generales y enlaza el índice de enfermedades', async ({ page }) => {
  await page.goto('/recursos/pruebas-de-laboratorio/catalogo/glucosa/');
  await expect(page.getByRole('heading', { name: 'Aspectos generales' })).toBeVisible();
  await expect(page.getByText('¿Qué muestra se requiere?')).toBeVisible();
  await page.locator('#relacionado').getByRole('link', { name: 'Diabetes', exact: true }).click();
  await expect(page).toHaveURL(/enfermedades\/#diabetes$/);
});

test('la ficha tiene índice fijo que marca la sección visible y términos destacados', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/recursos/pruebas-de-laboratorio/catalogo/hemograma/');
  const indice = page.getByRole('navigation', { name: 'En esta ficha' });
  await expect(indice).toBeVisible();
  await indice.getByRole('link', { name: 'Para qué se solicita' }).click();
  await expect(indice.locator('a[aria-current]')).toHaveText('Para qué se solicita');
  await expect(page.getByText('Borrador pendiente de revisión por SALAC')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fuentes consultadas' })).toBeVisible();
  expect(await page.locator('.revision li a').count()).toBeGreaterThanOrEqual(3);
  await expect(page.getByRole('link', { name: /Ver la ficha original/ })).toHaveAttribute('href', /labtestsonline\.es/);
});

test('en móvil el índice se pliega en «En esta ficha»', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/recursos/pruebas-de-laboratorio/catalogo/hemograma/');
  await expect(page.getByRole('navigation', { name: 'En esta ficha' })).toBeHidden();
  await page.locator('.indice-movil summary').click();
  await expect(page.locator('.indice-movil').getByRole('link', { name: 'Aspectos generales' })).toBeVisible();
});

test('sin actividades publicadas se muestra la ficha «No hay actividades programadas»', async ({ page }) => {
  for (const ruta of ['/', '/actividades/']) {
    await page.goto(ruta);
    await expect(page.getByRole('heading', { name: 'No hay actividades programadas' })).toBeVisible();
  }
  // Las actividades de ejemplo son borradores: no se publican
  expect((await page.request.get('/actividades/jornada-anual-2027/')).status()).toBe(404);
});

test('la web no crea cookies y el aviso informativo se cierra y no reaparece', async ({ page, context }) => {
  await page.goto('/');
  const aviso = page.getByRole('complementary', { name: 'Aviso sobre cookies' });
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText('Esta web no usa cookies');
  await aviso.getByRole('button', { name: 'Entendido' }).click();
  await expect(aviso).toBeHidden();
  await page.goto('/recursos/pruebas-de-laboratorio/catalogo/hemograma/');
  await expect(page.getByRole('complementary', { name: 'Aviso sobre cookies' })).toBeHidden();
  expect(await context.cookies()).toEqual([]);
});

const CATALOGO = '/recursos/pruebas-de-laboratorio/catalogo/';
// Las fichas publicadas se deducen del contenido con la misma regla que la web (origenDe),
// para no tener que mantener una lista a mano cada vez que SALAC adapta una tanda.
const CARPETA_PRUEBAS = 'src/content/pruebas';
const FICHAS = readdirSync(CARPETA_PRUEBAS)
  .filter((nombre) => nombre.endsWith('.md'))
  .map((nombre) => ({ id: nombre.replace(/\.md$/, ''), ...origenDe(readFileSync(join(CARPETA_PRUEBAS, nombre), 'utf8')) }));
const FICHAS_PUBLICADAS = FICHAS.filter(({ publicada }) => publicada).map(({ id }) => id).toSorted();
const FICHA_SIN_ADAPTAR = FICHAS.find(({ publicada }) => !publicada)?.id;
const PILOTO = ['colesterol', 'creatinina', 'ferritina', 'glucosa', 'hemograma', 'marcadores-tumorales', 'psa', 'tirotropina-tsh', 'urocultivo'];

test('las fichas del piloto siguen publicadas', () => {
  expect(FICHAS_PUBLICADAS).toEqual(expect.arrayContaining(PILOTO));
});

test('el catálogo solo lista las fichas adaptadas por SALAC', async ({ page }) => {
  await page.goto(CATALOGO);
  const enlaces = page.locator('[data-grupo] a');
  await expect(enlaces).toHaveCount(FICHAS_PUBLICADAS.length);
  const destinos = await enlaces.evaluateAll((lista) => lista.map((a) => a.getAttribute('href')));
  expect(destinos.toSorted()).toEqual(FICHAS_PUBLICADAS.map((id) => `${CATALOGO}${id}/`).toSorted());
  await expect(page.getByText(new RegExp(`^${FICHAS_PUBLICADAS.length} pruebas explicadas`))).toBeVisible();
  for (const grupo of await page.locator('[data-grupo]').all()) expect(await grupo.locator('a').count()).toBeGreaterThan(0);
});

test('una ficha sin adaptar no tiene página', async ({ request }) => {
  test.skip(!FICHA_SIN_ADAPTAR, 'todas las fichas están adaptadas');
  const respuesta = await request.get(`${CATALOGO}${FICHA_SIN_ADAPTAR}/`);
  expect(respuesta.status()).toBe(404);
});

for (const id of FICHAS_PUBLICADAS) {
  test(`la ficha ${id} solo enlaza pruebas relacionadas publicadas`, async ({ page, request }) => {
    await page.goto(`${CATALOGO}${id}/`);
    const enlaces = page.locator(`#relacionado a[href^="${CATALOGO}"]`);
    const destinos = await enlaces.evaluateAll((lista) => lista.map((a) => a.getAttribute('href') ?? ''));
    for (const destino of destinos) expect((await request.get(destino)).status(), destino).toBe(200);
    await expect(page.getByRole('heading', { name: 'Pruebas relacionadas' })).toHaveCount(destinos.length > 0 ? 1 : 0);
  });
}

for (const ruta of ['/', '/contacto/', `${CATALOGO}hemograma/`]) {
  test(`la página ${ruta} tiene su propia imagen Open Graph`, async ({ page, request }) => {
    await page.goto(ruta);
    const url = await page.locator('meta[property="og:image"]').getAttribute('content');
    const esperada = ruta === '/' ? '/og/index.png' : `/og${ruta.replace(/\/$/, '')}.png`;
    expect(new URL(url ?? '').pathname).toBe(esperada);
    const respuesta = await request.get(esperada);
    expect(respuesta.status()).toBe(200);
    expect(respuesta.headers()['content-type']).toContain('image/png');
  });
}

test('al compartir la portada se muestra el nombre de la Sociedad, no «Inicio»', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Sociedad Aragonesa de Laboratorio Clínico/);
});

const ENFERMEDADES = '/recursos/pruebas-de-laboratorio/enfermedades/';

test('el índice de enfermedades se puede filtrar y tiene salto por letra', async ({ page }) => {
  await page.goto(ENFERMEDADES);
  const fila = (nombre: string) => page.locator('.indice__fila', { has: page.locator('dt', { hasText: new RegExp(`^${nombre}$`) }) });
  await expect(fila('Anemia')).toBeVisible();
  await page.getByLabel('Buscar una enfermedad').fill('diabetes');
  await expect(fila('Diabetes')).toBeVisible();
  await expect(fila('Anemia')).toBeHidden();
  await expect(page.getByText(/enfermedades? encontradas?/)).toBeVisible();
  await page.getByLabel('Buscar una enfermedad').fill('');
  await page.getByRole('navigation', { name: 'Índice alfabético' }).getByRole('link', { name: 'D', exact: true }).click();
  await expect(page).toHaveURL(/#letra-D$/);
});

test('las enfermedades con una sola prueba no están en el índice ni se enlazan desde la ficha', async ({ page }) => {
  await page.goto(ENFERMEDADES);
  await expect(page.locator('dt', { hasText: 'Agentes de bioterrorismo' })).toHaveCount(0);
  await page.goto(`${CATALOGO}tincion-de-gram/`);
  const etiqueta = page.locator('#relacionado').getByText('Agentes de bioterrorismo', { exact: true });
  await expect(etiqueta).toBeVisible();
  await expect(page.locator('#relacionado').getByRole('link', { name: 'Agentes de bioterrorismo' })).toHaveCount(0);
});

test('con el correo pendiente, ninguna página invita a escribir a una dirección que no existe', async ({ page }) => {
  for (const ruta of ['/contacto/', '/socios/', '/accesibilidad/', '/privacidad/']) {
    await page.goto(ruta);
    await expect(page.locator('main')).not.toContainText(/Escríbenos|se dirige a \[/);
  }
});

test('la descripción de la portada no anuncia secciones que no existen', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', /actualidad/i);
});

