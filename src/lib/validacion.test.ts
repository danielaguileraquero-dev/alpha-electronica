import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  emailObligatorio,
  fechaOpcional,
  id,
  importe,
  importeOpcional,
  textoObligatorio,
  textoOpcional,
  validar,
  validarFormulario,
} from "./validacion";

describe("validar", () => {
  const esquema = z.object({
    nombre: textoObligatorio("El nombre es obligatorio."),
    telefono: textoOpcional,
  });

  it("devuelve los datos limpios si son válidos", () => {
    expect(validar(esquema, { nombre: "  Taller A ", telefono: "" })).toEqual({
      ok: true,
      datos: { nombre: "Taller A", telefono: null },
    });
  });

  it("devuelve el primer error y un mensaje por campo", () => {
    const resultado = validar(esquema, { nombre: "   " });
    expect(resultado).toEqual({
      ok: false,
      error: "El nombre es obligatorio.",
      errores: { nombre: "El nombre es obligatorio." },
    });
  });
});

describe("validarFormulario", () => {
  it("lee un FormData y trata los campos que faltan como vacíos", () => {
    const esquema = z.object({
      nombre: textoObligatorio("El nombre es obligatorio."),
      direccion: textoOpcional,
    });
    const formData = new FormData();
    formData.set("nombre", "Taller A");

    expect(validarFormulario(esquema, formData)).toEqual({
      ok: true,
      datos: { nombre: "Taller A", direccion: null },
    });
  });
});

describe("emailObligatorio", () => {
  const esquema = emailObligatorio("El email es obligatorio.");

  it("distingue entre vacío e inválido", () => {
    expect(esquema.safeParse("").error?.issues[0]?.message).toBe("El email es obligatorio.");
    expect(esquema.safeParse("no-es-un-email").error?.issues[0]?.message).toBe(
      "El email no es válido.",
    );
  });

  it("acepta un email válido sin espacios", () => {
    expect(esquema.parse(" taller@ejemplo.es ")).toBe("taller@ejemplo.es");
  });
});

describe("fechaOpcional", () => {
  const esquema = fechaOpcional("Fecha no válida.");

  it("convierte el vacío en null", () => {
    expect(esquema.parse("")).toBeNull();
  });

  it("acepta aaaa-mm-dd y rechaza otros formatos", () => {
    expect(esquema.parse("2026-10-04")).toBe("2026-10-04");
    expect(esquema.safeParse("04/10/2026").success).toBe(false);
  });
});

describe("importe", () => {
  const esquema = importe("Importe no válido.");

  it("acepta números y texto con coma decimal", () => {
    expect(esquema.parse(12.5)).toBe(12.5);
    expect(esquema.parse("1.234,50")).toBe(1234.5);
  });

  it("rechaza negativos y texto que no es un número", () => {
    expect(esquema.safeParse(-1).error?.issues[0]?.message).toBe("Importe no válido.");
    expect(esquema.safeParse("abc").success).toBe(false);
  });
});

describe("importeOpcional", () => {
  it("convierte el vacío en null", () => {
    expect(importeOpcional("Importe no válido.").parse("  ")).toBeNull();
  });
});

describe("id", () => {
  it("acepta un uuid y rechaza cualquier otra cosa", () => {
    expect(id().safeParse("86ee6a4d-25a5-52b1-83d6-12fceee159d2").success).toBe(true);
    expect(id().safeParse("1; drop table ordenes").success).toBe(false);
  });
});
