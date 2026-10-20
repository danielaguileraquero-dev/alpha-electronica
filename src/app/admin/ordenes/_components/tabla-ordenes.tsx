import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { InsigniaEstadoOrden } from "@/components/ordenes/insignia-estado";
import { formatearEuros, formatearFecha } from "@/lib/formato";
import { ESTADOS_ORDEN, type EstadoOrden } from "@/lib/ordenes/estados";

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

const CELDA = "block px-4 py-3.5";

// Toda la fila es clicable: cada celda es un enlace a la ficha. La franja de
// la izquierda lleva el color del estado, para ver de un vistazo qué está
// pendiente, en el taller o listo.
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
          <thead className="bg-slate-50">
            <tr className="text-left text-xs text-slate-500">
              <th className="border-b border-slate-200 py-3 pr-4 pl-5 font-medium">Nº</th>
              <th className="border-b border-slate-200 px-4 py-3 font-medium">Aparato</th>
              <th className="border-b border-slate-200 px-4 py-3 font-medium">Servicio técnico</th>
              <th className="border-b border-slate-200 px-4 py-3 font-medium">Estado</th>
              <th className="border-b border-slate-200 px-4 py-3 font-medium">Entrada</th>
              <th className="border-b border-slate-200 px-4 py-3 font-medium">Salida</th>
              <th className="border-b border-slate-200 px-4 py-3 text-right font-medium">
                Importe
              </th>
              <th className="w-10 border-b border-slate-200 px-2 py-3" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {ordenes.map((orden, i) => {
              const borde = i === ordenes.length - 1 ? "" : "border-b border-slate-100";
              const href = hrefOrden(orden.id);

              return (
                <tr key={orden.id} className="group transition-colors hover:bg-slate-50">
                  <td className={`border-l-4 p-0 ${ESTADOS_ORDEN[orden.estado].borde} ${borde}`}>
                    <Link
                      href={href}
                      className="block py-3.5 pr-4 pl-4 text-[15px] font-semibold text-slate-900 tabular-nums"
                    >
                      {orden.numero}
                    </Link>
                  </td>
                  <td className={`max-w-xs p-0 ${borde}`}>
                    <Link
                      href={href}
                      className={`${CELDA} truncate font-medium text-slate-900`}
                      title={orden.descripcion}
                    >
                      {orden.descripcion}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="block px-4 py-2.5">
                      <span className="block text-slate-900">{orden.talleres?.nombre ?? "—"}</span>
                      <span className="block text-xs text-slate-500">
                        {orden.ref_cliente ? `Ref. ${orden.ref_cliente}` : "Sin referencia"}
                      </span>
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className={CELDA}>
                      <InsigniaEstadoOrden estado={orden.estado} conPunto />
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className={`${CELDA} text-slate-700 tabular-nums`}>
                      {formatearFecha(orden.fecha_entrada)}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className={`${CELDA} text-slate-700 tabular-nums`}>
                      {formatearFecha(orden.fecha_salida)}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link
                      href={href}
                      className={`${CELDA} text-right font-medium text-slate-900 tabular-nums`}
                    >
                      {formatearEuros(orden.monto_final)}
                    </Link>
                  </td>
                  <td className={`p-0 ${borde}`}>
                    <Link href={href} className="flex items-center justify-center px-2 py-3.5">
                      <ChevronRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-brand-primary" />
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
            className={`block rounded-lg border border-l-4 border-slate-200 bg-white p-3 ${ESTADOS_ORDEN[orden.estado].borde}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                Nº {orden.numero}
              </span>
              <InsigniaEstadoOrden estado={orden.estado} conPunto />
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900">{orden.descripcion}</p>
            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="truncate">
                {orden.talleres?.nombre ?? "—"}
                {orden.ref_cliente ? ` · Ref. ${orden.ref_cliente}` : ""}
              </span>
              <span className="shrink-0 tabular-nums">{formatearFecha(orden.fecha_entrada)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
