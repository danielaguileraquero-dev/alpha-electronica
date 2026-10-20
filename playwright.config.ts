import { defineConfig, devices } from "@playwright/test";
import { cargarEntornoE2E } from "./e2e/entorno";

// Test e2e: arranca la web en local contra el proyecto de Supabase de
// pruebas (variables de .env.test.local, que mandan sobre .env.local) y la
// usa con un navegador real. Va en otro puerto y nunca reutiliza un servidor
// ya abierto: un `npm run dev` normal apunta a producción.
const entorno = cargarEntornoE2E();
const PUERTO = 3100;

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  // En GitHub Actions, un reintento por si el primer arranque va lento.
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  globalSetup: "./e2e/preparar.ts",
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    locale: "es-ES",
    timezoneId: "Atlantic/Canary",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next dev -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: entorno,
  },
});
