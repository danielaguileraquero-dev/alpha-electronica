import { describe, expect, it } from "vitest";
import { rutaFoto, TAMANO_MAXIMO_FOTO, validarFoto } from "./fotos";

describe("validarFoto", () => {
  it("acepta JPEG, PNG y WebP dentro del tamaño", () => {
    expect(validarFoto({ type: "image/jpeg", size: 1000 })).toBeNull();
    expect(validarFoto({ type: "image/webp", size: TAMANO_MAXIMO_FOTO })).toBeNull();
  });

  it("rechaza otros tipos, archivos vacíos y demasiado grandes", () => {
    expect(validarFoto({ type: "image/heic", size: 1000 })).toMatch(/JPEG, PNG o WebP/);
    expect(validarFoto({ type: "application/pdf", size: 1000 })).toMatch(/JPEG, PNG o WebP/);
    expect(validarFoto({ type: "image/png", size: 0 })).toMatch(/vacío/);
    expect(validarFoto({ type: "image/png", size: TAMANO_MAXIMO_FOTO + 1 })).toMatch(/8 MB/);
  });

  it("no se deja engañar por propiedades heredadas", () => {
    expect(validarFoto({ type: "toString", size: 10 })).toMatch(/JPEG, PNG o WebP/);
  });
});

describe("rutaFoto", () => {
  it("guarda la foto en la carpeta de su orden con la extensión de su tipo", () => {
    expect(rutaFoto("orden-1", "abc", "image/png")).toBe("orden-1/abc.png");
  });
});
