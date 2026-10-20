import type { Metadata } from "next";
import { Euro, Inbox, PackageCheck, type LucideIcon } from "lucide-react";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { formatearEuros } from "@/lib/formato";
import { compararConMes, nombreMes, totalesResumen, type FilaResumen } from "@/lib/ordenes/resumen";
import { registrarError } from "@/lib/registrar-error";
import { createClient } from "@/lib/supabase/server";
import { GraficoCobrado } from "./_components/grafico-cobrado";

export const metadata: Metadata = { title: "Resumen" };

const MESES = 12;

function Tarjeta({
  etiqueta,
  valor,
  comparacion,
  icono: Icono,
}: {
  etiqueta: string;
  valor: string;
  comparacion: string | null;
  icono: LucideIcon;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
        <Icono className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{etiqueta}</p>
        <p className="mt-0.5 text-2xl font-semibold text-slate-900 tabular-nums">{valor}</p>
        {comparacion && <p className="mt-1 text-xs text-slate-500">{comparacion}</p>}
      </div>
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
  const [mesActual, mesAnterior] = filas;
  const respecto = (actual: number, anterior: number, formato: (n: number) => string) =>
    mesAnterior ? compararConMes(actual, anterior, mesAnterior.mes, formato) : null;
  const totales = totalesResumen(filas);

  return (
    <div className="flex flex-col gap-5">
      <CabeceraPanel
        titulo="Resumen"
        descripcion={`Órdenes entradas, entregadas y total cobrado en los últimos ${MESES} meses`}
      />

      {error ? (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudo cargar el resumen. Inténtalo de nuevo más tarde.
        </p>
      ) : (
        <>
          {mesActual && (
            <section>
              <h2 className="mb-3 text-sm font-medium text-slate-700">
                {nombreMes(mesActual.mes)}, mes en curso
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Tarjeta
                  etiqueta="Órdenes entradas"
                  valor={String(mesActual.entradas)}
                  comparacion={respecto(mesActual.entradas, mesAnterior?.entradas ?? 0, String)}
                  icono={Inbox}
                />
                <Tarjeta
                  etiqueta="Órdenes entregadas"
                  valor={String(mesActual.entregadas)}
                  comparacion={respecto(mesActual.entregadas, mesAnterior?.entregadas ?? 0, String)}
                  icono={PackageCheck}
                />
                <Tarjeta
                  etiqueta="Total cobrado"
                  valor={formatearEuros(mesActual.cobrado)}
                  comparacion={respecto(
                    mesActual.cobrado,
                    mesAnterior?.cobrado ?? 0,
                    formatearEuros,
                  )}
                  icono={Euro}
                />
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <GraficoCobrado filas={filas} />
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500">
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-2.5 font-medium">Mes</th>
                    <th className="border-b border-slate-200 px-4 py-2.5 text-right font-medium">
                      Entradas
                    </th>
                    <th className="border-b border-slate-200 px-4 py-2.5 text-right font-medium">
                      Entregadas
                    </th>
                    <th className="border-b border-slate-200 px-4 py-2.5 text-right font-medium">
                      Cobrado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {filas.map((f) => (
                    <tr key={f.mes}>
                      <td className="px-4 py-2 text-slate-900">{nombreMes(f.mes)}</td>
                      <td className="px-4 py-2 text-right text-slate-700">{f.entradas}</td>
                      <td className="px-4 py-2 text-right text-slate-700">{f.entregadas}</td>
                      <td className="px-4 py-2 text-right font-medium text-slate-900">
                        {formatearEuros(f.cobrado)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50 font-semibold text-slate-900 tabular-nums">
                  <tr>
                    <td className="border-t border-slate-200 px-4 py-2.5">Total</td>
                    <td className="border-t border-slate-200 px-4 py-2.5 text-right">
                      {totales.entradas}
                    </td>
                    <td className="border-t border-slate-200 px-4 py-2.5 text-right">
                      {totales.entregadas}
                    </td>
                    <td className="border-t border-slate-200 px-4 py-2.5 text-right">
                      {formatearEuros(totales.cobrado)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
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
