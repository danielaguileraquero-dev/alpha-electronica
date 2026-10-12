import type { Metadata } from "next";
import Link from "next/link";
import { Download, Plus, X } from "lucide-react";
import { ESTADOS_ORDEN, type EstadoOrden } from "@/lib/ordenes/estados";
import {
  hrefSinEstado,
  leerFiltros,
  parametrosDeFiltros,
  parsearDuplicados,
} from "@/lib/ordenes/listado";
import { createClient } from "@/lib/supabase/server";
import { primero, type ParametrosBusqueda } from "@/lib/url";
import { AvisoOrdenCreada } from "./_components/aviso-orden-creada";
import { FiltrosOrdenes } from "./_components/filtros-ordenes";
import { GRUPOS_INDICADORES, IndicadoresOrdenes } from "./_components/indicadores-ordenes";
import { PaginacionOrdenes } from "./_components/paginacion-ordenes";
import { TablaOrdenes } from "./_components/tabla-ordenes";
import { filtroBusquedaOrdenes } from "./busqueda";

export const metadata: Metadata = { title: "Órdenes" };

const POR_PAGINA = 10;

export default async function OrdenesPage({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusqueda>;
}) {
  const sp = await searchParams;

  const filtros = leerFiltros(sp);
  const { estados: estadosSeleccionados, tallerId, q } = filtros;
  const pagina = Math.max(1, Number(primero(sp.page)) || 1);

  const supabase = await createClient();

  const contar = (estados: readonly EstadoOrden[]) => {
    let consulta = supabase
      .from("ordenes")
      .select("*", { count: "exact", head: true })
      .in("estado", estados);
    if (tallerId) consulta = consulta.eq("taller_id", tallerId);
    return consulta;
  };

  const [{ data: talleres }, pendientes, enTaller, listas] = await Promise.all([
    supabase.from("talleres").select("id, nombre").order("nombre"),
    contar(GRUPOS_INDICADORES.pendientes),
    contar(GRUPOS_INDICADORES.enTaller),
    contar(GRUPOS_INDICADORES.listas),
  ]);

  let query = supabase
    .from("ordenes")
    .select(
      "id, numero, ref_cliente, descripcion, num_serie, estado, fecha_entrada, fecha_salida, monto_final, talleres(nombre)",
      { count: "exact" },
    )
    // Las pocas órdenes del histórico sin fecha van al final, no arriba
    // (Postgres pone primero los nulos al ordenar de forma descendente).
    .order("fecha_entrada", { ascending: false, nullsFirst: false })
    .order("numero", { ascending: false });

  if (estadosSeleccionados.length) query = query.in("estado", estadosSeleccionados);
  if (tallerId) query = query.eq("taller_id", tallerId);

  if (q) query = query.or(await filtroBusquedaOrdenes(supabase, q));

  const desde = (pagina - 1) * POR_PAGINA;
  const hasta = desde + POR_PAGINA - 1;
  const { data: ordenes, count } = await query.range(desde, hasta);
  const total = count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const hayFiltros = estadosSeleccionados.length > 0 || Boolean(tallerId) || Boolean(q);

  const parametrosFiltros = parametrosDeFiltros(filtros);
  const baseParams: Record<string, string> = { ...parametrosFiltros };
  if (pagina > 1) baseParams.page = String(pagina);
  const queryExportar = new URLSearchParams(parametrosFiltros).toString();

  // La ficha recibe los filtros para que "Volver al listado" los conserve.
  const volverQuery = new URLSearchParams(baseParams).toString();
  const hrefOrden = (id: string) =>
    `/admin/ordenes/${id}${volverQuery ? `?volver=${encodeURIComponent(volverQuery)}` : ""}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Órdenes</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Gestiona todas las reparaciones y consulta su estado
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Enlace normal (no <Link>): es una descarga, no una página. */}
          <a
            href={`/admin/ordenes/exportar${queryExportar ? `?${queryExportar}` : ""}`}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Exportar CSV
          </a>
          <Link
            href="/admin/ordenes/nueva"
            className="inline-flex items-center gap-2 rounded-md bg-brand-primary px-3 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover"
          >
            <Plus className="h-4 w-4" />
            Nueva orden
          </Link>
        </div>
      </div>

      <AvisoOrdenCreada
        numero={primero(sp.creado) || null}
        duplicados={parsearDuplicados(primero(sp.dup))}
        fallaComprobacionSerie={primero(sp.avisoSerie) === "1"}
      />

      <IndicadoresOrdenes
        contadores={{
          pendientes: pendientes.count ?? 0,
          enTaller: enTaller.count ?? 0,
          listas: listas.count ?? 0,
        }}
        tallerId={tallerId}
        estadosSeleccionados={estadosSeleccionados}
      />

      <FiltrosOrdenes
        talleres={talleres ?? []}
        tallerId={tallerId}
        q={q}
        estadosSeleccionados={estadosSeleccionados}
      />

      {estadosSeleccionados.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Filtros activos:</span>
          {estadosSeleccionados.map((estado) => {
            const { etiqueta, fondo, texto } = ESTADOS_ORDEN[estado];
            const restantes = estadosSeleccionados.filter((e) => e !== estado);

            return (
              <Link
                key={estado}
                href={hrefSinEstado(baseParams, restantes)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${fondo} ${texto} hover:opacity-80`}
              >
                {etiqueta}
                <X className="h-3 w-3" />
              </Link>
            );
          })}
        </div>
      )}

      {!ordenes?.length ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
          {hayFiltros ? (
            <>
              <p className="text-sm text-slate-500">No hay órdenes que coincidan con estos filtros.</p>
              <Link
                href="/admin/ordenes"
                className="mt-3 inline-block text-sm font-medium text-slate-900 underline"
              >
                Limpiar filtros
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm text-slate-500">Todavía no hay órdenes.</p>
              <Link
                href="/admin/ordenes/nueva"
                className="mt-3 inline-block rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover"
              >
                Crear la primera orden
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <TablaOrdenes ordenes={ordenes} hrefOrden={hrefOrden} />
          <PaginacionOrdenes
            pagina={pagina}
            totalPaginas={totalPaginas}
            desde={desde}
            hasta={hasta}
            total={total}
            baseParams={baseParams}
          />
        </div>
      )}
    </div>
  );
}
