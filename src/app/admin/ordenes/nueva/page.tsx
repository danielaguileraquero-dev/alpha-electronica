import type { Metadata } from "next";
import { AyudaFormulario } from "@/components/admin/ayuda-formulario";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { CLASES_TARJETA } from "@/components/admin/estilos-panel";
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
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <div className={`lg:col-span-2 ${CLASES_TARJETA}`}>
          {/* La fecha por defecto se calcula en el servidor, para que no
              dependa del reloj ni de la zona horaria del navegador. */}
          <FormularioNuevaOrden talleres={talleres ?? []} hoy={hoyEnCanarias()} />
        </div>
        <AyudaFormulario
          titulo="Al guardar"
          puntos={[
            "La orden recibe el siguiente número del taller.",
            "Si el número de serie ya pasó por aquí, te avisamos: puede entrar en garantía.",
            "El servicio técnico la ve enseguida en su portal.",
            "Desde la ficha puedes imprimir el resguardo y añadir fotos de cómo llegó.",
          ]}
        />
      </div>
    </div>
  );
}
