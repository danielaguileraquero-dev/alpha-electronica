import { describe, expect, it } from "vitest";
import {
  codificarDuplicados,
  condicionesBusqueda,
  hrefSinEstado,
  mismoConjunto,
  parsearDuplicados,
} from "./listado";

describe("mismoConjunto", () => {
  it("compara sin tener en cuenta el orden", () => {
    expect(mismoConjunto(["aceptado", "en_reparacion"], ["en_reparacion", "aceptado"])).toBe(true);
    expect(mismoConjunto(["aceptado"], ["aceptado", "en_reparacion"])).toBe(false);
    expect(mismoConjunto([], [])).toBe(true);
  });
});

describe("hrefSinEstado", () => {
  it("quita un estado y vuelve a la primera página", () => {
    expect(hrefSinEstado({ estado: "entrada,terminado", page: "3" }, ["terminado"])).toBe(
      "/admin/ordenes?estado=terminado",
    );
  });

  it("quita el filtro entero si no queda ningún estado", () => {
    expect(hrefSinEstado({ estado: "entrada", taller: "t1" }, [])).toBe(
      "/admin/ordenes?taller=t1",
    );
  });
});

describe("duplicados", () => {
  it("codifica y vuelve a leer la lista de órdenes", () => {
    const valor = codificarDuplicados([
      { id: "a1", numero: 12 },
      { id: "b2", numero: 30 },
    ]);
    expect(valor).toBe("a1:12;b2:30");
    expect(parsearDuplicados(valor)).toEqual([
      { id: "a1", numero: "12" },
      { id: "b2", numero: "30" },
    ]);
  });

  it("ignora trozos mal formados", () => {
    expect(parsearDuplicados(";a1:12;;sinnumero")).toEqual([{ id: "a1", numero: "12" }]);
  });
});

describe("condicionesBusqueda", () => {
  it("busca en descripción, nº de serie y referencia", () => {
    expect(condicionesBusqueda("pantalla")).toEqual([
      "descripcion.ilike.%pantalla%",
      "num_serie.ilike.%pantalla%",
      "ref_cliente.ilike.%pantalla%",
    ]);
  });

  it("añade el nº de orden si el texto es un número", () => {
    expect(condicionesBusqueda("125")).toContain("numero.eq.125");
  });

  it("escapa comas y paréntesis para no romper el filtro", () => {
    expect(condicionesBusqueda("a,b")[0]).toBe("descripcion.ilike.%a\\,b%");
  });
});
