import { AuthError, requerirAdmin } from "@/lib/auth/helpers";
import { aCsv, type CeldaCsv } from "@/lib/csv";
import { formatearFecha, hoyEnCanarias } from "@/lib/formato";
import { ESTADOS_ORDEN } from "@/lib/ordenes/estados";
import { leerFiltros } from "@/lib/ordenes/listado";
import { registrarError } from "@/lib/registrar-error";
import { createClient } from "@/lib/supabase/server";
import { filtroBusquedaOrdenes } from "../busqueda";

// Supabase devuelve como mucho 1000 filas por consulta: se piden por bloques.
const BLOQUE = 1000;

const CABECERA = [
  "Nº",
  "Ref. cliente",
  "Servicio técnico",
  "Descripción",
  "Nº de serie",
  "Estado",
  "Entrada",
  "Salida",
  "Importe (€)",
];

// En el CSV, una fecha que falta va vacía (no "—" como en pantalla).
function fecha(valor: string | null) {
  return valor ? formatearFecha(valor) : "";
}

// Con coma decimal y sin símbolo, para que Excel lo trate como número.
function importe(valor: number | null) {
  return valor === null ? "" : valor.toFixed(2).replace(".", ",");
}

// Descarga en CSV las órdenes del listado con los mismos filtros que tenga
// aplicados (estado, servicio técnico y búsqueda), sin paginar.
export async function GET(request: Request) {
  try {
    await requerirAdmin();
  } catch (e) {
    const mensaje = e instanceof AuthError ? e.message : "No autorizado.";
    return new Response(mensaje, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const { estados, tallerId, q } = leerFiltros(Object.fromEntries(searchParams));

  const supabase = await createClient();
  const busqueda = q ? await filtroBusquedaOrdenes(supabase, q) : null;

  const filas: CeldaCsv[][] = [CABECERA];

  for (let desde = 0; ; desde += BLOQUE) {
    let consulta = supabase
      .from("ordenes")
      .select(
        "numero, ref_cliente, descripcion, num_serie, estado, fecha_entrada, fecha_salida, monto_final, talleres(nombre)",
      )
      .order("fecha_entrada", { ascending: false, nullsFirst: false })
      .order("numero", { ascending: false })
      .range(desde, desde + BLOQUE - 1);

    if (estados.length) consulta = consulta.in("estado", estados);
    if (tallerId) consulta = consulta.eq("taller_id", tallerId);
    if (busqueda) consulta = consulta.or(busqueda);

    const { data, error } = await consulta;

    if (error) {
      registrarError("ordenes.exportarCsv", error, { desde });
      return new Response("No se pudieron exportar las órdenes.", { status: 500 });
    }

    const bloque = data ?? [];
    for (const orden of bloque) {
      filas.push([
        orden.numero,
        orden.ref_cliente,
        orden.talleres?.nombre,
        orden.descripcion,
        orden.num_serie,
        ESTADOS_ORDEN[orden.estado].etiqueta,
        fecha(orden.fecha_entrada),
        fecha(orden.fecha_salida),
        importe(orden.monto_final),
      ]);
    }

    if (bloque.length < BLOQUE) break;
  }

  return new Response(aCsv(filas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ordenes-${hoyEnCanarias()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
