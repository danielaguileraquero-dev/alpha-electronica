import type { Metadata } from "next";
import { AyudaFormulario } from "@/components/admin/ayuda-formulario";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { CLASES_TARJETA } from "@/components/admin/estilos-panel";
import { FormularioNuevoTaller } from "../_components/formulario-nuevo-taller";

export const metadata: Metadata = { title: "Nuevo servicio técnico" };

export default function NuevoTallerPage() {
  return (
    <div className="flex flex-col gap-5">
      <CabeceraPanel
        titulo="Nuevo servicio técnico"
        descripcion="Da de alta una empresa que os envía aparatos"
        volver={{ href: "/admin/talleres", texto: "Servicios técnicos" }}
      />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <div className={`lg:col-span-2 ${CLASES_TARJETA}`}>
          <FormularioNuevoTaller />
        </div>
        <AyudaFormulario
          titulo="Al crearlo"
          puntos={[
            "Se crea su acceso al portal con este email y una contraseña generada.",
            "Verás la contraseña al terminar, para dársela. Siempre podrás consultarla en su ficha.",
            "Ya podrás elegirlo al registrar una orden nueva.",
          ]}
        />
      </div>
    </div>
  );
}
