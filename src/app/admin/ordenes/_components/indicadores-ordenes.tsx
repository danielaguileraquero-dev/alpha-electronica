import Link from "next/link";
import { ChevronRight, Clock, Package, Wrench } from "lucide-react";
import type { EstadoOrden } from "@/lib/ordenes/estados";
import { mismoConjunto } from "@/lib/ordenes/listado";
import { construirQuery } from "@/lib/url";

export type ContadoresOrdenes = { pendientes: number; enTaller: number; listas: number };

// Accesos rápidos del listado: cada uno filtra por un grupo de estados y
// cuenta sus órdenes (respetando el servicio técnico elegido, no el buscador).
export const GRUPOS_INDICADORES = {
  pendientes: ["presupuestado"],
  enTaller: ["aceptado", "en_reparacion"],
  listas: ["terminado", "devolucion"],
} as const satisfies Record<keyof ContadoresOrdenes, readonly EstadoOrden[]>;

// Cada indicador lleva el color de los estados que agrupa, el mismo de la
// franja de las filas del listado.
const INDICADORES = [
  {
    clave: "pendientes",
    etiqueta: "Pendientes de respuesta",
    detalle: "Presupuestos enviados sin contestar",
    icono: Clock,
    franja: "border-l-amber-400",
    colorIcono: "bg-amber-100 text-amber-700",
    activo: "bg-amber-50 ring-amber-300",
  },
  {
    clave: "enTaller",
    etiqueta: "En taller",
    detalle: "Aceptadas o en reparación",
    icono: Wrench,
    franja: "border-l-indigo-500",
    colorIcono: "bg-indigo-100 text-indigo-700",
    activo: "bg-indigo-50 ring-indigo-300",
  },
  {
    clave: "listas",
    etiqueta: "Listas para recoger",
    detalle: "Terminadas o para devolver",
    icono: Package,
    franja: "border-l-green-500",
    colorIcono: "bg-green-100 text-green-700",
    activo: "bg-green-50 ring-green-300",
  },
] as const;

export function IndicadoresOrdenes({
  contadores,
  tallerId,
  estadosSeleccionados,
}: {
  contadores: ContadoresOrdenes;
  tallerId: string;
  estadosSeleccionados: readonly string[];
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {INDICADORES.map(({ clave, etiqueta, detalle, icono: Icono, franja, colorIcono, activo }) => {
        const estados = GRUPOS_INDICADORES[clave];
        const href = `/admin/ordenes?${construirQuery(tallerId ? { taller: tallerId } : {}, {
          estado: estados.join(","),
        })}`;
        const seleccionado = mismoConjunto(estadosSeleccionados, estados);

        return (
          <Link
            key={clave}
            href={href}
            aria-current={seleccionado ? "true" : undefined}
            className={`group flex items-center gap-4 rounded-xl border border-l-4 border-slate-200 px-5 py-5 shadow-sm transition-colors ${franja} ${
              seleccionado ? `ring-1 ${activo}` : "bg-white hover:bg-slate-50"
            }`}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${colorIcono}`}
            >
              <Icono className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-3xl leading-none font-semibold text-slate-900 tabular-nums">
                {contadores[clave]}
              </p>
              <p className="mt-1.5 truncate text-sm font-medium text-slate-700">{etiqueta}</p>
              <p className="truncate text-xs text-slate-500">{detalle}</p>
            </div>
            <ChevronRight
              aria-hidden="true"
              className="ml-auto h-5 w-5 shrink-0 text-slate-300 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-brand-primary"
            />
          </Link>
        );
      })}
    </div>
  );
}
