import { describe, expect, it } from "vitest";
import { nombreMes, totalesResumen } from "./resumen";

describe("nombreMes", () => {
  it("escribe el mes en español con mayúscula inicial", () => {
    expect(nombreMes("2026-10-01")).toBe("Octubre de 2026");
    expect(nombreMes("2027-01-01")).toBe("Enero de 2027");
  });
});

describe("totalesResumen", () => {
  it("suma el periodo y redondea el importe a céntimos", () => {
    expect(
      totalesResumen([
        { mes: "2026-10-01", entradas: 2, entregadas: 1, cobrado: 0.1 },
        { mes: "2026-09-01", entradas: 3, entregadas: 2, cobrado: 0.2 },
      ]),
    ).toEqual({ entradas: 5, entregadas: 3, cobrado: 0.3 });
  });

  it("sin meses, todo a cero", () => {
    expect(totalesResumen([])).toEqual({ entradas: 0, entregadas: 0, cobrado: 0 });
  });
});
