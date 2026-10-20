"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requerirAdmin } from "@/lib/auth/helpers";
import { BUCKET_FOTOS, rutaFoto, validarFoto } from "@/lib/ordenes/fotos";
import { registrarError } from "@/lib/registrar-error";
import { createClient } from "@/lib/supabase/server";

type Resultado = { error: string | null };

function mensajeAuth(e: unknown) {
  return e instanceof AuthError ? e.message : "No autorizado.";
}

// Sube una foto al bucket y la registra en ordenes_fotos. Si el registro
// falla, se borra el archivo para no dejar fotos huérfanas.
export async function subirFoto(ordenId: string, formData: FormData): Promise<Resultado> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const foto = formData.get("foto");
  if (!(foto instanceof File)) {
    return { error: "No se ha recibido ninguna foto." };
  }
  const errorFoto = validarFoto(foto);
  if (errorFoto) {
    return { error: errorFoto };
  }

  const supabase = await createClient();
  const ruta = rutaFoto(ordenId, crypto.randomUUID(), foto.type);

  const { error: errorSubida } = await supabase.storage
    .from(BUCKET_FOTOS)
    .upload(ruta, foto, { contentType: foto.type });

  if (errorSubida) {
    registrarError("fotos.subir", errorSubida, { ordenId });
    return { error: "No se pudo subir la foto." };
  }

  const { error: errorRegistro } = await supabase
    .from("ordenes_fotos")
    .insert({ orden_id: ordenId, ruta });

  if (errorRegistro) {
    registrarError("fotos.registrar", errorRegistro, { ordenId });
    await supabase.storage.from(BUCKET_FOTOS).remove([ruta]);
    return { error: "No se pudo guardar la foto." };
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null };
}

// Primero se borra el registro (deja de verse) y después el archivo. Si el
// archivo no se pudiera borrar, solo queda ocupando espacio.
export async function quitarFoto(fotoId: string, ordenId: string): Promise<Resultado> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();
  const { data: foto, error } = await supabase
    .from("ordenes_fotos")
    .delete()
    .eq("id", fotoId)
    .eq("orden_id", ordenId)
    .select("ruta")
    .maybeSingle();

  if (error) {
    registrarError("fotos.quitar", error, { ordenId, fotoId });
    return { error: "No se pudo quitar la foto." };
  }

  if (foto) {
    const { error: errorArchivo } = await supabase.storage.from(BUCKET_FOTOS).remove([foto.ruta]);
    if (errorArchivo) registrarError("fotos.quitarArchivo", errorArchivo, { ordenId, fotoId });
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null };
}
