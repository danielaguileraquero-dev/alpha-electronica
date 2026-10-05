import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { generarPassword } from "@/lib/generar-password";
import { registrarError } from "@/lib/registrar-error";
import { esEmailDuplicado, traducirErrorCrearUsuario } from "@/lib/auth/traducir-error";

// Un servicio técnico = un acceso: un usuario de Supabase Auth con su perfil
// (rol 'cliente', taller_id del taller) y su contraseña en `credenciales`.

export type AccesoTaller = { id: string; email: string };

export type ResolucionAcceso = {
  principal: AccesoTaller | null;
  sobrantes: AccesoTaller[];
};

// Datos antiguos pueden tener más de un acceso por taller: se toma como
// principal el que coincide con el email de la ficha y el resto se informa
// como sobrante. Nunca se borra nada desde aquí.
export async function resolverAccesoTaller(
  tallerId: string,
  emailTaller: string | null,
): Promise<ResolucionAcceso> {
  const supabase = await createClient();
  const { data: perfiles } = await supabase
    .from("perfiles")
    .select("id")
    .eq("taller_id", tallerId)
    .eq("rol", "cliente");

  if (!perfiles || perfiles.length === 0) {
    return { principal: null, sobrantes: [] };
  }

  const admin = createAdminClient();
  const accesos = await Promise.all(
    perfiles.map(async (p) => {
      const { data } = await admin.auth.admin.getUserById(p.id);
      return { id: p.id, email: data.user?.email ?? "—" };
    }),
  );

  if (accesos.length === 1) {
    return { principal: accesos[0], sobrantes: [] };
  }

  const emailNormalizado = emailTaller?.trim().toLowerCase();
  const principal = accesos.find((a) => a.email.toLowerCase() === emailNormalizado) ?? accesos[0];
  const sobrantes = accesos.filter((a) => a.id !== principal.id);

  return { principal, sobrantes };
}

export type ResultadoCrearAcceso = { ok: true; password: string } | { ok: false; error: string };

// Crea usuario de Auth, perfil y credenciales. Si un paso falla, deshace los
// anteriores: nunca queda un usuario sin perfil ni un perfil sin contraseña.
export async function crearAccesoTaller(
  tallerId: string,
  email: string,
): Promise<ResultadoCrearAcceso> {
  const admin = createAdminClient();
  const password = generarPassword();

  const { data: nuevoUsuario, error: errorCrear } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (errorCrear || !nuevoUsuario.user) {
    if (!esEmailDuplicado(errorCrear?.message)) {
      registrarError("talleres.crearAcceso.usuario", errorCrear, { tallerId });
    }
    return { ok: false, error: traducirErrorCrearUsuario(errorCrear?.message) };
  }

  const usuarioId = nuevoUsuario.user.id;

  const { error: errorPerfil } = await admin.from("perfiles").insert({
    id: usuarioId,
    rol: "cliente",
    taller_id: tallerId,
  });

  if (errorPerfil) {
    registrarError("talleres.crearAcceso.perfil", errorPerfil, { tallerId });
    await admin.auth.admin.deleteUser(usuarioId);
    return { ok: false, error: "No se pudo asociar el acceso al servicio técnico." };
  }

  const { error: errorCredencial } = await admin.from("credenciales").insert({
    perfil_id: usuarioId,
    password,
    actualizado_en: new Date().toISOString(),
  });

  if (errorCredencial) {
    registrarError("talleres.crearAcceso.credencial", errorCredencial, { tallerId });
    await admin.from("perfiles").delete().eq("id", usuarioId);
    await admin.auth.admin.deleteUser(usuarioId);
    return { ok: false, error: "No se pudo guardar la contraseña." };
  }

  return { ok: true, password };
}
