import { afterEach, describe, expect, it, vi } from "vitest";
import { mensajeErrorNegocio, mensajeErrorRpc } from "./errores";

describe("mensajeErrorNegocio", () => {
  it("devuelve el mensaje de un RAISE EXCEPTION (P0001)", () => {
    expect(
      mensajeErrorNegocio({ code: "P0001", message: "Este presupuesto ya no se puede editar" }),
    ).toBe("Este presupuesto ya no se puede editar");
  });

  it("ignora los errores técnicos", () => {
    expect(mensajeErrorNegocio({ code: "42501", message: "permission denied" })).toBeNull();
    expect(mensajeErrorNegocio({ message: "fetch failed" })).toBeNull();
    expect(mensajeErrorNegocio(null)).toBeNull();
  });

  it("no devuelve un mensaje vacío", () => {
    expect(mensajeErrorNegocio({ code: "P0001", message: "  " })).toBeNull();
  });
});

describe("mensajeErrorRpc", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("no registra los errores de negocio", () => {
    const consola = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(
      mensajeErrorRpc("prueba", { code: "P0001", message: "Sin líneas" }, "No se pudo."),
    ).toBe("Sin líneas");
    expect(consola).not.toHaveBeenCalled();
  });

  it("registra los técnicos y devuelve el mensaje genérico", () => {
    const consola = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(
      mensajeErrorRpc("prueba", { code: "08006", message: "connection failure" }, "No se pudo.", {
        id: "x",
      }),
    ).toBe("No se pudo.");
    expect(consola).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(consola.mock.calls[0][0]))).toMatchObject({
      origen: "prueba",
      codigo: "08006",
      contexto: { id: "x" },
    });
  });
});
