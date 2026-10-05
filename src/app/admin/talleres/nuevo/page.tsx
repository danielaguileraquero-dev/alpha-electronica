import type { Metadata } from "next";
import { FormularioNuevoTaller } from "../_components/formulario-nuevo-taller";

export const metadata: Metadata = { title: "Nuevo servicio técnico" };

export default function NuevoTallerPage() {
  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Nuevo servicio técnico</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <FormularioNuevoTaller />
      </div>
    </div>
  );
}
