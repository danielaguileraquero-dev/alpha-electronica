import { describe, expect, it } from "vitest";
import { destinoTrasLogin, rutaInicio, rutaLogin } from "./rutas";

describe("rutaLogin", () => {
  it("abre el modal de login en la home", () => {
    expect(rutaLogin()).toBe("/?login=1");
  });

  it("añade la ruta de vuelta y el motivo", () => {
    expect(rutaLogin({ next: "/admin/ordenes", error: "inactivo" })).toBe(
      "/?login=1&next=%2Fadmin%2Fordenes&error=inactivo",
    );
  });
});

describe("rutaInicio", () => {
  it("manda al admin a su panel y al resto al portal", () => {
    expect(rutaInicio("admin")).toBe("/admin");
    expect(rutaInicio("cliente")).toBe("/estado-reparacion");
    expect(rutaInicio(null)).toBe("/estado-reparacion");
  });
});

describe("destinoTrasLogin", () => {
  it("sin next, va a la ruta por defecto de su rol", () => {
    expect(destinoTrasLogin("admin", "")).toBe("/admin");
    expect(destinoTrasLogin("cliente", "")).toBe("/estado-reparacion");
  });

  it("respeta un next interno válido", () => {
    expect(destinoTrasLogin("admin", "/admin/ordenes/123")).toBe("/admin/ordenes/123");
    expect(destinoTrasLogin("cliente", "/estado-reparacion/abc")).toBe(
      "/estado-reparacion/abc",
    );
  });

  it("no deja a un cliente entrar en /admin con next", () => {
    expect(destinoTrasLogin("cliente", "/admin")).toBe("/estado-reparacion");
    expect(destinoTrasLogin(null, "/admin/talleres")).toBe("/estado-reparacion");
  });

  it("no manda al admin a la zona de los servicios técnicos", () => {
    expect(destinoTrasLogin("admin", "/estado-reparacion")).toBe("/admin");
  });

  it("ignora next que llevarían a otra web", () => {
    expect(destinoTrasLogin("cliente", "https://otra-web.com")).toBe("/estado-reparacion");
    expect(destinoTrasLogin("cliente", "//otra-web.com")).toBe("/estado-reparacion");
    expect(destinoTrasLogin("cliente", "/\\otra-web.com")).toBe("/estado-reparacion");
  });
});
