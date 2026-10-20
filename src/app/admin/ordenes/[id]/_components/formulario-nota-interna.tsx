"use client";

// Este componente vive solo en la ficha del panel (/admin/ordenes/[id]).
// No importarlo nunca desde la parte pública ni moverlo a src/components:
// la nota interna no puede llegar de ninguna forma al cliente.

import { useActionState } from "react";
import { useAvisoTemporal } from "@/components/ui/use-aviso-temporal";
import { guardarNotaInterna, type EstadoNotaInterna } from "../actions";

const ESTADO_INICIAL: EstadoNotaInterna = { error: null, guardadoEn: null };

export function FormularioNotaInterna({
  ordenId,
  notaInicial,
}: {
  ordenId: string;
  notaInicial: string;
}) {
  const accion = guardarNotaInterna.bind(null, ordenId);
  const [estado, formAction, pending] = useActionState(accion, ESTADO_INICIAL);
  const mostrarGuardado = useAvisoTemporal(estado.guardadoEn);

  return (
    <section className="rounded-xl border border-l-4 border-amber-200 border-l-amber-400 bg-amber-50 p-5">
      <h2 className="text-base font-semibold text-amber-950">Nota interna</h2>
      <p className="mb-3 text-sm text-amber-800">El servicio técnico no la ve nunca.</p>
      <form action={formAction} className="flex flex-col gap-2">
        <label htmlFor="nota-interna" className="sr-only">
          Nota interna
        </label>
        <textarea
          id="nota-interna"
          name="nota"
          rows={4}
          defaultValue={estado.nota ?? notaInicial}
          placeholder="Claves de acceso, condiciones acordadas por teléfono, cualquier cosa que el cliente no debe ver..."
          className="rounded-md border border-amber-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none"
        />
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-amber-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-900 disabled:opacity-50"
          >
            {pending ? "Guardando..." : "Guardar nota"}
          </button>
          {mostrarGuardado && !estado.error && (
            <span role="status" className="text-sm text-amber-800">
              Guardado.
            </span>
          )}
        </div>
        {estado.error && (
          <p role="alert" className="text-sm text-red-700">
            {estado.error}
          </p>
        )}
      </form>
    </section>
  );
}
