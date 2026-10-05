import type { Database } from "@/types/database.types";
import type { ErrorAcceso } from "./mensajes";

type Rol = Database["public"]["Enums"]["rol_usuario"];

// No hay página de login: se inicia sesión desde un modal de la web pública,
// que se abre al llegar a la home con `?login=1`. `next` es la ruta a la que
// volver tras entrar y `error`, el motivo por el que se cerró la sesión.
export function rutaLogin({
  next,
  error,
}: { next?: string; error?: ErrorAcceso } = {}) {
  const params = new URLSearchParams({ login: "1" });
  if (next) params.set("next", next);
  if (error) params.set("error", error);
  return `/?${params.toString()}`;
}

export function rutaInicio(rol: Rol | null | undefined) {
  return rol === "admin" ? "/admin" : "/estado-reparacion";
}

// Solo rutas internas: "//dominio" o "/\dominio" el navegador los trata como
// otra web.
function esRutaInterna(ruta: string) {
  return ruta.startsWith("/") && !ruta.startsWith("//") && !ruta.startsWith("/\\");
}

// Un `next` válido gana sobre la ruta por defecto, salvo que un cliente lo
// use para entrar en /admin o que un admin acabe en /estado-reparacion, que
// es la zona de los servicios técnicos.
export function destinoTrasLogin(rol: Rol | null | undefined, next: string) {
  const porDefecto = rutaInicio(rol);

  if (!esRutaInterna(next)) return porDefecto;
  if (rol !== "admin" && next.startsWith("/admin")) return porDefecto;
  if (rol === "admin" && next.startsWith("/estado-reparacion")) return porDefecto;

  return next;
}
