import type { Metadata } from "next";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { hoyEnCanarias } from "@/lib/formato";
import { createClient } from "@/lib/supabase/server";
import { FormularioNuevaOrden } from "../_components/formulario-nueva-orden";

export const metadata: Metadata = { title: "Nueva orden" };

export default async function NuevaOrdenPage() {
  const supabase = await createClient();
  const { data: talleres } = await supabase
    .from("talleres")
    .select("id, nombre")
    .eq("activo", true)
    .order("nombre");

  return (
    <div className="flex flex-col gap-5">
      <CabeceraPanel
        titulo="Nueva orden"
        descripcion="Registra un aparato que acaba de entrar en el taller"
        volver={{ href: "/admin/ordenes", texto: "Órdenes" }}
      />
      <div className="max-w-lg rounded-lg border border-slate-200 bg-white p-4">
        {/* La fecha por defecto se calcula en el servidor, para que no
            dependa del reloj ni de la zona horaria del navegador. */}
        <FormularioNuevaOrden talleres={talleres ?? []} hoy={hoyEnCanarias()} />
      </div>
    </div>
  );
}
