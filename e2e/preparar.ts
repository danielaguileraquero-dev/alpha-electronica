import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database.types";
import { cargarEntornoE2E } from "./entorno";

export const NOMBRE_TALLER_E2E = "Servicio técnico E2E";

type Cliente = SupabaseClient<Database>;

// Crea el usuario si no existe; si ya existe, le pone la contraseña de
// .env.test.local (por si se ha cambiado). Devuelve su id.
async function asegurarUsuario(admin: Cliente, email: string, password: string) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (data.user) return data.user.id;

  const { data: lista, error: errorLista } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (errorLista) throw errorLista;

  const existente = lista.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!existente) throw error ?? new Error(`No se pudo crear el usuario ${email}`);

  const { error: errorClave } = await admin.auth.admin.updateUserById(existente.id, { password });
  if (errorClave) throw errorClave;
  return existente.id;
}

// Antes de los tests: deja en el proyecto de pruebas un servicio técnico y
// dos accesos (admin y servicio técnico). Se puede ejecutar las veces que haga
// falta: si ya existen, los reutiliza.
export default async function preparar() {
  const entorno = cargarEntornoE2E();
  const admin: Cliente = createClient<Database>(
    entorno.NEXT_PUBLIC_SUPABASE_URL,
    entorno.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data: existente, error: errorTaller } = await admin
    .from("talleres")
    .select("id")
    .eq("email", entorno.E2E_TALLER_EMAIL)
    .maybeSingle();
  if (errorTaller) throw errorTaller;

  let tallerId = existente?.id;
  if (!tallerId) {
    const { data: nuevo, error } = await admin
      .from("talleres")
      .insert({ nombre: NOMBRE_TALLER_E2E, email: entorno.E2E_TALLER_EMAIL })
      .select("id")
      .single();
    if (error) throw error;
    tallerId = nuevo.id;
  }

  const idAdmin = await asegurarUsuario(admin, entorno.E2E_ADMIN_EMAIL, entorno.E2E_ADMIN_PASSWORD);
  const idTaller = await asegurarUsuario(
    admin,
    entorno.E2E_TALLER_EMAIL,
    entorno.E2E_TALLER_PASSWORD,
  );

  const { error: errorPerfiles } = await admin.from("perfiles").upsert([
    { id: idAdmin, rol: "admin", taller_id: null, nombre: "Admin E2E" },
    { id: idTaller, rol: "cliente", taller_id: tallerId, nombre: NOMBRE_TALLER_E2E },
  ]);
  if (errorPerfiles) throw errorPerfiles;
}
