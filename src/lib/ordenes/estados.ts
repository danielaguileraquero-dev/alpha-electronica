import type { Database } from "@/types/database.types";

export type EstadoOrden = Database["public"]["Enums"]["estado_orden"];
export type EstadoPresupuesto = Database["public"]["Enums"]["estado_presupuesto"];

type Estilo = { etiqueta: string; fondo: string; texto: string };

// Única paleta de estados de la aplicación (panel y portal). "sin_reparacion"
// se aparta del rojo a propósito: el rojo de marca es para botones de acción,
// no para decir que algo va mal.
// `borde` es la franja de color con la que se marca cada orden en los listados.
export const ESTADOS_ORDEN: Record<EstadoOrden, Estilo & { punto: string; borde: string }> = {
  entrada: {
    etiqueta: "Orden de entrada",
    punto: "bg-slate-400",
    borde: "border-l-slate-300",
    fondo: "bg-slate-100",
    texto: "text-slate-700",
  },
  presupuestado: {
    etiqueta: "Presupuesto enviado",
    punto: "bg-amber-500",
    borde: "border-l-amber-400",
    fondo: "bg-amber-50",
    texto: "text-amber-700",
  },
  aceptado: {
    etiqueta: "Aceptado",
    punto: "bg-blue-500",
    borde: "border-l-blue-500",
    fondo: "bg-blue-50",
    texto: "text-blue-700",
  },
  rechazado: {
    etiqueta: "Rechazado",
    punto: "bg-red-500",
    borde: "border-l-red-400",
    fondo: "bg-red-50",
    texto: "text-red-700",
  },
  en_reparacion: {
    etiqueta: "En reparación",
    punto: "bg-indigo-500",
    borde: "border-l-indigo-500",
    fondo: "bg-indigo-50",
    texto: "text-indigo-700",
  },
  terminado: {
    etiqueta: "Listo para recoger",
    punto: "bg-green-500",
    borde: "border-l-green-500",
    fondo: "bg-green-50",
    texto: "text-green-700",
  },
  entregado: {
    etiqueta: "Entregado",
    punto: "bg-slate-500",
    borde: "border-l-slate-200",
    fondo: "bg-slate-100",
    texto: "text-slate-700",
  },
  sin_reparacion: {
    etiqueta: "Sin reparación",
    punto: "bg-rose-300",
    borde: "border-l-rose-300",
    fondo: "bg-rose-50",
    texto: "text-rose-500",
  },
  devolucion: {
    etiqueta: "Devolución",
    punto: "bg-orange-500",
    borde: "border-l-orange-400",
    fondo: "bg-orange-50",
    texto: "text-orange-700",
  },
  punto_limpio: {
    etiqueta: "Punto limpio",
    punto: "bg-stone-400",
    borde: "border-l-stone-300",
    fondo: "bg-stone-100",
    texto: "text-stone-600",
  },
};

export const ESTADOS_PRESUPUESTO: Record<EstadoPresupuesto, Estilo> = {
  borrador: { etiqueta: "Borrador", fondo: "bg-slate-100", texto: "text-slate-700" },
  pendiente: {
    etiqueta: "Pendiente de respuesta",
    fondo: "bg-amber-100",
    texto: "text-amber-800",
  },
  aceptado: { etiqueta: "Aceptado", fondo: "bg-green-100", texto: "text-green-700" },
  rechazado: { etiqueta: "Rechazado", fondo: "bg-red-100", texto: "text-red-700" },
};

export const TODOS_LOS_ESTADOS = Object.keys(ESTADOS_ORDEN) as EstadoOrden[];

// Una orden solo se reabre si se quedó parada sin entregarse ni destruirse.
// Debe coincidir con la RPC reabrir_orden.
export const ESTADOS_REABRIBLES: readonly EstadoOrden[] = [
  "rechazado",
  "sin_reparacion",
  "devolucion",
];

export function esEstadoOrden(valor: string): valor is EstadoOrden {
  return Object.hasOwn(ESTADOS_ORDEN, valor);
}

export function esReabrible(estado: EstadoOrden) {
  return ESTADOS_REABRIBLES.includes(estado);
}

// Grupos de estados que se cuentan aparte en el panel y en el portal.
export const GRUPOS_ESTADOS = {
  pendientes: ["presupuestado"],
  enTaller: ["aceptado", "en_reparacion"],
  listas: ["terminado", "devolucion"],
} as const satisfies Record<string, readonly EstadoOrden[]>;
