import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizarError, registrarError } from "./registrar-error";

describe("normalizarError", () => {
  it("lee los campos de un error de Supabase (objeto, no Error)", () => {
    const errorPostgrest = {
      message: "duplicate key value violates unique constraint",
      code: "23505",
      details: "Key (orden_id, version)=(…) already exists.",
      hint: null,
    };

    expect(normalizarError(errorPostgrest)).toEqual({
      mensaje: "duplicate key value violates unique constraint",
      codigo: "23505",
      detalles: "Key (orden_id, version)=(…) already exists.",
      pista: undefined,
    });
  });

  it("conserva mensaje y stack de un Error", () => {
    const resultado = normalizarError(new Error("fallo"));
    expect(resultado.mensaje).toBe("fallo");
    expect(resultado.stack).toContain("fallo");
  });

  it("acepta cualquier otro valor", () => {
    expect(normalizarError("texto")).toEqual({ mensaje: "texto" });
  });
});

describe("registrarError", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("escribe una línea JSON con origen, error y contexto", () => {
    const consola = vi.spyOn(console, "error").mockImplementation(() => {});

    registrarError("ordenes.guardar", { message: "fallo", code: "P0001" }, { ordenId: "abc" });

    expect(consola).toHaveBeenCalledTimes(1);
    const entrada = JSON.parse(consola.mock.calls[0][0] as string);
    expect(entrada).toMatchObject({
      nivel: "error",
      origen: "ordenes.guardar",
      mensaje: "fallo",
      codigo: "P0001",
      contexto: { ordenId: "abc" },
    });
  });

  it("no falla si el contexto no se puede serializar", () => {
    const consola = vi.spyOn(console, "error").mockImplementation(() => {});
    const circular: Record<string, unknown> = {};
    circular.yoMismo = circular;

    expect(() => registrarError("prueba", new Error("x"), circular)).not.toThrow();
    expect(JSON.parse(consola.mock.calls[0][0] as string).contexto).toBe("[no serializable]");
  });
});
