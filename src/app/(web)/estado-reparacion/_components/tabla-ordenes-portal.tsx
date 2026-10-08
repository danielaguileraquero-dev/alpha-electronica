import Link from "next/link";
import { InsigniaEstadoOrden } from "@/components/ordenes/insignia-estado";
import { formatearEuros, formatearFecha } from "@/lib/formato";
import type { EstadoOrden } from "@/lib/ordenes/estados";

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

// El servicio técnico se orienta por su propia referencia: si la tiene, va
// primero y el nº de orden del taller debajo.
function Referencia({ orden, compacta = false }: { orden: OrdenPortal; compacta?: boolean }) {
  if (!orden.ref_cliente) {
    return (
      <span className={`font-mono text-slate-900 ${compacta ? "text-sm font-medium" : ""}`}>
        Nº {orden.numero}
      </span>
    );
  }
  return <span className="font-medium text-slate-900">{orden.ref_cliente}</span>;
}

export function TablaOrdenesPortal({ ordenes }: { ordenes: OrdenPortal[] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2 font-medium">Nº</th>
              <th className="px-4 py-2 font-medium">Descripción</th>
              <th className="px-4 py-2 font-medium">Estado</th>
              <th className="px-4 py-2 font-medium">Entrada</th>
              <th className="px-4 py-2 font-medium">Salida</th>
              <th className="px-4 py-2 text-right font-medium">Importe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ordenes.map((orden) => {
              const href = hrefOrden(orden.id);
              return (
                <tr key={orden.id} className="hover:bg-slate-50">
                  <td className="p-0">
                    <Link href={href} className="block px-4 py-2">
                      <Referencia orden={orden} />
                      {orden.ref_cliente && (
                        <span className="block font-mono text-xs text-slate-500">
                          Nº {orden.numero}
                        </span>
                      )}
                    </Link>
                  </td>
                  <td className="max-w-xs p-0">
                    <Link
                      href={href}
                      className="block truncate px-4 py-2 text-slate-900"
                      title={orden.descripcion}
                    >
                      {orden.descripcion}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={href} className="block px-4 py-2">
                      <InsigniaEstadoOrden estado={orden.estado} />
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={href} className="block px-4 py-2 text-slate-600">
                      {formatearFecha(orden.fecha_entrada)}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={href} className="block px-4 py-2 text-slate-600">
                      {formatearFecha(orden.fecha_salida)}
                    </Link>
                  </td>
                  <td className="p-0">
                    <Link href={href} className="block px-4 py-2 text-right text-slate-600">
                      {formatearEuros(orden.monto_final)}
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
            className="block rounded-lg border border-slate-200 bg-white p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <Referencia orden={orden} compacta />
              <InsigniaEstadoOrden estado={orden.estado} />
            </div>
            {orden.ref_cliente && (
              <span className="font-mono text-xs text-slate-500">Nº {orden.numero}</span>
            )}
            <p className="mt-1 truncate text-sm text-slate-900">{orden.descripcion}</p>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
              <span>{formatearFecha(orden.fecha_entrada)}</span>
              <span>{formatearEuros(orden.monto_final)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
