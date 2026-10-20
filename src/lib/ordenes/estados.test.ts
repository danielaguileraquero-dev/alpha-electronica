import { describe, expect, it } from "vitest";
import { ESTADOS_ORDEN, TODOS_LOS_ESTADOS, esEstadoOrden, esReabrible } from "./estados";

describe("estados de orden", () => {
  it("tiene los 10 estados de la base de datos, en orden", () => {
    expect(TODOS_LOS_ESTADOS).toEqual([
      "entrada",
      "presupuestado",
      "aceptado",
      "rechazado",
      "en_reparacion",
      "terminado",
      "entregado",
      "sin_reparacion",
      "devolucion",
      "punto_limpio",
    ]);
  });

  it("cada estado tiene etiqueta y colores", () => {
    for (const estado of TODOS_LOS_ESTADOS) {
      const { etiqueta, punto, borde, fondo, texto } = ESTADOS_ORDEN[estado];
      expect(etiqueta).not.toBe("");
      expect(punto).toMatch(/^bg-/);
      expect(borde).toMatch(/^border-l-/);
      expect(fondo).toMatch(/^bg-/);
      expect(texto).toMatch(/^text-/);
    }
  });
});

describe("esEstadoOrden", () => {
  it("reconoce los estados válidos y rechaza el resto", () => {
    expect(esEstadoOrden("terminado")).toBe(true);
    expect(esEstadoOrden("cancelado")).toBe(false);
    expect(esEstadoOrden("toString")).toBe(false);
  });
});

describe("esReabrible", () => {
  it("solo permite reabrir órdenes paradas", () => {
    expect(esReabrible("rechazado")).toBe(true);
    expect(esReabrible("sin_reparacion")).toBe(true);
    expect(esReabrible("devolucion")).toBe(true);
    expect(esReabrible("entregado")).toBe(false);
    expect(esReabrible("punto_limpio")).toBe(false);
    expect(esReabrible("en_reparacion")).toBe(false);
  });
});
