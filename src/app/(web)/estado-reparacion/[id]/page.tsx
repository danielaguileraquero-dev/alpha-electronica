import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  InsigniaEstadoOrden,
  InsigniaEstadoPresupuesto,
} from "@/components/ordenes/insignia-estado";
import { GaleriaFotos } from "@/components/ordenes/galeria-fotos";
import { HistorialOrden } from "@/components/ordenes/historial-orden";
import { ListaLineasPresupuesto } from "@/components/ordenes/lista-lineas-presupuesto";
import { CLASES_TARJETA, CLASES_TITULO_TARJETA } from "@/components/ui/estilos-tarjeta";
import { requerirPerfil } from "@/lib/auth/helpers";
import { formatearEuros, formatearFechaHora } from "@/lib/formato";
import { obtenerFotosOrden } from "@/lib/ordenes/fotos-servidor";
import { ordenarLineas } from "@/lib/ordenes/presupuesto";
import { createClient } from "@/lib/supabase/server";
import { MarcoPortal } from "../_components/marco-portal";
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

  // Segunda barrera además del proxy: solo servicios técnicos.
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

  const [{ data: precintos }, { data: eventos }, { data: presupuestos }, fotos] = await Promise.all(
    [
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
    ],
  );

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
    <MarcoPortal
      antetitulo={
        <Link
          href="/estado-reparacion"
          className="inline-flex items-center gap-1.5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Mis órdenes
        </Link>
      }
      titulo={
        <span className="flex flex-wrap items-center gap-3">
          <span className="tabular-nums">{orden.ref_cliente ?? `Orden nº ${orden.numero}`}</span>
          <InsigniaEstadoOrden estado={orden.estado} conPunto />
        </span>
      }
      descripcion={
        <>
          {orden.ref_cliente ? `Nº ${orden.numero} en Alpha Electrónica. ` : ""}
          {orden.descripcion}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Lo que el servicio técnico tiene que hacer va primero y a todo lo ancho. */}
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

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          <div className="flex flex-col gap-5 lg:col-span-2">
            <DatosAparato orden={orden} />

            {actual && actual.estado !== "pendiente" && (
              <section className={CLASES_TARJETA}>
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900">Presupuesto</h2>
                  <InsigniaEstadoPresupuesto estado={actual.estado} />
                </div>

                {actual.estado === "rechazado" && (
                  <p className="mb-3 text-sm text-slate-700">
                    Presupuesto rechazado
                    {actual.respondido_en && ` el ${formatearFechaHora(actual.respondido_en)}`}.
                  </p>
                )}

                <ListaLineasPresupuesto lineas={actual.presupuesto_lineas} respondido />

                <p className="mt-3 border-t border-slate-100 pt-3 text-base font-semibold text-slate-900">
                  Total: {formatearEuros(actual.total_aceptado)}
                </p>

                {actual.respondido_en && (
                  <p className="mt-2 text-xs text-slate-500">
                    Respondido el {formatearFechaHora(actual.respondido_en)}
                    {respondidoPor && ` por ${respondidoPor}`}
                  </p>
                )}
              </section>
            )}

            {fotos.length > 0 && (
              <section className={CLASES_TARJETA}>
                <h2 className={CLASES_TITULO_TARJETA}>Fotos del aparato</h2>
                <GaleriaFotos fotos={fotos} />
              </section>
            )}

            {anteriores.length > 0 && (
              <details className={CLASES_TARJETA}>
                <summary className="cursor-pointer text-base font-semibold text-slate-900">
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

          <div className="flex flex-col gap-5">
            <section className={CLASES_TARJETA}>
              <HistorialOrden
                eventos={(eventos ?? []).map((evento) => ({ ...evento, nota: null, autor: null }))}
              />
            </section>

            <section className={CLASES_TARJETA}>
              <h2 className="text-base font-semibold text-slate-900">Precintos</h2>
              <p className="mb-3 text-sm text-slate-500">
                Son la prueba de que el aparato no se ha abierto después de salir de aquí.
              </p>
              {!precintos?.length ? (
                <p className="text-sm text-slate-500">Sin precintos registrados.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {precintos.map((p) => (
                    <li
                      key={p.id}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-900 tabular-nums"
                    >
                      {p.codigo}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </MarcoPortal>
  );
}
