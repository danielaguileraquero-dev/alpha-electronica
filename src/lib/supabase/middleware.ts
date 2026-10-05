import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import { rutaLogin } from "@/lib/auth/rutas";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Redirige conservando las cookies de sesión que Supabase haya actualizado
  // (o borrado, tras un signOut) en esta misma petición.
  const redirigir = (ruta: string) => {
    const redireccion = NextResponse.redirect(new URL(ruta, request.url));
    response.cookies.getAll().forEach((cookie) => redireccion.cookies.set(cookie));
    return redireccion;
  };

  // getUser() revalida el token contra Supabase Auth; getSession() no sirve
  // para autorizar.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // La web es pública. Solo exigen sesión el panel del admin y el detalle de
  // una orden de servicio técnico (que además el RLS limita a su taller).
  const esAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const esDetalleReparacion = pathname.startsWith("/estado-reparacion/");

  if (!user) {
    if (esAdmin || esDetalleReparacion) {
      return redirigir(rutaLogin({ next: pathname }));
    }
    return response;
  }

  // Rol y estado del taller en una sola consulta (embebido vía taller_id).
  const { data: perfil } = await supabase
    .from("perfiles")
    .select("rol, talleres(activo)")
    .eq("id", user.id)
    .single();

  // Sesión válida pero sin perfil: no se sabe qué puede ver, así que se
  // cierra la sesión en vez de dejarla a medias.
  if (!perfil) {
    await supabase.auth.signOut();
    return redirigir(rutaLogin({ error: "cuenta" }));
  }

  // Sesión abierta de antes de que se desactivara su taller: se corta en
  // cualquier ruta en cuanto se detecta.
  if (perfil.rol === "cliente" && perfil.talleres?.activo === false) {
    await supabase.auth.signOut();
    return redirigir(rutaLogin({ error: "inactivo" }));
  }

  if (esAdmin && perfil.rol !== "admin") {
    return redirigir("/estado-reparacion");
  }

  // El admin gestiona las órdenes desde su panel, no desde el portal.
  if (esDetalleReparacion && perfil.rol === "admin") {
    return redirigir("/admin");
  }

  return response;
}
