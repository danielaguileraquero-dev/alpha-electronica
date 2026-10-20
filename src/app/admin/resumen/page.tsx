import type { Metadata } from "next";
import { formatearEuros } from "@/lib/formato";
import { nombreMes, totalesResumen, type FilaResumen } from "@/lib/ordenes/resumen";
import { registrarError } from "@/lib/registrar-error";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Resumen" };

const MESES = 12;

function Tarjeta({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
      <p className="text-sm text-slate-500">{etiqueta}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{valor}</p>
    </div>
  );
}

// Actividad del taller por mes. Los cálculos los hace la función
// resumen_mensual de la base de datos (migración 003): aquí solo se pintan.
export default async function ResumenPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("resumen_mensual", { p_meses: MESES });

  if (error) {
    registrarError("admin.resumen", error);
  }

  const filas: FilaResumen[] = (data ?? []).map((f) => ({
    mes: f.mes,
    entradas: Number(f.entradas),
    entregadas: Number(f.entregadas),
    cobrado: Number(f.cobrado),
  }));
  const [mesActual] = filas;
  const totales = totalesResumen(filas);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Resumen</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Órdenes entradas, entregadas y total cobrado en los últimos {MESES} meses
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudo cargar el resumen. Inténtalo de nuevo más tarde.
        </p>
      ) : (
        <>
          {mesActual && (
            <div>
              <h2 className="mb-2 text-sm font-medium text-slate-700">
                {nombreMes(mesActual.mes)}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Tarjeta etiqueta="Órdenes entradas" valor={String(mesActual.entradas)} />
                <Tarjeta etiqueta="Órdenes entregadas" valor={String(mesActual.entregadas)} />
                <Tarjeta etiqueta="Total cobrado" valor={formatearEuros(mesActual.cobrado)} />
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 text-left text-xs font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Mes</th>
                  <th className="px-4 py-3 text-right font-medium">Entradas</th>
                  <th className="px-4 py-3 text-right font-medium">Entregadas</th>
                  <th className="px-4 py-3 text-right font-medium">Cobrado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filas.map((f) => (
                  <tr key={f.mes}>
                    <td className="px-4 py-3 text-slate-900">{nombreMes(f.mes)}</td>
                    <td className="px-4 py-3 text-right text-slate-900">{f.entradas}</td>
                    <td className="px-4 py-3 text-right text-slate-900">{f.entregadas}</td>
                    <td className="px-4 py-3 text-right text-slate-900">
                      {formatearEuros(f.cobrado)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                <tr>
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-right">{totales.entradas}</td>
                  <td className="px-4 py-3 text-right">{totales.entregadas}</td>
                  <td className="px-4 py-3 text-right">{formatearEuros(totales.cobrado)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="text-xs text-slate-500">
            Se cuentan como entregadas las órdenes en estado «Entregado» con fecha de salida en ese
            mes, y lo cobrado es la suma de sus importes. Las fechas van en hora de Canarias.
          </p>
        </>
      )}
    </div>
  );
}
