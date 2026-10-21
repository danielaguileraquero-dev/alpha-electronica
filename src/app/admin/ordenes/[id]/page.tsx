import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { CLASES_TARJETA, CLASES_TITULO_TARJETA } from "@/components/ui/estilos-tarjeta";
import { HistorialOrden } from "@/components/ordenes/historial-orden";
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

  const anterioresMismaSerie = anteriores ?? [];

  return (
    <div className="flex flex-col gap-5">
      <CabeceraPanel
        volver={{ href: hrefVolver, texto: "Órdenes" }}
        titulo={
          <span className="flex flex-wrap items-center gap-3">
            <span className="tabular-nums">Orden nº {orden.numero}</span>
            <InsigniaEstadoOrden estado={orden.estado} conPunto />
          </span>
        }
        descripcion={
          <>
            {orden.talleres?.nombre ?? "Sin servicio técnico"}
            {orden.ref_cliente ? `, ref. ${orden.ref_cliente}` : ", sin referencia"}
          </>
        }
        acciones={
          <Link
            href={`/admin/ordenes/${id}/resguardo`}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Imprimir resguardo
          </Link>
        }
      />

      {/* Lo primero que hay que ver: si el aparato ya vino, puede entrar en garantía. */}
      <GarantiaOrden anteriores={anterioresMismaSerie} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <section className={CLASES_TARJETA}>
            <h2 className={CLASES_TITULO_TARJETA}>Datos del aparato</h2>
            <FormularioAparato orden={orden} />
          </section>

          <PanelPresupuesto ordenId={id} />

          <PanelFotos ordenId={id} fotos={fotos} />
        </div>

        <div className="flex flex-col gap-5">
          <section className={CLASES_TARJETA}>
            <h2 className={CLASES_TITULO_TARJETA}>Estado</h2>
            <FormularioEstado ordenId={id} estadoActual={orden.estado} />
            {esReabrible(orden.estado) && (
              <div className="mt-3">
                <BotonReabrirOrden ordenId={id} />
              </div>
            )}
            <HistorialOrden eventos={historial} separado />
          </section>

          <FormularioNotaInterna ordenId={id} notaInicial={nota?.nota ?? ""} />

          <section className={CLASES_TARJETA}>
            <h2 className={CLASES_TITULO_TARJETA}>Precintos</h2>
            <PanelPrecintos ordenId={id} precintos={precintos ?? []} />
          </section>
        </div>
      </div>
    </div>
  );
}
