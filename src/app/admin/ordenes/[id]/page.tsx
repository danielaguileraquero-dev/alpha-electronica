import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { InsigniaEstadoOrden } from "@/components/ordenes/insignia-estado";
import { esReabrible } from "@/lib/ordenes/estados";
import { obtenerFotosOrden } from "@/lib/ordenes/fotos-servidor";
import { createClient } from "@/lib/supabase/server";
import { primero, type ParametrosBusqueda } from "@/lib/url";
import { BotonReabrirOrden } from "./_components/boton-reabrir-orden";
import { FormularioAparato } from "./_components/formulario-aparato";
import { FormularioEstado } from "./_components/formulario-estado";
import { FormularioNotaInterna } from "./_components/formulario-nota-interna";
import { GarantiaOrden, type OrdenAnterior } from "./_components/garantia-orden";
import { HistorialOrden } from "./_components/historial-orden";
import { PanelFotos } from "./_components/panel-fotos";
import { PanelPrecintos } from "./_components/panel-precintos";
import { PanelPresupuesto } from "./_components/panel-presupuesto";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<ParametrosBusqueda>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("ordenes").select("numero").eq("id", id).single();

  return { title: data ? `Orden nº ${data.numero}` : "Orden" };
}

export default async function OrdenPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: orden } = await supabase
    .from("ordenes")
    .select("*, talleres(nombre)")
    .eq("id", id)
    .single();

  if (!orden) {
    notFound();
  }

  const [{ data: precintos }, { data: eventos }, { data: nota }, { data: anteriores }, fotos] =
    await Promise.all([
      supabase
        .from("precintos")
        .select("id, codigo")
        .eq("orden_id", id)
        .order("creado_en", { ascending: false }),
      supabase
        .from("orden_eventos")
        .select("id, estado, nota, creado_en, creado_por")
        .eq("orden_id", id)
        .order("creado_en", { ascending: false, nullsFirst: false }),
      // Consulta aparte y solo en el panel: la nota interna nunca va en un
      // join sobre `ordenes`.
      supabase.from("ordenes_notas").select("nota").eq("orden_id", id).maybeSingle(),
      orden.num_serie
        ? supabase
            .from("ordenes")
            .select("id, numero, fecha_salida, reparacion, monto_final, precintos(codigo)")
            .eq("num_serie", orden.num_serie)
            .neq("id", id)
            .order("fecha_entrada", { ascending: false, nullsFirst: false })
        : Promise.resolve({ data: [] as OrdenAnterior[] }),
      obtenerFotosOrden(supabase, id),
    ]);

  // Nombre de quien hizo cada cambio de estado.
  const idsAutores = [
    ...new Set((eventos ?? []).map((e) => e.creado_por).filter((v): v is string => Boolean(v))),
  ];
  const { data: autores } = idsAutores.length
    ? await supabase.from("perfiles").select("id, nombre").in("id", idsAutores)
    : { data: [] as { id: string; nombre: string | null }[] };
  const nombrePorId = new Map((autores ?? []).map((p) => [p.id, p.nombre]));

  const historial = (eventos ?? []).map((evento) => ({
    id: evento.id,
    estado: evento.estado,
    nota: evento.nota,
    creado_en: evento.creado_en,
    autor: (evento.creado_por && nombrePorId.get(evento.creado_por)) || null,
  }));

  // El listado pasa sus filtros en ?volver= para recuperarlos al volver.
  const volver = new URLSearchParams(primero(sp.volver)).toString();
  const hrefVolver = `/admin/ordenes${volver ? `?${volver}` : ""}`;

  return (
    <div className="flex flex-col gap-4">
      <Link href={hrefVolver} className="text-sm text-slate-500 hover:text-slate-900">
        ← Volver al listado
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">
          <span className="text-base font-normal text-slate-500">Nº</span>{" "}
          <span className="font-mono">{orden.numero}</span>
        </h1>
        <InsigniaEstadoOrden estado={orden.estado} />
        <span className="text-sm text-slate-600">{orden.talleres?.nombre ?? "—"}</span>
        <span className="text-sm text-slate-500">Ref. cliente: {orden.ref_cliente || "—"}</span>
        <Link
          href={`/admin/ordenes/${id}/resguardo`}
          className="ml-auto inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" />
          Imprimir resguardo
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Datos del aparato</h2>
            <FormularioAparato orden={orden} />
          </div>

          <PanelFotos ordenId={id} fotos={fotos} />

          <PanelPresupuesto ordenId={id} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Estado</h2>
            <FormularioEstado ordenId={id} estadoActual={orden.estado} />
            {esReabrible(orden.estado) && (
              <div className="mt-3">
                <BotonReabrirOrden ordenId={id} />
              </div>
            )}
            <HistorialOrden eventos={historial} />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Precintos</h2>
            <PanelPrecintos ordenId={id} precintos={precintos ?? []} />
          </div>

          <FormularioNotaInterna ordenId={id} notaInicial={nota?.nota ?? ""} />

          <GarantiaOrden anteriores={anteriores ?? []} />
        </div>
      </div>
    </div>
  );
}
