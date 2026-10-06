import { InsigniaEstadoOrden } from "@/components/ordenes/insignia-estado";
import { formatearFechaHora } from "@/lib/formato";
import type { EstadoOrden } from "@/lib/ordenes/estados";

export type EventoHistorial = {
  id: string;
  estado: EstadoOrden;
  nota: string | null;
  creado_en: string | null;
  autor: string | null;
};

export function HistorialOrden({ eventos }: { eventos: EventoHistorial[] }) {
  return (
    <>
      <h3 className="mt-4 mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Historial
      </h3>
      <ul className="flex flex-col gap-2">
        {eventos.map((evento) => (
          <li key={evento.id} className="text-sm">
            <InsigniaEstadoOrden estado={evento.estado} />
            <p className="mt-0.5 text-xs text-slate-500">
              {formatearFechaHora(evento.creado_en)} — {evento.autor || "—"}
            </p>
            {evento.nota && <p className="mt-0.5 text-sm text-slate-700">{evento.nota}</p>}
          </li>
        ))}
        {eventos.length === 0 && <li className="text-sm text-slate-500">Sin eventos.</li>}
      </ul>
    </>
  );
}
