import Link from "next/link";
import { logout } from "@/lib/auth/actions";
import { condicionesBusqueda } from "@/lib/ordenes/listado";
import { createClient } from "@/lib/supabase/server";
import { construirQuery, primero, type ParametrosBusqueda } from "@/lib/url";
import { AvisosPortal } from "./avisos-portal";
import { BotonCerrarSesion } from "./boton-cerrar-sesion";
import { BuscadorPortal } from "./buscador-portal";
import { TablaOrdenesPortal } from "./tabla-ordenes-portal";

const POR_PAGINA = 50;

export async function MisOrdenes({
  tallerNombre,
  searchParams,
}: {
  tallerNombre: string | null;
  searchParams: ParametrosBusqueda;
}) {
  const q = primero(searchParams.q).trim();
  const pagina = Math.max(1, Number(primero(searchParams.page)) || 1);

  const supabase = await createClient();

  // El RLS ya limita todas estas lecturas al taller del usuario: no se
  // filtra por taller_id a mano.
  let consulta = supabase
    .from("ordenes")
    .select(
      "id, numero, ref_cliente, descripcion, estado, fecha_entrada, fecha_salida, monto_final",
      { count: "exact" },
    )
    .order("fecha_entrada", { ascending: false, nullsFirst: false })
    .order("numero", { ascending: false });

  if (q) consulta = consulta.or(condicionesBusqueda(q).join(","));

  const desde = (pagina - 1) * POR_PAGINA;
  const hasta = desde + POR_PAGINA - 1;

  const [presupuestosPendientes, destinosPendientes, { data: ordenes, count }] = await Promise.all([
    supabase
      .from("presupuestos")
      .select("orden_id", { count: "exact" })
      .eq("estado", "pendiente")
      .order("enviado_en", { ascending: true })
      .limit(1),
    supabase
      .from("ordenes")
      .select("id", { count: "exact" })
      .eq("estado", "rechazado")
      .order("fecha_entrada", { ascending: true })
      .limit(1),
    consulta.range(desde, hasta),
  ]);

  const total = count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const baseParams: Record<string, string> = q ? { q } : {};
  const hrefPagina = (p: number) =>
    `/estado-reparacion?${construirQuery(baseParams, { page: String(p) })}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Mis órdenes</h1>
          {tallerNombre && <p className="text-sm text-slate-500">{tallerNombre}</p>}
        </div>
        <form action={logout}>
          <BotonCerrarSesion />
        </form>
      </div>

      <AvisosPortal
        presupuestos={{
          total: presupuestosPendientes.count ?? 0,
          ordenId: presupuestosPendientes.data?.[0]?.orden_id ?? null,
        }}
        destinos={{
          total: destinosPendientes.count ?? 0,
          ordenId: destinosPendientes.data?.[0]?.id ?? null,
        }}
      />

      <BuscadorPortal q={q} />

      {!ordenes?.length ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
          <p className="text-sm text-slate-500">
            {q
              ? "No hay órdenes que coincidan con la búsqueda."
              : "Todavía no tienes órdenes registradas."}
          </p>
        </div>
      ) : (
        <>
          <TablaOrdenesPortal ordenes={ordenes} />

          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>
              {desde + 1}–{Math.min(hasta + 1, total)} de {total} órdenes
            </span>
            <div className="flex gap-2">
              {pagina > 1 && (
                <Link
                  href={hrefPagina(pagina - 1)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
                >
                  Anterior
                </Link>
              )}
              {pagina < totalPaginas && (
                <Link
                  href={hrefPagina(pagina + 1)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
                >
                  Siguiente
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
