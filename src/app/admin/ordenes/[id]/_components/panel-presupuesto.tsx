import { InsigniaEstadoPresupuesto } from "@/components/ordenes/insignia-estado";
import { BotonAccionConfirmada } from "@/components/ui/boton-accion-confirmada";
import { formatearEuros, formatearFechaHora, haceTiempo } from "@/lib/formato";
import { ordenarLineas } from "@/lib/ordenes/presupuesto";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";
import { crearPresupuesto, retirarPresupuesto } from "../presupuesto-actions";
import { EditorPresupuesto } from "./editor-presupuesto";

type Presupuesto = Database["public"]["Tables"]["presupuestos"]["Row"] & {
  presupuesto_lineas: Database["public"]["Tables"]["presupuesto_lineas"]["Row"][];
};

const CLASES_BOTON_OSCURO =
  "rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800";

// La versión más reciente es la que se trabaja; las anteriores quedan como
// histórico.
export async function PanelPresupuesto({ ordenId }: { ordenId: string }) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("presupuestos")
    .select("*, presupuesto_lineas(*)")
    .eq("orden_id", ordenId)
    .order("version", { ascending: false });

  const [actual, ...anteriores] = data ?? [];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-slate-900">Presupuesto</h2>

      {!actual && (
        <BotonAccionConfirmada
          etiqueta="Crear presupuesto"
          etiquetaPendiente="Creando..."
          accion={crearPresupuesto.bind(null, ordenId)}
          claseBase={CLASES_BOTON_OSCURO}
        />
      )}

      {actual?.estado === "borrador" && (
        <EditorPresupuesto
          key={actual.id}
          presupuestoId={actual.id}
          ordenId={ordenId}
          lineasIniciales={actual.presupuesto_lineas}
        />
      )}

      {actual?.estado === "pendiente" && <VistaPendiente presupuesto={actual} ordenId={ordenId} />}

      {actual && (actual.estado === "aceptado" || actual.estado === "rechazado") && (
        <VistaRespondido presupuesto={actual} ordenId={ordenId} />
      )}

      {anteriores.length > 0 && <HistoricoVersiones presupuestos={anteriores} />}
    </div>
  );
}

function VistaPendiente({ presupuesto, ordenId }: { presupuesto: Presupuesto; ordenId: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <InsigniaEstadoPresupuesto estado={presupuesto.estado} />
        {presupuesto.enviado_en && (
          <span className="text-sm text-slate-500">Enviado {haceTiempo(presupuesto.enviado_en)}</span>
        )}
      </div>

      <ul className="flex flex-col gap-1 text-sm">
        {ordenarLineas(presupuesto.presupuesto_lineas).map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-2">
            <span className="text-slate-900">
              {l.concepto}
              {l.grupo && <span className="ml-1 text-xs text-slate-500">({l.grupo})</span>}
            </span>
            <span className="text-slate-900">{formatearEuros(l.importe)}</span>
          </li>
        ))}
      </ul>

      <BotonAccionConfirmada
        etiqueta="Retirar"
        etiquetaPendiente="Retirando..."
        tituloConfirmar="Retirar presupuesto"
        confirmar="El cliente dejará de ver este presupuesto y la orden volverá a 'entrada'. ¿Retirar?"
        accion={retirarPresupuesto.bind(null, presupuesto.id, ordenId)}
        claseBase="self-start rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      />
    </div>
  );
}

function VistaRespondido({ presupuesto, ordenId }: { presupuesto: Presupuesto; ordenId: string }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <InsigniaEstadoPresupuesto estado={presupuesto.estado} />
        {presupuesto.respondido_en && (
          <span className="text-sm text-slate-500">
            Respondido el {formatearFechaHora(presupuesto.respondido_en)}
          </span>
        )}
      </div>

      <ul className="flex flex-col gap-1 text-sm">
        {ordenarLineas(presupuesto.presupuesto_lineas).map((l) => (
          <li
            key={l.id}
            className={`flex items-center justify-between gap-2 ${
              l.seleccionada ? "text-slate-900" : "text-slate-500 line-through"
            }`}
          >
            <span>
              {l.concepto}
              {l.grupo && <span className="ml-1 text-xs">({l.grupo})</span>}
            </span>
            <span>{formatearEuros(l.importe)}</span>
          </li>
        ))}
      </ul>

      <p className="text-sm font-semibold text-slate-900">
        Total {presupuesto.estado === "aceptado" ? "aceptado" : "de la respuesta"}:{" "}
        {formatearEuros(presupuesto.total_aceptado)}
      </p>

      <BotonAccionConfirmada
        etiqueta="Nuevo presupuesto"
        etiquetaPendiente="Creando..."
        accion={crearPresupuesto.bind(null, ordenId)}
        claseBase={`self-start ${CLASES_BOTON_OSCURO}`}
      />
    </div>
  );
}

function HistoricoVersiones({ presupuestos }: { presupuestos: Presupuesto[] }) {
  return (
    <details className="mt-4 rounded-md border border-slate-200 p-3">
      <summary className="cursor-pointer text-sm font-medium text-slate-700">
        Histórico de versiones ({presupuestos.length})
      </summary>
      <ul className="mt-2 flex flex-col gap-2 text-sm">
        {presupuestos.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-0"
          >
            <span className="text-slate-900">Versión {p.version}</span>
            <InsigniaEstadoPresupuesto estado={p.estado} />
            <span className="text-slate-900">{formatearEuros(p.total_aceptado)}</span>
            <span className="text-slate-500">
              {formatearFechaHora(p.respondido_en ?? p.creado_en)}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
