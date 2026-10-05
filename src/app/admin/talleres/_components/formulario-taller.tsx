"use client";

import { useActionState } from "react";
import {
  CLASES_ALERTA_ERROR,
  CLASES_BOTON_PRINCIPAL,
} from "@/components/ui/estilos-formulario";
import type { Database } from "@/types/database.types";
import { actualizarTaller } from "../actions";
import { CamposTaller } from "./campos-taller";

type Taller = Database["public"]["Tables"]["talleres"]["Row"];

export function FormularioTaller({ taller }: { taller: Taller }) {
  const accion = actualizarTaller.bind(null, taller.id);
  const [estado, formAction, pending] = useActionState(accion, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <CamposTaller
        valores={
          estado?.valores ?? {
            nombre: taller.nombre,
            email: taller.email ?? "",
            telefono: taller.telefono ?? "",
            direccion: taller.direccion ?? "",
          }
        }
      />

      {estado && (
        <p
          role={estado.tipo === "error" ? "alert" : "status"}
          className={
            estado.tipo === "ok"
              ? "rounded-md bg-green-50 px-3 py-2 text-sm text-green-700"
              : CLASES_ALERTA_ERROR
          }
        >
          {estado.mensaje}
        </p>
      )}

      <button type="submit" disabled={pending} className={`self-start ${CLASES_BOTON_PRINCIPAL}`}>
        {pending ? "Guardando..." : "Guardar"}
      </button>
    </form>
  );
}
