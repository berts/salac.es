import { defineConfig, devices } from '@playwright/test';

// Puerto propio para la web compilada: así las e2e nunca reutilizan un `astro dev` abierto en 4321,
// que muestra borradores y fichas sin publicar.
const PUERTO = 4322;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PUERTO}` },
  webServer: {
    command: `npx astro build && npx astro preview --ignore-lock --port ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
