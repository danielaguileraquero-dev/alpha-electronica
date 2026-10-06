"use client";

import { useActionState, useState } from "react";
import { CLASES_ALERTA_ERROR } from "@/components/ui/estilos-formulario";
import { ESTADOS_ORDEN, TODOS_LOS_ESTADOS, type EstadoOrden } from "@/lib/ordenes/estados";
import { cambiarEstado, type EstadoCambioEstado } from "../actions";

const ESTADO_INICIAL: EstadoCambioEstado = {
  error: null,
  avisos: [],
  enviado: null,
  respondidoEn: null,
};

export function FormularioEstado({
  ordenId,
  estadoActual,
}: {
  ordenId: string;
  estadoActual: EstadoOrden;
}) {
  const accion = cambiarEstado.bind(null, ordenId);
  const [estado, formAction, pending] = useActionState(accion, ESTADO_INICIAL);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {/* Se vuelve a montar con cada respuesta: React reinicia el formulario
          después de enviarlo y el <select> no recoge un valor por defecto
          nuevo si no se monta otra vez. */}
      <SelectorEstado
        key={`${estadoActual}-${estado.respondidoEn ?? ""}`}
        estadoActual={estadoActual}
        inicial={estado.enviado ?? estadoActual}
        pending={pending}
        conError={Boolean(estado.error)}
      />

      {estado.error && (
        <p id="error-estado" role="alert" className={CLASES_ALERTA_ERROR}>
          {estado.error}
        </p>
      )}
      {!estado.error && estado.avisos.length > 0 && (
        <div className="flex flex-col gap-1">
          {estado.avisos.map((aviso) => (
            <p key={aviso} className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {aviso}
            </p>
          ))}
        </div>
      )}
    </form>
  );
}

function SelectorEstado({
  estadoActual,
  inicial,
  pending,
  conError,
}: {
  estadoActual: EstadoOrden;
  inicial: EstadoOrden;
  pending: boolean;
  conError: boolean;
}) {
  const [seleccionado, setSeleccionado] = useState<EstadoOrden>(inicial);

  return (
    <>
      <label htmlFor="nuevo-estado" className="sr-only">
        Nuevo estado de la orden
      </label>
      <select
        id="nuevo-estado"
        name="estado"
        defaultValue={inicial}
        onChange={(e) => setSeleccionado(e.target.value as EstadoOrden)}
        aria-describedby={conError ? "error-estado" : undefined}
        className="rounded-md border border-slate-300 px-3 py-3 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
      >
        {TODOS_LOS_ESTADOS.map((e) => (
          <option key={e} value={e}>
            {ESTADOS_ORDEN[e].etiqueta}
          </option>
        ))}
      </select>

      <button
        type="submit"
        disabled={pending || seleccionado === estadoActual}
        className="rounded-md bg-slate-900 px-3 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {pending ? "Aplicando..." : "Aplicar estado"}
      </button>
    </>
  );
}
