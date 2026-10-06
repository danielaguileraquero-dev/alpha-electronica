import { describe, expect, it } from "vitest";
import { construirPaginas } from "./paginacion";

describe("construirPaginas", () => {
  it("muestra todas las páginas si son 7 o menos", () => {
    expect(construirPaginas(1, 1)).toEqual([1]);
    expect(construirPaginas(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("recorta con … al principio, en medio y al final", () => {
    expect(construirPaginas(1, 10)).toEqual([1, 2, "…", 10]);
    expect(construirPaginas(5, 10)).toEqual([1, "…", 4, 5, 6, "…", 10]);
    expect(construirPaginas(10, 10)).toEqual([1, "…", 9, 10]);
  });

  it("no pone … entre páginas seguidas", () => {
    expect(construirPaginas(3, 10)).toEqual([1, 2, 3, 4, "…", 10]);
  });
});
