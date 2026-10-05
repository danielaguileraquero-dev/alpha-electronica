"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { registrarError } from "@/lib/registrar-error";
import { textoObligatorio, textoOpcional, validarFormulario } from "@/lib/validacion";
import { MENSAJE_ACCESO_DESACTIVADO } from "./mensajes";
import { destinoTrasLogin } from "./rutas";

const FALTAN_DATOS = "Introduce email y contraseña.";

const esquemaLogin = z.object({
  email: textoObligatorio(FALTAN_DATOS),
  // La contraseña no se recorta: un espacio puede formar parte de ella.
  password: z.preprocess(
    (valor) => (typeof valor === "string" ? valor : ""),
    z.string().min(1, FALTAN_DATOS),
  ),
  next: textoOpcional,
});

export async function login(_prevState: string | null, formData: FormData) {
  const validacion = validarFormulario(esquemaLogin, formData);
  if (!validacion.ok) {
    return validacion.error;
  }
  const { email, password, next } = validacion.datos;

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // 400 es "credenciales incorrectas"; cualquier otro código es un fallo
    // de Supabase que conviene ver en los logs.
    if (error.status !== 400) {
      registrarError("auth.login", error, { email });
    }
    return "Email o contraseña incorrectos.";
  }

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("rol, talleres(activo)")
    .eq("id", data.user.id)
    .single();

  // Un servicio técnico desactivado no puede entrar aunque la contraseña sea
  // correcta. El admin no tiene taller, así que nunca entra aquí.
  if (perfil?.rol === "cliente" && perfil.talleres?.activo === false) {
    await supabase.auth.signOut();
    return MENSAJE_ACCESO_DESACTIVADO;
  }

  redirect(destinoTrasLogin(perfil?.rol, next ?? ""));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
