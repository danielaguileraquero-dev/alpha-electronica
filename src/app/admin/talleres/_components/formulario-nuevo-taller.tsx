"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  CLASES_ALERTA_ERROR,
  CLASES_BOTON_PRINCIPAL,
} from "@/components/ui/estilos-formulario";
import { crearTaller, type EstadoNuevoTaller } from "../actions";
import { CamposTaller } from "./campos-taller";
import { CredencialesNuevas } from "./credenciales-nuevas";

const ESTADO_INICIAL: EstadoNuevoTaller = { error: null, creado: null };

export function FormularioNuevoTaller() {
  const [estado, formAction, pending] = useActionState(crearTaller, ESTADO_INICIAL);

  if (estado.creado) {
    return (
      <div className="flex flex-col gap-3">
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Servicio técnico creado.
        </p>

        <CredencialesNuevas email={estado.creado.email} password={estado.creado.password} />

        <Link
          href={`/admin/talleres/${estado.creado.tallerId}`}
          className={`self-start ${CLASES_BOTON_PRINCIPAL}`}
        >
          Ir a la ficha
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <CamposTaller valores={estado.valores} />

      {estado.error && (
        <p role="alert" className={CLASES_ALERTA_ERROR}>
          {estado.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={`self-start ${CLASES_BOTON_PRINCIPAL}`}>
        {pending ? "Creando..." : "Crear servicio técnico"}
      </button>
    </form>
  );
}
