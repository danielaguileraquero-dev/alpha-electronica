import "server-only";
import { registrarError } from "@/lib/registrar-error";
import type { createClient } from "@/lib/supabase/server";
import { BUCKET_FOTOS } from "./fotos";

type ClienteSupabase = Awaited<ReturnType<typeof createClient>>;

export type FotoOrden = { id: string; url: string };

// Las fotos están en un bucket privado: se enseñan con URLs firmadas que
// caducan a la hora. Las firma la sesión de quien mira, así que el RLS de
// Storage decide quién puede verlas (el admin, o el servicio técnico de la
// orden).
export async function obtenerFotosOrden(
  supabase: ClienteSupabase,
  ordenId: string,
): Promise<FotoOrden[]> {
  const { data: filas, error } = await supabase
    .from("ordenes_fotos")
    .select("id, ruta")
    .eq("orden_id", ordenId)
    .order("creado_en", { ascending: true });

  if (error) {
    registrarError("fotos.listar", error, { ordenId });
    return [];
  }
  if (!filas?.length) return [];

  const { data: firmadas, error: errorFirma } = await supabase.storage
    .from(BUCKET_FOTOS)
    .createSignedUrls(
      filas.map((f) => f.ruta),
      60 * 60,
    );

  if (errorFirma) {
    registrarError("fotos.firmar", errorFirma, { ordenId });
    return [];
  }

  const urlPorRuta = new Map((firmadas ?? []).map((f) => [f.path, f.signedUrl]));
  return filas.flatMap((f) => {
    const url = urlPorRuta.get(f.ruta);
    return url ? [{ id: f.id, url }] : [];
  });
}
