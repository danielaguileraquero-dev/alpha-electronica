import { describe, expect, it } from "vitest";
import { construirQuery, listaDeParametro, primero } from "./url";

describe("primero", () => {
  it("devuelve el valor o el primero de la lista", () => {
    expect(primero("a")).toBe("a");
    expect(primero(["a", "b"])).toBe("a");
    expect(primero(undefined)).toBe("");
    expect(primero([])).toBe("");
  });
});

describe("listaDeParametro", () => {
  it("admite valores separados por comas y repetidos", () => {
    expect(listaDeParametro("a,b")).toEqual(["a", "b"]);
    expect(listaDeParametro(["a", "b,c"])).toEqual(["a", "b", "c"]);
    expect(listaDeParametro(undefined)).toEqual([]);
    expect(listaDeParametro("")).toEqual([]);
  });
});

describe("construirQuery", () => {
  it("parte de la base y sobrescribe los cambios", () => {
    expect(construirQuery({ estado: "entrada", page: "2" }, { page: "3" })).toBe(
      "estado=entrada&page=3",
    );
    expect(construirQuery({}, { q: "pantalla rota" })).toBe("q=pantalla+rota");
  });
});
