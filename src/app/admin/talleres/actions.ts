"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requerirAdmin } from "@/lib/auth/helpers";
import { esEmailDuplicado } from "@/lib/auth/traducir-error";
import { generarPassword } from "@/lib/generar-password";
import { registrarError } from "@/lib/registrar-error";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  emailObligatorio,
  textoObligatorio,
  textoOpcional,
  validarFormulario,
} from "@/lib/validacion";
import { crearAccesoTaller, resolverAccesoTaller } from "./acceso";

const esquemaTaller = z.object({
  nombre: textoObligatorio("El nombre es obligatorio."),
  email: emailObligatorio("El email es obligatorio."),
  telefono: textoOpcional,
  direccion: textoOpcional,
});

// Lo que escribió el usuario, para devolvérselo si hay un error: React
// reinicia el formulario después de cada envío.
export type ValoresTaller = { nombre: string; email: string; telefono: string; direccion: string };

function leerValores(formData: FormData): ValoresTaller {
  const texto = (campo: string) => String(formData.get(campo) ?? "");
  return {
    nombre: texto("nombre"),
    email: texto("email"),
    telefono: texto("telefono"),
    direccion: texto("direccion"),
  };
}

function mensajeAuth(e: unknown) {
  return e instanceof AuthError ? e.message : "No autorizado.";
}

function revalidarTaller(tallerId: string) {
  revalidatePath("/admin/talleres");
  revalidatePath(`/admin/talleres/${tallerId}`);
}

// --- Alta ------------------------------------------------------------------

export type TallerCreado = { tallerId: string; email: string; password: string };
export type EstadoNuevoTaller = {
  error: string | null;
  creado: TallerCreado | null;
  valores?: ValoresTaller;
};

// Crea el servicio técnico y, en la misma operación, su acceso con el email
// de la ficha. Si el acceso falla, el servicio técnico se borra: no se deja
// a medias.
export async function crearTaller(
  _prevState: EstadoNuevoTaller,
  formData: FormData,
): Promise<EstadoNuevoTaller> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), creado: null };
  }

  const valores = leerValores(formData);
  const validacion = validarFormulario(esquemaTaller, formData);
  if (!validacion.ok) {
    return { error: validacion.error, creado: null, valores };
  }
  const datos = validacion.datos;

  const admin = createAdminClient();

  const { data: taller, error: errorTaller } = await admin
    .from("talleres")
    .insert(datos)
    .select("id")
    .single();

  if (errorTaller || !taller) {
    registrarError("talleres.crear", errorTaller);
    return { error: "No se pudo crear el servicio técnico.", creado: null, valores };
  }

  const acceso = await crearAccesoTaller(taller.id, datos.email);

  if (!acceso.ok) {
    await admin.from("talleres").delete().eq("id", taller.id);
    return { error: `No se pudo crear el acceso: ${acceso.error}`, creado: null, valores };
  }

  revalidatePath("/admin/talleres");
  return {
    error: null,
    creado: { tallerId: taller.id, email: datos.email, password: acceso.password },
  };
}

// --- Edición ---------------------------------------------------------------

export type EstadoEdicionTaller = {
  tipo: "ok" | "error";
  mensaje: string;
  valores?: ValoresTaller;
} | null;

// El email de la ficha es el mismo con el que el servicio técnico inicia
// sesión: si cambia, se cambia antes en Supabase Auth y, si eso falla, no se
// guarda nada, para que nunca queden desincronizados.
export async function actualizarTaller(
  tallerId: string,
  _prevState: EstadoEdicionTaller,
  formData: FormData,
): Promise<EstadoEdicionTaller> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { tipo: "error", mensaje: mensajeAuth(e) };
  }

  const valores = leerValores(formData);
  const validacion = validarFormulario(esquemaTaller, formData);
  if (!validacion.ok) {
    return { tipo: "error", mensaje: validacion.error, valores };
  }
  const datos = validacion.datos;

  const supabase = await createClient();
  const { data: actual } = await supabase
    .from("talleres")
    .select("email")
    .eq("id", tallerId)
    .single();

  const emailCambiado = actual?.email?.trim().toLowerCase() !== datos.email.toLowerCase();

  if (emailCambiado) {
    const { principal } = await resolverAccesoTaller(tallerId, actual?.email ?? null);

    if (principal) {
      const admin = createAdminClient();
      const { error: errorAuth } = await admin.auth.admin.updateUserById(principal.id, {
        email: datos.email,
      });

      if (errorAuth) {
        if (esEmailDuplicado(errorAuth.message)) {
          return { tipo: "error", mensaje: "Ya existe otro acceso con ese email.", valores };
        }
        registrarError("talleres.actualizar.emailAuth", errorAuth, { tallerId });
        return {
          tipo: "error",
          mensaje:
            "No se pudo actualizar el email de acceso. El servicio técnico no se ha modificado.",
          valores,
        };
      }
    }
  }

  const { error } = await supabase.from("talleres").update(datos).eq("id", tallerId);

  if (error) {
    registrarError("talleres.actualizar", error, { tallerId });
    return { tipo: "error", mensaje: "No se pudo guardar el servicio técnico.", valores };
  }

  revalidarTaller(tallerId);
  return { tipo: "ok", mensaje: "Guardado." };
}

// --- Activar / desactivar ----------------------------------------------------

export type EstadoAccion = { error: string | null };

// Solo para servicios técnicos: nunca puede cortar el acceso de un admin,
// aunque se llame a la acción a mano.
export async function alternarActivoTaller(
  tallerId: string,
  activo: boolean,
): Promise<EstadoAccion> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();

  const { data: perfilAdmin } = await supabase
    .from("perfiles")
    .select("id")
    .eq("taller_id", tallerId)
    .eq("rol", "admin")
    .maybeSingle();

  if (perfilAdmin) {
    return { error: "No se puede desactivar una cuenta de administrador." };
  }

  const { error } = await supabase.from("talleres").update({ activo }).eq("id", tallerId);

  if (error) {
    registrarError("talleres.alternarActivo", error, { tallerId, activo });
    return { error: "No se pudo actualizar el servicio técnico." };
  }

  revalidarTaller(tallerId);
  return { error: null };
}

// --- Accesos ---------------------------------------------------------------

export type EstadoPassword = { error: string | null; password: string | null };

// Crea el acceso de un servicio técnico que no lo tiene, con el email de su
// ficha.
export async function crearAcceso(tallerId: string): Promise<EstadoPassword> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), password: null };
  }

  const admin = createAdminClient();
  const { data: taller } = await admin
    .from("talleres")
    .select("email")
    .eq("id", tallerId)
    .single();

  if (!taller?.email) {
    return { error: "Añade un email en la ficha antes de crear el acceso.", password: null };
  }

  const acceso = await crearAccesoTaller(tallerId, taller.email);

  if (!acceso.ok) {
    return { error: acceso.error, password: null };
  }

  revalidarTaller(tallerId);
  return { error: null, password: acceso.password };
}

// Genera una contraseña nueva para el acceso de un servicio técnico. Solo
// para perfiles 'cliente': nunca sirve para cambiar la de un admin.
export async function resetearPassword(perfilId: string): Promise<EstadoPassword> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), password: null };
  }

  const admin = createAdminClient();

  const { data: perfil } = await admin
    .from("perfiles")
    .select("rol, taller_id")
    .eq("id", perfilId)
    .maybeSingle();

  if (!perfil || perfil.rol !== "cliente") {
    return {
      error: "Solo se puede resetear la contraseña de un servicio técnico.",
      password: null,
    };
  }

  const password = generarPassword();

  const { error } = await admin.auth.admin.updateUserById(perfilId, { password });

  if (error) {
    registrarError("talleres.resetearPassword.auth", error, { perfilId });
    return { error: "No se pudo resetear la contraseña.", password: null };
  }

  // La misma contraseña que se acaba de fijar en Auth, para que nunca quede
  // guardada una distinta.
  const { error: errorCredencial } = await admin.from("credenciales").upsert({
    perfil_id: perfilId,
    password,
    actualizado_en: new Date().toISOString(),
  });

  if (errorCredencial) {
    registrarError("talleres.resetearPassword.credencial", errorCredencial, { perfilId });
    return { error: "No se pudo guardar la contraseña.", password: null };
  }

  if (perfil.taller_id) revalidarTaller(perfil.taller_id);
  return { error: null, password };
}
