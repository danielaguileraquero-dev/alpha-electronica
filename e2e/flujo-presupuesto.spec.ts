import { expect, test, type Browser } from "@playwright/test";
import { cargarEntornoE2E } from "./entorno";
import { NOMBRE_TALLER_E2E } from "./preparar";

const entorno = cargarEntornoE2E();

// Abre una sesión nueva (como otra persona, con sus propias cookies) e inicia
// sesión desde el modal de la home, que lleva a `destino` al entrar.
async function iniciarSesion(browser: Browser, email: string, password: string, destino: string) {
  const contexto = await browser.newContext();
  // Sin el aviso de cookies, que tapa la parte de abajo de la pantalla.
  await contexto.addInitScript(() => window.localStorage.setItem("cookie-consent", "rechazado"));

  const pagina = await contexto.newPage();
  await pagina.goto(`/?login=1&next=${encodeURIComponent(destino)}`);

  const modal = pagina.getByRole("dialog");
  await modal.getByLabel("Email").fill(email);
  await modal.getByLabel("Contraseña").fill(password);
  await modal.getByRole("button", { name: "Entrar" }).click();
  await pagina.waitForURL(`**${destino}`);

  return pagina;
}

test("el admin envía un presupuesto y el servicio técnico lo acepta", async ({ browser }) => {
  const descripcion = `Portátil de prueba e2e ${Date.now()}`;

  // 1. El admin da de alta la orden.
  const admin = await iniciarSesion(
    browser,
    entorno.E2E_ADMIN_EMAIL,
    entorno.E2E_ADMIN_PASSWORD,
    "/admin/ordenes/nueva",
  );
  await admin.getByLabel("Servicio técnico *").selectOption({ label: NOMBRE_TALLER_E2E });
  await admin.getByLabel("Descripción del aparato *").fill(descripcion);
  await admin.getByRole("button", { name: "Guardar", exact: true }).click();
  await expect(admin.getByText(/Orden nº \d+ guardada/)).toBeVisible();

  // 2. La abre desde el listado buscándola por su descripción.
  await admin.goto(`/admin/ordenes?q=${encodeURIComponent(descripcion)}`);
  await admin.getByRole("link", { name: descripcion }).click();
  await admin.waitForURL(/\/admin\/ordenes\/[0-9a-f-]{36}/);
  const ordenId = admin.url().match(/\/admin\/ordenes\/([0-9a-f-]{36})/)?.[1] ?? "";
  expect(ordenId).not.toBe("");

  // 3. Crea el presupuesto con una línea y lo envía.
  await admin.getByRole("button", { name: "Crear presupuesto" }).click();
  await admin.getByLabel("Concepto").fill("Cambio de pantalla");
  await admin.getByLabel("Importe en euros").fill("120");
  await admin.getByLabel("Tipo de línea").selectOption({ label: "Siempre incluido" });
  await admin.getByRole("button", { name: "Guardar líneas" }).click();
  await expect(admin.getByText("Guardado.")).toBeVisible();

  await admin.getByRole("button", { name: "Enviar al cliente" }).click();
  await admin.getByRole("dialog").getByRole("button", { name: "Enviar" }).click();
  await expect(admin.getByLabel("Nuevo estado de la orden")).toHaveValue("presupuestado");

  // 4. El servicio técnico entra en su portal y lo acepta.
  const taller = await iniciarSesion(
    browser,
    entorno.E2E_TALLER_EMAIL,
    entorno.E2E_TALLER_PASSWORD,
    `/estado-reparacion/${ordenId}`,
  );
  await expect(taller.getByText("Presupuesto pendiente de tu respuesta")).toBeVisible();
  await expect(taller.getByText("Cambio de pantalla")).toBeVisible();

  await taller.getByRole("button", { name: "Aceptar presupuesto" }).click();
  await taller.getByRole("dialog").getByRole("button", { name: "Confirmar aceptación" }).click();
  await expect(taller.getByText(/Respondido el/)).toBeVisible();
  await expect(taller.getByText(/Total: 120,00/)).toBeVisible();

  // 5. El admin ve la orden aceptada.
  await admin.reload();
  await expect(admin.getByLabel("Nuevo estado de la orden")).toHaveValue("aceptado");
});
