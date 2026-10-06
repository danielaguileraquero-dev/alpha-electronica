import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { InsigniaEstadoOrden } from "@/components/ordenes/insignia-estado";
import { formatearEuros, formatearFecha } from "@/lib/formato";
import type { EstadoOrden } from "@/lib/ordenes/estados";

export type OrdenListado = {
  id: string;
  numero: number;
  ref_cliente: string | null;
  descripcion: string;
  estado: EstadoOrden;
  fecha_entrada: string | null;
  fecha_salida: string | null;
  monto_final: number | null;
  talleres: { nombre: string } | null;
};

const COLUMNAS = [
  "Nº",
  "Ref. cliente",
  "Servicio técnico",
  "Descripción",
  "Estado",
  "Entrada",
  "Salida",
];

// Toda la fila es clicable: cada celda es un enlace a la ficha.
export function TablaOrdenes({
  ordenes,
  hrefOrden,
}: {
  ordenes: OrdenListado[];
  hrefOrden: (id: string) => string;
}) {
  return (
    <>
      <div className="hidden md:block">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="text-left text-xs font-medium text-slate-600">
              {COLUMNAS.map((columna) => (
                <th key={columna} className="border-b border-slate-200 px-4 py-3 font-medium">
                  {columna}
                </th>
              ))}
              <th className="border-b border-slate-200 px-4 py-3 text-right font-medium">Monto</th>
              <th className="w-10 border-b border-slate-200 px-2 py-3" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {ordenes.map((orden, i) => {
              const borde = i === ordenes.length - 1 ? "" : "border-b border-slate-100";
              const href = hrefOrden(orden.id);

              return (
                <tr key={orden.id} className="group hover:bg-slate-50">
                  <td
                    className={`border-l-[3px] border-transparent p-0 group-hover:border-brand-primary ${borde}`}
                  >
                    <Link href={href} className="block px-4 py-3.5 font-mono font-semibold text-black">
                      {orden.numero}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-3.5 text-slate-600">
                      {orden.ref_cliente || "—"}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-3.5 text-slate-900">
                      {orden.talleres?.nombre ?? "—"}
                    </Link>
                  </td>
                  <td className={`max-w-xs p-0 ${borde}`}>
                    <Link
                      href={href}
                      className="block truncate px-4 py-3.5 text-slate-900"
                      title={orden.descripcion}
                    >
                      {orden.descripcion}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-3.5">
                      <InsigniaEstadoOrden estado={orden.estado} conPunto />
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-3.5 text-slate-900">
                      {formatearFecha(orden.fecha_entrada)}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-3.5 text-slate-900">
                      {formatearFecha(orden.fecha_salida)}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-3.5 text-right text-slate-900">
                      {formatearEuros(orden.monto_final)}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="flex items-center justify-center px-2 py-3.5">
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 p-3 md:hidden">
        {ordenes.map((orden) => (
          <Link
            key={orden.id}
            href={hrefOrden(orden.id)}
            className="block rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-semibold text-black">Nº {orden.numero}</span>
              <InsigniaEstadoOrden estado={orden.estado} conPunto />
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Ref. cliente: {orden.ref_cliente || "—"}
            </p>
            <p className="mt-1 truncate text-sm text-slate-900">{orden.descripcion}</p>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
              <span>{orden.talleres?.nombre ?? "—"}</span>
              <span>{formatearFecha(orden.fecha_entrada)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
