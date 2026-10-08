import { describe, expect, it } from "vitest";
import {
  aLineasRpc,
  calcularTotales,
  clasificarLineas,
  grupoSinEleccionUnica,
  lineaDesdeBd,
  lineasParaGuardar,
  ordenarLineas,
  seleccionInicialGrupos,
  tipoDeLinea,
  type LineaEditable,
} from "./presupuesto";

function linea(cambios: Partial<LineaEditable>): LineaEditable {
  return { clave: "x", concepto: "Concepto", importe: "0", tipo: "opcional", grupo: "", ...cambios };
}

describe("tipoDeLinea", () => {
  it("distingue obligatoria, alternativa y opcional", () => {
    expect(tipoDeLinea({ obligatoria: true, grupo: null })).toBe("siempre");
    expect(tipoDeLinea({ obligatoria: false, grupo: "batería" })).toBe("alternativa");
    expect(tipoDeLinea({ obligatoria: false, grupo: null })).toBe("opcional");
  });
});

describe("ordenarLineas", () => {
  it("ordena por orden_visual sin modificar la lista original", () => {
    const original = [{ orden_visual: 2 }, { orden_visual: 0 }, { orden_visual: 1 }];
    expect(ordenarLineas(original).map((l) => l.orden_visual)).toEqual([0, 1, 2]);
    expect(original[0].orden_visual).toBe(2);
  });
});

describe("lineaDesdeBd", () => {
  it("escribe el importe con coma decimal", () => {
    const resultado = lineaDesdeBd({
      id: "l1",
      presupuesto_id: "p1",
      concepto: "Pantalla",
      importe: 53.5,
      obligatoria: false,
      grupo: "pantalla",
      orden_visual: 0,
      seleccionada: false,
    });
    expect(resultado).toEqual({
      clave: "l1",
      concepto: "Pantalla",
      importe: "53,5",
      tipo: "alternativa",
      grupo: "pantalla",
    });
  });
});

describe("calcularTotales", () => {
  it("suma base, rango de alternativas y opcionales", () => {
    const totales = calcularTotales([
      linea({ tipo: "siempre", importe: "20" }),
      linea({ tipo: "alternativa", grupo: "batería", importe: "30" }),
      linea({ tipo: "alternativa", grupo: "batería", importe: "45,50" }),
      linea({ tipo: "opcional", importe: "10" }),
    ]);

    expect(totales.base).toBe(20);
    expect(totales.grupos).toHaveLength(1);
    expect(totales.grupos[0]).toMatchObject({ nombre: "batería", min: 30, max: 45.5 });
    expect(totales.totalOpcionales).toBe(10);
    expect(totales.minTotal).toBe(50);
    expect(totales.maxTotal).toBe(75.5);
  });

  it("ignora las líneas sin concepto y cuenta como 0 un importe a medio escribir", () => {
    const totales = calcularTotales([
      linea({ tipo: "siempre", importe: "20" }),
      linea({ tipo: "siempre", concepto: " ", importe: "99" }),
      linea({ tipo: "siempre", importe: "abc" }),
    ]);
    expect(totales.base).toBe(20);
    expect(totales.obligatorias).toHaveLength(2);
  });

  it("no agrupa alternativas sin nombre de grupo", () => {
    expect(calcularTotales([linea({ tipo: "alternativa", grupo: " " })]).grupos).toEqual([]);
  });
});

describe("lineasParaGuardar", () => {
  it("descarta filas vacías y limpia los textos", () => {
    expect(
      lineasParaGuardar([
        linea({ concepto: "", importe: "" }),
        linea({ concepto: " Mano de obra ", importe: "25,5", tipo: "siempre", grupo: "x" }),
        linea({ concepto: "Pantalla", importe: "", tipo: "alternativa", grupo: " pantalla " }),
      ]),
    ).toEqual([
      { concepto: "Mano de obra", importe: 25.5, tipo: "siempre", grupo: null },
      { concepto: "Pantalla", importe: 0, tipo: "alternativa", grupo: "pantalla" },
    ]);
  });
});

describe("aLineasRpc", () => {
  it("convierte el tipo en obligatoria/grupo", () => {
    expect(
      aLineasRpc([
        { concepto: "A", importe: 1, tipo: "siempre", grupo: "ignorado" },
        { concepto: "B", importe: 2, tipo: "alternativa", grupo: "g" },
        { concepto: "C", importe: 3, tipo: "opcional", grupo: null },
      ]),
    ).toEqual([
      { concepto: "A", importe: 1, obligatoria: true, grupo: null },
      { concepto: "B", importe: 2, obligatoria: false, grupo: "g" },
      { concepto: "C", importe: 3, obligatoria: false, grupo: null },
    ]);
  });
});

describe("respuesta del servicio técnico", () => {
  const lineas = [
    { id: "base", importe: 20, grupo: null, obligatoria: true },
    { id: "bat-cara", importe: 60, grupo: "batería", obligatoria: false },
    { id: "bat-barata", importe: 35, grupo: "batería", obligatoria: false },
    { id: "funda", importe: 10, grupo: null, obligatoria: false },
  ];

  it("clasifica en incluidas, grupos y opcionales", () => {
    const { obligatorias, grupos, opcionales } = clasificarLineas(lineas);
    expect(obligatorias.map((l) => l.id)).toEqual(["base"]);
    expect(opcionales.map((l) => l.id)).toEqual(["funda"]);
    expect(grupos).toEqual([{ nombre: "batería", lineas: [lineas[1], lineas[2]] }]);
  });

  it("preselecciona la opción más barata de cada grupo", () => {
    expect(seleccionInicialGrupos(clasificarLineas(lineas).grupos)).toEqual({
      batería: "bat-barata",
    });
  });

  it("exige exactamente una opción por grupo", () => {
    expect(grupoSinEleccionUnica(lineas, ["bat-barata"])).toBeNull();
    expect(grupoSinEleccionUnica(lineas, [])).toBe("batería");
    expect(grupoSinEleccionUnica(lineas, ["bat-barata", "bat-cara"])).toBe("batería");
  });
});
