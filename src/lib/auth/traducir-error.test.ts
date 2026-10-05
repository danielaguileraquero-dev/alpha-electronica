import { describe, expect, it } from "vitest";
import { esEmailDuplicado, traducirErrorCrearUsuario } from "./traducir-error";

describe("esEmailDuplicado", () => {
  it("reconoce los mensajes de email ya registrado", () => {
    expect(esEmailDuplicado("A user with this email address has already been registered")).toBe(
      true,
    );
    expect(esEmailDuplicado("User already exists")).toBe(true);
    expect(esEmailDuplicado("Database error")).toBe(false);
    expect(esEmailDuplicado(undefined)).toBe(false);
  });
});

describe("traducirErrorCrearUsuario", () => {
  it("traduce los errores conocidos", () => {
    expect(traducirErrorCrearUsuario("User already registered")).toBe(
      "Ya existe un acceso con ese email.",
    );
    expect(traducirErrorCrearUsuario("Unable to validate email address: invalid format")).toBe(
      "El email no es válido.",
    );
  });

  it("devuelve un mensaje genérico para el resto", () => {
    expect(traducirErrorCrearUsuario("Something else")).toBe("No se pudo crear el acceso.");
    expect(traducirErrorCrearUsuario(undefined)).toBe("No se pudo crear el acceso.");
  });
});
