// Páginas a mostrar en la paginación: primera, última, la actual y sus
// vecinas, con "…" en los huecos. Hasta 7 páginas se muestran todas.
export function construirPaginas(pagina: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const paginas = new Set(
    [1, total, pagina - 1, pagina, pagina + 1].filter((p) => p >= 1 && p <= total),
  );
  const ordenadas = Array.from(paginas).sort((a, b) => a - b);

  const resultado: (number | "…")[] = [];
  let anterior = 0;
  for (const p of ordenadas) {
    if (anterior && p - anterior > 1) resultado.push("…");
    resultado.push(p);
    anterior = p;
  }
  return resultado;
}
