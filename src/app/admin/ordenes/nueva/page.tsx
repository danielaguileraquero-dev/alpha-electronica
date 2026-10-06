import type { Metadata } from "next";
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
    <div className="max-w-lg">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Nueva orden</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        {/* La fecha por defecto se calcula en el servidor, para que no
            dependa del reloj ni de la zona horaria del navegador. */}
        <FormularioNuevaOrden talleres={talleres ?? []} hoy={hoyEnCanarias()} />
      </div>
    </div>
  );
}
