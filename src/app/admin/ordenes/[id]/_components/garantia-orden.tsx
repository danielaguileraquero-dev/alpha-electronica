import Link from "next/link";
import { formatearEuros, formatearFecha } from "@/lib/formato";

export type OrdenAnterior = {
  id: string;
  numero: number;
  fecha_salida: string | null;
  reparacion: string | null;
  monto_final: number | null;
  precintos: { codigo: string }[];
};

// Otras órdenes con el mismo nº de serie: lo que se hizo, cuándo salió y con
// qué precintos, para decidir si la reparación entra en garantía.
export function GarantiaOrden({ anteriores }: { anteriores: OrdenAnterior[] }) {
  if (anteriores.length === 0) return null;

  return (
    <section className="rounded-xl border border-l-4 border-indigo-200 border-l-indigo-500 bg-indigo-50 p-5">
      <h2 className="text-base font-semibold text-indigo-950">
        Este aparato ya pasó por aquí antes
      </h2>
      <p className="mt-0.5 mb-3 text-sm text-indigo-800">
        Mismo número de serie. Revisa si la reparación entra en garantía.
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {anteriores.map((anterior) => (
          <li
            key={anterior.id}
            className="rounded-lg border border-indigo-100 bg-white p-3 text-sm"
          >
            <Link
              href={`/admin/ordenes/${anterior.id}`}
              className="font-semibold text-indigo-900 underline tabular-nums"
            >
              Nº {anterior.numero}
            </Link>
            <p className="mt-1 text-xs text-slate-500">
              Salida: {formatearFecha(anterior.fecha_salida)} · Cobrado:{" "}
              {formatearEuros(anterior.monto_final)}
            </p>
            {anterior.reparacion && <p className="mt-1 text-slate-700">{anterior.reparacion}</p>}
            <p className="mt-1 text-xs text-slate-500">
              Precintos:{" "}
              {anterior.precintos.length > 0
                ? anterior.precintos.map((p) => p.codigo).join(", ")
                : "sin precintos"}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
