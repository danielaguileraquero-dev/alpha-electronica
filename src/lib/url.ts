// Utilidades para leer y construir los parámetros de búsqueda de la URL.

export type ParametrosBusqueda = Record<string, string | string[] | undefined>;

export function primero(valor: string | string[] | undefined): string {
  if (!valor) return "";
  return Array.isArray(valor) ? (valor[0] ?? "") : valor;
}

// Admite tanto ?estado=a,b como ?estado=a&estado=b.
export function listaDeParametro(valor: string | string[] | undefined): string[] {
  if (!valor) return [];
  const valores = Array.isArray(valor) ? valor : [valor];
  return valores.flatMap((v) => v.split(",")).filter(Boolean);
}

export function construirQuery(base: Record<string, string>, cambios: Record<string, string>) {
  const params = new URLSearchParams(base);
  Object.entries(cambios).forEach(([clave, valor]) => params.set(clave, valor));
  return params.toString();
}
