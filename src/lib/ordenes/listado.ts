// Lógica pura de los listados de órdenes (panel y portal).
import { escaparFiltroPostgrest } from "@/lib/postgrest";
import { listaDeParametro, primero, type ParametrosBusqueda } from "@/lib/url";
import { esEstadoOrden, type EstadoOrden } from "./estados";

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

// Condiciones del buscador para `.or()`: descripción, nº de serie y
// referencia del cliente; si el texto es un número, también el nº de orden.
export function condicionesBusqueda(q: string): string[] {
  const escapado = escaparFiltroPostgrest(q);
  const condiciones = [
    `descripcion.ilike.%${escapado}%`,
    `num_serie.ilike.%${escapado}%`,
    `ref_cliente.ilike.%${escapado}%`,
  ];
  if (/^\d+$/.test(q)) condiciones.push(`numero.eq.${q}`);
  return condiciones;
}

// Filtros del listado del panel tal como llegan en la URL. Los usan el
// listado y la exportación a CSV, para que exporten exactamente lo mismo.
export type FiltrosListado = { estados: EstadoOrden[]; tallerId: string; q: string };

export function leerFiltros(sp: ParametrosBusqueda): FiltrosListado {
  return {
    estados: listaDeParametro(sp.estado).filter(esEstadoOrden),
    tallerId: primero(sp.taller),
    q: primero(sp.q).trim(),
  };
}

// Los mismos filtros como parámetros de URL (sin la página).
export function parametrosDeFiltros({ estados, tallerId, q }: FiltrosListado) {
  const params: Record<string, string> = {};
  if (estados.length) params.estado = estados.join(",");
  if (tallerId) params.taller = tallerId;
  if (q) params.q = q;
  return params;
}
