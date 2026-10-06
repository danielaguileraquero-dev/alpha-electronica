// Escapa una cadena para usarla dentro del DSL de filtros de PostgREST
// (`.or("a.ilike.%valor%,...")`). Sin esto, una coma o un paréntesis
// escritos por el usuario en el buscador rompen la sintaxis del filtro.
export function escaparFiltroPostgrest(valor: string): string {
  return valor
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}
