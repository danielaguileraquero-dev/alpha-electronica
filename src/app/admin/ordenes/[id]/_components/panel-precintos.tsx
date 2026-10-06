import { BotonAccionConfirmada } from "@/components/ui/boton-accion-confirmada";
import { quitarPrecinto } from "../actions";
import { FormularioPrecinto } from "./formulario-precinto";

type Precinto = { id: string; codigo: string };

export function PanelPrecintos({ ordenId, precintos }: { ordenId: string; precintos: Precinto[] }) {
  return (
    <div className="flex flex-col gap-2">
      {precintos.length === 0 && (
        <p className="text-sm text-slate-500">Sin precintos registrados.</p>
      )}

      {precintos.map((precinto) => (
        <div
          key={precinto.id}
          className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-1.5"
        >
          <span className="font-mono text-sm text-slate-900">{precinto.codigo}</span>
          <BotonAccionConfirmada
            etiqueta="Quitar"
            etiquetaPendiente="Quitando..."
            accion={quitarPrecinto.bind(null, precinto.id, ordenId)}
            claseBase="text-xs text-slate-500 hover:text-red-700"
          />
        </div>
      ))}

      <FormularioPrecinto ordenId={ordenId} />
    </div>
  );
}
