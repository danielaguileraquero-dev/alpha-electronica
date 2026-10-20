import type { Metadata } from "next";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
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
      <div className="max-w-lg rounded-lg border border-slate-200 bg-white p-4">
        <FormularioNuevoTaller />
      </div>
    </div>
  );
}
