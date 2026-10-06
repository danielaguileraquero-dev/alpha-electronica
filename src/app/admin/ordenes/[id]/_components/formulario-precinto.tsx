"use client";

import { useActionState } from "react";
import { CLASES_INPUT } from "@/components/ui/estilos-formulario";
import { agregarPrecinto, type EstadoPrecinto } from "../actions";

const ESTADO_INICIAL: EstadoPrecinto = { error: null };

export function FormularioPrecinto({ ordenId }: { ordenId: string }) {
  const accion = agregarPrecinto.bind(null, ordenId);
  const [estado, formAction, pending] = useActionState(accion, ESTADO_INICIAL);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <div className="flex gap-2">
        <label htmlFor="codigo-precinto" className="sr-only">
          Código de precinto
        </label>
        <input
          id="codigo-precinto"
          name="codigo"
          type="text"
          required
          placeholder="Código de precinto"
          defaultValue={estado.codigo ?? ""}
          aria-describedby={estado.error ? "error-precinto" : undefined}
          className={`flex-1 ${CLASES_INPUT}`}
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {pending ? "Añadiendo..." : "Añadir"}
        </button>
      </div>
      {estado.error && (
        <p id="error-precinto" role="alert" className="text-sm text-red-700">
          {estado.error}
        </p>
      )}
    </form>
  );
}
