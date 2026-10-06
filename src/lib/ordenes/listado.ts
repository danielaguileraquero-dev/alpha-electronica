// Lógica pura del listado de órdenes del panel.

export type OrdenEnlazada = { id: string; numero: string };

// Un acceso rápido está activo si la selección de estados es exactamente su
// conjunto, en cualquier orden (pulsando el acceso o marcando las casillas).
export function mismoConjunto(a: readonly string[], b: readonly string[]) {
  if (a.length !== b.length) return false;
  const conjuntoB = new Set(b);
  return a.every((v) => conjuntoB.has(v));
}

// URL del listado quitando un estado de la selección (o el filtro entero si
// no queda ninguno). Vuelve siempre a la primera página.
export function hrefSinEstado(base: Record<string, string>, restantes: readonly string[]) {
  const params = new URLSearchParams(base);
  params.delete("page");
  if (restantes.length) {
    params.set("estado", restantes.join(","));
  } else {
    params.delete("estado");
  }
  return `/admin/ordenes?${params.toString()}`;
}

// Órdenes con el mismo nº de serie, tal como llegan en ?dup=id:numero;id:numero
export function codificarDuplicados(ordenes: readonly { id: string; numero: number }[]) {
  return ordenes.map((o) => `${o.id}:${o.numero}`).join(";");
}

export function parsearDuplicados(valor: string): OrdenEnlazada[] {
  return valor
    .split(";")
    .filter(Boolean)
    .map((par) => {
      const [id, numero] = par.split(":");
      return { id, numero };
    })
    .filter((o) => o.id && o.numero);
}
