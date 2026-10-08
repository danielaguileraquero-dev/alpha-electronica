import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { obtenerPerfilActual } from "@/lib/auth/helpers";
import { rutaLogin } from "@/lib/auth/rutas";
import { createClient } from "@/lib/supabase/server";
import type { ParametrosBusqueda } from "@/lib/url";
import { MisOrdenes } from "./_components/mis-ordenes";

export const metadata: Metadata = {
  title: "Estado de tu reparación",
  robots: { index: false, follow: false },
};

export default async function EstadoReparacionPage({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusqueda>;
}) {
  const perfil = await obtenerPerfilActual();

  // Sin sesión se abre el modal de login de la home, que vuelve aquí al
  // entrar.
  if (!perfil) {
    redirect(rutaLogin({ next: "/estado-reparacion" }));
  }

  if (perfil.rol === "admin") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-xl font-semibold text-slate-900">Estado de tu reparación</h1>
          <p className="text-sm text-slate-600">
            Esta es el área de acceso para servicios técnicos. Como administrador, gestiona las
            reparaciones desde el panel.
          </p>
          <Link
            href="/admin"
            className="w-fit rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Ir al panel de administración
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: taller } = perfil.taller_id
    ? await supabase.from("talleres").select("nombre").eq("id", perfil.taller_id).single()
    : { data: null };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <MisOrdenes tallerNombre={taller?.nombre ?? null} searchParams={await searchParams} />
    </div>
  );
}
