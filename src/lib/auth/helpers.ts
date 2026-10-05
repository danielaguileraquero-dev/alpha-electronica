import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";
import { rutaInicio, rutaLogin } from "./rutas";

type Rol = Database["public"]["Enums"]["rol_usuario"];

export async function obtenerPerfilActual() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return perfil;
}

// Para layouts y páginas protegidas. El middleware ya filtra por rol; esto
// es una segunda comprobación por si algo se renderiza fuera de su alcance.
export async function requerirPerfil(rolEsperado: Rol) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(rutaLogin());
  }

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!perfil || perfil.rol !== rolEsperado) {
    redirect(rutaInicio(perfil?.rol));
  }

  return { user, perfil };
}

// Una Server Action es, a efectos prácticos, un endpoint POST público: se
// puede invocar sin pasar por la interfaz que la muestra. El RLS protege los
// datos, pero no debe ser la única barrera, así que toda Server Action que
// exige sesión o rol de admin empieza llamando a uno de estos helpers.
export class AuthError extends Error {}

export async function requerirSesion() {
  const perfil = await obtenerPerfilActual();

  if (!perfil) {
    throw new AuthError("Tienes que iniciar sesión para hacer esto.");
  }

  return perfil;
}

export async function requerirAdmin() {
  const perfil = await requerirSesion();

  if (perfil.rol !== "admin") {
    throw new AuthError("No tienes permiso para hacer esto.");
  }

  return perfil;
}
