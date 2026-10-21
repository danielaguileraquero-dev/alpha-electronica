import { formatearFechaHora } from "@/lib/formato";
import { ESTADOS_ORDEN, type EstadoOrden } from "@/lib/ordenes/estados";

export type EventoHistorial = {
  id: string;
  estado: EstadoOrden;
  nota: string | null;
  creado_en: string | null;
  autor: string | null;
};

// Línea de tiempo de los cambios de estado, del más reciente al más antiguo.
// Cada punto lleva el color de su estado. La usan la ficha del panel (con
// autor) y la del portal (sin autor: quién cambió el estado es interno).
export function HistorialOrden({
  eventos,
  separado = false,
}: {
  eventos: EventoHistorial[];
  /** Con una línea encima, cuando va debajo de otro contenido en la misma tarjeta. */
  separado?: boolean;
}) {
  return (
    <div className={separado ? "mt-5 border-t border-slate-100 pt-4" : undefined}>
      <h3 className="mb-3 text-sm font-semibold text-slate-900">Historial</h3>
      {eventos.length === 0 ? (
        <p className="text-sm text-slate-500">Sin cambios de estado todavía.</p>
      ) : (
        <ol className="relative flex flex-col gap-4 border-l-2 border-slate-100 pl-5">
          {eventos.map((evento) => {
            const { etiqueta, punto, texto } = ESTADOS_ORDEN[evento.estado];
            return (
              <li key={evento.id} className="relative">
                <span
                  className={`absolute top-1.5 -left-[27px] h-3 w-3 rounded-full ring-4 ring-white ${punto}`}
                />
                <p className={`text-sm font-medium ${texto}`}>{etiqueta}</p>
                <p className="text-xs text-slate-500">
                  {formatearFechaHora(evento.creado_en)}
                  {evento.autor ? `, por ${evento.autor}` : ""}
                </p>
                {evento.nota && <p className="mt-1 text-sm text-slate-700">{evento.nota}</p>}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
