import { describe, expect, it } from "vitest";
import { DIRECCION, ENLACES_CONTACTO, HORARIO_EN_DOS_LINEAS } from "./negocio";

describe("ENLACES_CONTACTO", () => {
  it("genera los enlaces de contacto", () => {
    expect(ENLACES_CONTACTO.telefono).toBe("tel:+34657165552");
    expect(ENLACES_CONTACTO.email).toBe("mailto:info@alphaelectronica.es");
    expect(ENLACES_CONTACTO.whatsapp).toBe("https://wa.me/34657165552");
  });

  it("genera las URL de Google Maps a partir de la dirección", () => {
    expect(ENLACES_CONTACTO.mapa).toBe(
      "https://www.google.com/maps/search/?api=1&query=Calle+Capuchina+2+El+Tablero+38107+Santa+Cruz+de+Tenerife",
    );
    expect(ENLACES_CONTACTO.mapaEmbed).toBe(
      "https://www.google.com/maps?q=Calle+Capuchina+2+El+Tablero+38107+Santa+Cruz+de+Tenerife&output=embed",
    );
  });
});

describe("DIRECCION y horario", () => {
  it("compone la dirección en sus distintos formatos", () => {
    expect(DIRECCION.enUnaLinea).toBe(
      "Calle Capuchina, 2, El Tablero, 38107 Santa Cruz de Tenerife",
    );
    expect(DIRECCION.enDosLineas).toBe(
      "Calle Capuchina, 2, El Tablero\n38107 Santa Cruz de Tenerife",
    );
    expect(DIRECCION.enTresLineas).toBe(
      "Calle Capuchina, 2\nEl Tablero\n38107 Santa Cruz de Tenerife",
    );
  });

  it("compone el horario en dos líneas", () => {
    expect(HORARIO_EN_DOS_LINEAS).toBe("Lunes a Viernes\n9:00 – 13:30 / 16:00 – 19:00");
  });
});
