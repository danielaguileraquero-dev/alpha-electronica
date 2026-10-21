import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { InsigniaEstadoOrden } from "@/components/ordenes/insignia-estado";
import { formatearEuros, formatearFecha } from "@/lib/formato";
import { ESTADOS_ORDEN, type EstadoOrden } from "@/lib/ordenes/estados";

export type OrdenPortal = {
  id: string;
  numero: number;
  ref_cliente: string | null;
  descripcion: string;
  estado: EstadoOrden;
  fecha_entrada: string | null;
  fecha_salida: string | null;
  monto_final: number | null;
};

const hrefOrden = (id: string) => `/estado-reparacion/${id}`;
const CELDA = "block px-4 py-3.5";

// El servicio técnico se orienta por su propia referencia: si la tiene, va
// primero y el nº de orden del taller debajo.
function Referencia({ orden }: { orden: OrdenPortal }) {
  return (
    <>
      <span className="block font-semibold text-slate-900 tabular-nums">
        {orden.ref_cliente ?? `Nº ${orden.numero}`}
      </span>
      {orden.ref_cliente && (
        <span className="block text-xs text-slate-500 tabular-nums">Nº {orden.numero}</span>
      )}
    </>
  );
}

// Mismo lenguaje que el listado del panel: franja con el color del estado.
export function TablaOrdenesPortal({ ordenes }: { ordenes: OrdenPortal[] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              <th className="border-b border-slate-200 py-3 pr-4 pl-5 font-medium">
                Tu referencia
              </th>
              <th className="border-b border-slate-200 px-4 py-3 font-medium">Aparato</th>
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
              const href = hrefOrden(orden.id);
              const borde = i === ordenes.length - 1 ? "" : "border-b border-slate-100";
              return (
                <tr key={orden.id} className="group transition-colors hover:bg-slate-50">
                  <td className={`border-l-4 p-0 ${ESTADOS_ORDEN[orden.estado].borde} ${borde}`}>
                    <Link href={href} className="block py-2.5 pr-4 pl-4">
                      <Referencia orden={orden} />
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

      <div className="flex flex-col gap-2 md:hidden">
        {ordenes.map((orden) => (
          <Link
            key={orden.id}
            href={hrefOrden(orden.id)}
            className={`block rounded-lg border border-l-4 border-slate-200 bg-white p-3 ${ESTADOS_ORDEN[orden.estado].borde}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm">
                <Referencia orden={orden} />
              </div>
              <InsigniaEstadoOrden estado={orden.estado} conPunto />
            </div>
            <p className="mt-1 truncate text-sm font-medium text-slate-900">{orden.descripcion}</p>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>{formatearFecha(orden.fecha_entrada)}</span>
              <span>{formatearEuros(orden.monto_final)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
