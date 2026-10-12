// CSV pensado para abrirse con doble clic en Excel en español: separador ";"
// (la coma es el separador decimal), BOM para que reconozca UTF-8 y saltos de
// línea \r\n.

export type CeldaCsv = string | number | null | undefined;

const BOM = "﻿";

// Excel interpreta como fórmula una celda que empieza por = + - @ (o un
// tabulador o retorno de carro). Se antepone una comilla simple para que la
// muestre como texto y no ejecute nada.
function neutralizarFormula(texto: string) {
  return /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
}

export function celdaCsv(valor: CeldaCsv, separador = ";"): string {
  if (valor === null || valor === undefined) return "";

  const texto = typeof valor === "number" ? String(valor) : neutralizarFormula(valor);
  const necesitaComillas =
    texto.includes(separador) || texto.includes('"') || /[\r\n]/.test(texto);

  return necesitaComillas ? `"${texto.replaceAll('"', '""')}"` : texto;
}

export function aCsv(filas: readonly (readonly CeldaCsv[])[], separador = ";"): string {
  const lineas = filas.map((fila) => fila.map((c) => celdaCsv(c, separador)).join(separador));
  return BOM + lineas.join("\r\n");
}
