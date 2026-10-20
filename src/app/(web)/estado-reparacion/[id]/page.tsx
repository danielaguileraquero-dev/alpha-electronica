import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  InsigniaEstadoOrden,
  InsigniaEstadoPresupuesto,
} from "@/components/ordenes/insignia-estado";
import { GaleriaFotos } from "@/components/ordenes/galeria-fotos";
import { ListaLineasPresupuesto } from "@/components/ordenes/lista-lineas-presupuesto";
import { requerirPerfil } from "@/lib/auth/helpers";
import { formatearEuros, formatearFechaHora } from "@/lib/formato";
import { obtenerFotosOrden } from "@/lib/ordenes/fotos-servidor";
import { ordenarLineas } from "@/lib/ordenes/presupuesto";
import { createClient } from "@/lib/supabase/server";
import { DatosAparato } from "./_components/datos-aparato";
import { DecidirDestino } from "./_components/decidir-destino";
import { ResponderPresupuesto } from "./_components/responder-presupuesto";

type Props = { params: Promise<{ id: string }> };

const ROBOTS = { index: false, follow: false } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("ordenes")
    .select("numero, ref_cliente")
    .eq("id", id)
    .single();

  if (!data) return { title: "Orden", robots: ROBOTS };
  return { title: data.ref_cliente ?? `Orden nº ${data.numero}`, robots: ROBOTS };
}

export default async function OrdenPortalPage({ params }: Props) {
  const { id } = await params;

  // Segunda barrera además del middleware: solo servicios técnicos.
  await requerirPerfil("cliente");

  const supabase = await createClient();

  // El RLS ya limita la orden al taller del usuario. Solo se piden las
  // columnas que se enseñan aquí.
  const { data: orden } = await supabase
    .from("ordenes")
    .select(
      "id, numero, ref_cliente, descripcion, num_serie, averia, reparacion, estado, fecha_entrada, fecha_salida, monto_final",
    )
    .eq("id", id)
    .single();

  if (!orden) {
    notFound();
  }

  const [{ data: precintos }, { data: eventos }, { data: presupuestos }, fotos] = await Promise.all([
    supabase
      .from("precintos")
      .select("id, codigo")
      .eq("orden_id", id)
      .order("creado_en", { ascending: false }),
    // Sin creado_por: quién cambió el estado es información interna.
    supabase
      .from("orden_eventos")
      .select("id, estado, creado_en")
      .eq("orden_id", id)
      .order("creado_en", { ascending: false, nullsFirst: false }),
    // Filtro explícito además del RLS: un borrador es trabajo a medias del
    // taller y no puede llegar aquí.
    supabase
      .from("presupuestos")
      .select("*, presupuesto_lineas(*)")
      .eq("orden_id", id)
      .neq("estado", "borrador")
      .order("version", { ascending: false }),
    obtenerFotosOrden(supabase, id),
  ]);

  const [actual, ...anteriores] = presupuestos ?? [];

  let respondidoPor: string | null = null;
  if (actual && actual.estado !== "pendiente" && actual.respondido_por) {
    const { data } = await supabase
      .from("perfiles")
      .select("nombre")
      .eq("id", actual.respondido_por)
      .maybeSingle();
    respondidoPor = data?.nombre ?? null;
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-5">
        {actual?.estado === "pendiente" && (
          <ResponderPresupuesto
            presupuestoId={actual.id}
            ordenId={id}
            lineas={ordenarLineas(actual.presupuesto_lineas).map((l) => ({
              id: l.id,
              concepto: l.concepto,
              importe: l.importe,
              grupo: l.grupo,
              obligatoria: l.obligatoria,
            }))}
          />
        )}

        {orden.estado === "rechazado" && <DecidirDestino ordenId={id} />}

        <div className="flex flex-wrap items-center gap-3">
          {orden.ref_cliente && (
            <h1 className="text-2xl font-semibold text-slate-900">{orden.ref_cliente}</h1>
          )}
          <span
            className={
              orden.ref_cliente
                ? "font-mono text-sm text-slate-500"
                : "font-mono text-2xl font-semibold text-slate-900"
            }
          >
            Nº {orden.numero}
          </span>
          <InsigniaEstadoOrden estado={orden.estado} />
        </div>

        <DatosAparato orden={orden} />

        {fotos.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Fotos del aparato</h2>
            <GaleriaFotos fotos={fotos} />
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Precintos</h2>
          <p className="mb-3 text-xs text-slate-500">
            Son la prueba de que el aparato no se ha abierto después de salir de aquí.
          </p>
          {!precintos?.length ? (
            <p className="text-sm text-slate-500">Sin precintos registrados.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {precintos.map((p) => (
                <li
                  key={p.id}
                  className="rounded-md border border-slate-200 px-2 py-1 font-mono text-sm text-slate-900"
                >
                  {p.codigo}
                </li>
              ))}
            </ul>
          )}
        </div>

        {actual && actual.estado !== "pendiente" && (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Presupuesto</h2>
              <InsigniaEstadoPresupuesto estado={actual.estado} />
            </div>

            {actual.estado === "rechazado" && (
              <p className="mb-3 text-sm text-slate-700">
                Presupuesto rechazado
                {actual.respondido_en && ` el ${formatearFechaHora(actual.respondido_en)}`}.
              </p>
            )}

            <ListaLineasPresupuesto lineas={actual.presupuesto_lineas} respondido />

            <p className="mt-2 text-base font-semibold text-slate-900">
              Total: {formatearEuros(actual.total_aceptado)}
            </p>

            {actual.respondido_en && (
              <p className="mt-2 text-xs text-slate-500">
                Respondido el {formatearFechaHora(actual.respondido_en)}
                {respondidoPor && ` por ${respondidoPor}`}
              </p>
            )}
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Historial</h2>
          <ul className="flex flex-col gap-2">
            {(eventos ?? []).map((evento) => (
              <li key={evento.id} className="text-sm">
                <InsigniaEstadoOrden estado={evento.estado} />
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatearFechaHora(evento.creado_en)}
                </p>
              </li>
            ))}
            {!eventos?.length && <li className="text-sm text-slate-500">Sin eventos.</li>}
          </ul>
        </div>

        {anteriores.length > 0 && (
          <details className="rounded-lg border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900">
              Presupuestos anteriores ({anteriores.length})
            </summary>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {anteriores.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-0"
                >
                  <span className="text-slate-900">Versión {p.version}</span>
                  <InsigniaEstadoPresupuesto estado={p.estado} />
                  <span className="text-slate-900">{formatearEuros(p.total_aceptado)}</span>
                  <span className="text-slate-500">
                    {p.respondido_en ? formatearFechaHora(p.respondido_en) : ""}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
