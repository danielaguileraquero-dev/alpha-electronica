import { describe, expect, it } from "vitest";
import {
  formatearEuros,
  formatearFecha,
  formatearFechaHora,
  haceTiempo,
  hoyEnCanarias,
  parsearImporte,
} from "./formato";

describe("hoyEnCanarias", () => {
  it("devuelve la fecha en formato aaaa-mm-dd", () => {
    expect(hoyEnCanarias(new Date("2026-10-04T10:00:00Z"))).toBe("2026-10-04");
  });

  it("usa la hora de Canarias y no UTC al cambiar de día", () => {
    // 23:30 UTC del 4 de octubre son las 00:30 del 5 en Canarias (UTC+1 en verano).
    expect(hoyEnCanarias(new Date("2026-10-04T23:30:00Z"))).toBe("2026-10-05");
    // En invierno Canarias está en UTC+0.
    expect(hoyEnCanarias(new Date("2026-01-15T23:30:00Z"))).toBe("2026-01-15");
  });
});

describe("formatearFecha", () => {
  it("pasa de aaaa-mm-dd a dd/mm/aaaa", () => {
    expect(formatearFecha("2026-03-07")).toBe("07/03/2026");
  });

  it("muestra un guion si no hay fecha", () => {
    expect(formatearFecha(null)).toBe("—");
  });
});

describe("formatearFechaHora", () => {
  it("muestra fecha y hora de Canarias en 24 h", () => {
    expect(formatearFechaHora("2026-10-04T16:05:00Z")).toBe("04/10/2026, 17:05");
  });

  it("muestra un guion si no hay fecha (histórico importado)", () => {
    expect(formatearFechaHora(null)).toBe("—");
  });
});

describe("formatearEuros", () => {
  it("separa los millares desde 4 cifras", () => {
    expect(formatearEuros(1234.5)).toBe("1.234,50 €");
  });

  it("muestra un guion si no hay importe", () => {
    expect(formatearEuros(null)).toBe("—");
  });
});

describe("parsearImporte", () => {
  it("acepta coma decimal", () => {
    expect(parsearImporte("53,50")).toBe(53.5);
  });

  it("con coma, trata los puntos como separador de millares", () => {
    expect(parsearImporte("1.234,50")).toBe(1234.5);
  });

  it("sin coma, acepta el punto como decimal", () => {
    expect(parsearImporte("53.50")).toBe(53.5);
  });

  it("ignora los espacios de alrededor", () => {
    expect(parsearImporte("  20 ")).toBe(20);
  });

  it("devuelve NaN si no es un número", () => {
    expect(parsearImporte("abc")).toBeNaN();
  });

  it("devuelve 0 si está vacío, igual que Number()", () => {
    expect(parsearImporte("")).toBe(0);
  });
});

describe("haceTiempo", () => {
  const ahora = new Date("2026-10-04T12:00:00Z");
  const antes = (minutos: number) =>
    new Date(ahora.getTime() - minutos * 60_000).toISOString();

  it.each([
    [0, "ahora mismo"],
    [5, "hace 5 min"],
    [59, "hace 59 min"],
    [60, "hace 1 h"],
    [23 * 60, "hace 23 h"],
    [24 * 60, "hace 1 día"],
    [3 * 24 * 60, "hace 3 días"],
  ])("hace %i minutos → %s", (minutos, esperado) => {
    expect(haceTiempo(antes(minutos), ahora)).toBe(esperado);
  });
});
