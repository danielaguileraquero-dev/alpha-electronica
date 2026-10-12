import "server-only";
import { condicionesBusqueda } from "@/lib/ordenes/listado";
import type { createClient } from "@/lib/supabase/server";

type ClienteSupabase = Awaited<ReturnType<typeof createClient>>;

// Filtro `.or()` del buscador del panel: descripción, nº de serie,
// referencia, nº de orden y, además, códigos de precinto (que están en otra
// tabla, así que se buscan antes las órdenes que los tienen).
export async function filtroBusquedaOrdenes(supabase: ClienteSupabase, q: string) {
  const { data: precintos } = await supabase
    .from("precintos")
    .select("orden_id")
    .ilike("codigo", `%${q}%`);
  const idsConPrecinto = precintos?.map((p) => p.orden_id) ?? [];

  const condiciones = condicionesBusqueda(q);
  if (idsConPrecinto.length) condiciones.push(`id.in.(${idsConPrecinto.join(",")})`);

  return condiciones.join(",");
}
