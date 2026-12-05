import { expect, test } from '@playwright/test';

const PAGINAS = [
  '/', '/la-sociedad/', '/la-sociedad/junta-directiva/', '/actividades/', '/actividades/jornada-anual-2027/',
  '/socios/', '/recursos/', '/recursos/pacientes/', '/recursos/pacientes/hemograma/',
  '/recursos/pacientes/antes-del-analisis/', '/recursos/pacientes/el-laboratorio/', '/contacto/',
  '/aviso-legal/', '/privacidad/', '/cookies/', '/accesibilidad/', '/creditos/',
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
  await page.goto('/recursos/pacientes/');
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
    await page.goto('/recursos/pacientes/');
    await expect(page.getByRole('tab')).toHaveCount(0);
    await expect(page.locator('.panel')).toHaveCount(5);
    for (const panel of await page.locator('.panel').all()) await expect(panel).toBeVisible();
  });
});
