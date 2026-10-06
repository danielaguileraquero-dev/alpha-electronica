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

const INDICADORES = [
  {
    clave: "pendientes",
    etiqueta: "Pendientes de respuesta",
    icono: Clock,
    colorIcono: "bg-amber-100 text-amber-600",
    colorValor: "text-amber-600",
    barraActiva: "bg-amber-500",
  },
  {
    clave: "enTaller",
    etiqueta: "En taller",
    icono: Wrench,
    colorIcono: "bg-violet-100 text-violet-600",
    colorValor: "text-violet-600",
    barraActiva: "bg-violet-500",
  },
  {
    clave: "listas",
    etiqueta: "Listas para recoger",
    icono: Package,
    colorIcono: "bg-green-100 text-green-600",
    colorValor: "text-green-600",
    barraActiva: "bg-green-500",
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
    <div className="grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {INDICADORES.map(({ clave, etiqueta, icono: Icono, colorIcono, colorValor, barraActiva }) => {
        const estados = GRUPOS_INDICADORES[clave];
        const href = `/admin/ordenes?${construirQuery(tallerId ? { taller: tallerId } : {}, {
          estado: estados.join(","),
        })}`;
        const activo = mismoConjunto(estadosSeleccionados, estados);

        return (
          <Link
            key={clave}
            href={href}
            className="group relative flex items-center gap-4 px-5 py-6 hover:bg-slate-50"
          >
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${colorIcono}`}
            >
              <Icono className="h-5.5 w-5.5" />
            </span>
            <div className="min-w-0">
              <p className="mb-1.5 truncate text-sm text-slate-500">{etiqueta}</p>
              <p className={`text-3xl font-semibold ${colorValor}`}>{contadores[clave]}</p>
            </div>
            <ChevronRight
              aria-hidden="true"
              strokeWidth={2.5}
              className="ml-auto h-7 w-7 shrink-0 text-brand-primary transition-transform duration-150 group-hover:translate-x-1"
            />
            <span
              className={`absolute inset-x-0 bottom-0 h-1 ${activo ? barraActiva : "bg-transparent"}`}
            />
          </Link>
        );
      })}
    </div>
  );
}
