import { describe, expect, it } from "vitest";
import { aCsv, celdaCsv } from "./csv";

describe("celdaCsv", () => {
  it("deja tal cual los valores sencillos y vacía los nulos", () => {
    expect(celdaCsv("Portátil HP")).toBe("Portátil HP");
    expect(celdaCsv(125)).toBe("125");
    expect(celdaCsv(null)).toBe("");
    expect(celdaCsv(undefined)).toBe("");
  });

  it("entrecomilla si hay separador, comillas o saltos de línea", () => {
    expect(celdaCsv("a;b")).toBe('"a;b"');
    expect(celdaCsv('pantalla de 15"')).toBe('"pantalla de 15"""');
    expect(celdaCsv("línea 1\nlínea 2")).toBe('"línea 1\nlínea 2"');
  });

  it("neutraliza lo que Excel tomaría por una fórmula", () => {
    expect(celdaCsv("=HYPERLINK(\"x\")")).toBe("\"'=HYPERLINK(\"\"x\"\")\"");
    expect(celdaCsv("+34 600")).toBe("'+34 600");
    expect(celdaCsv("@usuario")).toBe("'@usuario");
  });
});

describe("aCsv", () => {
  it("empieza por BOM y separa filas con \\r\\n", () => {
    expect(aCsv([["Nº", "Importe"], [1, "53,50"]])).toBe("﻿Nº;Importe\r\n1;53,50");
  });
});
