import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BotonAccionConfirmada } from "@/components/ui/boton-accion-confirmada";
import { createClient } from "@/lib/supabase/server";
import { alternarActivoTaller } from "../actions";
import { FormularioTaller } from "../_components/formulario-taller";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("talleres").select("nombre").eq("id", id).single();

  return { title: data?.nombre ?? "Servicio técnico" };
}

export default async function TallerPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: taller } = await supabase.from("talleres").select("*").eq("id", id).single();

  if (!taller) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">{taller.nombre}</h1>
          <BotonAccionConfirmada
            etiqueta={taller.activo ? "Marcar inactivo" : "Marcar activo"}
            etiquetaPendiente="Guardando..."
            accion={alternarActivoTaller.bind(null, id, !taller.activo)}
            claseBase={`rounded-md px-3 py-1.5 text-sm font-medium ${
              taller.activo
                ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                : "bg-green-100 text-green-700 hover:bg-green-200"
            }`}
          />
        </div>
        <div className="max-w-lg rounded-lg border border-slate-200 bg-white p-4">
          <FormularioTaller taller={taller} />
        </div>
      </div>
    </div>
  );
}
