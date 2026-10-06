"use client";

import { useActionState, type ReactNode } from "react";
import {
  CLASES_ALERTA_ERROR,
  CLASES_ETIQUETA,
  CLASES_INPUT,
} from "@/components/ui/estilos-formulario";
import { useAvisoTemporal } from "@/components/ui/use-aviso-temporal";
import type { Database } from "@/types/database.types";
import { actualizarOrden, type EstadoAparato, type ValoresAparato } from "../actions";

type Orden = Pick<
  Database["public"]["Tables"]["ordenes"]["Row"],
  | "id"
  | "descripcion"
  | "num_serie"
  | "averia"
  | "reparacion"
  | "fecha_entrada"
  | "fecha_salida"
  | "monto_final"
>;

const ESTADO_INICIAL: EstadoAparato = { error: null, errores: {}, guardadoEn: null };

function valoresDeOrden(orden: Orden): ValoresAparato {
  return {
    descripcion: orden.descripcion,
    num_serie: orden.num_serie ?? "",
    averia: orden.averia ?? "",
    reparacion: orden.reparacion ?? "",
    fecha_entrada: orden.fecha_entrada ?? "",
    fecha_salida: orden.fecha_salida ?? "",
    monto_final: orden.monto_final !== null ? String(orden.monto_final).replace(".", ",") : "",
  };
}

export function FormularioAparato({ orden }: { orden: Orden }) {
  const accion = actualizarOrden.bind(null, orden.id);
  const [estado, formAction, pending] = useActionState(accion, ESTADO_INICIAL);
  const mostrarGuardado = useAvisoTemporal(estado.guardadoEn);

  const valores = estado.valores ?? valoresDeOrden(orden);
  const errores = estado.errores;
  // Los errores de un campo concreto van junto a ese campo; el resto
  // (fallos al guardar, permisos...) en el aviso general.
  const errorGeneral = estado.error && Object.keys(errores).length === 0 ? estado.error : null;

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {errorGeneral && (
        <p role="alert" className={CLASES_ALERTA_ERROR}>
          {errorGeneral}
        </p>
      )}
      {mostrarGuardado && !estado.error && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Guardado.
        </p>
      )}

      <Campo etiqueta="Descripción *" campo="descripcion" error={errores.descripcion}>
        <textarea
          id="descripcion"
          name="descripcion"
          required
          rows={2}
          defaultValue={valores.descripcion}
          {...atributosError("descripcion", errores.descripcion)}
          className={CLASES_INPUT}
        />
      </Campo>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Campo etiqueta="Número de serie" campo="num_serie">
          <input
            id="num_serie"
            name="num_serie"
            type="text"
            defaultValue={valores.num_serie}
            className={CLASES_INPUT}
          />
        </Campo>

        <Campo etiqueta="Importe cobrado (€)" campo="monto_final" error={errores.monto_final}>
          <input
            id="monto_final"
            name="monto_final"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            defaultValue={valores.monto_final}
            {...atributosError("monto_final", errores.monto_final)}
            className={CLASES_INPUT}
          />
        </Campo>

        <Campo
          etiqueta={orden.fecha_entrada ? "Fecha de entrada *" : "Fecha de entrada"}
          campo="fecha_entrada"
          error={errores.fecha_entrada}
        >
          <input
            id="fecha_entrada"
            name="fecha_entrada"
            type="date"
            required={Boolean(orden.fecha_entrada)}
            defaultValue={valores.fecha_entrada}
            {...atributosError("fecha_entrada", errores.fecha_entrada)}
            className={CLASES_INPUT}
          />
        </Campo>

        <Campo etiqueta="Fecha de salida" campo="fecha_salida" error={errores.fecha_salida}>
          <input
            id="fecha_salida"
            name="fecha_salida"
            type="date"
            defaultValue={valores.fecha_salida}
            {...atributosError("fecha_salida", errores.fecha_salida)}
            className={CLASES_INPUT}
          />
        </Campo>
      </div>

      <Campo etiqueta="Avería" campo="averia">
        <textarea
          id="averia"
          name="averia"
          rows={3}
          defaultValue={valores.averia}
          className={CLASES_INPUT}
        />
      </Campo>

      <Campo etiqueta="Reparación realizada" campo="reparacion">
        <textarea
          id="reparacion"
          name="reparacion"
          rows={6}
          defaultValue={valores.reparacion}
          className={CLASES_INPUT}
        />
      </Campo>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-slate-900 px-4 py-3 text-base font-medium text-white hover:bg-slate-800 disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}

function atributosError(campo: string, error?: string) {
  return {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `error-${campo}` : undefined,
  };
}

function Campo({
  etiqueta,
  campo,
  error,
  children,
}: {
  etiqueta: string;
  campo: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={campo} className={CLASES_ETIQUETA}>
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={`error-${campo}`} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
