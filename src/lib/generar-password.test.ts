import { describe, expect, it } from "vitest";
import { ALFABETO_PASSWORD, generarPassword } from "./generar-password";

describe("generarPassword", () => {
  it("genera 12 caracteres por defecto y respeta la longitud pedida", () => {
    expect(generarPassword()).toHaveLength(12);
    expect(generarPassword(20)).toHaveLength(20);
  });

  it("solo usa caracteres del alfabeto (sin 0, O, 1, l ni I)", () => {
    const password = generarPassword(200);
    for (const caracter of password) {
      expect(ALFABETO_PASSWORD).toContain(caracter);
    }
    expect(password).not.toMatch(/[0O1lI]/);
  });

  it("no repite la misma contraseña", () => {
    expect(generarPassword()).not.toBe(generarPassword());
  });
});
