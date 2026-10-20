import { describe, expect, it } from "vitest";
import { datosEstructuradosNegocio, jsonParaScript, metadataPagina } from "./seo";

describe("metadataPagina", () => {
  it("conserva la base de Open Graph al definir título y descripción", () => {
    const metadata = metadataPagina({ titulo: "Contacto", descripcion: "Teléfono y horario." });
    expect(metadata.title).toBe("Contacto");
    expect(metadata.openGraph).toMatchObject({
      siteName: "Alpha Electrónica",
      locale: "es_ES",
      title: "Contacto",
      description: "Teléfono y horario.",
    });
  });

  it("puede usar el título sin la plantilla del sitio", () => {
    expect(metadataPagina({ titulo: "Inicio", descripcion: "x", absoluto: true }).title).toEqual({
      absolute: "Inicio",
    });
  });
});

describe("datosEstructuradosNegocio", () => {
  it("toma dirección y horario de la configuración del negocio", () => {
    const datos = datosEstructuradosNegocio();
    expect(datos.telephone).toBe("+34657165552");
    expect(datos.address.postalCode).toBe("38107");
    expect(datos.openingHoursSpecification.map((t) => [t.opens, t.closes])).toEqual([
      ["09:00", "13:30"],
      ["16:00", "19:00"],
    ]);
  });
});

describe("jsonParaScript", () => {
  it("escapa < para no poder cerrar el script", () => {
    expect(jsonParaScript({ a: "</script>" })).toBe('{"a":"\\u003c/script>"}');
  });
});
